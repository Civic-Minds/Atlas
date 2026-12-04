import { describe, expect, it } from 'vitest';
import { evaluateAgency, lostLines, type ArtifactSummary } from '../releaseDiff.js';
import { calendarNameOutlivesEnd, endedServiceByRoute, type EndedRoute } from '../seasonalPause.js';

// CIV-3974 (Strategy, CIV-3962): a line lost to a calendar ending with nothing replacing it is listed whatever the share.
// Advance Transit was caught only because 3 of 12 routes is 25%; 3 of 150 raised nothing, and the Green Route calendar
// named "Nov - May" ending 2026-12-01 was never shown to the reviewer (#2074).
const TODAY = '20261203';
const summary = (lines: string[], extra: Partial<ArtifactSummary> = {}): ArtifactSummary => ({
  counts: { stops: 1000, stopPoints: 1000, routes: lines.length, lines: lines.length },
  modes: ['Bus'], contentHash: lines.join(), routeSignatures: lines.map(l => `${l}|0,0|1,1`),
  lineRouteIds: Object.fromEntries(lines.map(l => [l, [`r${l}`]])),
  weekdayHeadways: {}, weekdayTiers: {}, weekdayDirectionHeadway: {}, centroid: null,
  ...extra,
});
const many = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1));

describe('lost lines in the release gate (CIV-3974)', () => {
  const ended: Record<string, EndedRoute> = { r2: { end: '20261201', service: 'Nov - May' }, r3: { end: '20261130', service: 'WKDY' } };

  it('lists 3 lost lines of 150, under the 20% drop, with each calendar end', () => {
    const live = summary(many(150));
    const next = summary(many(150).filter(l => !['2', '3', '4'].includes(l)), { endedRoutes: ended });
    const flags = evaluateAgency({ slug: 'big', live, next, allowMissingLive: false }, [], TODAY);
    const lost = flags.filter(f => f.flag === 'line-lost');
    expect(lost).toHaveLength(1);
    expect(lost[0].level).toBe('red');
    expect(lost[0].message).toContain('3 lines live has are gone');
    expect(lost[0].message).toContain('2 calendar "Nov - May" ended 20261201, though its name runs to May');
    expect(lost[0].message).toContain('3 calendar "WKDY" ended 20261130');
    expect(lost[0].message).toContain('4 not in the feed');
    expect(flags.some(f => f.flag === 'drop')).toBe(false);
  });

  it('leaves out a line that runs again later in the feed', () => {
    const next = summary(['1'], { resumingRoutes: { r2: '20270501' }, endedRoutes: ended });
    expect(lostLines(summary(['1', '2', '3']), next).map(l => l.text)).toEqual(['3 calendar "WKDY" ended 20261130']);
  });

  it('raises nothing when no line is lost', () => {
    const flags = evaluateAgency({ slug: 'same', live: summary(many(5)), next: summary(many(5)), allowMissingLive: false }, [], TODAY);
    expect(flags.some(f => f.flag === 'line-lost')).toBe(false);
  });
});

describe('endedServiceByRoute (CIV-3974)', () => {
  const cal = (service_id: string, start_date: string, end_date: string) =>
    ({ service_id, monday: '1', tuesday: '1', wednesday: '1', thursday: '1', friday: '1', saturday: '0', sunday: '0', start_date, end_date });
  const week = ['20261207', '20261208', '20261209', '20261210', '20261211'];

  it('names the calendar that served a route last, for routes with no service this week or later', () => {
    const out = endedServiceByRoute({
      calendar: [cal('Nov - May', '20261101', '20261201'), cal('Fall', '20260901', '20261115'), cal('Main', '20260101', '20271231')],
      calendarDates: [],
      trips: [{ route_id: 'green', service_id: 'Nov - May' }, { route_id: 'green', service_id: 'Fall' }, { route_id: 'blue', service_id: 'Main' }],
      weekDates: week,
      resuming: {},
    });
    expect(out).toEqual({ green: { end: '20261201', service: 'Nov - May' } });
  });

  it("keeps the calendar's own name where the feed gives one (service_name, Advance Transit #2074)", () => {
    const out = endedServiceByRoute({
      calendar: [{ ...cal('c_71970_b_86964_d_31', '20261101', '20261201'), service_name: 'Green Route Nov - May (Weekday)' } as never],
      calendarDates: [],
      trips: [{ route_id: '7127', service_id: 'c_71970_b_86964_d_31' }],
      weekDates: week,
      resuming: {},
    });
    expect(out).toEqual({ 7127: { end: '20261201', service: 'c_71970_b_86964_d_31', name: 'Green Route Nov - May (Weekday)' } });
  });

  it('skips a route that resumes later, and reads an added date past the calendar end', () => {
    const out = endedServiceByRoute({
      calendar: [cal('A', '20261101', '20261130'), cal('B', '20261101', '20261130')],
      calendarDates: [{ service_id: 'B', date: '20261203', exception_type: '1' }],
      trips: [{ route_id: 'x', service_id: 'A' }, { route_id: 'y', service_id: 'B' }],
      weekDates: week,
      resuming: { x: '20270601' },
    });
    expect(out).toEqual({ y: { end: '20261203', service: 'B' } });
  });
});

describe('calendarNameOutlivesEnd (CIV-3974)', () => {
  it('flags a month-range name that ends before its named last month', () => {
    expect(calendarNameOutlivesEnd('Nov - May', '20261201')).toBe('May');
    expect(calendarNameOutlivesEnd('Winter November to April', '20260115')).toBe('April');
  });
  it('accepts an end in the named month or just after, and names without a range', () => {
    expect(calendarNameOutlivesEnd('Nov - May', '20270531')).toBeNull();
    expect(calendarNameOutlivesEnd('Nov - May', '20270601')).toBeNull();
    expect(calendarNameOutlivesEnd('WKDY', '20261201')).toBeNull();
  });
});
