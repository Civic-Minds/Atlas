import { describe, expect, it } from 'vitest';
import { findLiveRouteRow, liveRouteNumber } from '../liveAgency';
import { routeLabels } from '../../src/utils/format';

/**
 * Studio Live's route title read "blue", not "Viva Blue" (CIV-3292's label), when the address named the route by the number
 * riders know: the rows are keyed by the feed's route_id (601), so no row was found and the title had no long name.
 */
const ROWS = [
  { route: '601', shortName: 'blue', label: 'Viva Blue', longName: 'VIVA BLUE', mode: 3 },
  { route: '605', shortName: 'orange', label: 'Viva Orange', longName: 'VIVA ORANGE', mode: 3 },
  { route: '98', label: '98', longName: 'YONGE', mode: 3 },
];

describe('findLiveRouteRow', () => {
  it('finds a row by its key', () => {
    expect(findLiveRouteRow(ROWS, '601')?.route).toBe('601');
    expect(findLiveRouteRow(ROWS, '98')?.route).toBe('98');
  });
  it('finds a row by the number riders know', () => {
    expect(findLiveRouteRow(ROWS, 'blue')?.route).toBe('601');
  });
  it('finds none for a route it has no row for', () => {
    expect(findLiveRouteRow(ROWS, 'green')).toBeNull();
  });
  it('gives the title "Viva Blue" for an address naming "blue"', () => {
    const row = findLiveRouteRow(ROWS, 'blue')!;
    const label = routeLabels({ shortName: liveRouteNumber(row), longName: row.longName, mode: row.mode, agencyName: 'York Region Transit' });
    expect(label.text).toBe('Viva Blue');
  });
});
