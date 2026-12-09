import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { legendLayoutProblems } from '../ci/mapLegendLayoutRules';

const box = (left: number, right: number, top = 0, bottom = 10) => ({ left, right, top, bottom });
const card = box(0, 300, -10, 40);

describe('map key layout (CIV-4908, CIV-4909)', () => {
  it('passes numbers centred under their own colours inside the card', () => {
    expect(legendLayoutProblems({ card, viewportWidth: 390, steps: [box(100, 140), box(140, 220)], numbers: [{ ...box(110, 130, 12, 24), text: '≤10' }, { ...box(150, 210, 12, 24), text: 'Infrequent' }] })).toEqual([]);
  });

  it('catches a number under the next colour, one running past its colour, and a card too short', () => {
    const p = legendLayoutProblems({ card: box(0, 200, -10, 40), viewportWidth: 390, steps: [box(100, 140), box(140, 180)], numbers: [{ ...box(145, 175, 12, 24), text: '≤10' }, { ...box(130, 230, 12, 24), text: 'Infrequent' }] });
    expect(p).toContain('"≤10" is not centred under its colour');
    expect(p).toContain('"Infrequent" runs past its colour');
    expect(p).toContain('the card does not wrap the bar and the numbers');
  });

  it('guard: each colour and its number are pinned to the same grid column, and the card takes its content width', () => {
    const src = readFileSync(new URL('../../src/components/Interval/PersistentMapLegend.tsx', import.meta.url), 'utf8');
    expect(src.match(/gridColumn: i \+ 2/g)?.length).toBe(2);
    expect(src).toMatch(/data-legend-step=\{i\}/);
    expect(src).toMatch(/data-legend-number=\{i\}/);
    expect(src).toMatch(/className="w-max"/);
    expect(src).not.toMatch(/col-start-2/);
  });
});
