import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// CIV-1092: every rule that combines several trips, branches or routes into one figure lives in
// shared/combinedService.ts. This fails if one is written again anywhere else: a sum of frequencies (1 / wait),
// a bunched-departure collapse or constant, a pooled evenness test from its two numbers, or a second average rider wait. (pipeline/routeGrading.ts riderWait reads one stop's own list, not a combination.)
const root = join(__dirname, '../..');
const MODULE = 'shared/combinedService.ts';
const DIRS = ['src', 'shared', 'pipeline', 'scripts', 'api', 'local-api', 'workers'];

function sources(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '__tests__' || name === '__fixtures__' || name.startsWith('.')) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...sources(path));
    else if (/\.(ts|tsx|mts)$/.test(name) && !/\.(test|spec)\.tsx?$/.test(name) && !name.endsWith('.d.ts')) out.push(path);
  }
  return out;
}

const RULES: Array<{ what: string; pattern: RegExp }> = [
  { what: 'a sum of frequencies (1 / wait)', pattern: /(sum|total|acc|freq\w*|perMinute)\s*\+\s*1\s*\/|\+=\s*1\s*\//i },
  { what: 'a bunched-departure collapse', pattern: /function\s+collapseBunched|BUNCHED_DEPARTURE_MINUTES\s*=|BUNCHED_MINUTES\s*=\s*\d/ },
  { what: 'the pooled evenness test written out', pattern: /POOLED_MAX_GAP_RATIO\s*\*|POOLED_MAX_GAP_TYPICAL_RATIO\s*\*/ },
  { what: 'a second combining method', pattern: /function\s+(combinedWait|averageRiderWait|pooledReading|pooledListIsEven|gapFitsMean|gapFitsValue)\b|const\s+(pooledListIsEven|gapFitsMean|gapFitsValue)\s*=/ },
];

describe('combined service guard (CIV-1092)', () => {
  const files = DIRS.flatMap(d => sources(join(root, d))).map(p => ({ rel: relative(root, p), text: readFileSync(p, 'utf8') }));

  it('reads real source files', () => {
    expect(files.length).toBeGreaterThan(200);
    expect(files.some(f => f.rel === MODULE)).toBe(true);
  });

  for (const { what, pattern } of RULES) {
    it(`no ${what} outside ${MODULE}`, () => {
      const hits = files
        .filter(f => f.rel !== MODULE)
        .flatMap(f => f.text.split('\n').map((line, i) => ({ line, at: `${f.rel}:${i + 1}` })))
        .filter(({ line }) => !/^\s*(\/\/|\*|\/\*)/.test(line) && pattern.test(line))
        .map(({ at, line }) => `${at}: ${line.trim()}`);
      expect(hits).toEqual([]);
    });
  }

  it('catches the copies this module replaced', () => {
    const copies = [
      'const perMinute = waits.reduce((sum, wait) => sum + 1 / wait, 0);',
      'const segmentTotalFreq = segments.reduce((sum, segment) => sum + 1 / segment.headway, 0);',
      'export const BUNCHED_DEPARTURE_MINUTES = 1;',
      '    && gap <= Math.max(POOLED_MAX_GAP_RATIO * hw, Math.round(hw) + POOLED_MAX_GAP_GRACE_MINUTES);',
      'export function riderWait(times: readonly number[], start: number, end: number): number | null {'.replace('riderWait', 'averageRiderWait'),
    ];
    for (const line of copies) expect(RULES.some(r => r.pattern.test(line)), line).toBe(true);
  });

  it('the module itself holds each method', () => {
    const text = files.find(f => f.rel === MODULE)!.text;
    for (const name of ['combinedWait', 'pooledReading', 'averageRiderWait', 'collapseBunched', 'pooledListIsEven']) {
      expect(text).toMatch(new RegExp(`export (function|const) ${name}\\b`));
    }
  });
});
