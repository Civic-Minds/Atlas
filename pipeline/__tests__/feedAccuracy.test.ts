import { describe, expect, it } from 'vitest';
import { changedAgencies, exampleTrip, fitIssueBody, GITHUB_ISSUE_BODY_MAX, recentHolds, tripWarningsBesidesValidator, validatorFindings, weeklyAccuracyMarkdown, withinDays, type WeeklyAccuracyInput } from '../feedAccuracy';
import { readFileSync } from 'node:fs';
import { GTFS_VALIDATOR_VERSION, VALIDATOR_LIST_CODES } from '../../shared/rules/feedAccuracy';
import type { ValidationIssue } from '../validation';
import type { GateHold } from '../gateHoldLog';

// CIV-3312 fixtures from step 0's real run (MobilityData validator 8.0.1, Siskiyou STAGE, 2026-11-29).
const SISKIYOU = {
  notices: [
    { code: 'fast_travel_between_consecutive_stops', severity: 'WARNING', totalNotices: 17, sampleNotices: [
      { tripId: 't_6111834_b_77428_tn_0', speedKph: 1142.5, stopName1: "Across from Etna Ray's Market", stopName2: 'Etna Motel' },
    ] },
    { code: 'missing_timepoint_value', severity: 'WARNING', totalNotices: 167261, sampleNotices: [] },
    { code: 'unknown_column', severity: 'INFO', totalNotices: 34, sampleNotices: [] },
  ],
};

const w = (code: string, examples: string[]): ValidationIssue => ({ severity: 'warning', code, file: 'stop_times.txt', message: `${examples.length} trip times look suspicious`, count: examples.length, examples });

describe('weekly feed-accuracy list (CIV-3312)', () => {
  it('keeps only the listed validator codes, never the noisy ones', () => {
    const f = validatorFindings(SISKIYOU);
    expect(f.map(x => x.code)).toEqual(['fast_travel_between_consecutive_stops']);
    expect(f[0].trips).toEqual(['t_6111834_b_77428_tn_0']);
    expect(f[0].examples[0]).toContain('1143 km/h');
    expect(VALIDATOR_LIST_CODES).not.toContain('missing_timepoint_value');
  });

  it("drops an Atlas W091 example the validator's fast-travel notice already names, and the warning when none is left", () => {
    const validator = validatorFindings(SISKIYOU);
    const both = w('W091', ['trip t_6111834_b_77428_tn_0 on route 10986: Etna to Etna Motel, 0.3 km in 0 min']);
    expect(tripWarningsBesidesValidator([both], validator)).toEqual([]);
    const partly = w('W091', ['trip t_6111834_b_77428_tn_0 on route 10986: x', 'trip t_other on route 10986: y']);
    const [kept] = tripWarningsBesidesValidator([partly], validator);
    expect(kept.examples).toEqual(['trip t_other on route 10986: y']);
    expect(kept.alsoInValidator).toBe(1);
  });

  it('keeps W090 and W092 whatever the validator says: it has no matching notice (the 02:42 Siskiyou trip went unflagged)', () => {
    const validator = validatorFindings(SISKIYOU);
    const isolated = w('W090', ['trip t_6111833_b_77428_tn_0 on route 10986 (service x) runs 02:42-02:58; …']);
    const slow = w('W092', ['trip t_6111834_b_77428_tn_0 on route 10986: a to b, 1.0 km in 90 min']);
    expect(tripWarningsBesidesValidator([isolated, slow], validator).map(x => x.code)).toEqual(['W090', 'W092']);
  });

  it('keeps every trip warning on a feed the validator did not run on', () => {
    expect(tripWarningsBesidesValidator([w('W091', ['trip a on route 1: x'])], null)).toHaveLength(1);
  });

  it('reads trip ids from the warnings as tripFlags writes them', () => {
    expect(exampleTrip('trip 12345 on route 504: stop 1 (sequence 2) departs')).toBe('12345');
    expect(exampleTrip('no trip here')).toBeNull();
  });

  it('counts a feed as changed only within the week', () => {
    expect(withinDays('20261124', '2026-11-30')).toBe(true);
    expect(withinDays('20261122', '2026-11-30')).toBe(false);
    expect(withinDays('20261201', '2026-11-30')).toBe(false);
    expect(changedAgencies([{ slug: 'a', timetableChangedAt: '20261129' }, { slug: 'b', timetableChangedAt: '20261101' }, { slug: 'c' }], '2026-11-30').map(a => a.slug)).toEqual(['a']);
  });

  it('lists holds that held a feed this week, not ones let through or cleared', () => {
    const hold = (slug: string, outcome: GateHold['outcome'], lastHeld: string): GateHold => ({ slug, check: 'drop', firstHeld: lastHeld, lastHeld, runs: 1, message: 'm', outcome });
    expect(recentHolds([hold('a', 'held', '2026-11-30'), hold('b', 'cleared', '2026-11-30'), hold('c', 'held', '2026-10-01')], '2026-11-30').map(h => h.slug)).toEqual(['a']);
  });

  it('says "Not run this week" for a check with no output, and "None this week" for one that found nothing', () => {
    const input: WeeklyAccuracyInput = {
      today: '2026-11-30', names: { siskiyou: 'Siskiyou STAGE' }, holds: [], expired: [], tripWarnings: null,
      validator: { siskiyou: validatorFindings(SISKIYOU) }, identity: [], expiredSources: [], reportedProblems: { trackingIssue: 1973, count: 15 },
      notRun: { tripWarnings: 'no current-gtfs.json' },
    };
    const md = weeklyAccuracyMarkdown(input);
    expect(md).toContain('## Suspicious trips (Atlas W090–W093)\n\nNot run this week: no current-gtfs.json');
    expect(md).toContain('## Held from a release this week\n\nNone this week.');
    expect(md).toContain('Siskiyou STAGE (`siskiyou`)');
    expect(md).toContain('`fast_travel_between_consecutive_stops`: 17');
    expect(md).toContain('#1973');
  });

  it('the weekly workflow downloads the validator version whose checksum is pinned (no second copy to drift)', () => {
    expect(readFileSync('.github/workflows/feed-accuracy-weekly.yml', 'utf8')).toContain(`GTFS_VALIDATOR_VERSION: '${GTFS_VALIDATOR_VERSION}'`);
  });

  it('cuts a list longer than one GitHub issue at a line, with a link to the run page (run 46567846353)', () => {
    const long = Array.from({ length: 5000 }, (_, i) => `- line ${i} ${'x'.repeat(20)}`).join('\n') + '\n';
    const body = fitIssueBody(long, 'https://github.com/o/r/actions/runs/1');
    expect(body.length).toBeLessThanOrEqual(GITHUB_ISSUE_BODY_MAX);
    expect(body).toContain('(https://github.com/o/r/actions/runs/1)');
    expect(long.startsWith(body.slice(0, body.indexOf('\n…')))).toBe(true);
    expect(fitIssueBody('short\n')).toBe('short\n');
  });

  it('the weekly workflow posts the cut list to the issue and the full list to the run page', () => {
    const yml = readFileSync('.github/workflows/feed-accuracy-weekly.yml', 'utf8');
    expect(yml).toContain('--issue-body');
  });
});
