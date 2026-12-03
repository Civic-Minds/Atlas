import { describe, expect, it } from 'vitest';
import { FALLBACK_GREY } from '../../shared/rules/colours';
import { OTHER_PATTERNS_LABEL, patternChartsFor } from './servicePatterns';

// CIV-3754: a GO KI-like line. Westbound (dir 0) every pattern leaves Union; eastbound (dir 1) every pattern ends there.
const west = {
  p: [
    { f: 'Union', t: 'Bramalea', r: 0, n: { 8: 2 }, m: { 8: 35 } },
    { f: 'Union', t: 'Kitchener', r: 1, n: { 8: 1 }, m: { 8: 120 } },
    { f: 'Union', t: 'Georgetown', r: 2, n: { 8: 1 }, m: { 8: 60 } },
  ],
  s: { 8: [[0, 35], [2, 25], [1, 60]] as [number, number][] },
};
const east = {
  p: [
    { f: 'Bramalea', t: 'Union', r: 0, n: { 8: 2 }, m: { 8: 35 } },
    { f: 'Kitchener', t: 'Union', r: 1, n: { 8: 1 }, m: { 8: 120 } },
  ],
  s: { 8: [[0, 35], [1, 85]] as [number, number][] },
};
const published = { 'ki::0::Weekday': west, 'ki::1::Weekday': east };

describe('pattern charts for the full-day view (CIV-3754)', () => {
  it('stacks and names each pattern outward from the first station, legend in the same order', () => {
    const c = patternChartsFor(published, ['ki'], 0, 'Weekday')!;
    expect(c.stackedByHour[8].map(s => s.label)).toEqual(['to Bramalea', 'to Georgetown', 'to Kitchener']);
    expect(c.freqLegend.map(l => l.label)).toEqual(['to Bramalea', 'to Georgetown', 'to Kitchener']);
    expect(c.byHour[8]).toBe(15);
    expect(c.tripStack[8].map(p => [p.label, p.minutes])).toEqual([
      ['Between Union and Bramalea', 35], ['Between Bramalea and Georgetown', 25], ['Between Georgetown and Kitchener', 60],
    ]);
    expect(c.tripTime.byHour[8]).toBe(120);
    expect(c.tripLegend.map(l => l.label)).toEqual(['Between Union and Bramalea', 'Between Bramalea and Georgetown', 'Between Georgetown and Kitchener']);
  });

  it('reads "from" toward the shared terminal and still runs outward from the first station', () => {
    const c = patternChartsFor(published, ['ki'], 1, 'Weekday')!;
    expect(c.freqLegend.map(l => l.label)).toEqual(['from Kitchener', 'from Bramalea']);
    expect(c.stackedByHour[8].map(s => s.label)).toEqual(['from Kitchener', 'from Bramalea']);
    expect(c.tripStack[8].map(p => p.label)).toEqual(['Between Kitchener and Bramalea', 'Between Bramalea and Union']);
  });

  it('cases stop names the feed sent in capitals, as the card does (OC Transpo 40)', () => {
    const oc = {
      p: [
        { f: 'ST-LAURENT', t: 'GREENBORO', r: 0, n: { 8: 2 }, m: { 8: 40 } },
        { f: 'ST-LAURENT', t: 'ELMVALE', r: 1, n: { 8: 2 }, m: { 8: 10 } },
      ],
      s: { 8: [[1, 10], [0, 30]] as [number, number][] },
    };
    const c = patternChartsFor({ 'oc::0::Weekday': oc }, ['oc'], 0, 'Weekday')!;
    expect(c.freqLegend.map(l => l.label)).toEqual(['to Elmvale', 'to Greenboro']);
    expect(c.tripLegend.map(l => l.label)).toEqual(['Between St-Laurent and Elmvale', 'Between Elmvale and Greenboro']);
  });

  it('greys every pattern past the fourth under one label, and gives nothing for one pattern', () => {
    const many = {
      p: [0, 1, 2, 3, 4, 5].map(r => ({ f: 'A', t: `T${r}`, r, n: { 8: 1 }, m: { 8: 10 + r } })),
      s: {},
    };
    const c = patternChartsFor({ 'x::0::Weekday': many }, ['x'], 0, 'Weekday')!;
    const other = c.freqLegend.filter(l => l.label === OTHER_PATTERNS_LABEL);
    expect(other).toEqual([{ label: OTHER_PATTERNS_LABEL, color: FALLBACK_GREY }]);
    expect(c.freqLegend).toHaveLength(5);
    expect(patternChartsFor({ 'x::0::Weekday': { p: [west.p[0]], s: {} } }, ['x'], 0, 'Weekday')).toBeNull();
    expect(patternChartsFor(undefined, ['x'], 0, 'Weekday')).toBeNull();
  });
});
