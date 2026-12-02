import type { ShapeProperties, TimePeriod } from '../hooks/useIntervalStats';
import { featurePassesHeadwayFilter, routeFilterColourHeadway } from '../../shared/routeHeadwayFilter';
import { routeCardDisplayLimited } from './effectiveHeadway';
import { frequencyText } from '../../shared/frequencyDisplay';
import { branchDisplayHourHeadway } from './routeFacts';
import { rowStretchHourValue, rowTrips, unsteadyDirectionFallback } from './rowTrips';
import { hasRegularServiceInPeriod, isOneGapRow, variantRowHeadway, type RouteContract } from './stretchCard';
import { rowRunsThroughNight } from '../../shared/nightService';
import { PERIOD_COVERAGE_MAX_HEADWAY } from '../../shared/periodEligibility';
import type { PeriodKey } from '../../shared/config';

/** The card-level facts every row of the route card reads (CIV-992). */
export interface RouteCardRowContext {
  period: TimePeriod;
  /** The sparkline hour under the pointer, or null. */
  hoveredHour: number | null;
  /** The data carries the stretch roles (frequency focus). */
  stretchMode: boolean;
  /** #1185: the pooled main-stretch value this row reads (one destination run by several patterns, TTC 29 northbound). */
  pooledMainH?: number;
  /** #1232: the row's group shows a Shared stretch / Combined row, the one shared value the group has. */
  sharedRowShown?: boolean;
  /** CIV-1447: the main stretch's value, for a branch row that is its direction's only row (oneRowMainStretchHeadway). */
  oneRowMainH?: number;
  /** The route's all-day contract, on All day only. */
  allDay?: { filterValue: number | null; limited: boolean };
  /** The route's contract for the selected period. */
  contract?: RouteContract;
  /** The route has no regular cadence in the period. */
  noRegularService: boolean;
  /** The frequency filter's maximum headway (Infinity when off). */
  maxHeadway: number;
  /** CIV-995 (b): rows read their stretch's values (default); false keeps each row's own trips (lists, History, stop card). */
  stretchValues?: boolean;
  /**
   * #1506: the map colours lines section by section (beta). The line along a row's stretch then takes that stretch's own
   * grade, not the route's one colour, so the row's dot is never better than the number it shows (GO KI midday: "every
   * 120 min" to Kitchener had the route's orange dot, every 30, beside a grey line). The lists' range dot does the same.
   */
  sectionColours?: boolean;
  /** CIV-1959: the branch-readings switch, so a row's own late start or early end (rowPeriodEdge) is worded only behind it. */
  branchReadings?: boolean;
  /** #1823: rows whose stretch another destination's row runs too (rowStretchRunByOthers): they read their own trips. */
  stretchRunByOthers?: ReadonlySet<ShapeProperties>;
}

/** What one route card row shows: its number, its words and its colour (CIV-992; moved out of RouteCardHeadway). */
export interface RouteCardRowValue {
  /** The row's cadence before the irregular-period rule (a null row with no label is dropped). */
  displayH: number | null | undefined;
  /** Shown as the row's number. */
  headway: number | undefined;
  /** The row reads limited (or the irregular-period label). */
  isLimited: boolean;
  /** The row reads as the route does when it has no regular cadence. */
  rowNoRegular: boolean;
  /** #934 / D6: a late start, an early end or one gap inside steady service, in place of a long wait. */
  edgeText: string | undefined;
  /** The text beside or under the number. */
  headwayLabel: string | undefined;
  /** The number the row shows: its words' number where its words name one (CIV-1199), else its headway. */
  shownHeadway?: number;
  /** #1771: the later number of words that name a change partway ("…, then every 6 min"), where they do. */
  shownThen?: number;
  /** The filter's colour for the row's dot. */
  colorHeadway: number | null | undefined;
  trunkHeadway: number | null | undefined;
  dimmed: boolean;
}

/**
 * #1267 (DECISIONS 2026-10-31): the number a row shows for Overnight, the route's Night Service number (`contract`, the route's
 * Overnight filter value) on a row the Night mode lights, of a direction that passes; null on any other row. Never the row's own
 * 2-6 AM trips. The route card and the stop card (CIV-1764) both read it, so the two never disagree.
 */
export function overnightRowNumber(d: ShapeProperties, contract: Pick<RouteContract, 'filterValue'> | undefined): number | null {
  const own = d.directionFilterHeadwayByPeriod?.overnight;
  return typeof own === 'number' && rowRunsThroughNight(d) ? contract?.filterValue ?? null : null;
}

/**
 * #1850 (CIV-3013): a direction's only row (variant) reads its direction's filter value, except where that value is the
 * full-period wait of a stretch that starts late or stops early (an edge) while the stretch itself runs steadily more often:
 * settled rule #1268 (Ryan, 2026-11-01) has such a row read its own spacing, with "from" / "until" words where they are its own,
 * never the bare full-period wait (RTD 31 Saturday PM "to Evans" read 114 while it runs every 15; the far-north piece that stops
 * at 5:06 PM has its own line). The filter and the row's colour keep the direction's value.
 */
export function variantRowValue(d: ShapeProperties, period: TimePeriod): number | null | undefined {
  const value = variantRowHeadway(d, period);
  if (typeof value !== 'number' || period === 'all') return value;
  const key = period as PeriodKey;
  const every = d.stretchPeriodHeadway?.[key];
  const edgeWait = value > PERIOD_COVERAGE_MAX_HEADWAY && typeof every === 'number' && every < value
    && d.stretchPeriodSustained?.[key] === true && d.stretchPeriodOneGap?.[key] !== true && d.stretchPeriodEdge?.[key] != null;
  return edgeWait ? undefined : value;
}

/**
 * CIV-3750: the main stretch's row in an uneven period reads typical to worst wait whenever typical is the faster, with no
 * 5-minute or ratio check (#1142, Ryan 2026-10-27, CIV-1018; DECISIONS 2026-11-27 low end and 2026-12-01 CIV-3491 name it).
 */
const UNEVEN_PERIOD_RULE = '#1142 (CIV-1018): an uneven period reads typical to worst on the main stretch';
/** CIV-3750: rule D's evenly spaced trips over an hour apart read shortest to longest gap, however wide (CIV-2232, DECISIONS 2026-11-24). */
const EVEN_TRIPS_PAST_HOUR_RULE = 'CIV-2232 rule D: evenly spaced trips over an hour apart';

export function routeCardRowValue(d: ShapeProperties, ctx: RouteCardRowContext): RouteCardRowValue {
  const value = rowValueOf(d, ctx, false);
  // #2103 (CIV-3800): a direction with no filter value of its own (null: the route reads its other direction) left its only row
  // (variant) blank, "no data for this period"; such a row reads its own trips instead, as the route list does (Yakima 2 weekday
  // midday "to City Hall", every 30). Only a row that would show nothing: one that reads Irregular or Limited keeps its words.
  // A row whose own trips give no number either keeps its value (a direction with no trips in the period reads its no-trips words).
  if (value.headway != null || value.isLimited || value.rowNoRegular || ctx.hoveredHour != null || variantRowValue(d, ctx.period) !== null) return value;
  const own = rowValueOf(d, ctx, true);
  return own.headway != null ? own : value;
}

function rowValueOf(d: ShapeProperties, ctx: RouteCardRowContext, ownTrips: boolean): RouteCardRowValue {
  const { period, hoveredHour, stretchMode, allDay, contract, noRegularService, maxHeadway } = ctx;
  // Dimming and colour follow the one frequency rule (worst direction decides),
  // exactly as the map does; the row's own cadence stays display-only (#564).
  // CIV-3685: the dot reads the line's colour headway, so it follows the filter (edge-wait mask included) as the line does.
  const branchFilterHeadway = routeFilterColourHeadway(d, period);
  const dimmed = maxHeadway !== Infinity && !featurePassesHeadwayFilter(d, period, maxHeadway);
  // A main-stretch row the card cannot read a cadence for (its own gaps are uneven) takes its direction's filter
  // value. A tail never does: that value is the trunk's (#1115, Ryan 2026-10-26).
  // CIV-1069: the row's value, gap and part-period words come from the same trips.
  const runByOthers = ctx.stretchRunByOthers?.has(d) === true;
  const trips = rowTrips(d, period, { stretch: ctx.stretchValues !== false, branchReadings: ctx.branchReadings, stretchRunByOthers: runByOthers });
  const variantH = hoveredHour == null && !ownTrips ? variantRowValue(d, period) : undefined;
  // CIV-995 (b): the hovered hour reads the row's stretch where the row's value does, under the same checks.
  const stretchHour = hoveredHour != null && ctx.stretchValues !== false && !runByOthers ? rowStretchHourValue(d, hoveredHour) : undefined;
  const ownH = hoveredHour != null
    ? (stretchHour !== undefined ? stretchHour : branchDisplayHourHeadway(d, hoveredHour)) ?? trips.value
    : trips.value;
  // #1823: nor does a main row whose stretch other destinations run: the direction's value counts their trips, not its own.
  const directionH = stretchMode && hoveredHour == null && ownH == null && period !== 'all' && d.stretchRole !== 'tail' && !runByOthers
    ? d.directionFilterHeadwayByPeriod?.[period as keyof NonNullable<ShapeProperties['directionFilterHeadwayByPeriod']>]
    : undefined;
  const allDayH = allDay?.filterValue != null && hoveredHour == null ? allDay.filterValue : undefined;
  // All day: every row reads the route's all-day value, the number the lists and the map filter use.
  const directionFallback = allDayH ?? (typeof directionH === 'number' ? directionH : undefined);
  // #1142 (CIV-1018): an uneven period reads typical to worst ("every 5–18 min") on the main stretch's row, its number the
  // direction's worst wait, as the filter and colour use. A tail's own value stays (the direction's is the trunk's).
  const periodKey = period as keyof NonNullable<ShapeProperties['stretchPeriodTypical']>;
  const typical = period !== 'all' ? d.stretchPeriodTypical?.[periodKey] : undefined;
  const worst = period !== 'all' ? d.stretchPeriodHeadway?.[periodKey] : undefined;
  const uneven = stretchMode && hoveredHour == null && d.stretchRole === 'main' && variantH === undefined && allDayH == null
    && typeof typical === 'number' && typeof worst === 'number' && typical < worst
    ? { typical, worst }
    : undefined;
  const pooledH = hoveredHour == null && allDayH == null && variantH === undefined ? ctx.pooledMainH : undefined;
  // #1267: Overnight reads the Night Service verdict, which grades the whole route: a row the Night mode lights, of a
  // direction that passes, shows the route's number; any other row none (NYC subway S's 42 St shuttle stops at night
  // while its other pieces run). Never the row's own 2-6 AM trips, a range or part-period words, so a card cannot say
  // "every 71" beside Night Service 30 (TTC 301).
  const nightRow = period === 'overnight' && stretchMode && hoveredHour == null && d.directionFilterHeadwayByPeriod !== undefined;
  const nightH = nightRow ? overnightRowNumber(d, contract) : undefined;
  const displayH = nightRow ? nightH! : variantH !== undefined ? variantH : pooledH ?? uneven?.worst ?? directionFallback ?? ownH;
  // #934 and D6: the main stretch's row names a late start, an early end or one gap inside
  // steady service, in place of a long wait or "limited"; the dot keeps the filter's colour.
  // A period that is one gap between a few departures (#955) has no cadence to word.
  const edgeText = !nightRow && hoveredHour == null && variantH === undefined && allDayH == null ? trips.partPeriod : undefined;
  // #962: a row whose number would be its unsteady direction's worst wait reads no regular service.
  const fallbackUnsteady = !nightRow && displayH === directionH && pooledH === undefined && !uneven && allDayH == null
    && variantH === undefined && unsteadyDirectionFallback(d, period, trips);
  // CIV-1251 (Ryan, 2026-11-01): a branch row shows only its own number; the Shared stretch row gives the shared number.
  // CIV-1447 (Ryan, 2026-11-13): a branch row that is its direction's only row has no Shared stretch row above it, so it
  // reads the range from the main stretch to itself ("every 15–54 min"), unless it has words of its own (a late start, an
  // early end, a gap or an uneven period). The row draws the range only where the branch is slower (headwayRangeShown).
  const ownWords = edgeText != null || uneven != null;
  const trunkHeadway = hoveredHour == null && !nightRow && variantH === undefined && allDayH == null && !ownWords ? ctx.oneRowMainH : undefined;
  // The stop card's rule (hasRegularServiceInPeriod), so the two cards agree. #954: when
  // the route has no regular cadence in the period, a row still shows its own direction
  // value when it has one (SF Muni 8 PM: Fisherman's Wharf every 8), on data that carries
  // the one-gap flag; every other row, and All day, reads as the route does. #955: a number
  // that is one gap between a few departures is not a cadence (TTC 10 weekday midday to
  // Victoria Park, 09:07 then 14:22: "every 315"); a row with a steady value of its own keeps it.
  // CIV-1069: a headsign that does not run itself in the period reads Irregular, not the stop's other trips.
  const rowNoRegular = nightRow ? nightH == null || trips.noOwnService : hoveredHour == null && (
    (noRegularService && (period === 'all' || d.stretchPeriodOneGap === undefined || !hasRegularServiceInPeriod(d, period) || displayH == null))
    || isOneGapRow(d, period)
    || fallbackUnsteady
    || (trips.noOwnService && variantH === undefined && allDayH == null)
    // #1909: a pooled row speaks for every pattern on its stretch, so its own trips' spacing is no verdict on it (Broome 35
    // Saturday eastbound: two same-path patterns every 120 each, every 60 together).
    || (trips.waitNotCadence === true && pooledH === undefined));
  const isLimited = rowNoRegular
    ? true
    : displayH == null && hoveredHour == null && routeCardDisplayLimited(d, period);
  // CIV-1579 (Ryan, 2026-11-15, option 1): an end of the row's line under the branch rule's minimum (D1: 5 stops and 1 km)
  // that runs slower keeps the row at the route's own number, the same number as the route list and chooser; the map's
  // section colours show the slow end. (CIV-1595 had read it as a range, or one big slow number such as TTC 927's "every 306".)
  const rangeLow = trunkHeadway;
  const shownHeadway = rowNoRegular ? undefined : (edgeText != null && trips.partPeriodEvery != null ? trips.partPeriodEvery : uneven ? uneven.worst : displayH ?? undefined);
  const dotHeadway = ctx.sectionColours && typeof branchFilterHeadway === 'number' && shownHeadway != null
    ? Math.max(branchFilterHeadway, shownHeadway)
    : branchFilterHeadway;
  return {
    displayH,
    headway: rowNoRegular ? undefined : displayH ?? undefined,
    shownHeadway,
    ...(edgeText != null && !rowNoRegular && trips.partPeriodThen != null ? { shownThen: trips.partPeriodThen } : {}),
    isLimited,
    rowNoRegular,
    edgeText,
    headwayLabel: !nightRow && hoveredHour == null && variantH === undefined
      ? (edgeText ?? (uneven ? frequencyText(uneven.typical, uneven.worst, 'about', { settledRule: UNEVEN_PERIOD_RULE })
        // CIV-2232: evenly spaced trips over an hour apart read shortest to longest gap ("every 58–71 min").
        : trips.range && displayH === trips.value && !rowNoRegular ? frequencyText(trips.range.low, trips.range.high, 'about', { settledRule: EVEN_TRIPS_PAST_HOUR_RULE }) : undefined))
      : undefined,
    colorHeadway: hoveredHour == null && !rowNoRegular ? dotHeadway : undefined,
    trunkHeadway: rangeLow,
    dimmed,
  };
}
