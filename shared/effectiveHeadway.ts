import type { ShapeProperties, TimePeriod } from './cardTypes';
import { HEADWAY_NO_SERVICE_FROM } from './rules/limits';
import { isHourInPeriod, MINUTES_PER_DAY, PERIOD_KEYS, PERIOD_MINUTES, TIME_PERIODS, type PeriodKey } from './config';
import { hasNoPeriodService } from './periodEligibility';
import { filterHeadway, hourlyHeadways } from './routeReadingFields';
import { buildRouteServiceSummary, metricValueForPeriod } from './routeFacts';
import { pairedTripPeriodFloor, pairedTripSafeHeadway } from './pairedTripFloor';
import { headwayEvery, headwayPeriodShape } from './headwayText';
import { frequencyShown, frequencyWithLowText, type FrequencyShownOptions } from './frequencyDisplay';
import { hasRegularServiceInPeriod, isOneGapRow, routeFilterAllDayContract, routeFilterContract, routeValueIsOneGap, tailNotThroughPeriod } from './stretchCard';
import { EVERY_HOUR_STEADY_RATIO, MIN_SCHEDULE_DEPARTURES, ROW_GAP_WORDS_RATIO, SLOW_START_STEADY_RATIO } from './rules/frequency';
import { PERIOD_COVERAGE_MAX_HEADWAY } from './periodEligibility';
import { clockTime } from './timeText';
import { LIMITED_SERVICE_LABEL, IRREGULAR_PERIOD_SHORT_LABEL, ON_PART_OF_ROUTE } from './noticeCopy';
import { routeCardLowestHeadway, routeCardRange, type RouteCardRange } from './routeListRange';
import { withOneGap } from './headwayText';
import { tierOfHeadway } from './colors';
import { copyPeriodEdge, type PeriodEdge as SharedPeriodEdge } from './periodEdge';
import { directionStretch, tailStretches } from './measuringStop';

export { pairedTripPeriodFloor, pairedTripSafeHeadway } from './pairedTripFloor';

/**
 * A handful of trips bunched into a small part of the period (school trips, a short-turn
 * burst): the full-window wait is at least 8x the median, and departures fall in fewer than
 * half of the period's hours. The median is then the gap inside the burst, not a cadence
 * (#826: LANTA 410 Dieruff High School, CityLink ORANGE Fayette Plaza). The hours check keeps
 * dense service that runs the whole period but has a long edge gap (Metromover evening, STM 51
 * AM). Service that starts late in the period and keeps running after it (Sunday AM on the
 * subway) is a real cadence, not a bunch. Rows with no hourly data cannot be judged and keep
 * their median.
 */
function isBunchedPeriod(p: ShapeProperties, period: Exclude<TimePeriod, 'all'>): boolean {
  const median = p.headwayByPeriod?.[period];
  const coverage = p.periodCoverageHeadway?.[period];
  const byHour = hourlyHeadways(p);
  if (median == null || coverage == null || coverage < 8 * median || !byHour) return false;
  const window = TIME_PERIODS.find(t => t.key === period);
  if (!window) return false;
  const activeHours = Object.entries(byHour)
    .filter(([hour, value]) => value != null && isHourInPeriod(Number(hour), period))
    .map(([hour]) => Number(hour));
  if (activeHours.length * 2 >= window.endHour - window.startHour) return false;
  const runsOn = activeHours.includes(window.endHour - 1) && byHour[window.endHour] != null;
  return !runsOn;
}

/**
 * The row departs in every hour of the period, with each hour's cadence and longest gap within
 * 1.5x the median. Its longest period gap then falls at a period edge or a hand-off between
 * patterns, not inside the service: TTC 927 Kipling via Humber
 * College resumes at 19:00 after the Attwell and Royalcrest patterns carry the PM peak, so its
 * downstream stops wait into the evening once while it then runs every 10 all evening, and
 * eastbound Steeles via Humber College runs every 10 with one 24 min gap.
 */
function runsEveryHourAt(p: ShapeProperties, period: Exclude<TimePeriod, 'all'>, median: number): boolean {
  const window = TIME_PERIODS.find(t => t.key === period);
  const byHour = hourlyHeadways(p);
  const gapByHour = p.maxGapByHour;
  if (!window || !byHour || !gapByHour) return false;
  for (let hour = window.startHour; hour < window.endHour; hour++) {
    const value = byHour[hour];
    const gap = gapByHour[hour];
    if (value == null || value > median * EVERY_HOUR_STEADY_RATIO || gap == null || gap > median * EVERY_HOUR_STEADY_RATIO) return false;
  }
  return true;
}

/** The row's own departures in the period (departuresByHour), or null on data without the counts. */
function periodDepartureCount(p: ShapeProperties, period: PeriodKey): number | null {
  if (!p.departuresByHour) return null;
  const { start, end } = PERIOD_MINUTES[period];
  let n = 0;
  for (const [hour, count] of Object.entries(p.departuresByHour)) {
    const h = Number(hour) * 60;
    // Overnight runs past midnight (26:00-30:00): the next morning's clock hours 2-5 count too, as the pipeline reads them.
    if ((h >= start && h < end) || (h + MINUTES_PER_DAY >= start && h + MINUTES_PER_DAY < end)) n += count ?? 0;
  }
  return n;
}

/**
 * #773: fewer of the row's own departures in the period than a schedule needs (#720: MIN_SCHEDULE_DEPARTURES). A row that
 * reads its stretch's words for the period (the main stretch's "every 30 min, with one 60 min gap", #934 / D6) speaks for
 * the stretch's trips, not only its own, as the CIV-1069 sweep counts it: MTA Q115 Sunday Late to Jamaica, 2 own trips.
 */
export function rowTooFewInPeriod(p: ShapeProperties, period: TimePeriod): boolean {
  if (period === 'all') return false;
  if (rowCarriesStretchWords(p, period)) return false;
  const n = periodDepartureCount(p, period as PeriodKey);
  return n != null && n > 0 && n < MIN_SCHEDULE_DEPARTURES;
}

/**
 * #773 (Ryan, 2026-11-22: "Look into it more"): the per-period stand-in for the old all-day "infrequent" grade, from tests
 * Atlas already uses. A row is irregular in a period when it has fewer of its own departures there than a schedule needs
 * (#720: MIN_SCHEDULE_DEPARTURES), when it has no regular service there (the card's "Irregular",
 * hasRegularServiceInPeriod), or when its value is one gap between a few departures (#955, isOneGapRow). On the internal 'all' path (no screen picks it) the all-day grade still decides.
 */
export function rowIrregularInPeriod(p: ShapeProperties, period: TimePeriod): boolean {
  if (period === 'all') return p.tier === 'infrequent';
  if (rowTooFewInPeriod(p, period) || isOneGapRow(p, period)) return true;
  return !hasRegularServiceInPeriod(p, period) && !rowSteadyToPeriodEdge(p, period as PeriodKey);
}

/**
 * #773: a row that starts late or stops early in the period (its own period edge, read from its own departures with the
 * stretches' steadiness test, CIV-1959, or its stretch's edge that the row carries: the card's "every 30 min until
 * 12:24 AM") has regular service for the part it runs;
 * the route's period value is empty only because the period is not covered end to end. Cobb Linc 30, AC Transit 14 and
 * STM 12 Late and TTC 960 Sunday AM keep their number.
 */
function rowSteadyToPeriodEdge(p: ShapeProperties, period: PeriodKey): boolean {
  const own = p.rowPeriodEdge?.[period];
  if (own != null && (own.from != null || own.until != null)) return true;
  // A main or tail row that carries its stretch's edge words (#934, #1276: rowReadsPeriodEdge).
  const stretch = p.stretchPeriodEdge?.[period];
  return stretch != null && (stretch.from != null || stretch.until != null) && rowReadsPeriodEdge(p, period);
}

/**
 * #773 (gap words, Strategy's pick for Ryan, 2026-11-22): a row the all-day grade called infrequent has no cadence in the
 * period when its long gap, at least ROW_GAP_WORDS_RATIO times its number, is over PERIOD_COVERAGE_MAX_HEADWAY, or when its
 * own trips are unsteady and their full-window wait is over it (#962): the card and the lists read "Runs irregularly in this
 * period" (CTA 9 to Vincennes midday, two bursts 313 minutes apart). A shorter gap is named on the card (rowTrips). A row
 * that carries its stretch's words for the period speaks for the stretch and keeps its number.
 */
export function infrequentRowNoCadence(p: ShapeProperties, period: TimePeriod): boolean {
  if (period === 'all' || p.tier !== 'infrequent' || rowCarriesStretchWords(p, period)) return false;
  const median = p.headwayByPeriod?.[period];
  // #826: a row that runs in every hour of the period at its cadence has a hand-off at the period edge, not a hole (TTC 927).
  if (median != null && runsEveryHourAt(p, period, median)) return false;
  const longestGap = p.maxGapByPeriod?.[period];
  if (median != null && longestGap != null && longestGap >= median * ROW_GAP_WORDS_RATIO && longestGap > PERIOD_COVERAGE_MAX_HEADWAY) return true;
  const wait = p.periodCoverageHeadway?.[period];
  return p.headwayByPeriodSustained?.[period] === false && median != null && wait != null && wait > median && wait > PERIOD_COVERAGE_MAX_HEADWAY;
}

/** #773: the row reads its stretch's words for the period (#934 / D6: the main stretch's edge or one gap). */
export function rowCarriesStretchWords(p: ShapeProperties, period: TimePeriod): boolean {
  return (p.stretchRole === 'main' || rowReadsPeriodEdge(p, period)) && !isOneGapRow(p, period) && routeCardPeriodShapeText(p, period) != null;
}

/**
 * #773: an irregular row (rowIrregularInPeriod) has no number on the card when it has fewer own departures in the period
 * than a schedule needs (#720), or when its longest gap is over SLOW_START_STEADY_RATIO times its median, unless it runs
 * in every hour of the period at that median (runsEveryHourAt: a hand-off at the period edge, not a hole).
 * CIV-990, known weakness: the longest gap includes the period's edges, and the every-hour escape can never pass for a
 * row that starts or ends inside the period (a night route ending before the period does, #1121), so such a row loses
 * its number even when it is steady for the part it runs. The edge-free fix waits on Ryan; tests pin today's behaviour
 * (src/utils/__tests__/irregularRowPeriodEdge.test.ts).
 */
function irregularRowLosesNumber(p: ShapeProperties, period: Exclude<TimePeriod, 'all'>): boolean {
  if (!rowIrregularInPeriod(p, period)) return false;
  if (rowTooFewInPeriod(p, period)) return true;
  const median = p.headwayByPeriod?.[period] ?? p.headway ?? null;
  const longestGap = p.maxGapByPeriod?.[period];
  return median != null && longestGap != null && longestGap > median * SLOW_START_STEADY_RATIO && !runsEveryHourAt(p, period, median);
}

/** Headway shown on route cards and lists (display only — filter decisions use shared/routeHeadwayFilter). */
export function routeCardDisplayHeadway(p: ShapeProperties, period: TimePeriod): number | null {
  // A numeric gap inside a short-turn/peak-only cluster is not sustained route
  // service. Keep limited branches out of normal route-card/list cadence rows.
  if (p.tier === 'span') return null;

  // The internal 'all' path (no All day option, CIV-1097) has no single longest-gap measure to test the median against. An
  // infrequent-tier branch has no sustained all-day cadence, so a numeric all-day
  // value (Winter Park TL-42's 56 min across 3 trips a day) would mislead (#708).
  if (period === 'all' && p.tier === 'infrequent') return null;

  if (period !== 'all' && irregularRowLosesNumber(p, period)) return null;

  if (infrequentRowNoCadence(p, period)) return null;

  // A period median marked as unsustained still describes the active period. Display that
  // period's cadence, never the all-day headline. Coverage data remains available to the
  // filter and the limited-service treatment elsewhere on the card.
  if (period !== 'all' && p.headwayByPeriodSustained?.[period] === false) {
    // Spread-out paired trips keep their coverage floor (#761); only a true bunch has no cadence.
    if (pairedTripPeriodFloor(p, period) == null && isBunchedPeriod(p, period)) return null;
    return pairedTripSafeHeadway(p, period, p.headwayByPeriod?.[period] ?? null);
  }
  const summary = buildRouteServiceSummary(p);
  // Cards show the destination/branch cadence. Use the shared headsign cadence only
  // when the branch has no more specific display metric.
  const branchHeadway = metricValueForPeriod(summary.display, period);
  if (branchHeadway != null) return branchHeadway;
  if (period !== 'all') {
    // An explicit null means this branch has no service in the selected period.
    // Do not replace that with a shared-stop cadence from another pattern or direction.
    if (hasNoPeriodService(p, period)) return null;
    return summary.shared.byHeadsignPeriod?.[period] ?? null;
  }
  return branchHeadway;
}

/**
 * Whether a route direction has scheduled departures during a specific time period.
 * Distinguishes between complete absence of service (0 trips) and partial/limited
 * service (e.g. route starting late or ending early in the period window).
 */
export function hasDirectionPeriodService(p: ShapeProperties, period: TimePeriod): boolean {
  if (period === 'all') return true;
  const worstCoverage = p.worstDirectionPeriodCoverageHeadway?.[period];
  const directionCoverage = p.periodCoverageHeadway?.[period];
  if (worstCoverage != null || directionCoverage != null) return true;
  if (p.headwayByPeriod && Object.prototype.hasOwnProperty.call(p.headwayByPeriod, period)) {
    return p.headwayByPeriod[period] != null;
  }
  const byHour = hourlyHeadways(p);
  if (byHour) {
    for (const [hourStr, val] of Object.entries(byHour)) {
      if (val != null && isHourInPeriod(Number(hourStr), period)) {
        return true;
      }
    }
  }
  if (p.worstDirectionPeriodCoverageHeadway && Object.prototype.hasOwnProperty.call(p.worstDirectionPeriodCoverageHeadway, period)) return false;
  if (p.periodCoverageHeadway && Object.prototype.hasOwnProperty.call(p.periodCoverageHeadway, period)) return false;
  if (p.headsignMinStopHeadwayByPeriod?.[period] != null) return true;
  return false;
}

/**
 * #934 and D6: the main stretch's row names a late start or early end ("every 9 min from 7:17 AM")
 * or one gap inside steady service ("every 5 min, with a 169 min gap") instead of a long wait or
 * "limited". Wording: headwayPeriodShape. An edge goes on the rows that cover its stretch (#1276).
 */
/** The number routeCardPeriodShapeText's words name ("every 31 min, with one 56 min gap" -> 31), from the same branch (CIV-1199). */
export function routeCardPeriodShapeEvery(p: ShapeProperties, period: TimePeriod): number | undefined {
  if (period === 'all') return undefined;
  const own = tailOwnEdge(p, period);
  if (own) return own.every ?? undefined;
  const edge = p.stretchPeriodEdge?.[period];
  if (edge && (edge.from != null || edge.until != null)) {
    if (edge.stretch !== undefined && !rowReadsPeriodEdge(p, period)) return undefined;
    return edge.every ?? undefined;
  }
  return p.stretchPeriodGap?.[period]?.every ?? undefined;
}

/** #1771: the later number routeCardPeriodShapeText's words name ("every 4 min until 9:17 AM, then every 6 min" -> 6), or undefined. */
export function routeCardPeriodShapeThen(p: ShapeProperties, period: TimePeriod): number | undefined {
  if (period === 'all') return undefined;
  const own = tailOwnEdge(p, period);
  if (own) return own.then ?? undefined;
  const edge = p.stretchPeriodEdge?.[period];
  if (edge && (edge.from != null || edge.until != null)) return edge.stretch !== undefined && !rowReadsPeriodEdge(p, period) ? undefined : edge.then ?? undefined;
  return undefined;
}

/** CIV-2171: the gap routeCardPeriodShapeText's words name (D6's one-gap form), or undefined when they name none. */
export function routeCardPeriodShapeGap(p: ShapeProperties, period: TimePeriod): number | undefined {
  if (period === 'all' || tailOwnEdge(p, period)) return undefined;
  const edge = p.stretchPeriodEdge?.[period];
  if (edge && (edge.from != null || edge.until != null)) return undefined;
  return p.stretchPeriodGap?.[period]?.gap;
}

export function routeCardPeriodShapeText(p: ShapeProperties, period: TimePeriod): string | undefined {
  if (period === 'all') return undefined;
  const own = tailOwnEdge(p, period);
  if (own) return periodEdgeText(own);
  const edge = p.stretchPeriodEdge?.[period];
  if (edge && (edge.from != null || edge.until != null)) {
    if (edge.stretch !== undefined && !rowReadsPeriodEdge(p, period)) return undefined;
    return periodEdgeText(edge);
  }
  const gap = p.stretchPeriodGap?.[period];
  return gap ? headwayPeriodShape({ every: gap.every, gap: gap.gap }) : undefined;
}

/**
 * #1276: the rows that carry a period edge's words: those whose stops cover the stretch the edge was read on (TTC 110 weekday
 * PM: only the branch via 30th Street, which runs to 5:55 PM). No row covers it where the branch has no row of its own (AC
 * Transit 22 Sunday midday): no row says another branch's end time. Data without the stretch keeps the main stretch's row.
 */
export function rowReadsPeriodEdge(p: ShapeProperties, period: TimePeriod): boolean {
  if (period === 'all') return false;
  if (tailOwnEdge(p, period)) return true;
  const edge = p.stretchPeriodEdge?.[period];
  if (!edge) return false;
  if (edge.stretch === undefined) return p.stretchRole === 'main';
  if (!(p.stretchCovers?.includes(edge.stretch) ?? false)) return false;
  // CIV-1251 (Ryan, row 8): with each stretch's own edge in the data, the shared main stretch's edge goes on the Shared
  // stretch row, and a branch row reads only its own (TTC 110 Sunday AM: Shared stretch every 15 min from 8:07 AM, Kipling
  // every 30 min from 7:29 AM). Data without stretch edges keeps #1276.
  if (edge.stretch === 'main' && p.stretchRole === 'tail' && hasStretchEdges(p)) return false;
  // #1277: a branch that does not run through the period (#1115) carries the words only when they are its own trips: the
  // edge was read on its own stretch and it has departures of its own there (TTC 131 Sunday late: the Old Finch branch,
  // which stops by 3 PM, never reads the shared stretch's "until 12:37 AM"), on the route card and the stop card alike.
  if (!tailNotThroughPeriod(p, period)) return true;
  if (edge.stretch !== (p.stretchIndex ?? 0)) return false;
  const { start, end } = PERIOD_MINUTES[period as PeriodKey];
  return Object.entries(p.departuresByHour ?? {}).some(([hour, n]) => {
    const h = Number(hour) * 60;
    return n > 0 && ((h >= start && h < end) || (h + MINUTES_PER_DAY >= start && h + MINUTES_PER_DAY < end));
  });
}

/** `partOfRoute`: the time was read on a short tail, not the whole route (#1510); the words say so. */
export type PeriodEdge = SharedPeriodEdge & { partOfRoute?: boolean };

/** "every 30 min until 5:55 PM" / "every 9 min from 7:17 AM" for one edge. */
export function periodEdgeText(edge: PeriodEdge): string {
  const text = headwayPeriodShape({
    from: edge.from != null ? clockTime(edge.from) : undefined,
    until: edge.until != null ? clockTime(edge.until) : undefined,
    every: edge.every,
    then: edge.then,
    thenGap: edge.thenGap,
    before: edge.before,
  });
  return edge.partOfRoute ? `${text} ${ON_PART_OF_ROUTE}` : text;
}

/** CIV-1251: the data carries each stretch's own edge (stretchMeta main.edge, tails[i].edge). */
function hasStretchEdges(p: ShapeProperties): boolean {
  return directionStretch(p)?.edge != null || tailStretches(p).some(t => t.edge != null);
}

/** CIV-1251: a branch row's own late start or early end, read from its own trips (stretchMeta.tails[i].edge). */
export function tailOwnEdge(p: ShapeProperties, period: TimePeriod): PeriodEdge | undefined {
  if (period === 'all' || p.stretchRole !== 'tail') return undefined;
  const edge = tailStretches(p)[p.stretchIndex ?? 0]?.edge?.[period as PeriodKey];
  return edge && (edge.from != null || edge.until != null) ? edge : undefined;
}

/** CIV-1251: the shared main stretch's own edge, for the Shared stretch row above branch rows. */
export function mainStretchEdge(p: ShapeProperties, period: TimePeriod): PeriodEdge | undefined {
  if (period === 'all') return undefined;
  const edge = directionStretch(p)?.edge?.[period as PeriodKey];
  return edge && (edge.from != null || edge.until != null) ? edge : undefined;
}

/**
 * #934: the part-period wording for a direction with no value in the period ("every 12 min until
 * 9:37 AM"): the route card's main-stretch row shows it, and the stop card the same, so both agree.
 */
export function partPeriodText(p: ShapeProperties, period: TimePeriod): string | undefined {
  if (period === 'all' || !rowReadsPeriodEdge(p, period)) return undefined;
  if (typeof p.directionFilterHeadwayByPeriod?.[period] === 'number') return undefined;
  return routeCardPeriodShapeText(p, period);
}

/**
 * Whether a route card row shows "limited" instead of a cadence. Shares
 * routeCardDisplayHeadway's rule: in a specific period the row has service but
 * no trustworthy cadence; on the internal 'all' path (no screen picks it) the branch is infrequent-tier (#708).
 */
export function routeCardDisplayLimited(p: ShapeProperties, period: TimePeriod): boolean {
  if (routeCardDisplayHeadway(p, period) != null) return false;
  if (period === 'all') return p.tier === 'infrequent';
  return hasDirectionPeriodService(p, period);
}

/**
 * Whether this row itself runs in the period as non-span service. Unlike hasDirectionPeriodService,
 * it ignores the route-wide worst-direction stamp, which every row of the route carries. Span
 * patterns are left out, as in the frequency filter's worst-direction pool.
 */
function rowRunsInPeriod(p: ShapeProperties, period: TimePeriod): boolean {
  if (p.tier === 'span') return false;
  if (period === 'all') return true;
  // Not maxGapByPeriod: it also measures the wait before or after a period with no trips at all.
  if (p.periodCoverageHeadway?.[period] != null || p.headwayByPeriod?.[period] != null) return true;
  return Object.entries(hourlyHeadways(p) ?? {}).some(([hour, value]) => value != null && isHourInPeriod(Number(hour), period));
}

/** The longest gap a steady infrequent-tier row may have and still speak for its direction. */
const LIST_STEADY_INFREQUENT_MAX_GAP = 30;

/**
 * One row's value for the route list: the card's cadence, or, for an infrequent-tier row the
 * card hides for its longest gap, the period median when that period is marked steady and its
 * longest gap is 30 min or less. Without this, the card's gate made whole directions read
 * "limited" in lists once the slower direction decides (TransLink 99 B-Line, R2, R5).
 */
function routeListRowHeadway(p: ShapeProperties, period: TimePeriod): number | null {
  const card = routeCardDisplayHeadway(p, period);
  if (card != null || period === 'all' || !rowIrregularInPeriod(p, period)) return card;
  if (rowTooFewInPeriod(p, period)) return null;
  if (p.headwayByPeriodSustained?.[period] !== true) return null;
  const median = p.headwayByPeriod?.[period];
  const longestGap = p.maxGapByPeriod?.[period];
  if (median == null || longestGap == null || longestGap > LIST_STEADY_INFREQUENT_MAX_GAP) return null;
  return pairedTripSafeHeadway(p, period, median);
}

/** A shared stretch must cover at least this share of the direction's longest pattern to speak for it. */
const SHARED_STRETCH_MIN_SHARE = 0.5;

/**
 * The combined cadence on a direction's shared stretch, where its branches alternate (GO Lakeshore
 * West westbound: every 30 to Aldershot, every 60 on each branch). The pipeline pools every
 * pattern's departures at the stops they share (sharedStops, CIV-82); this takes the median of
 * those pooled period values. Null when the stretch covers under half of the longest pattern
 * (a few shared stops near a terminal never speak for the route), when fewer than half its stops
 * have a steady pooled value, or for All day.
 */
function directionSharedHeadway(rows: readonly ShapeProperties[], period: TimePeriod): number | null {
  if (period === 'all') return null;
  const index = PERIOD_KEYS.indexOf(period);
  const longest = Math.max(0, ...rows.map(row => row.stopOrder?.length ?? 0));
  if (index < 0 || longest === 0) return null;
  for (const row of rows) {
    const stops = Object.values(row.sharedStops ?? {});
    if (stops.length === 0 || stops.length < longest * SHARED_STRETCH_MIN_SHARE) continue;
    const values = stops
      .filter(stop => stop.periods?.[index] != null && !stop.unsustained?.includes(period))
      .map(stop => stop.periods![index] as number)
      .sort((a, b) => a - b);
    if (values.length === 0 || values.length * 2 < stops.length) continue;
    return values[Math.floor((values.length - 1) / 2)];
  }
  return null;
}

interface RouteListCadence {
  /** The slower direction's number, on the map's own rule (filterHeadway): what lists sort and colour by. */
  headway: number | null;
  /** The slower direction's cadence with shared stretches combined, only when lower than headway. */
  shared: number | null;
}

function routeListCadence(features: readonly ShapeProperties[], period: TimePeriod): RouteListCadence {
  // The filter's own value for the route (frequency focus): lists never show a number the map's filter disagrees with, and show
  // the D1 range ("every 8–25") as the shared-stretch range: its low end is the best stretch, its high end the filter value.
  const contract = routeFilterContract(features, period);
  if (contract) {
    // #955: a route value that is one gap between a few departures is no cadence.
    if (routeValueIsOneGap(features, period)) return { headway: null, shared: null };
    const { filterValue, range } = contract;
    return { headway: filterValue, shared: filterValue != null && range && range[0] < filterValue ? range[0] : null };
  }
  if (period === 'all') {
    const allDay = routeFilterAllDayContract(features);
    if (allDay) return { headway: allDay.filterValue, shared: null };
  }
  const byDirection = new Map<number | null, ShapeProperties[]>();
  for (const feature of features) {
    const direction = feature.directionId ?? null;
    (byDirection.get(direction) ?? byDirection.set(direction, []).get(direction)!).push(feature);
  }
  let slowest: number | null = null;
  let slowestShared: number | null = null;
  let sawPooled = false;
  for (const rows of byDirection.values()) {
    const values = rows
      .map(feature => routeListRowHeadway(feature, period))
      .filter((value): value is number => value != null);
    if (values.length === 0) {
      if (rows.some(feature => rowRunsInPeriod(feature, period))) return { headway: null, shared: null };
      continue;
    }
    // Whether the direction has a number to show is decided above (the row rules, #708/#821). The
    // number itself is the map's: the same value the frequency filter compares (filterHeadway,
    // stamped worst direction), falling back to the best row's cadence when the map has none.
    // The shared-stretch range is display only: it appears only where a direction's branches alternate
    // on a shared stretch (a pooled value), so the map's number alone never invents one.
    const bestRow = Math.min(...values);
    const filterValues = rows
      .map(feature => filterHeadway(feature, period))
      .filter((value): value is number => value != null);
    const best = filterValues.length > 0 ? Math.min(...filterValues) : bestRow;
    const pooled = directionSharedHeadway(rows, period);
    if (pooled != null) sawPooled = true;
    const combined = pooled != null ? Math.min(pooled, bestRow) : bestRow;
    slowest = slowest == null ? best : Math.max(slowest, best);
    slowestShared = slowestShared == null ? combined : Math.max(slowestShared, combined);
  }
  return { headway: slowest, shared: sawPooled && slowest != null && slowestShared != null && slowestShared < slowest ? slowestShared : null };
}

/**
 * The route list number: the map's own value (filterHeadway, the stamped worst-direction
 * number), so a list, an agency page and a map colour never disagree about one route. The
 * per-branch number belongs to the route card only. Whether a route shows a number at all still
 * follows the row rules: within a direction any branch with a real cadence counts, so an
 * infrequent short-turn never hides the main pattern (#708). Across directions the slower one wins. A direction that runs in the period but has no
 * trustworthy cadence (one AM trip against a peak-direction cluster) leaves the route with no
 * number, so lists show "limited". A direction with no trips in the period, or only span-pattern
 * trips, is skipped, so a one-way peak service still shows its own cadence.
 */
export function routeListDisplayHeadway(features: readonly ShapeProperties[], period: TimePeriod): number | null {
  return routeListCadence(features, period).headway;
}

/**
 * Whether a route list row (sidebar lists, agency card, nearby routes) shows
 * "limited", in any period, using the route card's rule. Within a direction any branch
 * with a real cadence wins, so an infrequent short-turn never hides the main pattern's
 * number (#708); a direction that runs with no cadence makes the route limited (#821).
 */
export function routeListDisplayLimited(features: readonly ShapeProperties[], period: TimePeriod): boolean {
  // No regular cadence (the filter's null) is its own wording, not "limited".
  // The filter's null (runs or not) means no number and no "limited" either.
  const contract = routeFilterContract(features, period);
  if (contract != null && contract.filterValue == null) return false;
  if (routeValueIsOneGap(features, period)) return false;
  // Internal 'all' path: no all-day value is "limited" when a direction does not run at midday (step 6), else no number.
  const allDay = period === 'all' ? routeFilterAllDayContract(features) : undefined;
  if (allDay) return allDay.filterValue == null && allDay.limited;
  return routeListDisplayHeadway(features, period) == null
    && features.some(feature => routeCardDisplayLimited(feature, period));
}

/** The words every card and list shows where the filter says a route has no regular cadence in the period (D2, D3 in noticeCopy). */
export { IRREGULAR_PERIOD_SHORT_LABEL };

/** The filter says the route has no regular cadence in this period: lists and cards say IRREGULAR_PERIOD_SHORT_LABEL, never a number. */
export function routeListNoRegularService(features: readonly ShapeProperties[], period: TimePeriod): boolean {
  const contract = routeFilterContract(features, period);
  return (contract != null && contract.filterValue == null && contract.runs) || routeValueIsOneGap(features, period);
}

export interface RouteListDisplay {
  headway: number | null;
  limited: boolean;
  /** The filter's null for a route that does run in the period: show "Irregular". */
  noRegular?: boolean;
  /** Lower end of a display-only range on the shared stretch; absent when there is none or the range rule hides it. */
  sharedHeadway?: number;
  /** CIV-2909: the range is wider than RANGE_MAX_RATIO and shows because its slow line has its own number; show it as is. */
  wideRange?: true;
  /** CIV-1447: the number the dot is coloured by, where the card colours slower than `headway` (its rows' filter numbers). */
  colorHeadway?: number;
  /** Compare (CIV-844): each map's own reading of the route, for "A every 3 · B every 4". */
  compare?: { A: RouteListDisplay; B: RouteListDisplay };
  /**
   * #1292: the late start or early end that sets the route's value, in the route card's words ("every 9 min from 7:12 AM"),
   * so a list never shows the full-period wait ("every 72") the card already explains. The number stays the filter's.
   */
  edgeText?: string;
  /** The edge behind edgeText, for data that is rendered later (agency pages). */
  edge?: PeriodEdge;
}

/**
 * One compare side in a list row (CIV-844, Ryan's format "A every 3 · B every 4"): the side's letter and its number in the
 * shared words ("A every 3 min", CIV-3751 adds the unit), or its existing limited / irregular-period word. Null when the
 * route has nothing on that side.
 */
export function compareSideListText(label: 'A' | 'B', display: RouteListDisplay): string | null {
  if (display.headway != null && display.headway < HEADWAY_NO_SERVICE_FROM) return `${label} ${headwayEvery(display.headway)}`;
  if (display.noRegular) return `${label} ${IRREGULAR_PERIOD_SHORT_LABEL}`;
  if (display.limited) return `${label} ${LIMITED_SERVICE_LABEL}`;
  return null;
}

/**
 * #1674: a route's typical wait in a period, from its list reading: the number the map colours and filters the route by
 * (its least frequent part), or null when the route has no regular service then. One source for the MCP's route_frequency
 * (waitMinutes) and schedule_changes (each side's figure), so the two never disagree on one schedule.
 */
export function routeWaitMinutes(display: RouteListDisplay): number | null {
  return display.headway != null && display.headway < HEADWAY_NO_SERVICE_FROM ? display.headway : null;
}

/**
 * Headway, shared-stretch range and limited flag for one route list row, from the filter's number (the agency pages' bands
 * and summaries). The lists read routeListDisplay, the card's own numbers.
 */
export function routeListFilterDisplay(features: readonly ShapeProperties[], period: TimePeriod): RouteListDisplay {
  const { headway, shared } = routeListCadence(features, period);
  const display: RouteListDisplay = { headway, limited: routeListDisplayLimited(features, period) };
  // CIV-1251: in a time period a row with no number reads Irregular, whichever check found it (one word, row 4).
  if (routeListNoRegularService(features, period) || (period !== 'all' && display.limited)) display.noRegular = true;
  // CIV-1227: a range only where the one range rule shows it, as the cards and History do.
  const low = lowEndBelow(features, period, headway, shared);
  if (low != null && frequencyShown(low, headway)?.top != null) display.sharedHeadway = low;
  const edge = headway != null ? routeValueEdge(features, period, headway) : undefined;
  if (edge) {
    display.edge = { ...copyPeriodEdge(edge), ...(edge.partOfRoute ? { partOfRoute: true } : {}) };
    display.edgeText = periodEdgeText(edge);
  }
  return display;
}

/**
 * One route list row (sidebar lists, agency card, nearby routes, search): the route card's own numbers (CIV-1447, Ryan:
 * "lists must match the card"). A route with a number reads the card's lowest and highest numbers (routeCardRange),
 * sorted by the higher and coloured by the card's slowest colour, even where the filter's number differs (TTC 63 weekday
 * AM peak: the card's "every 5–16" and "every 9", filter 9, list "every 5–16"). The map's colours and filter keep the
 * filter's number. A card showing no number keeps the filter's reading (routeListFilterDisplay).
 */
export function routeListDisplay(features: readonly ShapeProperties[], period: TimePeriod): RouteListDisplay {
  const filter = routeListFilterDisplay(features, period);
  const card = filter.headway != null ? routeCardRange(features, period) : undefined;
  // CIV-3210 (#1954, Ryan 2026-11-28, "1"): the list follows the map's tier tolerance, as CIV-3194 does for a row that slows
  // partway. Where the map grades the route (the filter's number, read with the tolerance) in a faster tier than the list's
  // own reading, or the card shows no number (CIV-1300 read Irregular) while the map colours the route in a tier, the list
  // reads the filter's number and words. A map grade past the last tier keeps CIV-1300's Irregular, never a worst wait as
  // "every N" (Centro 64). A range to a slower branch (rule 3, #1775) is not a disagreement: the filter and colour keep the
  // main number by design.
  const followsMap = period !== 'all' && filter.headway != null && !filter.noRegular;
  if (!card && followsMap && tierOfHeadway(filter.headway) !== 'infrequent') return filter;
  if (!card && filter.headway != null && period !== 'all') return { headway: null, limited: false, noRegular: true };
  if (!card) return filter;
  // CIV-2954 (Ryan 2026-11-30, "1"): where the map grades the route past its last tier (grey) because one direction is too thin
  // for a number, the list says so (the one no-number word) instead of the other direction's faster number alone. His pick
  // covered the rows with words or a range too ("route 117 goes from 'every 30 min until 5:53 PM' to 'Irregular'"), so a
  // range, words naming a time or gap, and a period edge read Irregular as well.
  if (followsMap && tierOfHeadway(filter.headway) === 'infrequent' && tierOfHeadway(card.high) !== 'infrequent') return { headway: null, limited: false, noRegular: true };
  if (followsMap && !(card.low < card.high && card.range) && card.high > filter.headway! && tierOfHeadway(card.high) !== tierOfHeadway(filter.headway)) return filter;
  const display: RouteListDisplay = { headway: card.high, limited: filter.limited };
  if (filter.noRegular) display.noRegular = true;
  if (card.low < card.high && card.range) {
    display.sharedHeadway = card.low;
    if (card.wide) display.wideRange = true;
    // #1856 (b), Ryan 2026-11-26 ("1"): the range keeps the card's one-gap note (AC Transit 60 weekday AM).
    if (card.gap != null) display.edgeText = withOneGap(routeListHeadwayText(card.high, card.low, false, !!card.wide), card.gap);
  }
  if (card.color > card.high) display.colorHeadway = card.color;
  // #1292, CIV-1300 (#1311): the card's own words for that number, where its row says more than "every N" (NYC B "every 9 min
  // from 7:12 AM"; OC Transpo 6 "every 15 min, with one 32 min gap"), never a worst wait as "every N".
  if (card.words && display.sharedHeadway == null) {
    display.edgeText = card.words;
    if (filter.edge && filter.edgeText === card.words) display.edge = filter.edge;
    // #1510: the card's row for the tail names its time without "on part of the route" (the row is that part); a list
    // row stands for the whole route, so it reads the filter's words, which say so.
    else if (filter.edge?.partOfRoute && card.words === periodEdgeText({ ...filter.edge, partOfRoute: false })) {
      display.edge = filter.edge;
      display.edgeText = filter.edgeText;
    }
  } else if (!card.words && !card.plain && filter.edge && display.sharedHeadway == null && (card.high === filter.headway || card.high === filter.edge.every)) {
    // A card built without the edge's stretch fields still reads the filter's edge words (#1292).
    display.edge = filter.edge;
    display.edgeText = filter.edgeText;
  }
  // CIV-2967, CIV-2966 (Ryan 2026-12-01, "1" on both): where a slower part sets the route's colour, the plain number or range
  // widens to that wait (Brampton 50 weekday midday "every 10–34 min", OC Transpo 40 AM "every 16–30 min"), so the dot takes
  // the map's colour and the row sorts by it. The wait is the map's own number for the route (the filter's), not a slower
  // branch row's colour, which the map keeps on that branch alone (rule 3, #1775). A row whose words already explain the
  // slower part keeps them.
  // Only where that wait is in another tier (it sets the colour); within one tier the faster number stands (CIV-3194).
  // The card's words or the filter's edge (a late start, an early end, one gap) already name that slower part.
  const explained = display.edgeText != null || card.words != null || filter.edge != null;
  if (followsMap && filter.headway! > card.high && tierOfHeadway(filter.headway) !== tierOfHeadway(card.high) && !explained) {
    return widenToMapWait(display, card, filter.headway!);
  }
  // CIV-2969 (#1758, Ryan 2026-12-02, "1"): where the map colours the route a whole tier slower than the row's number and
  // the row names nothing, it names the late start, early end or long gap that sets that wait (King County Metro 545
  // weekday evening "every 15 min until 8 PM, then every 30 min, with one 60 min gap").
  if (followsMap && display.edgeText == null && display.headway != null && filter.headway! > display.headway
    && tierOfHeadway(filter.headway) !== tierOfHeadway(display.headway)) {
    // The edge's own words already name any gap after it; a row with no edge adds the one long gap to its number.
    if (filter.edge && filter.edgeText) return { ...display, edge: filter.edge, edgeText: filter.edgeText };
    if (mapWaitIsOneGap(features, period, filter.headway!)) {
      return { ...display, edgeText: withOneGap(routeListHeadwayText(display.headway, display.sharedHeadway, false, display), filter.headway!) };
    }
  }
  return display;
}

/** CIV-2969: the map's wait for the route is one direction's single longest gap (its filter number is that gap). */
function mapWaitIsOneGap(features: readonly ShapeProperties[], period: TimePeriod, wait: number): boolean {
  if (period === 'all') return false;
  return features.some(f => f.directionFilterHeadwayByPeriod?.[period] === wait
    && (directionStretch(f)?.maxGap?.[period as PeriodKey] ?? f.maxGapByPeriod?.[period]) === wait);
}

/** CIV-2967: the list row's range from its lowest card number to the map's wait for the route, shown whatever the range rule says. */
function widenToMapWait(display: RouteListDisplay, card: RouteCardRange, wait: number): RouteListDisplay {
  const { colorHeadway, ...rest } = display;
  return { ...rest, headway: wait, sharedHeadway: display.sharedHeadway ?? card.high, wideRange: true, ...(colorHeadway != null && colorHeadway > wait ? { colorHeadway } : {}) };
}

/**
 * The low end a list range would start from, before the range rule: the lowest number the route card shows (#1231), so the
 * list never names a shared value the card does not (TTC 504 midday read 8–10 beside the card's Shared stretch every 5). A
 * card showing no number keeps the shared value. Null when there is no lower number. History stores this (CIV-1227) and
 * applies the same rule when it shows a row.
 */
export function routeListLowEnd(features: readonly ShapeProperties[], period: TimePeriod): number | null {
  const { headway, shared } = routeListCadence(features, period);
  return lowEndBelow(features, period, headway, shared);
}

function lowEndBelow(features: readonly ShapeProperties[], period: TimePeriod, headway: number | null, shared: number | null | undefined): number | null {
  if (shared == null || headway == null) return null;
  const lowest = routeCardLowestHeadway(features, period);
  const low = lowest === undefined ? shared : lowest;
  return low < headway ? low : null;
}

/**
 * #1292: the period edge that explains the route's value: the edge (CIV-1248, #934) of a direction whose filter value is
 * the route's, read as a late start or early end at a faster spacing (NYC B AM peak: every 72 at the Bedford Park end, which
 * starts at 7:12 and then runs every 9). Undefined when no such direction has one, or the directions disagree.
 */
function routeValueEdge(features: readonly ShapeProperties[], period: TimePeriod, value: number): PeriodEdge | undefined {
  if (period === 'all') return undefined;
  const edges = new Map<string, PeriodEdge>();
  for (const p of features) {
    if (p.directionFilterHeadwayByPeriod?.[period] !== value) continue;
    const edge = p.stretchPeriodEdge?.[period];
    if (!edge || (edge.from == null && edge.until == null) || edge.every >= value) continue;
    // #1510: an edge read on a tail (a numbered stretch) is a time for part of the route only, and says so.
    const partOfRoute = typeof edge.stretch === 'number';
    edges.set(JSON.stringify([edge.from ?? null, edge.until ?? null, edge.every, edge.then ?? null, edge.thenGap ?? null, edge.before ?? null, partOfRoute]), { ...copyPeriodEdge(edge), ...(partOfRoute ? { partOfRoute: true } : {}) });
  }
  return edges.size === 1 ? [...edges.values()][0] : undefined;
}

/**
 * CIV-1300: the words a list row shows for a route in a period, from routeListDisplay: the card's own words, its number or
 * range, or "Irregular" where it has no number. Null where the row shows nothing. Agency pages store these (`text`).
 */
export function routeListCellText(display: RouteListDisplay, compact = false): string | null {
  if (display.headway != null && display.headway < HEADWAY_NO_SERVICE_FROM) return display.edgeText ?? routeListHeadwayText(display.headway, display.sharedHeadway, compact, display);
  return display.noRegular ? IRREGULAR_PERIOD_SHORT_LABEL : null;
}

/**
 * The badge words on the agency card's and Near You's route rows (CIV-3751): the card's words, else the list's range where
 * the row has one. Undefined leaves the badge its own number.
 */
export function routeListBadgeLabel(display: Pick<RouteListDisplay, 'headway' | 'sharedHeadway' | 'edgeText' | 'wideRange'>): string | undefined {
  if (display.headway == null) return undefined;
  return display.edgeText ?? (display.sharedHeadway != null ? routeListHeadwayText(display.headway, display.sharedHeadway, false, display) : undefined);
}

/** The flag a list row's range is read with (routeListDisplay): CIV-2909's wide range (CIV-2967's widening sets it too). */
export type ListRangeFlags = Pick<RouteListDisplay, 'wideRange'>;

/**
 * CIV-3751: how frequencyDisplay reads a list row's range. A wide range (CIV-2909, and CIV-2967's widening to the map's wait)
 * lifts only the ratio cap; the 5-minute checks still apply, as before. Any other range is the one range rule.
 */
export function listRangeOptions(flags: ListRangeFlags | boolean = false): FrequencyShownOptions {
  const f: ListRangeFlags = typeof flags === 'boolean' ? (flags ? { wideRange: true } : {}) : flags;
  return f.wideRange ? { maxRatio: Infinity } : {};
}

/**
 * List text for a route's cadence: "every 30–60 min" with a shared-stretch range, else "every N
 * min". Compact drops "every" from the range so it fits a narrow table cell ("30–60 min"); a single number keeps it.
 * The range decision and the words are frequencyDisplay's (CIV-3751); `range` is the row's flags (or CIV-2909's wide flag).
 */
export function routeListHeadwayText(headway: number, sharedHeadway?: number | null, compact = false, range: ListRangeFlags | boolean = false): string {
  const options = listRangeOptions(range);
  const shown = frequencyShown(sharedHeadway, headway, options)?.top != null;
  return frequencyWithLowText(headway, sharedHeadway, compact && shown ? 'everyCompact' : 'every', options);
}
