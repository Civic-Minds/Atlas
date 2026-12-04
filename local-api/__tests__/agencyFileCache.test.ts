import { describe, expect, it, vi } from 'vitest';
import { agencyFileCache } from '../agencyFileCache';

// CIV-4000: the one cache routeNames, stopPlaces and scheduleTrips share: kept 6 h, a failed read retried after 5 min.
describe('agencyFileCache', () => {
  it('reads each agency once and keeps it for 6 hours', async () => {
    const load = vi.fn(async (slug: string) => new Map([[slug, 1]]));
    const get = agencyFileCache(load, () => new Map());
    expect(await get('ttc', 0)).toEqual(new Map([['ttc', 1]]));
    await get('ttc', 6 * 3600_000 - 1);
    expect(load).toHaveBeenCalledTimes(1);
    await get('ttc', 6 * 3600_000);
    expect(load).toHaveBeenCalledTimes(2);
    await get('yrt', 0);
    expect(load).toHaveBeenCalledTimes(3);
  });

  it('gives the empty value for a failed read and tries again after 5 minutes', async () => {
    const load = vi.fn().mockRejectedValueOnce(new Error('404')).mockResolvedValue(new Map([['a', 1]]));
    const get = agencyFileCache(load, () => new Map());
    expect(await get('ttc', 0)).toEqual(new Map());
    expect(await get('ttc', 5 * 60_000 - 1)).toEqual(new Map());
    expect(await get('ttc', 5 * 60_000)).toEqual(new Map([['a', 1]]));
    expect(load).toHaveBeenCalledTimes(2);
  });
});
