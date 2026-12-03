import { describe, expect, it } from 'vitest';
import { agencySort, evaluateAgency, type ArtifactSummary, type GateFlag } from '../releaseDiff.js';
import { emptyHoldLog, recordGateRun } from '../gateHoldLog.js';
import { issueActions } from '../../scripts/ops/publisher-email-issues.js';

// CIV-3979 (Ryan picked "1" on CIV-3975): the gate sorts every hold itself. Passes stay yellow; a lost line whose calendar
// contradicts its own name holds for the publisher (Advance Transit "Nov - May" ending Dec 1, #2074); everything else red
// goes to Ryan. No chat approves anything.
const TODAY = '20261203';
const summary = (lines: string[], extra: Partial<ArtifactSummary> = {}): ArtifactSummary => ({
  counts: { stops: 100, stopPoints: 100, routes: lines.length, lines: lines.length },
  modes: ['Bus'], contentHash: lines.join(), routeSignatures: lines.map(l => `${l}|0,0|1,1`),
  lineRouteIds: Object.fromEntries(lines.map(l => [l, [`r${l}`]])),
  weekdayHeadways: {}, weekdayTiers: {}, weekdayDirectionHeadway: {}, centroid: null,
  ...extra,
});
const twelve = Array.from({ length: 12 }, (_, i) => String(i + 1));

describe('release gate sorts its holds (CIV-3979)', () => {
  it('holds Advance Transit for the publisher: 3 of 12 lines lost, one calendar named past its end', () => {
    const next = summary(twelve.slice(3), {
      counts: { stops: 70, stopPoints: 70, routes: 9, lines: 9 },
      endedRoutes: { r1: { end: '20261201', service: 'Nov - May' }, r2: { end: '20261201', service: 'Nov - May' }, r3: { end: '20261201', service: 'Nov - May' } },
    });
    const flags = evaluateAgency({ slug: 'advance-transit', live: summary(twelve), next, allowMissingLive: false, service: { contact: 'gtfs@example.org' } }, [], TODAY);
    const reds = flags.filter(f => f.level === 'red');
    expect(reds.map(f => f.flag).sort()).toEqual(['drop', 'line-lost']);
    expect(reds.every(f => f.sort === 'publisher')).toBe(true);
    expect(reds[0].cause).toMatch(/^broken feed: 1 calendar "Nov - May" ended 20261201, though its name runs to May/);
    expect(reds[0].contact).toBe('gtfs@example.org');
    expect(agencySort(flags, 'advance-transit')).toBe('publisher');
  });

  it('sends a line lost with no contradiction to Ryan, below the 20% drop too', () => {
    const many = Array.from({ length: 150 }, (_, i) => String(i + 1));
    const next = summary(many.slice(1), { endedRoutes: { r1: { end: '20261130', service: 'WKDY' } } });
    const flags = evaluateAgency({ slug: 'big', live: summary(many), next, allowMissingLive: false }, [], TODAY);
    expect(flags.filter(f => f.level === 'red').map(f => [f.flag, f.sort])).toEqual([['line-lost', 'ryan']]);
    expect(flags.find(f => f.flag === 'line-lost')!.cause).toMatch(/^needs Ryan: line-lost: 1 line live has is gone/);
    expect(agencySort(flags, 'big')).toBe('ryan');
  });

  it('passes an ID-only change: no red flag, no sort', () => {
    const live = summary(['12']);
    const next = summary(['12'], { counts: { stops: 100, stopPoints: 100, routes: 2, lines: 1 } });
    const flags = evaluateAgency({ slug: 'stl', live: { ...live, counts: { ...live.counts, routes: 4 } }, next, allowMissingLive: false }, [], TODAY);
    expect(flags.some(f => f.level === 'red')).toBe(false);
    expect(agencySort(flags, 'stl')).toBeNull();
  });

  it('sends a mixed agency to Ryan: a publisher loss beside a red the checks cannot sort', () => {
    const flags: GateFlag[] = [
      { slug: 'x', flag: 'line-lost', level: 'red', message: 'm', sort: 'publisher' },
      { slug: 'x', flag: 'mode-lost', level: 'red', message: 'm', sort: 'ryan' },
    ];
    expect(agencySort(flags, 'x')).toBe('ryan');
  });
});

describe('the hold log takes the gate cause (CIV-3979)', () => {
  it('writes the gate cause and sort on a new hold, and keeps a cause a reviewer wrote', () => {
    const flag: GateFlag = { slug: 'a', flag: 'drop', level: 'red', message: 'm', sort: 'publisher', cause: 'broken feed: x' };
    const log = recordGateRun(emptyHoldLog(), { checked: ['a'], flags: [flag] }, '2026-12-03');
    expect(log.holds[0]).toMatchObject({ cause: 'broken feed: x', sort: 'publisher' });
    log.holds[0].cause = 'real change: reviewed';
    expect(recordGateRun(log, { checked: ['a'], flags: [flag] }, '2026-12-04').holds[0].cause).toBe('real change: reviewed');
  });
});

describe('publisher email issues (CIV-3979)', () => {
  const held: GateFlag[] = [{ slug: 'advance-transit', flag: 'line-lost', level: 'red', message: '1 line gone', sort: 'publisher', cause: 'broken feed: 1 calendar "Nov - May" ended 20261201, though its name runs to May', contact: 'gtfs@example.org' }];
  const name = (slug: string) => (slug === 'advance-transit' ? 'Advance Transit' : slug);

  it('opens one issue per new publisher hold, with the recipient and proof', () => {
    const [a] = issueActions({ checked: ['advance-transit'], flags: held }, [], name);
    expect(a.kind).toBe('open');
    if (a.kind !== 'open') return;
    expect(a.title).toBe("Email Advance Transit: a route's calendar ends before its own name says");
    expect(a.body).toContain('<!-- publisher-email:advance-transit -->');
    expect(a.body).toContain('**To:** gtfs@example.org');
    expect(a.body).toContain('1 calendar "Nov - May" ended 20261201, though its name runs to May');
  });

  it('opens nothing when the issue is already open, and closes it once a refresh no longer holds the agency', () => {
    const open = [{ number: 7, body: 'x <!-- publisher-email:advance-transit -->' }];
    expect(issueActions({ checked: ['advance-transit'], flags: held }, open, name)).toEqual([]);
    expect(issueActions({ checked: ['advance-transit'], flags: [] }, open, name)).toEqual([expect.objectContaining({ kind: 'close', number: 7 })]);
    expect(issueActions({ checked: ['other'], flags: [] }, open, name)).toEqual([]);
  });
});
