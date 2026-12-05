// Part of scripts/live/live-segment-delay.ts (CIV-4098): headways. Runs when the entry imports it; code moved verbatim.
import { type Shape } from '../../../shared/shapeProjection.js';
import { aggregateSegments, bandForHour, headwayBandStat, headwayWindows, segmentKey, type TimeBand } from '../../../shared/segmentDelay.js';
import { describeFeeds, droppedDaysWarning, uncoveredDates } from '../live-gtfs-feeds.js';
import { SHARED_SECTION_SHARE } from '../../../shared/rules/live.js';
import { DAYS, FEEDS, STRICT, hourOf, serviceDayStart } from './setup.js';
import { activeServices, patterns, scheduled, stopsById, timesByTrip, trips, tripsPerShape } from './gtfs.js';
import { allRunDates, firstLocal, lastLocal, observations, passagesAt, scheduleKeyForDate } from './runs.js';

export const stats = aggregateSegments(observations, scheduled, scheduleKeyForDate, hourOf);

// --- headway adherence per stop, per (service date, band) window ---
// Several timetables: every service date of the window needs one. A date none covers stops the run, naming it, rather than
// being dropped or given to a timetable that does not cover it.
if (STRICT) {
  const wanted = [...allRunDates].filter(d => d >= firstLocal && d <= lastLocal).sort().slice(-DAYS);
  const missing = [...new Set([...uncoveredDates(FEEDS, wanted), ...wanted.filter(d => activeServices(d) === null)])].sort();
  if (missing.length) {
    console.error(`live-segment-delay: no timetable covers ${missing.join(', ')}. The feeds given cover: ${describeFeeds(FEEDS)}. Add the feed whose calendar includes those dates to --gtfs.`);
    process.exit(1);
  }
  console.log(`timetables: ${describeFeeds(FEEDS)}`);
}
// One timetable: days it does not cover are still left out, as always, but never quietly.
if (!STRICT) {
  const dropped = [...allRunDates].filter(d => d >= firstLocal && d <= lastLocal && activeServices(d) === null);
  const warning = droppedDaysWarning(dropped, describeFeeds(FEEDS));
  if (warning) console.error(warning);
}

const scheduledAt = new Map<string, { tripId: string; t: number }[]>(); // `${svcDate}|${stop}|${dir}`
export const dates = [...new Set(observations.map(o => o.date))].filter(d => scheduleKeyForDate(d)).sort();
for (const svcDate of dates) {
  const services = activeServices(svcDate)!;
  const base = serviceDayStart(svcDate);
  for (const t of trips) {
    if (!services.includes(t.service_id)) continue;
    for (const st of timesByTrip.get(t.trip_id) ?? []) {
      const k = `${svcDate}|${st.stopId}|${t.direction_id}`;
      const l = scheduledAt.get(k) ?? [];
      l.push({ tripId: t.trip_id, t: base + st.dep });
      scheduledAt.set(k, l);
    }
  }
}
type Win = { date: string; actualGaps: number[]; scheduledGaps: number[]; actualAt?: number[] };
export const headwayByStop = new Map<string, Map<TimeBand | 'all', Win[]>>();
export const headwayByStopHour = new Map<string, Map<number, Win[]>>();
export let windowsTotal = 0, windowsKept = 0;
for (const [k, sched] of scheduledAt) {
  const [date, stopId, dir] = k.split('|');
  // Only passes by trips this stop's timetable has for that service day; other
  // vehicles (yard moves, the next day's first trips) would fill real gaps.
  const scheduledIds = new Set(sched.map(s => s.tripId));
  const obs = (passagesAt.get(`${stopId}|${dir}`) ?? []).filter(p => scheduledIds.has(p.tripId) && p.date === date);
  const byTrip = new Map(obs.map(p => [p.tripId, p.t]));
  const byBand = new Map<TimeBand, { tripId: string; t: number }[]>();
  for (const s of sched) { const b = bandForHour(hourOf(s.t)); const l = byBand.get(b) ?? []; l.push(s); byBand.set(b, l); }
  for (const [band, bandSched] of byBand) {
    windowsTotal++;
    const wins = headwayWindows(bandSched, byTrip, obs.map(p => p.t));
    if (!wins.length) continue;
    windowsKept++;
    const m = headwayByStop.get(`${stopId}|${dir}`) ?? new Map();
    for (const b of [band, 'all'] as const) {
      const l = m.get(b) ?? [];
      for (const w of wins) l.push({ date, ...w });
      m.set(b, l);
    }
    headwayByStop.set(`${stopId}|${dir}`, m);
  }
  // The same windows by hour of day, for the planner's by-hour chart.
  const byHour = new Map<number, { tripId: string; t: number }[]>();
  for (const x of sched) { const h = hourOf(x.t) % 24; const l = byHour.get(h) ?? []; l.push(x); byHour.set(h, l); }
  for (const [hour, hourSched] of byHour) {
    const wins = headwayWindows(hourSched, byTrip, obs.map(p => p.t));
    if (!wins.length) continue;
    const m = headwayByStopHour.get(`${stopId}|${dir}`) ?? new Map<number, Win[]>();
    m.set(hour, [...(m.get(hour) ?? []), ...wins.map(w => ({ date, ...w }))]);
    headwayByStopHour.set(`${stopId}|${dir}`, m);
  }
}
export const headways = [...headwayByStop].map(([k, m]) => {
  const [stopId, dir] = k.split('|');
  return {
    stopId,
    directionId: Number(dir),
    stopName: stopsById.get(stopId)?.stop_name ?? stopId,
    lonLat: [Number(stopsById.get(stopId)?.stop_lon), Number(stopsById.get(stopId)?.stop_lat)],
    bands: Object.fromEntries([...m].map(([b, wins]) => [b, headwayBandStat(wins)]).filter(([, v]) => v)),
  };
});

// --- the section every branch shares, per direction: gaps pooled across its stops ---
// A stop is on it when its passes are at least 3/4 of the busiest stop's in that direction
// (the same rule the card uses on stop pairs); line ends are left out below.
export function sharedSectionStats(terminal: Set<string>) {
  const out: Record<string, { stops: string[]; bands: Record<string, ReturnType<typeof headwayBandStat>> }> = {};
  for (const dir of new Set(headways.map(h => h.directionId))) {
    const counts = headways.filter(h => h.directionId === dir).map(h => ({ id: h.stopId, n: (passagesAt.get(`${h.stopId}|${dir}`) ?? []).length }));
    const max = Math.max(...counts.map(c => c.n));
    const stops = counts.filter(c => c.n >= SHARED_SECTION_SHARE * max && !terminal.has(c.id)).map(c => c.id);
    const pooled = new Map<string, Win[]>();
    for (const id of stops) {
      for (const [b, wins] of headwayByStop.get(`${id}|${dir}`) ?? []) pooled.set(b, [...(pooled.get(b) ?? []), ...wins]);
    }
    out[dir] = { stops, bands: Object.fromEntries([...pooled].map(([b, wins]) => [b, headwayBandStat(wins)]).filter(([, v]) => v)) };
  }
  return out;
}

// --- geometry and terminal flags ---
export function slice(shape: Shape, a: number, b: number): [number, number][] {
  const at = (d: number): [number, number] => {
    let i = 0;
    while (i < shape.cum.length - 2 && shape.cum[i + 1] < d) i++;
    const seg = shape.cum[i + 1] - shape.cum[i] || 1;
    const f = Math.max(0, Math.min(1, (d - shape.cum[i]) / seg));
    return [shape.pts[i][0] + f * (shape.pts[i + 1][0] - shape.pts[i][0]), shape.pts[i][1] + f * (shape.pts[i + 1][1] - shape.pts[i][1])];
  };
  const out: [number, number][] = [at(a)];
  for (let i = 0; i < shape.pts.length; i++) if (shape.cum[i] > a && shape.cum[i] < b) out.push(shape.pts[i]);
  out.push(at(b));
  return out.map(([x, y]) => [Math.round(x * 1e6) / 1e6, Math.round(y * 1e6) / 1e6]);
}
export const segGeom = new Map<string, [number, number][]>();
export const nextStop = new Map<string, string>(); // `${stop}|${dir}` -> following stop on the busiest pattern
export const terminalStops = new Set<string>();
export const busiest = [...patterns.values()].sort((a, b) => (tripsPerShape.get(b.id) ?? 0) - (tripsPerShape.get(a.id) ?? 0));
for (const p of busiest) {
  if ((tripsPerShape.get(p.id) ?? 0) >= 50 && p.stops.length >= 2) {
    // Running time at a pattern's ends includes loop and layover time, not delay.
    // Include the stop next to each end: cars often wait there for their terminal slot.
    for (const st of [...p.stops.slice(0, 2), ...p.stops.slice(-2)]) terminalStops.add(st.stopId);
  }
  for (let i = 0; i < p.stops.length - 1; i++) {
    const k = segmentKey(p.stops[i].stopId, p.stops[i + 1].stopId);
    if (!segGeom.has(k)) segGeom.set(k, slice(p.shape, p.stops[i].along, p.stops[i + 1].along));
    const nk = `${p.stops[i].stopId}|${p.directionId}`;
    if (!nextStop.has(nk)) nextStop.set(nk, p.stops[i + 1].stopId);
  }
}
