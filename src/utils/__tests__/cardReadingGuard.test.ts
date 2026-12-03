import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { stripComments } from '../../../shared/__tests__/onlyShrinks';

// CIV-3893 (refactor P4-e): the route card and its hour chart read a direction's number only through its reading, the stamped
// directionReading field (stampedHeadline, CIV-3886) or the function (directionReading, CIV-3890), never straight from the
// rows. The card's own line and the chart's bars then can't drift apart again (#2131, CIV-3515, CIV-3909). The
// cardChartParity baseline (scripts/__tests__/readingParity.test.ts) still counts today's known disagreements; it retires
// once CIV-3865 is answered.
const files = execSync('git ls-files src shared scripts local-api workers api', { encoding: 'utf8' })
  .split('\n').filter(f => /\.(ts|tsx|mts)$/.test(f) && !/__tests__\/|\.test\.|\.spec\.|\.d\.ts$/.test(f));
const source = new Map(files.map(f => [f, stripComments(readFileSync(f, 'utf8'))]));
const naming = (word: string) => files.filter(f => new RegExp(`\\b${word}\\b`).test(source.get(f)!));
const calls = (text: string, fn: string) => (text.match(new RegExp(`(?<!function )\\b${fn}\\(`, 'g')) ?? []).length;

const ROWS = 'src/utils/routeCardRows.ts';
const CHART = 'src/utils/hourChartModel.ts';
const TRUNK = 'src/utils/routeCardTrunk.ts';

/** One top-level function's text in a file: from its declaration to the next top-level declaration. */
function body(file: string, fn: string): string {
  const text = source.get(file)!;
  const start = text.search(new RegExp(`^export function ${fn}\\(|^function ${fn}\\(`, 'm'));
  expect(start, `${fn} in ${file}`).toBeGreaterThanOrEqual(0);
  const rest = text.slice(start + 1);
  const next = rest.search(/^(export )?(function|const|interface|type) /m);
  return next < 0 ? rest : rest.slice(0, next);
}

describe('the route card and its hour chart read a direction\'s number only through its reading (CIV-3893)', () => {
  it('reads real source files', () => {
    expect(files.length).toBeGreaterThan(300);
    for (const f of [ROWS, CHART, TRUNK]) expect(files).toContain(f);
  });

  it('the headline\'s working stays private to routeCardRows.ts', () => {
    for (const fn of ['directionHeadlineWork', 'directionSharedStretchParts', 'directionBranchPieces']) {
      expect(naming(fn), fn).toEqual([ROWS]);
      expect(source.get(ROWS)!, fn).not.toMatch(new RegExp(`export function ${fn}\\b`));
    }
  });

  it('the stamp is read in routeCardRows.ts alone, by the card\'s headline and by directionReadings for the chart', () => {
    expect(naming('stampedHeadline')).toEqual([ROWS]);
    expect(calls(body(ROWS, 'directionReadings'), 'stampedHeadline')).toBe(1);
  });

  it('a direction\'s hour series is built only inside directionReading', () => {
    const callers = files.filter(f => calls(source.get(f)!, 'directionHourSeries') > 0);
    expect(callers).toEqual([ROWS]);
    expect(calls(source.get(ROWS)!, 'directionHourSeries')).toBe(1);
    expect(calls(body(ROWS, 'directionReading'), 'directionHourSeries')).toBe(1);
  });

  it('every hour model reads each direction through a reading', () => {
    const users = files.filter(f => calls(source.get(f)!, 'routeHourModel') > 0);
    expect(users.length).toBeGreaterThan(0);
    for (const f of users) {
      const text = source.get(f)!;
      expect(calls(text, 'routeHourModel'), f).toBe((text.match(/readingOf: \w+ => readings\.of\(/g) ?? []).length);
    }
  });

  it('the rows\' own trunk and stretch figures are worked out only where the reading is made', () => {
    for (const fn of ['groupTrunkHeadway', 'trunkSparklineByHour', 'sharedStretchHeadway', 'stretchSharedHeadway', 'sharedReadingInHour']) {
      for (const f of naming(fn)) expect([ROWS, CHART, TRUNK], `${fn} named in ${f}`).toContain(f);
    }
  });
});
