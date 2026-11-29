/**
 * CIV-3188: which analysis file answers a route. The cloud build names each file by the live feed's route_id
 * (`yrt-601-segments.json`, `hamilton-5780-segments.json`: scripts/liveArchiveAnalysis.ts), while the map and Studio ask
 * by the route number riders know ("blue", "1"). A route asked by its number finds its route_ids through the agency's
 * route file (routeNames, the same names live-vehicles gives each vehicle). Where one number has several route_ids
 * with files (YRT Viva Blue: 601 and 60102), the file with the most observations answers. Only names found in the
 * listing are returned, never the request's text.
 */
import type { RouteName } from './routeNames.js';

export interface SegmentsFiles {
  list(): Promise<string[]>;
  read(name: string): Promise<string | null>;
}

const fileOf = (slug: string, route: string) => `${slug}-${route}-segments.json`;

function observationCount(raw: string | null): number {
  if (raw == null) return -1;
  try {
    const o = (JSON.parse(raw) as { observations?: unknown }).observations;
    return typeof o === 'number' ? o : Array.isArray(o) ? o.length : 0;
  } catch {
    return -1;
  }
}

export async function listedSegmentsFile(
  files: SegmentsFiles,
  agency: string,
  route: string,
  names: () => Promise<ReadonlyMap<string, RouteName>>,
): Promise<string | null> {
  const slug = agency.toLowerCase();
  const listed = new Set(await files.list());
  const exact = fileOf(slug, route);
  if (listed.has(exact)) return exact;
  const want = route.toLowerCase();
  const candidates = [...(await names())]
    .filter(([, n]) => n.shortName.toLowerCase() === want)
    .map(([id]) => fileOf(slug, id))
    .filter(f => listed.has(f))
    .sort();
  if (candidates.length <= 1) return candidates[0] ?? null;
  const counts = await Promise.all(candidates.map(async f => observationCount(await files.read(f))));
  let best = 0;
  for (let i = 1; i < candidates.length; i++) if (counts[i] > counts[best]) best = i;
  return counts[best] < 0 ? null : candidates[best];
}
