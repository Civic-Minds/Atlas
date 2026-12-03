import { describe, expect, it } from 'vitest';
import { PERIOD_WORD } from '../periodWords';
import { PERIOD_KEYS } from '../rules/periods';
import { describeDayAndPeriod } from '../../src/utils/mapExportDetails';

// CIV-3947: the map export's periodPhrase and the data check report's PERIOD_WORDS moved onto PERIOD_WORD; each key reads
// exactly what both printed before.
const BEFORE = { amPeak: 'AM peak', midday: 'midday', pmPeak: 'PM peak', evening: 'evening', late: 'late', overnight: 'overnight' };

describe('PERIOD_WORD, a time of day\'s bare name in a sentence (CIV-3947)', () => {
  it('reads what the hand-typed copies read, for every period', () => {
    expect(Object.keys(PERIOD_WORD)).toEqual(PERIOD_KEYS);
    expect(PERIOD_WORD).toEqual(BEFORE);
  });

  it('gives the map export the same day and period line', () => {
    for (const k of PERIOD_KEYS) expect(describeDayAndPeriod('Saturday', k)).toBe(`Saturday ${BEFORE[k]}`);
    expect(describeDayAndPeriod('Sunday', 'all')).toBe('Sunday, across the day');
  });
});
