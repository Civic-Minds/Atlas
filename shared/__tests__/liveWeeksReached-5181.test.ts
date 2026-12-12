import { describe, expect, it } from 'vitest';
import { serviceDatesReached, weekSplit, type DayHealth } from '../routeMetrics';
import { combineWeeks } from '../liveAgency';
import type { WeekMetrics } from '../liveDashboard';

// CIV-5181: TTC's 501 and 504 had early cars out on 2026-12-11's service date when the archive ended on 2026-12-10, so
// their weeks ran Dec 5-11 while the other routes' ran Dec 4-10, and the agency's joined weeks became 8 days sharing Dec 4.
const days = (from: string, n: number) => Array.from({ length: n }, (_, i) => new Date(Date.parse(`${from}T12:00:00Z`) + i * 86400e3).toISOString().slice(0, 10));
const archive = days('2026-11-26', 15); // Nov 26 to Dec 10
const health: DayHealth[] = archive.map(date => ({ date, snapshots: 1000, healthy: true }));
const always = () => true;
const week = (dates: string[]): WeekMetrics => ({ days: dates.length, dates, healthyDates: dates, late: null, tripTime: null, extraWait: null, bunching: null, delivered: null });

describe('every route reads the same weeks (CIV-5181)', () => {
  it('leaves out a service date the archive has not reached yet', () => {
    expect(serviceDatesReached([...archive, '2026-12-11', '2026-12-10'], '2026-12-10', always)).toEqual(archive);
    expect(serviceDatesReached(['2026-12-01', '2026-12-02'], '2026-12-10', d => d !== '2026-12-01')).toEqual(['2026-12-02']);
  });

  it('gives a route with early cars on the next day the same weeks as the others, and the network 7-day weeks', () => {
    const plain = weekSplit(serviceDatesReached(archive, '2026-12-10', always), health);
    const earlyCars = weekSplit(serviceDatesReached([...archive, '2026-12-11'], '2026-12-10', always), health);
    expect(earlyCars.thisWeek).toEqual(plain.thisWeek);
    expect(earlyCars.lastWeek).toEqual(plain.lastWeek);
    const thisWeek = combineWeeks([week(plain.thisWeek), week(earlyCars.thisWeek)]);
    const lastWeek = combineWeeks([week(plain.lastWeek), week(earlyCars.lastWeek)]);
    expect(thisWeek.dates).toEqual(days('2026-12-04', 7));
    expect(lastWeek.dates).toEqual(days('2026-11-27', 7));
    expect(thisWeek.dates.filter(d => lastWeek.dates.includes(d))).toEqual([]);
  });
});
