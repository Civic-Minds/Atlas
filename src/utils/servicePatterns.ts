/**
 * CIV-3754 (Ryan, 2026-12-02, Option 1: "we should do option 1 for now but change it so the time is under the chart hten the
 * branches/destinations under that"): the route card's full-day charts split by service pattern. Reads the
 * `runningTimePatterns` block the pipeline publishes beside `runningTimes` in each agency's JSON; nothing extra is fetched.
 *
 * Frequency: each hour's bar stacks every pattern's departures (GO KI westbound: Union to Bramalea, Mount Pleasant,
 * Georgetown, Kitchener). Trip time: each hour's longest trip, split where the shorter patterns end. Both charts and their
 * legends run outward from the direction's first station (Ryan: "Well outward from the first station").
 */
import { SPARKLINE_HOURS } from '../../shared/config';
import { FALLBACK_GREY } from '../../shared/rules/colours';
import { branchStackColor } from './colors';
import { nameCase } from './nameCase';
import type { TripTimeSeries } from './tripTime';

/** One direction and day as published: `p` the patterns, `s` each hour's longest trip as [pattern index, minutes] pieces. */
interface PublishedPatterns {
  p?: { f: string; t: string; r: number; n?: Record<string, number>; m?: Record<string, number> }[];
  s?: Record<string, [number, number][]>;
}

export type PublishedRunningTimePatterns = Record<string, PublishedPatterns> | undefined;

/** The most patterns a chart names in colour; the rest share one grey part. */
export const MAX_NAMED_PATTERNS = 4;
export const OTHER_PATTERNS_LABEL = 'Other patterns';
/** A trip time key's stretch of line, first station side first (CIV-3754). */
export const stretchLabel = (from: string, to: string) => `Between ${from} and ${to}`;

export type LegendEntry = { label: string; color: string };

export interface PatternCharts {
  /** The frequency chart's bars: every pattern's departures together. */
  byHour: Record<number, number | null>;
  /** Each hour's bar split by pattern, from the first station outward (bottom first). */
  stackedByHour: Record<number, { label: string; headway: number; color: string }[]>;
  freqLegend: LegendEntry[];
  /** Each hour's longest trip split into the stretches of line it covers, bottom first. */
  tripStack: Record<number, { label: string; color: string; minutes: number }[]>;
  tripTime: TripTimeSeries;
  tripLegend: LegendEntry[];
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

/** The first of `routeIds` with two or more published patterns for this direction and day, as the full-day charts read them. */
export function patternChartsFor(
  published: PublishedRunningTimePatterns,
  routeIds: readonly string[],
  directionId: number,
  day: string,
): PatternCharts | null {
  if (!published) return null;
  const entry = routeIds.map(id => published[`${id}::${directionId}::${day}`]).find(e => (e?.p?.length ?? 0) >= 2);
  if (!entry?.p) return null;
  const patterns = entry.p;
  const outbound = patterns.every(p => p.f === patterns[0].f);
  // Stop names as the card shows them: cased only when the feed sent capitals (OC Transpo's "ELMVALE").
  const outer = (i: number) => nameCase(outbound ? patterns[i].t : patterns[i].f, 'stop');
  const terminal = nameCase(outbound ? patterns[0].f : patterns[0].t, 'stop');
  // How far a pattern reaches: its typical trip time. The line order runs from the first station outward.
  const reach = patterns.map(p => median(Object.values(p.m ?? {})));
  const fromTerminal = patterns.map((_, i) => i).sort((a, b) => reach[a] - reach[b]);
  const lineOrder = outbound ? fromTerminal : [...fromTerminal].reverse();
  const named = (i: number) => patterns[i].r < MAX_NAMED_PATTERNS;
  const colorOf = (i: number) => (named(i) ? branchStackColor(patterns[i].r) : FALLBACK_GREY);
  // The card's own row wording: "to Kitchener GO" outward, "from Kitchener GO" toward the shared terminal.
  const freqLabel = (i: number) => (named(i) ? `${outbound ? 'to' : 'from'} ${outer(i)}` : OTHER_PATTERNS_LABEL);

  const byHour: PatternCharts['byHour'] = {};
  const stackedByHour: PatternCharts['stackedByHour'] = {};
  for (const h of SPARKLINE_HOURS) {
    const segs: PatternCharts['stackedByHour'][number] = [];
    for (const i of lineOrder) {
      const trips = patterns[i].n?.[String(h)];
      if (!trips) continue;
      const same = segs.find(seg => seg.label === freqLabel(i));
      if (same) same.headway = 60 / (60 / same.headway + trips);
      else segs.push({ label: freqLabel(i), headway: 60 / trips, color: colorOf(i) });
    }
    const total = segs.reduce((n, seg) => n + 60 / seg.headway, 0);
    byHour[h] = total > 0 ? 60 / total : null;
    if (segs.length) stackedByHour[h] = segs;
  }
  const freqLegend = dedupe(lineOrder.filter(i => Object.values(patterns[i].n ?? {}).some(Boolean)).map(i => ({ label: freqLabel(i), color: colorOf(i) })));

  // Trip time: the published pieces run from the shared terminal outward; each is the stretch between the end before it
  // and its own pattern's end, named as a stretch of line, not a service ("Between Union Station GO and Bramalea GO"; Ryan
  // on "Bramalea GO to Mount Pleasant GO": "there is a 'bramlea to mount pleasant' service??? what").
  const tripStack: PatternCharts['tripStack'] = {};
  const tripHours: Record<number, number> = {};
  const legend = new Map<string, LegendEntry & { at: number; pieces: number }>();
  for (const h of SPARKLINE_HOURS) {
    const raw = entry.s?.[String(h)];
    if (!raw?.length) continue;
    const pieces = raw.map(([i, minutes], k) => {
      const nearer = k === 0 ? terminal : outer(raw[k - 1][0]);
      const label = outbound ? stretchLabel(nearer, outer(i)) : stretchLabel(outer(i), nearer);
      return { label, color: colorOf(i), minutes, at: lineOrder.indexOf(i) };
    });
    const ordered = outbound ? pieces : [...pieces].reverse();
    tripStack[h] = ordered.map(({ label, color, minutes }) => ({ label, color, minutes }));
    tripHours[h] = pieces.reduce((n, piece) => n + piece.minutes, 0);
    // One legend entry per colour, named as in the hour split into the most stretches.
    for (const piece of ordered) {
      const seen = legend.get(piece.color);
      if (!seen || seen.pieces < pieces.length) legend.set(piece.color, { label: piece.label, color: piece.color, at: piece.at, pieces: pieces.length });
    }
  }
  const tripLegend = [...legend.values()].sort((a, b) => a.at - b.at).map(({ label, color }) => ({ label, color }));
  return { byHour, stackedByHour, freqLegend, tripStack, tripTime: { byHour: tripHours }, tripLegend };
}

function dedupe(items: LegendEntry[]): LegendEntry[] {
  return Array.from(new Map(items.map(item => [item.label, item])).values());
}
