import type { PeriodKey } from './rules/periods';

/**
 * A time of day inside a sentence ("1,790 buses at midday", "too few trips in the AM peak"): the one list, so a count can
 * read number first with its time of day after it (CIV-3185, Ryan's pick A1: number first in the wording).
 */
export const PERIOD_IN_SENTENCE: Record<PeriodKey | 'all', string> = {
  all: 'across the day',
  amPeak: 'in the AM peak',
  midday: 'at midday',
  pmPeak: 'in the PM peak',
  evening: 'in the evening',
  late: 'late at night',
  overnight: 'overnight',
};
