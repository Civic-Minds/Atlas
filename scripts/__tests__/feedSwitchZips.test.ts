import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { changedFeedUrls, type FeedConfig } from '../ops/feed-switch-zips';

// CIV-3952 (CIV-3948 c): the rebuild dry run reads a switched agency's new feed instead of its archive.
const map = (rows: FeedConfig[]) => new Map(rows.map(r => [r.slug!, r]));

describe('feed switches for the dry run (CIV-3952)', () => {
  it('lists agencies whose feedUrl changed or is new, hidden ones included, and nothing else', () => {
    const base = map([
      { slug: 'lowell', feedUrl: 'https://old.example/lowell.zip', hiddenInProduction: true },
      { slug: 'ttc', feedUrl: 'https://ttc.example/gtfs.zip' },
      { slug: 'gone', feedUrl: 'https://gone.example/gtfs.zip' },
      { slug: 'dropped-url', feedUrl: 'https://x.example/a.zip' },
    ]);
    const head = map([
      { slug: 'lowell', feedUrl: 'https://lrta.example/gtfs.zip', hiddenInProduction: true },
      { slug: 'ttc', feedUrl: ' https://ttc.example/gtfs.zip ' },
      { slug: 'brand-new', feedUrl: 'https://new.example/gtfs.zip' },
      { slug: 'dropped-url', feedUrl: null },
    ]);
    expect(changedFeedUrls(head, base)).toEqual([
      { slug: 'brand-new', from: null, to: 'https://new.example/gtfs.zip', hidden: false },
      { slug: 'lowell', from: 'https://old.example/lowell.zip', to: 'https://lrta.example/gtfs.zip', hidden: true },
    ]);
  });

  it('the dry run reads the switched zips, and only the dry run does', () => {
    const yml = readFileSync('.github/workflows/rebuild-release.yml', 'utf8');
    const dryRun = yml.slice(yml.indexOf('\n  dry-run:'), yml.indexOf('\n  publish:'));
    const publish = yml.slice(yml.indexOf('\n  publish:'));
    expect(dryRun).toContain('scripts/ops/feed-switch-zips.ts');
    expect(dryRun).toContain('ATLAS_LOCAL_ARCHIVE_DIR: ${{ steps.feeds.outputs.dir }}');
    expect(publish).not.toContain('feed-switch');
    expect(publish).not.toContain('ATLAS_LOCAL_ARCHIVE_DIR');
  });
});
