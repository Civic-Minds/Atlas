import { describe, expect, it } from 'vitest';
import { reprocessArchivePick, restoreArchiveOrder } from '../archivePick';

// CIV-4870: the reprocess pick and the restore order, each written once (archivePick.ts).
describe('archive picks (CIV-4870)', () => {
  const at = (d: string) => new Date(`${d}T12:00:00Z`);
  it('reprocess: no archive is null, one zip is that zip', async () => {
    const none = async () => null;
    expect(await reprocessArchivePick([], {}, '20261209', none)).toBeNull();
    expect(await reprocessArchivePick([{ key: 'gtfs/archive/x/20270101-a.zip', lastModified: at('2026-12-01') }], {}, '20261209', none))
      .toEqual({ key: 'gtfs/archive/x/20270101-a.zip', reason: 'only archived zip', uploaded: '20261201' });
  });
  it('restore: the latest service end wins, then feed_version, then key', () => {
    const c = (key: string, expiry: string | null, version: string | null) => ({ key, info: { expiry, version } });
    const sorted = [c('b', '20270101', '2'), c('a', '20270301', '1'), c('c', '20270101', '3'), c('d', null, '9')].sort(restoreArchiveOrder);
    expect(sorted.map(x => x.key)).toEqual(['d', 'b', 'c', 'a']);
  });
});
