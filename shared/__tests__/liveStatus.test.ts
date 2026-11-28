import { describe, expect, it } from 'vitest';
import { liveAgencyStatus, newestReportSec, worstLiveStatus } from '../liveStatus';
import { LIVE_FEED_PACE_SEC, LIVE_POLL_SEC, LIVE_RECORDER_DEFAULT_PACE_SEC, LIVE_STALE_PACES, livePaceSec } from '../rules/live';

describe('Live status (CIV-2084)', () => {
  it('is live within twice the agency pace, delayed past it, unavailable with no positions or a failed poll', () => {
    const now = 10_000;
    const limit = LIVE_STALE_PACES * livePaceSec('hamilton');
    expect(liveAgencyStatus({ slug: 'hamilton', newestSec: now - limit, failed: false }, now)).toBe('live');
    expect(liveAgencyStatus({ slug: 'hamilton', newestSec: now - limit - 1, failed: false }, now)).toBe('delayed');
    expect(liveAgencyStatus({ slug: 'hamilton', newestSec: null, failed: false }, now)).toBe('unavailable');
    expect(liveAgencyStatus({ slug: 'hamilton', newestSec: now, failed: true }, now)).toBe('unavailable');
  });

  it('reads the pace from the shared table, the recorder default where unmeasured (CIV-306)', () => {
    expect(livePaceSec('ttc')).toBe(LIVE_FEED_PACE_SEC.ttc);
    expect(livePaceSec('nowhere')).toBe(LIVE_RECORDER_DEFAULT_PACE_SEC);
    // CIV-306 (Ryan, 2026-11-28, "1"): the recorder's fallback and Kingston/MBTA are 30 s; the map still polls every 15 s.
    expect(LIVE_RECORDER_DEFAULT_PACE_SEC).toBe(30);
    expect([livePaceSec('kingston'), livePaceSec('mbta')]).toEqual([30, 30]);
    expect(LIVE_POLL_SEC).toBe(15);
  });

  it('shows the worst state in view, and finds the newest report', () => {
    expect(worstLiveStatus(['live', 'delayed', 'live'])).toBe('delayed');
    expect(worstLiveStatus(['live', 'unavailable', 'delayed'])).toBe('unavailable');
    expect(worstLiveStatus([])).toBeNull();
    expect(newestReportSec([{ tsEpoch: 5 }, { tsEpoch: null }, { tsEpoch: 9 }])).toBe(9);
    expect(newestReportSec([])).toBeNull();
  });
});
