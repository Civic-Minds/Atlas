import { describe, expect, it } from 'vitest';
import { buildCurrentRoute } from '../../../../../shared/routeCardRoute';
import { splitRouteKey } from '../../../../../shared/routeKey';
import { cardAgencySlug } from '../cardAgency';

// CIV-4143: the route card's name, report, agency click and running times read cardAgencySlug, the route data's own slug.
// The slug the card was opened under (the route key's) never differed from it (0 of 791,555 card states, CIV-4111 count);
// this pins the two equal, so reading one slug changes nothing on screen.
const feature = (agencySlug: string) => ({
  type: 'Feature', geometry: { type: 'LineString', coordinates: [[0, 0], [1, 1]] },
  properties: {
    // A feature's own agencySlug property is ignored: the layer it sits in names the agency.
    routeId: '67', agencySlug, day: 'Weekday', directionId: 0, routeShortName: '67', routeLongName: null, headsign: 'North',
    tier: 'infrequent', headway: 37, headwayByPeriod: { evening: 37 }, departuresByHour: { 19: 2 }, departuresInDay: 30,
  },
}) as unknown as GeoJSON.Feature;

const layers = {
  mbta: { type: 'FeatureCollection', features: [feature('stale-slug')] },
  ttc: { type: 'FeatureCollection', features: [feature('mbta')] },
} as Record<string, GeoJSON.FeatureCollection>;

describe('route card agency slug (CIV-4143)', () => {
  for (const key of ['mbta::67', 'ttc::67']) {
    it(`${key}: the route data's slug equals the route key's`, () => {
      const route = buildCurrentRoute(key, layers, 'Weekday', 'evening')!;
      const routeSlug = splitRouteKey(key).agencySlug;
      expect(route.agencySlug).toBe(routeSlug);
      expect(cardAgencySlug(route, routeSlug)).toBe(routeSlug);
    });
  }
});
