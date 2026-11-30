import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { timeLostLine } from '../../shared/liveWording';
import { fleetPeriodCountText } from '../../shared/studioWording';
import { stopCardGroups } from '../apps/live/components/stopCardModel';

// CIV-3185 (Ryan, 2026-11-28, picked A1 + B1): a number and its label read number first in the wording ("2 min lost",
// "1,790 buses at midday"), never "Label: 2 min". Rows and tables keep their layout; that is not checked here.
const files = (dir: string): string[] => readdirSync(dir).flatMap(f => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? (f === '__tests__' ? [] : files(p)) : /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) ? [p] : [];
});
const FORMATTERS = 'countText|countOf|minutesText|percentText|percentTenthText|mins|tenth|metresText|speedText|headwayEvery|runTimeAmount';
// "Label: ${countText(…)}" or "${SOME_LABEL}: ${minutesText(…)}" inside a string: a label, a colon, then the number.
const LABEL_FIRST = new RegExp(`([A-Z][a-z]+( [a-z]+)*|\\$\\{[A-Z_]+_(LABEL|TITLE)\\}): \\$\\{(${FORMATTERS})\\(`);

describe('number first in the wording (CIV-3185)', () => {
  it('no string puts a label and a colon before its number', () => {
    const found = [...files('src'), ...files('shared')]
      .flatMap(p => readFileSync(p, 'utf8').split('\n').map((line, i) => ({ p, i, line })))
      .filter(({ line }) => LABEL_FIRST.test(line))
      .map(({ p, i, line }) => `${p}:${i + 1}: ${line.trim()}`);
    expect(found).toEqual([]);
  });
  it('reads Ryan’s own examples', () => {
    expect(timeLostLine(2)).toBe('2 min lost');
    expect(fleetPeriodCountText('midday', 1790, 'buses')).toBe('1,790 buses at midday');
  });
  it('the stop card leads with the extra wait’s minutes', () => {
    const lines = stopCardGroups({ stopId: 's', name: 'King St', delayMin: null, lateShare: null, bunchingShare: null, n: 0 }, 1.2).flatMap(g => g.lines);
    expect(lines).toContain('1.2 min extra wait beyond the scheduled gap');
  });
});
