/**
 * CIV-1069's card-row sweep: the rules and the sweep are in ./cardRowSweep.ts. Each fixture is its own test and
 * snapshot; a new case changes that fixture's snapshot. One file, so its fixtures run one at a time: CIV-3020's four
 * parallel parts competed with each other for CPU under the full suite and single fixtures timed out at 120s.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { fixtureNames, sweepFixture } from './cardRowSweep.js';

describe('card rows read their value, gap and words from the same trips (CIV-1069)', () => {
  beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); });
  afterAll(() => { vi.useRealTimers(); });

  it.each(fixtureNames)('%s: no number from fewer than 3 own departures, and no plain number beside a gap of half the period or more', async name => {
    expect(await sweepFixture(name)).toMatchSnapshot();
  }, 120_000);
});
