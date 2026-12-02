import type { GtfsData } from '../../types/gtfs.js';

/**
 * CIV-3799 (#2102): a trip headsign that differs from another of its route and direction only by letter case is the same
 * destination (Eco-Transit VAL "GYPSUM" and "Gypsum", Dayton 1 "Drexel" and "DREXEL"), so every trip takes the commoner
 * spelling and the trips form one pattern, not two rows with the same words. A tie keeps the spelling that sorts first.
 */
export function unifyHeadsignCase(gtfs: GtfsData): { gtfs: GtfsData; renamed: number; groups: number } {
  const trips = gtfs.trips ?? [];
  const counts = new Map<string, Map<string, number>>();
  const keyOf = (t: { route_id: string; direction_id?: unknown; trip_headsign?: string }) =>
    `${t.route_id}\u0000${t.direction_id ?? ''}\u0000${(t.trip_headsign ?? '').trim().toLowerCase()}`;
  for (const t of trips) {
    const h = t.trip_headsign?.trim();
    if (!h) continue;
    const k = keyOf(t);
    const m = counts.get(k) ?? counts.set(k, new Map()).get(k)!;
    m.set(h, (m.get(h) ?? 0) + 1);
  }
  const pick = new Map<string, string>();
  for (const [k, m] of counts) {
    if (m.size < 2) continue;
    pick.set(k, [...m.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))[0][0]);
  }
  if (pick.size === 0) return { gtfs, renamed: 0, groups: 0 };
  let renamed = 0;
  const out = trips.map(t => {
    const h = t.trip_headsign?.trim();
    const want = h ? pick.get(keyOf(t)) : undefined;
    if (!want || want === h) return t;
    renamed++;
    return { ...t, trip_headsign: want };
  });
  return { gtfs: { ...gtfs, trips: out }, renamed, groups: pick.size };
}
