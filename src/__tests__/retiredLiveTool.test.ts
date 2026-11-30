import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { studioLiveFromRetiredTool } from '../../shared/studioAgencies';

// CIV-3481 (Ryan, 2026-11-29, picked 1): the old Live tool page (/apps/live/<agency>/tool) is retired. Its address only
// redirects, to Studio's Live page for the same agency and route; nothing links to it again.
describe('the retired Live tool page (CIV-3481)', () => {
  it('opens Studio\'s Live page for the same agency and route, the rest of the query kept', () => {
    expect(studioLiveFromRetiredTool('ttc', '')).toBe('/studio/live/ttc');
    expect(studioLiveFromRetiredTool('ttc', '?route=504')).toBe('/studio/live/ttc/504');
    expect(studioLiveFromRetiredTool('ttc', '?route=504&band=pmPeak&measure=bunching')).toBe('/studio/live/ttc/504?band=pmPeak&measure=bunching');
    expect(studioLiveFromRetiredTool('go', '?route=LW%20A')).toBe('/studio/live/go/LW%20A');
  });

  it('is a redirect in main.tsx, not a page', () => {
    const main = readFileSync('src/main.tsx', 'utf8');
    expect(main).toMatch(/<Route path=\{`\$\{LIVE_PATH\}\/:agency\/tool`\} element=\{<RetiredLiveToolRedirect \/>\} \/>/);
    expect(main).not.toMatch(/LiveToolPage/);
  });

  it('has no link anywhere in the code, the MCP or public files', () => {
    const files = execFileSync('git', ['grep', '-l', '-E', '/:agency/tool|\\}/tool([\'"`?#]|$)|/apps/live/[^/\'"` ]+/tool([\'"`?#]|$)|liveToolPath|live/LiveToolPage[\'"]|<LiveToolPage', '--',
      'src', 'shared', 'workers', 'scripts', 'api', 'local-api', 'public', ':!src/__tests__/retiredLiveTool.test.ts', ':!*.md'], { encoding: 'utf8' })
      .split('\n').filter(Boolean);
    // main.tsx holds the redirect and studioAgencies.ts its address rule; seo.test.ts lists it among the addresses that are no page of their own.
    expect(files.sort()).toEqual(['shared/seo.test.ts', 'shared/studioAgencies.ts', 'src/main.tsx']);
  });
});
