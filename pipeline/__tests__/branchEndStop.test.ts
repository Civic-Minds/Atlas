import { describe, expect, it } from 'vitest';
import { branchEndStopId, riderEnd, rowEndTrip, tripRiderStops, type BranchEndContext } from '../branchEndStop';

// #1719 (CIV-2889, Ryan 2026-11-27: "1"): "Ship with cleanup first: where there's no name, fall back to the last named
// stop. Leave the 9 yard/garage ends as they are today."
function ctx(over: Partial<BranchEndContext> & { names?: string[]; parents?: Record<string, string> } = {}): BranchEndContext {
  const named = over.names ? new Set(over.names) : null;
  return {
    station: over.station ?? (id => over.parents?.[id] ?? id),
    hasName: over.hasName ?? (id => (named ? named.has(id) : true)),
    ignored: over.ignored ?? new Set(),
    isRiderEnd: over.isRiderEnd,
  };
}

describe('a branch end where stopOrder stops short (#1719)', () => {
  it('TTC 501 to Long Branch: the drawn end past Humber Loop is the end', () => {
    expect(branchEndStopId(['neville', 'humber', 'park-lawn', 'long-branch'], 'humber', ctx())).toBe('long-branch');
  });

  it('no end where the trip ends at stopOrder\'s last stop', () => {
    expect(branchEndStopId(['a', 'b', 'c'], 'c', ctx())).toBeUndefined();
  });

  it('a parent station or sibling platform of the listed end is the same end', () => {
    const parents = { 'bay-1': 'terminal', 'bay-2': 'terminal' };
    expect(branchEndStopId(['a', 'bay-1', 'bay-2'], 'bay-1', ctx({ parents }))).toBeUndefined();
    expect(branchEndStopId(['a', 'bay-1', 'terminal'], 'bay-1', ctx({ parents }))).toBeUndefined();
  });

  it('an unnamed drawn end falls back to the last named stop before it (CARTA XP3 printed a bare id)', () => {
    expect(branchEndStopId(['a', 'listed', 'named-far', '764914'], 'listed', ctx({ names: ['a', 'listed', 'named-far'] }))).toBe('named-far');
  });

  it('with no named stop past the listed end, the end stays as today', () => {
    expect(branchEndStopId(['a', 'listed', 'x1', 'x2'], 'listed', ctx({ names: ['a', 'listed'] }))).toBeUndefined();
  });

  it('an agency\'s yard or garage end stays as today (TTC 171 to Mount Dennis Garage)', () => {
    expect(branchEndStopId(['ray', 'garage'], 'ray', ctx({ ignored: new Set(['garage']) }))).toBeUndefined();
    // Other agencies' rows are untouched by the list.
    expect(branchEndStopId(['ray', 'garage'], 'ray', ctx())).toBe('garage');
  });

  it('a row with fewer than two trip stops has no end', () => {
    expect(branchEndStopId(['a'], 'a', ctx())).toBeUndefined();
  });

  // CIV-2889 attempt 4: the end is the trip's own last stop, so an arrival-only terminal (MBTA inbound to South Station,
  // which the drawn stops left out, so Back Bay was named) is the end, and a trip's first stop never is (Metrolink).
  it('MBTA Providence inbound ends at South Station, not Back Bay', () => {
    expect(branchEndStopId(['providence', 'canton-jct', 'back-bay', 'south-station'], 'canton-jct', ctx())).toBe('south-station');
  });

  it('never names a stop before stopOrder\'s end (Metrolink SB to L.A. named Redlands, where its trips start)', () => {
    expect(branchEndStopId(['redlands', 'san-bernardino', 'la-union'], 'la-union', ctx())).toBeUndefined();
  });

  it('keeps today\'s end when stopOrder\'s end is not on the trip', () => {
    expect(branchEndStopId(['a', 'b', 'c'], 'elsewhere', ctx())).toBeUndefined();
  });
});

// CIV-2889 attempt 5 (manager, 2026-11-30): "keep each branch's own end stop, but drop non-stop and yard ends from the
// end-stop pick". Attempt 4 named these as ends.
describe('a yard, garage or non-stop end is never a branch end (attempt 5)', () => {
  const stops: Record<string, { stop_name: string; location_type?: string }> = {
    'buffer': { stop_name: 'buffer (not a stop)' },
    'cta-garage': { stop_name: '103rd Street & Stony Island Garage Terminal' },
    'campus-depot': { stop_name: 'Campus Depot' },
    'gcrta-layover': { stop_name: '8000 Katherine Blvd (Layover)' },
    'node': { stop_name: 'Junction node', location_type: '3' },
    'entrance': { stop_name: 'Main St entrance', location_type: '2' },
    'long-branch': { stop_name: 'Long Branch Loop' },
    'bay': { stop_name: 'GTC Bay 11', location_type: '4' },
  };
  const riderCtx = ctx({ isRiderEnd: id => riderEnd(stops[id]) });

  it('keeps today\'s end where the trip ends at a buffer, garage, depot or layover', () => {
    for (const end of ['buffer', 'cta-garage', 'campus-depot', 'gcrta-layover']) {
      expect(branchEndStopId(['a', 'listed', end], 'listed', riderCtx)).toBeUndefined();
    }
  });

  it('keeps today\'s end where the trip ends at an entrance or generic node', () => {
    expect(branchEndStopId(['a', 'listed', 'node'], 'listed', riderCtx)).toBeUndefined();
    expect(branchEndStopId(['a', 'listed', 'entrance'], 'listed', riderCtx)).toBeUndefined();
  });

  it('still ends TTC 501 at Long Branch Loop, and a boarding-area end counts', () => {
    expect(branchEndStopId(['neville', 'listed', 'long-branch'], 'listed', riderCtx)).toBe('long-branch');
    expect(branchEndStopId(['a', 'listed', 'bay'], 'listed', riderCtx)).toBe('bay');
  });

  it('a missing stop is not a rider end', () => {
    expect(riderEnd(undefined)).toBe(false);
  });

  it('a trip ends for riders at its last stop they can get off at (drop_off_type 1 run-in to a yard)', () => {
    expect(tripRiderStops([{ stop_id: 'a' }, { stop_id: 'b', drop_off_type: '0' }, { stop_id: 'yard', drop_off_type: '1' }])).toEqual(['a', 'b']);
    expect(tripRiderStops([{ stop_id: 'a', drop_off_type: '1' }, { stop_id: 'b' }])).toEqual(['a', 'b']);
  });
});

describe('the trip a row\'s end is read from (#1719, CIV-2889)', () => {
  const station = (id: string) => id;
  it('takes the longest trip ending where most trips end', () => {
    expect(rowEndTrip([['a', 'b', 'x'], ['a', 'b', 'c', 'x'], ['a', 'y']], station)).toEqual(['a', 'b', 'c', 'x']);
  });
  it('has no trip with fewer than two stops', () => {
    expect(rowEndTrip([['a'], []], station)).toBeNull();
  });
});
