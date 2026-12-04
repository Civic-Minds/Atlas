import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// CIV-4014: CI's beta-flag build never ships, and Cloudflare's Bot Fight Mode challenges GitHub runners on the data
// bucket, so that build skips the Live summary read instead of failing it on every push.
const root = join(import.meta.dirname, '../..');
const ci = readFileSync(join(root, '.github/workflows/ci.yml'), 'utf8');
const prerender = readFileSync(join(root, 'scripts/prerender-routes.ts'), 'utf8');

describe('the CI beta build skips the Live summary read (CIV-4014)', () => {
  it('sets the switch on the beta-flag build step only', () => {
    const step = ci.split(/\n\s+- name: /).find(s => s.startsWith('Build beta flag configuration'));
    expect(step).toMatch(/PRERENDER_SKIP_LIVE_SUMMARY: '1'/);
    expect(ci.match(/PRERENDER_SKIP_LIVE_SUMMARY/g)).toHaveLength(1);
  });

  it('prerender reads the switch', () => {
    expect(prerender).toMatch(/process\.env\.PRERENDER_SKIP_LIVE_SUMMARY === '1'/);
  });
});
