import { describe, expect, it } from 'vitest';
import type { ShapeProperties } from '../../hooks/useIntervalStats';
import { originOnlyLabel, rowLabelWithOrigin, rowsShareOrigin } from '../../../shared/rowOriginLabel';
import { shortenUnderSameDestination } from '../../../shared/routeCardRows';

const row = (headsign: string, firstStop: string, routeVariant: string | null = null) =>
  ({ headsign, routeVariant, stopOrder: [firstStop, 'x', 'y'] }) as unknown as ShapeProperties;
const labels = (rows: ShapeProperties[], base: (r: ShapeProperties) => string) =>
  rows.map(r => rowLabelWithOrigin(base(r), r, rows));
const toLabel = (r: ShapeProperties) => `to ${r.headsign}`;

describe('direction row origins', () => {
  // TTC 51 Leslie, published data (2026-10-20).
  it('TTC 51 Southbound: two origins to one destination read "from A to B via C"', () => {
    const southbound = [
      row('Donlands via Laird', '1984', 'from The Donway East at Lawrence Ave East'),
      row('Donlands via Laird', '14620', 'from Leslie Station'),
    ];
    expect(labels(southbound, toLabel)).toEqual([
      'from The Donway East at Lawrence Ave East to Donlands via Laird',
      'from Leslie Station to Donlands via Laird',
    ]);
  });

  it('TTC 51 Northbound: both rows start at Leslie Station\'s stop, so no "from"', () => {
    const northbound = [row('Leslie Station via Laird', '14649'), row('Don Mills via Laird', '14649')];
    expect(rowsShareOrigin(northbound)).toBe(true);
    expect(labels(northbound, toLabel)).toEqual(['to Leslie Station via Laird', 'to Don Mills via Laird']);
  });

  it('a single-row direction never names its origin', () => {
    const only = [row('Kipling', '1', 'from Union')];
    expect(labels(only, toLabel)).toEqual(['to Kipling']);
  });

  it('three rows, two sharing an origin: every row that names an origin says "from"', () => {
    const rows = [
      row('Donlands', 'A', 'from Leslie Station'),
      row('Danforth', 'A', 'from Leslie Station'),
      row('Donlands', 'B', 'from The Donway East'),
    ];
    expect(labels(rows, toLabel)).toEqual([
      'from Leslie Station to Donlands',
      'from Leslie Station to Danforth',
      'from The Donway East to Donlands',
    ]);
  });

  it('rows sharing a first stop drop a "from" variant', () => {
    const rows = [row('Donlands', 'A', 'from Leslie Station'), row('Donlands', 'A', 'from Leslie Station Bay 2')];
    expect(labels(rows, toLabel)).toEqual(['to Donlands', 'to Donlands']);
  });

  it('a row without a named origin keeps its plain label', () => {
    const rows = [row('Donlands', 'A', 'from Leslie Station'), row('Eglinton', 'B')];
    expect(labels(rows, toLabel)).toEqual(['from Leslie Station to Donlands', 'to Eglinton']);
  });

  it('other variants keep the earlier "variant · label" form for a shared destination', () => {
    const rows = [row('Downtown', 'A', 'Express'), row('Downtown', 'B')];
    expect(labels(rows, toLabel)).toEqual(['Express · to Downtown', 'to Downtown']);
    expect(labels([row('Downtown', 'A', 'Express'), row('Airport', 'B')], toLabel)).toEqual(['to Downtown', 'to Airport']);
  });

  // CIV-3805 (#2106): GO LW eastbound's West Harbour leg goes where the main row already goes.
  it('a row from elsewhere to a place another row reads "to B" can name only its origin', () => {
    const rows = [row('Union Station GO', 'AL'), row('Union Station GO', 'WR', 'from West Harbour GO')];
    expect(labels(rows, toLabel)).toEqual(['to Union Station GO', 'from West Harbour GO to Union Station GO']);
    expect(originOnlyLabel('to Union Station GO', rows[1], rows)).toBe('from West Harbour GO');
    expect(originOnlyLabel('to Union Station GO', rows[0], rows)).toBeNull();
  });

  it('keeps "from A to B" when the other row to B names its own origin, or the label has a via', () => {
    const both = [row('Donlands', 'A', 'from Leslie Station'), row('Donlands', 'B', 'from The Donway East')];
    expect(labels(both, toLabel)).toEqual(['from Leslie Station to Donlands', 'from The Donway East to Donlands']);
    expect(both.map(r => originOnlyLabel('to Donlands', r, both))).toEqual([null, null]);
    const via = [row('Donlands via Laird', 'A'), row('Donlands via Laird', 'B', 'from The Donway East')];
    expect(labels(via, toLabel)).toEqual(['to Donlands via Laird', 'from The Donway East to Donlands via Laird']);
    expect(originOnlyLabel('to Donlands via Laird', via[1], via)).toBeNull();
  });
});


// CIV-3805, Option 1's own words: "when the row above already names where it goes". Only the row directly above counts.
describe('shortenUnderSameDestination (CIV-3805)', () => {
  const card = (label: string, originOnly?: { label: string; destination: string }) => ({ id: label, dirId: 0, feature: {} as never, label, hover: null, originOnly, display: () => ({}) as never });
  const fromA = card('from A to B', { label: 'from A', destination: 'to B' });
  const fromC = card('from C to B', { label: 'from C', destination: 'to B' });

  it('names only the origin under a row that ends with the same destination', () => {
    expect(shortenUnderSameDestination([card('to B'), fromA]).map(r => r.label)).toEqual(['to B', 'from A']);
  });

  it('keeps "from A to B" under a row going somewhere else, or at the top', () => {
    expect(shortenUnderSameDestination([card('to D'), fromA]).map(r => r.label)).toEqual(['to D', 'from A to B']);
    expect(shortenUnderSameDestination([fromA, card('to B')]).map(r => r.label)).toEqual(['from A to B', 'to B']);
  });

  it('a shortened row no longer names the destination, so the next row keeps it', () => {
    expect(shortenUnderSameDestination([card('to B'), fromA, fromC]).map(r => r.label)).toEqual(['to B', 'from A', 'from C to B']);
  });
});
