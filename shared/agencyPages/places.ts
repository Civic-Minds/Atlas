import { AREA_INDEX } from '../areaIndex';
import { areaRegionName, areaRegionTitle } from '../areaRegions';
import { areaPagePath } from '../pagePaths';
import { andOthers, joinList } from '../overflowText';
import type { AgencyPageSummary, AreaRef, IntroPlace } from './types';

/** How many places an agency page's intro names before "and others" (CIV-3743: a count of names). */
const PLACES_NAMED = 3;

/** True when the agency's bounding box covers most of the area's in both directions (GO across the Toronto area). */
export function agencySpansArea(agencyBbox: readonly number[] | undefined, areaBbox: readonly number[] | undefined): boolean {
  if (!agencyBbox || !areaBbox) return false;
  const overlap = (a0: number, a1: number, b0: number, b1: number) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)) / (b1 - b0 || 1);
  return overlap(agencyBbox[0], agencyBbox[2], areaBbox[0], areaBbox[2]) >= 0.6 && overlap(agencyBbox[1], agencyBbox[3], areaBbox[1], areaBbox[3]) >= 0.6;
}

/** The first three connecting agencies by name and how many more there are. */
export function connectionNames<T>(connections: readonly T[], named = 3): { named: T[]; others: number } {
  return { named: connections.slice(0, named), others: Math.max(0, connections.length - named) };
}

/** The literal the intro sentence puts before the connecting agencies (the page splits on it to link the names). */
export const CONNECTS_WITH = ' and connects with ';
/** The literal before a member's parent agency in its intro (CIV-1277); the page splits on it to link the parent. */
export const PART_OF = ', part of ';

/** "A", "A and B", "A, B and C", "A, B, C and 4 other agencies": the first three named, the rest counted (#1283: places count "other areas"). */
export function namesList(names: readonly string[], named = 3, singular = 'agency', pluralForm = 'agencies'): string {
  if (names.length <= named) return joinList(names);
  const rest = names.length - named;
  return `${names.slice(0, named).join(', ')} ${andOthers(rest, singular, pluralForm)}`;
}

/** The noun the intro's place list counts its overflow in: "and 2 other areas". */
export const PLACE_OTHERS: readonly [string, string] = ['area', 'areas'];

type PlaceRoute = { areas?: string[]; regions?: string[] };

/**
 * Every place an agency serves, worked out from where its routes stop (#1283), with the routes counted there:
 * the paged areas (CIV-274 `areas` tags) and the states and provinces (`regions` tags), each a route stopping at two
 * places inside its official boundary, most routes first. A route with no state or province tag counts in the
 * agency's home one. The one rule for the intro's place list, the area pages' and state pages' members and the
 * structured data; the breadcrumb keeps the agency's home place.
 */
export function agencyPlaces<R extends PlaceRoute>(a: { region?: string; routes: readonly R[] }): {
  areas: Array<{ slug: string; routes: R[] }>;
  regions: Array<{ name: string; routes: R[] }>;
} {
  const areas = new Map<string, R[]>();
  const regions = new Map<string, R[]>();
  for (const r of a.routes) {
    for (const slug of r.areas ?? []) (areas.get(slug) ?? areas.set(slug, []).get(slug)!).push(r);
    const own = r.regions?.length ? r.regions : a.region ? [a.region] : [];
    for (const name of own) (regions.get(name) ?? regions.set(name, []).get(name)!).push(r);
  }
  const ranked = <K extends string>(m: Map<string, R[]>, key: K) => [...m]
    .sort((x, y) => y[1].length - x[1].length || x[0].localeCompare(y[0]))
    .map(([k, routes]) => ({ [key]: k, routes }) as { [P in K]: string } & { routes: R[] });
  return { areas: ranked(areas, 'slug'), regions: ranked(regions, 'name') };
}

/**
 * What the intro says after "operates N routes in" (#1283, Ryan's narrow rule): the areas its routes stop in when
 * there are two or more, or its one area when it crosses a state or province line or is its own area and it spans most
 * of it; otherwise its city. Up to three are named, then "and N other areas", as "connects with" counts agencies.
 */
export function agencyIntroPlace(
  a: Pick<AgencyPageSummary, 'city' | 'region' | 'routes' | 'bbox'>,
  homeArea?: AreaRef,
  /** Areas that have a page (areaPageStatus); the others are named without a link. Default: every paged area config. */
  pages?: ReadonlySet<string>,
): { all: IntroPlace[]; named: IntroPlace[]; others: number; text: string; short: string } {
  const places = agencyPlaces(a);
  const tagged = places.areas.flatMap(({ slug }) => {
    const entry = AREA_INDEX[slug];
    return entry?.page ? [{ slug, name: entry.name ?? slug, bbox: entry.bbox }] : [];
  });
  // "Spans" is judged on the agency's own area only (GO across the Toronto area), which counts even when no route is
  // tagged there (Washington State Ferries in Kitsap County); a neighbouring area one route reaches never names the agency.
  const home = homeArea ? { ...homeArea, bbox: homeArea.bbox ?? AREA_INDEX[homeArea.slug]?.bbox } : undefined;
  const spansHome = !!home && agencySpansArea(a.bbox, home.bbox);
  const areas: AreaRef[] = spansHome && !tagged.some(x => x.slug === home!.slug) ? [...tagged, home!] : tagged;
  const useAreas = areas.length >= 2 || (areas.length === 1 && ((spansHome && areas[0].slug === home!.slug) || places.regions.length >= 2));
  const all: IntroPlace[] = useAreas ? areas.map(x => ({ name: areaRegionName(x), ...(!pages || pages.has(x.slug) ? { href: areaPagePath(x.slug) } : {}), title: areaRegionTitle(x) })) : [{ name: a.city }];
  const names = all.map(p => p.name);
  const named = all.slice(0, PLACES_NAMED);
  return { all, named, others: all.length - named.length, text: namesList(names, PLACES_NAMED, ...PLACE_OTHERS), short: namesList(names, 1, ...PLACE_OTHERS) };
}
