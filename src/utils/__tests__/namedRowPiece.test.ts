import { describe, expect, it } from 'vitest';
import type { ShapeProperties } from '../../hooks/useIntervalStats';
import { namedRowPiece } from '../../../shared/branchReadings';

/** CIV-3802: only a row the pipeline marked (stretchNamedRow) reads a piece reading by its role; every other row is left to today's card. */
describe('namedRowPiece (CIV-3802)', () => {
  const pieceReadings = { pieces: [
    { kind: 'trunk', index: 0, stopCount: 11, refStop: 'CL', periods: { midday: { t: 'reading', v: 30 } } },
    { kind: 'branch', index: 0, stopCount: 1, refStop: 'WR', periods: { midday: { t: 'reading', v: 61 } } },
    { kind: 'branch', index: 1, stopCount: 1, refStop: 'CF', periods: { midday: { t: 'limited' } } },
  ] } as unknown as ShapeProperties['pieceReadings'];
  const row = (extra: Partial<ShapeProperties>) => ({ pieceReadings, ...extra }) as ShapeProperties;

  it('a marked main row reads the trunk, a marked tail row its own branch', () => {
    expect(namedRowPiece(row({ stretchNamedRow: true, stretchRole: 'main', stretchIndex: 0 }), 'midday')).toEqual({ t: 'reading', v: 30 });
    expect(namedRowPiece(row({ stretchNamedRow: true, stretchRole: 'tail', stretchIndex: 0 }), 'midday')).toEqual({ t: 'reading', v: 61 });
    expect(namedRowPiece(row({ stretchNamedRow: true, stretchRole: 'tail', stretchIndex: 1 }), 'midday')).toEqual({ t: 'limited' });
  });

  it('an unmarked row, all-day and overnight read nothing', () => {
    expect(namedRowPiece(row({ stretchRole: 'main', stretchIndex: 0 }), 'midday')).toBeNull();
    expect(namedRowPiece(row({ stretchNamedRow: true, stretchRole: 'main', stretchIndex: 0 }), 'all')).toBeNull();
    expect(namedRowPiece(row({ stretchNamedRow: true, stretchRole: 'main', stretchIndex: 0 }), 'overnight')).toBeNull();
    expect(namedRowPiece(row({ stretchNamedRow: true, stretchRole: 'main', stretchIndex: 0 }), 'amPeak')).toBeNull();
  });
});
