import { describe, expect, it } from 'vitest';
import { departuresInPeriod, departuresInPeriodClockHours } from '../routeRuns';
import { TIME_PERIODS } from '../config';

// #2146: CTA Brown Line weekday Overnight read "some trips (3)" in the MCP; its row keys 5 AM departures as 5, not 29,
// and the count dropped them (26:1, 28:2, 5:4 is 7).
describe('departuresInPeriodClockHours reads early-morning hours either way (#2146)', () => {
  const overnight = TIME_PERIODS.find(p => p.key === 'overnight')!;

  it('counts a 4 or 5 AM departure keyed as a clock hour in Overnight', () => {
    expect(departuresInPeriodClockHours([{ departuresByHour: { '4': 8, '5': 14 } }], 'overnight')).toBe(22);
  });

  it('still counts GTFS overnight keys and leaves out hours outside the period', () => {
    const inside = { [String(overnight.startHour)]: 2, [String(overnight.endHour - 1)]: 3 };
    expect(departuresInPeriodClockHours([{ departuresByHour: { ...inside, '6': 10, '12': 4 } }], 'overnight')).toBe(5);
  });

  it('does not change a daytime period', () => {
    const rows = [{ departuresByHour: { '4': 8, '5': 14, '12': 4 } }];
    expect(departuresInPeriodClockHours(rows, 'midday')).toBe(4);
    expect(departuresInPeriodClockHours(rows, 'no-such-period')).toBe(0);
  });
});

// The card's count keeps the literal reading until its own review (the card side of #2146).
it('departuresInPeriod is unchanged', () => {
  expect(departuresInPeriod([{ departuresByHour: { '4': 8, '5': 14 } }], 'overnight')).toBe(0);
});
