import { describe, expect, it } from 'vitest';
import { NEW_FILE_CAP, compareLineCounts, lowerBaseline } from './lineGuardLogic.mjs';

describe('compareLineCounts', () => {
  const big = NEW_FILE_CAP + 100;
  const listed = { 'src/a.ts': big, 'src/b.ts': 50, 'src/gone.ts': 10 };

  it('passes when nothing grew', () => {
    const r = compareLineCounts({ 'src/a.ts': big, 'src/b.ts': 50, 'src/gone.ts': 10 }, listed);
    expect([r.grew, r.tooBig, r.shrank, r.gone]).toEqual([[], [], [], []]);
  });

  it('flags a file already over the cap that grew by one line', () => {
    expect(compareLineCounts({ 'src/a.ts': big + 1, 'src/b.ts': 50, 'src/gone.ts': 10 }, listed).grew)
      .toEqual([{ file: 'src/a.ts', now: big + 1, was: big }]);
  });

  it('lets a file under the cap grow up to the cap, not past it', () => {
    expect(compareLineCounts({ 'src/a.ts': big, 'src/b.ts': NEW_FILE_CAP }, listed).tooBig).toEqual([]);
    expect(compareLineCounts({ 'src/a.ts': big, 'src/b.ts': NEW_FILE_CAP + 1 }, listed).tooBig)
      .toEqual([{ file: 'src/b.ts', now: NEW_FILE_CAP + 1 }]);
  });

  it('reports shrunk and deleted files without failing them', () => {
    const r = compareLineCounts({ 'src/a.ts': big - 10, 'src/b.ts': 50 }, listed);
    expect(r.shrank).toEqual([{ file: 'src/a.ts', now: big - 10, was: big }]);
    expect(r.gone).toEqual(['src/gone.ts']);
    expect(r.grew).toEqual([]);
  });

  it('caps a new file at the shared limit', () => {
    const r = compareLineCounts({ ...listed, 'src/new.ts': NEW_FILE_CAP, 'src/big.ts': NEW_FILE_CAP + 1 }, listed);
    expect(r.tooBig).toEqual([{ file: 'src/big.ts', now: NEW_FILE_CAP + 1 }]);
  });
});

describe('lowerBaseline', () => {
  it('lowers counts, drops deleted files, never raises or adds', () => {
    const out = lowerBaseline({ 'src/a.ts': 120, 'src/b.ts': 40, 'src/new.ts': 5 }, { 'src/a.ts': 100, 'src/b.ts': 50, 'src/gone.ts': 10 });
    expect(out).toEqual({ 'src/a.ts': 100, 'src/b.ts': 40 });
  });
});
