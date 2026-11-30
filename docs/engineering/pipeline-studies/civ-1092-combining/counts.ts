// CIV-1092 step 2: read-only counts of how the three combining methods disagree on shared stretches.
// A shared stretch: 3+ consecutive stops that 2+ route numbers serve in the same order (the parked corridors rule).
// Per stretch, day and period, each method's figure at each boardable stop, then the median over the stretch's stops:
//   add   = combinedWait of each route's own reading there (how the map's shared segment and the card's Combined row add)
//   pool  = pooledReading of the merged departures (stop values, MCP combined_frequency); an uneven list gives its longest wait
//   rider = averageRiderWait of the merged departures (the parked corridors build)
// Usage: tsx tmp/civ1092-counts.ts <out.json> <slug>...
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseGtfsZip } from '../pipeline/parseGtfs';
import { t2m } from '../pipeline/transit-utils';
import { getActiveServiceIds } from '../pipeline/transit-calendar';
import { readWeekOf } from '../pipeline/readWeek';
import { pooledReadingInWindow } from '../pipeline/stopPools';
import { headwayToTier } from '../pipeline/headway-utils';
import { averageRiderWait, combinedWait } from '../shared/combinedService';
import { PERIOD_KEYS, PERIOD_MINUTES } from '../shared/config';
import { metresBetween } from '../shared/geoDistance';

const [outFile, ...slugs] = process.argv.slice(2);
const feeds = resolve(import.meta.dirname, '../../_feeds');
const DAYS = [['Weekday', 'Wednesday'], ['Saturday', 'Saturday'], ['Sunday', 'Sunday']] as const;
const median = (v: number[]) => { const s = [...v].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r = (v: number | null) => (v == null ? null : Math.round(v));

type Row = { agency: string; day: string; period: string; routes: string[]; from: string; to: string; stops: number; km: number; add: number | null; pool: number | null; poolUneven: boolean; rider: number | null; deps: number };
const rows: Row[] = [];

for (const slug of slugs) {
  const zips = readdirSync(resolve(feeds, slug)).filter(f => f.endsWith('.zip')).sort();
  const buf = readFileSync(resolve(feeds, slug, zips[zips.length - 1]));
  const gtfs = await parseGtfsZip(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, undefined, { agencySlug: slug });
  const { calendar, calendarDates, referenceDate } = readWeekOf(gtfs) as unknown as { calendar: typeof gtfs.calendar; calendarDates: typeof gtfs.calendarDates; referenceDate: string };
  const routeKey = new Map(gtfs.routes.map(x => [x.route_id, x.route_short_name || x.route_long_name || x.route_id]));
  const stopInfo = new Map(gtfs.stops.map(s => [s.stop_id, s]));
  const byTrip = new Map<string, Array<{ seq: number; stop: string; time: number; board: boolean }>>();
  for (const st of gtfs.stopTimes) {
    const time = t2m(st.departure_time || st.arrival_time);
    if (time == null) continue;
    let l = byTrip.get(st.trip_id); if (!l) byTrip.set(st.trip_id, l = []);
    l.push({ seq: parseInt(st.stop_sequence), stop: st.stop_id, time, board: st.pickup_type !== '1' });
  }
  for (const l of byTrip.values()) l.sort((a, b) => a.seq - b.seq);
  for (const [dayType, dayName] of DAYS) {
    const services = getActiveServiceIds(calendar, calendarDates, dayName, referenceDate);
    const trips = gtfs.trips.filter(t => services.has(t.service_id) && byTrip.has(t.trip_id));
    // Links (stop to next stop) and the route numbers on each; departures per boardable stop per route.
    const linkRoutes = new Map<string, Set<string>>();
    const deps = new Map<string, Map<string, number[]>>();
    const tripLinks: string[][] = [];
    for (const t of trips) {
      const route = routeKey.get(t.route_id) ?? t.route_id;
      const l = byTrip.get(t.trip_id)!;
      const links: string[] = [];
      for (let i = 0; i < l.length; i++) {
        if (l[i].board) { let m = deps.get(l[i].stop); if (!m) deps.set(l[i].stop, m = new Map()); let a = m.get(route); if (!a) m.set(route, a = []); a.push(l[i].time); }
        if (i + 1 < l.length) { const k = `${l[i].stop}>${l[i + 1].stop}`; links.push(k); let s = linkRoutes.get(k); if (!s) linkRoutes.set(k, s = new Set()); s.add(route); }
      }
      tripLinks.push(links);
    }
    const keyOf = (k: string) => [...linkRoutes.get(k)!].sort().join('|');
    const runs = new Map<string, { links: string[]; key: string }>();
    for (const links of tripLinks) for (let i = 0; i < links.length;) {
      const key = keyOf(links[i]); let j = i + 1;
      while (j < links.length && keyOf(links[j]) === key) j++;
      if (key.includes('|') && j - i + 1 >= 3) { const run = links.slice(i, j); runs.set(run.join(','), { links: run, key }); }
      i = j;
    }
    const all = [...runs.values()];
    const kept = all.filter(x => !all.some(o => o !== x && o.key === x.key && o.links.length > x.links.length && `,${o.links.join(',')},`.includes(`,${x.links.join(',')},`)));
    for (const { links, key } of kept) {
      const routes = key.split('|');
      const stops = [links[0].split('>')[0], ...links.map(k => k.split('>')[1])];
      let km = 0;
      for (let i = 1; i < stops.length; i++) { const a = stopInfo.get(stops[i - 1]), b = stopInfo.get(stops[i]); if (a && b) km += metresBetween({ lat: +a.stop_lat, lon: +a.stop_lon }, { lat: +b.stop_lat, lon: +b.stop_lon }) / 1000; }
      for (const pk of PERIOD_KEYS) {
        const { start, end } = PERIOD_MINUTES[pk];
        const adds: number[] = [], pools: number[] = [], riders: number[] = [];
        let uneven = 0, n = 0, depCount = 0;
        for (const s of stops) {
          const m = deps.get(s); if (!m) continue;
          const merged = routes.flatMap(x => m.get(x) ?? []);
          if (!merged.length) continue;
          n++;
          depCount = Math.max(depCount, merged.filter(t => t >= start && t < end).length);
          const own = routes.map(x => pooledReadingInWindow(m.get(x) ?? [], start, end).value).filter((v): v is number => v != null);
          const a = own.length ? combinedWait(own) : null; if (a != null) adds.push(a);
          const p = pooledReadingInWindow(merged, start, end);
          if (p.value != null) pools.push(p.value); else if (p.worstWait != null) { pools.push(p.worstWait); uneven++; }
          const c = averageRiderWait(merged, start, end); if (c != null) riders.push(c);
        }
        if (!adds.length && !pools.length && !riders.length) continue;
        const name = (id: string) => stopInfo.get(id)?.stop_name ?? id;
        rows.push({ agency: slug, day: dayType, period: pk, routes, from: name(stops[0]), to: name(stops[stops.length - 1]), stops: stops.length, km: Math.round(km * 100) / 100,
          add: adds.length ? r(median(adds)) : null, pool: pools.length ? r(median(pools)) : null, poolUneven: uneven * 2 > n, rider: riders.length ? r(median(riders)) : null, deps: depCount });
      }
    }
    console.log(slug, dayType, 'stretches', kept.length);
  }
}
writeFileSync(outFile, JSON.stringify(rows));

// Summary
const tier = (v: number | null) => (v == null ? 'none' : headwayToTier(v));
const pairs = [['add', 'pool'], ['pool', 'rider'], ['add', 'rider']] as const;
const summary: Record<string, unknown> = {};
for (const slug of slugs) for (const [dayType] of DAYS) for (const pk of PERIOD_KEYS) {
  const set = rows.filter(x => x.agency === slug && x.day === dayType && x.period === pk);
  if (!set.length) continue;
  const out: Record<string, unknown> = { stretches: set.length, km: Math.round(set.reduce((s, x) => s + x.km, 0)), poolUneven: set.filter(x => x.poolUneven).length };
  for (const [a, b] of pairs) {
    const both = set.filter(x => x[a] != null && x[b] != null);
    out[`${a}-${b}`] = { both: both.length, differ: both.filter(x => x[a] !== x[b]).length, over2: both.filter(x => Math.abs(x[a]! - x[b]!) > 2).length,
      tier: both.filter(x => tier(x[a]) !== tier(x[b])).length, tierKm: Math.round(both.filter(x => tier(x[a]) !== tier(x[b])).reduce((s, x) => s + x.km, 0)),
      onlyOne: set.filter(x => (x[a] == null) !== (x[b] == null)).length };
  }
  summary[`${slug} ${dayType} ${pk}`] = out;
}
writeFileSync(outFile.replace(/\.json$/, '-summary.json'), JSON.stringify(summary, null, 1));
console.log('rows', rows.length);
