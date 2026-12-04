import { describe, expect, it } from 'vitest';
import { staleAgencies, thinRecorderDays, watchDates, watchReport, STUDIO_LIVE_STALE_DAYS, STUDIO_LIVE_WATCH_HISTORY_DAYS } from '../studioLiveWatch';
import type { StudioLivePointer } from '../studioLiveRun';

const NOW = new Date('2026-12-04T10:00:00Z');
const entry = (builtAt: string) => ({ run: '1', builtAt, files: [], thisWeekGoodDays: 7, lastWeekGoodDays: 7 });

describe('CIV-3866 Studio Live watch', () => {
  it('flags a build STUDIO_LIVE_STALE_DAYS or more days old, only among the agencies given', () => {
    expect(STUDIO_LIVE_STALE_DAYS).toBe(2);
    const pointer: StudioLivePointer = { generatedAt: NOW.toISOString(), agencies: {
      fresh: entry('2026-12-04T09:50:00Z'),
      yesterday: entry('2026-12-03T09:50:00Z'),
      stuck: entry('2026-11-30T23:39:00Z'),
      paused: entry('2026-11-01T00:00:00Z'),
    } };
    expect(staleAgencies(pointer, ['fresh', 'yesterday', 'stuck', 'new'], NOW)).toEqual(['stuck']);
    expect(staleAgencies(null, ['fresh'], NOW)).toEqual([]);
  });

  it('judges yesterday against the usual day by minutes covered; a missing yesterday is thin, a brand-new recorder is not judged', () => {
    const { yesterday, dates } = watchDates(NOW);
    expect(yesterday).toBe('2026-12-03');
    expect(dates).toHaveLength(STUDIO_LIVE_WATCH_HISTORY_DAYS + 1);
    expect(dates.at(-1)).toBe(yesterday);
    const full = (overrides: Record<string, number>) => new Map(dates.map(d => [d, overrides[d] ?? 1440]));
    const minutes = new Map<string, Map<string, number>>([
      ['ok', full({})],
      ['holed', full({ [yesterday]: 1000 })],
      ['silent', new Map([...full({})].filter(([d]) => d !== yesterday))],
      ['new', new Map([[yesterday, 300]])],
    ]);
    expect(thinRecorderDays(minutes, yesterday)).toEqual(['holed', 'silent']);
  });

  it('reports counts only, and all clear when nothing is wrong', () => {
    const bad = watchReport({ stale: 1, recording: 12, thin: 0, recorders: 9, yesterday: '2026-12-03' });
    expect(bad.problem).toBe(true);
    expect(bad.body).toContain('1 of 12');
    const ok = watchReport({ stale: 0, recording: 12, thin: 0, recorders: 9, yesterday: '2026-12-03' });
    expect(ok.problem).toBe(false);
    expect(ok.body).toContain('All clear.');
  });
});
