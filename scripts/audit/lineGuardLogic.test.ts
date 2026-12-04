import { describe, expect, it } from 'vitest';
import { NEW_FILE_CAP, compareLineCounts, lowerBaseline } from './lineGuardLogic.mjs';

describe('compareLineCounts', () => {
  const listed = { 'src/a.ts': 100, 'src/b.ts': 50, 'src/gone.ts': 10 };

  it('passes when nothing grew', () => {
    const r = compareLineCounts({ 'src/a.ts': 100, 'src/b.ts': 50, 'src/gone.ts': 10 }, listed);
    expect([r.grew, r.tooBig, r.shrank, r.gone]).toEqual([[], [], [], []]);
  });

  it('flags a listed file that grew by one line', () => {
    expect(compareLineCounts({ 'src/a.ts': 101, 'src/b.ts': 50, 'src/gone.ts': 10 }, listed).grew)
      .toEqual([{ file: 'src/a.ts', now: 101, was: 100 }]);
  });

  it('reports shrunk and deleted files without failing them', () => {
    const r = compareLineCounts({ 'src/a.ts': 90, 'src/b.ts': 50 }, listed);
    expect(r.shrank).toEqual([{ file: 'src/a.ts', now: 90, was: 100 }]);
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
