import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { type DirectionTrip } from '../tripSets';
import { stampStretchShadow } from '../tripSetShadow';
import { directionStretches } from '../stretchDirections';
import { endTailKeys, type EndTailRow } from '../endTailRows';

const every = (from: number, to: number, step: number) => { const out: number[] = []; for (let m = from; m <= to; m += step) out.push(m); return out; };

/**
 * CIV-3804: NYCT A southbound. A row stands for the longest tail its stops cover; Lefferts trains also run a longer
 * section past the trunk, so the Lefferts row stood for that section and its own branch got no row. Only a
 * direction-day an agency names in endTailRows changes; every other direction keeps the longest tail.
 */
describe('endTailRows (CIV-3804): a named direction-day\'s rows stand for the tail they end on', () => {
  const coords = new Map<string, [number, number]>();
  const trunk = Array.from({ length: 10 }, (_, i) => `t${i}`);
  const shared = Array.from({ length: 9 }, (_, i) => `x${i}`);
  const own = Array.from({ length: 5 }, (_, i) => `y${i}`);
  const other = Array.from({ length: 5 }, (_, i) => `z${i}`);
  trunk.forEach((id, i) => coords.set(id, [43.6 + i * 0.01, -79.4]));
  shared.forEach((id, i) => coords.set(id, [43.7 + (i + 1) * 0.01, -79.4]));
  own.forEach((id, i) => coords.set(id, [43.8 + (i + 1) * 0.01, -79.36]));
  other.forEach((id, i) => coords.set(id, [43.8 + (i + 1) * 0.01, -79.44]));
  const stamp = (keys?: Set<string>) => {
    const trips: DirectionTrip[] = [];
    const add = (prefix: string, stops: string[], starts: number[]) => {
      for (const m of starts) trips.push({ tripId: `${prefix}${m}`, visits: stops.map((stopId, i) => ({ stopId, minutes: m + i })) });
    };
    add('a', trunk, every(360, 1320, 10));
    add('b', [...trunk, ...shared, ...own], every(362, 1320, 20));
    add('c', [...trunk, ...shared, ...other], every(372, 1320, 20));
    const d = directionStretches('A::1', trips, id => coords.get(id));
    const rows = [
      { properties: { dirId: '1', stopOrder: [...trunk, ...shared, ...own] } as Record<string, unknown> },
      { properties: { dirId: '1', stopOrder: [...trunk, ...shared, ...other] } as Record<string, unknown> },
    ];
    stampStretchShadow(rows, new Map([['A::1::Weekday', d]]), f => ({ group: 'A', dirId: f.properties.dirId as string, day: 'Weekday' }), f => f.properties.stopOrder as string[], undefined, undefined, undefined, keys);
    return { d, rows: rows.map(r => r.properties) };
  };
  const tailWith = (d: ReturnType<typeof stamp>['d'], stop: string) => d.tails.findIndex(t => t.stops.includes(stop));

  it('the fixture has the A\'s shape: a longer tail both rows cover, and a tail each row ends on', () => {
    const { d } = stamp();
    const sharedTail = tailWith(d, 'x3');
    expect(sharedTail).toBeGreaterThanOrEqual(0);
    expect(tailWith(d, 'y1')).not.toBe(sharedTail);
    expect(d.tails[sharedTail].stops.length).toBeGreaterThan(d.tails[tailWith(d, 'y1')].stops.length);
  });

  it('not named: both rows stand for the longest tail (today\'s rule, unchanged)', () => {
    const { d, rows } = stamp();
    expect(rows.map(p => p.stretchIndex)).toEqual([tailWith(d, 'x3'), tailWith(d, 'x3')]);
  });

  it('named: each row stands for the tail it ends on', () => {
    const { d, rows } = stamp(endTailKeys([{ routeShortName: 'A', directionId: 1, day: 'Weekday', reason: 'test' }]));
    expect(rows.map(p => p.stretchRole)).toEqual(['tail', 'tail']);
    expect(rows.map(p => p.stretchIndex)).toEqual([tailWith(d, 'y1'), tailWith(d, 'z1')]);
  });

  it('a key for another direction or day changes nothing', () => {
    const { rows: base } = stamp();
    const { rows } = stamp(endTailKeys([{ routeShortName: 'A', directionId: 0, day: 'Weekday', reason: 'x' }, { routeShortName: 'A', directionId: 1, day: 'Saturday', reason: 'x' }]));
    expect(rows).toEqual(base);
  });

  it('NYCT names only the A southbound on weekdays (agency-only: the shared rule changed 51 routes)', () => {
    const config = JSON.parse(readFileSync(new URL('../../config/agencies/nyct-subway.json', import.meta.url), 'utf8')) as { endTailRows?: EndTailRow[] };
    expect([...endTailKeys(config.endTailRows)]).toEqual(['A::1::Weekday']);
  });
});
