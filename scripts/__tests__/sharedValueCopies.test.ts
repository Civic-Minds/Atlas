import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// CIV-1814 (copies sweep, 2026-11-28): shared values that were hand-typed in code no other guard scans. Each rule names
// the one source to import; comments don't count (issue numbers such as #1440 are fine there).
const tracked = execSync('git ls-files src shared pipeline scripts local-api workers', { encoding: 'utf8' })
  .split('\n').filter(f => /\.(ts|tsx|mts)$/.test(f) && !/__tests__\/|\.test\.|\.spec\.|\.d\.ts$/.test(f));
const code = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, '')).replace(/(^|[^:'"`\w])\/\/.*$/gm, '$1');
const sources = tracked.map(f => [f, code(readFileSync(f, 'utf8')).split('\n')] as const);

const RULES: Array<{ name: string; source: string; pattern: RegExp; slip: string; allowed: string[] }> = [
  { name: 'minutes in a day', source: 'MINUTES_PER_DAY (shared/rules/periods.ts)', pattern: /\b1440\b|\b24 \* 60\b(?! \* 60)/, slip: 'if (t >= 24 * 60) {', allowed: ['shared/rules/periods.ts'] },
  { name: 'the route list\'s no-service marker', source: 'HEADWAY_NO_SERVICE_FROM (shared/rules/limits.ts)', pattern: /(?:[<>]=?|\?\?)\s*999\b/, slip: 'if (headway < 999) {',
    // A share image's sort rank for a route with no headway (last), not the marker.
    allowed: ['shared/rules/limits.ts', 'shared/shareImage.ts'] },
  { name: 'a diagnostics page path', source: 'DIAGNOSTICS_*_PATH (shared/internalPages.ts)', pattern: /['"`]\/dev\/diagnostics\//, slip: '<Route path="/dev/diagnostics/performance" />', allowed: ['shared/internalPages.ts'] },
  { name: 'an agency, area or region page path', source: 'AGENCY_/AREA_/REGION_PATH_PREFIX (shared/rules/paths.ts)', pattern: /['"`]\/(agency|area|region)\/:slug/, slip: "['/agency/:slug']", allowed: [] },
];

describe('no hand-typed copies of shared values (CIV-1814)', () => {
  for (const rule of RULES) {
    it(`no ${rule.name} typed by hand (use ${rule.source})`, () => {
      expect(rule.pattern.test(rule.slip)).toBe(true);
      const found = sources.filter(([f]) => !rule.allowed.includes(f))
        .flatMap(([f, lines]) => lines.flatMap((line, i) => rule.pattern.test(line) ? [`${f}:${i + 1}: ${line.trim().slice(0, 120)}`] : []));
      expect(found).toEqual([]);
    });
  }

  it('the Live stop card lists arrivals up to the shared count, not a typed one', () => {
    const card = readFileSync('src/components/Interval/panels/LiveStopArrivals.tsx', 'utf8');
    expect(card).toMatch(/\bLIVE_STOP_CARD_ARRIVALS\b/);
    expect(card).not.toMatch(/\.slice\(0, \d+\)/);
  });
});
