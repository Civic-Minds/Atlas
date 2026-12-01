/**
 * Local-only part of the Atlas Studio MCP server (CIV-1840): the index build (writes next to the route files). The
 * hosted server never imports this module; the tools in atlasData.ts are pure. CIV-3633: the schedule-zip twins of
 * trip_time, combined_frequency and stop_frequency are retired; both servers answer them from tripData.ts only.
 */
import { PERIOD_KEYS } from '../../shared/config';
import { DAY_TYPES } from '../../shared/rules/days';
import { countryForRegion } from '../../shared/regionCountry';
import type { IndexedAgency } from '../../shared/mcpStore';
import { writeIndexFile } from './diskStore';
import { RAIL_MODE_LABELS, availableAgencies, currentStore, forget, periodFigure, routesOn } from './atlasData';

/** Build the index from every available route file, with the same functions route_frequency uses. Takes a few minutes. Local only: it writes next to the route files. */
export async function buildIndex(onProgress?: (done: number, total: number) => void): Promise<IndexedAgency[]> {
  const list = await availableAgencies();
  const meta = await currentStore().meta();
  const out: IndexedAgency[] = [];
  for (const [i, a] of list.entries()) {
    const days: IndexedAgency['days'] = {};
    for (const d of DAY_TYPES) {
      const routes = await routesOn(a, d);
      if (routes.length) days[d] = routes.map(r => {
        // CIV-2014: ranking counts by the map filter's reading, as routes_at_frequency does.
        const readings = PERIOD_KEYS.map(k => [k, periodFigure(r, k).filter!] as const);
        const breaks = Object.fromEntries(readings.filter(([, f]) => f.breaks).map(([k, f]) => [k, f.breaks]));
        return { route: r.name, name: r.longName, mode: r.mode, wait: Object.fromEntries(readings.map(([k, f]) => [k, f.wait])), ...(Object.keys(breaks).length ? { breaks } : {}) };
      });
    }
    const railRoutes = (await routesOn(a, 'Weekday')).filter(r => RAIL_MODE_LABELS.has(r.mode)).length;
    out.push({ slug: a.slug, name: a.name, region: a.region ?? null, country: countryForRegion(a.region), partOf: meta.get(a.slug)?.parentAgency ?? null, railRoutes, days });
    forget(a.slug); // one agency in memory at a time
    onProgress?.(i + 1, list.length);
  }
  writeIndexFile(out);
  return out;
}
