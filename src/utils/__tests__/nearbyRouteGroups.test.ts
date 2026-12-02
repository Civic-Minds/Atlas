import { describe, expect, it } from 'vitest';
import { nearbyRouteGroupId } from '../nearbyRouteGroups';

describe('nearbyRouteGroupId (#2075)', () => {
  it('groups one route split into a route_id per direction (Laval STL)', () => {
    const ids = new Set(['OCTO2612E', 'OCTO2612O']);
    expect(nearbyRouteGroupId('OCTO2612E', ids)).toBe('OCTO2612');
    expect(nearbyRouteGroupId('OCTO2612O', ids)).toBe('OCTO2612');
    const ns = new Set(['OCTO26151N', 'OCTO26151S']);
    expect(nearbyRouteGroupId('OCTO26151N', ns)).toBe(nearbyRouteGroupId('OCTO26151S', ns));
  });

  it('keeps different routes that share a number apart', () => {
    const stLouis = new Set(['19943', '19986']);
    expect(nearbyRouteGroupId('19943', stLouis)).toBe('19943');
    expect(nearbyRouteGroupId('19986', stLouis)).toBe('19986');
    const airTrain = new Set(['2877', '2878', '2879']);
    expect(new Set([...airTrain].map(id => nearbyRouteGroupId(id, airTrain))).size).toBe(3);
    const mtd = new Set(['GREEN', 'GREENHOPPER', 'GREEN ALT']);
    expect(new Set([...mtd].map(id => nearbyRouteGroupId(id, mtd))).size).toBe(3);
  });

  it('needs opposite directions on the same base, two ids only', () => {
    expect(nearbyRouteGroupId('6A', new Set(['6A', '6AW']))).toBe('6A');
    expect(nearbyRouteGroupId('6AW', new Set(['6A', '6AW']))).toBe('6AW');
    expect(nearbyRouteGroupId('12E', new Set(['12E', '12N']))).toBe('12E');
    expect(nearbyRouteGroupId('12E', new Set(['12E', '13O']))).toBe('12E');
    expect(nearbyRouteGroupId('12E', new Set(['12E', '12O', '12N']))).toBe('12E');
    expect(nearbyRouteGroupId('12E', new Set(['12E']))).toBe('12E');
  });
});
