import type { HoveredBranch, ShapeProperties, TimePeriod } from './cardTypes';
import type { PeriodKey } from './config';
import { resolveBranchLabel } from './format';
import { directionBranchFallback } from './headsignDisplay';
import { hasDirectionPeriodService, mainStretchEdge, periodEdgeText, rowIrregularInPeriod } from './effectiveHeadway';
import { headwayPeriodShape } from './headwayText';
import { buildRouteServiceSummary } from './routeFacts';
import { unevenPeriodMaxGap } from './routeCardUneven';
import { rowOwnTreatment, rowOwnTripsEven, rowTrips } from './rowTrips';
import { routeCardRowValue, type RouteCardRowValue } from './routeCardRowValue';
import { dirIdNum, groupTrunkHeadway, oneRowMainStretchHeadway, sharedStopIdsForBranches, sharedStretchHeadway, shouldShowTrunkSummary, sparklineSourceDirections, stretchSharedGap, stretchSharedHeadway } from './routeCardTrunk';
import { sharedStretchStopsTop } from './sharedStretchStops';
import { shouldShowDirectionSections } from './routeCardDirectionLayout';
import { originOnlyLabel, rowLabelWithOrigin } from './rowOriginLabel';
import { branchBase, branchCodeOf } from './branchCode';
import { hasStretchRoles, routeFilterAllDayContract, routeFilterContract, rowStretchRunByOthers, stretchRowFeatures, type RouteContract } from './stretchCard';
import { branchRowValue, directionPieceTreatments, namedRowPiece, tailText } from './branchReadings';
import { BRANCH_READINGS_ENABLED } from './rules/flags';
import { featurePassesHeadwayFilter } from './routeHeadwayFilter';
import { headwayAbout } from './headwayText';
import { frequencyShown, frequencyText, frequencyWithLowText } from './frequencyDisplay';
import { LIMITED_SERVICE_LABEL, noNumberRowLabel, noServiceInPeriodText, SHARED_STRETCH_LABEL } from './noticeCopy';
import { formatPeriodRangeLong, SPARKLINE_HOURS, TIME_PERIODS } from './config';
import { buildDirectionGroups, type RouteCardDirectionGroup } from './routeCardDirectionGroups';
import { copyPeriodEdge } from './periodEdge';
import { ownDeparturesInPeriod } from './ownDepartures';
import { directionHourSeries, type SharedStretchIn, type SharedStretchReading } from './hourChartModel';
import { rowNightGrade, type NightServiceFrequency } from './nightService';

/**
 * The route card's rows, built once (CIV-987). Every part of the card (rows, Shared stretch / Combined row, hover and the
 * map highlight, the hour chart's groups, notices, the issue report) reads this model instead of re-reading the
 * direction groups its own way. Each row has a stable id. Building it changes nothing on screen: the card it renders is
 * the same markup as before, checked against a full-card dump of 12 agencies.
 */

/** The last two words held together, so a wrapped value never leaves one word alone on its line (Compare, CIV-844). */
export function keepLastWordsTogether(text: string): string {
  return text.replace(/ (\S+)$/, ' $1');
}

export interface CardRow {
  /** Stable within the card: direction, place among its rows, destination and pattern. */
  id: string;
  dirId: number;
  feature: ShapeProperties;
  /** The destination text on the row (with its origin when two rows share a destination). */
  label: string;
  /** What hovering the row sends (none for a row without a destination). */
  hover: HoveredBranch | null;
  /** CIV-3805: the label naming only the origin, and the destination words it leaves out; used only under a row naming that destination. */
  originOnly?: { label: string; destination: string };
  /** The Night mode's grade (CIV-934): 30, 60, or none. */
  night?: { grade: NightServiceFrequency | null; partOfRoute: boolean };
  /** The daytime row's number, words, colour and layout, for the chart hour under the pointer (null: none). */
  display: (hoveredHour: number | null) => CardRowDisplay;
}

export interface CardRowDisplay {
  value: RouteCardRowValue;
  limitedLabel?: string;
  singleLine: boolean;
  valueEnd: boolean;
  /** CIV-2909: the number is a branch piece's own reading, which a piece gets only under rule D (3 or more evenly spaced trips). */
  pieceNumber?: true;
}

export interface CardSpanRow {
  label: string;
  /** The one span branch the row stands for (none on the row naming several). */
  feature?: ShapeProperties;
  hover: HoveredBranch | null;
}

export interface CardSharedRow {
  label: string;
  headway: number;
  /** CIV-1251 row 8: the shared stretch's own late start or early end ("every 15 min from 8:07 AM"), in place of the number. */
  edgeText?: string;
  /** #1825: the in-service spacing edgeText names, where `headway` is the full-window wait the colour uses (a trunk tail). Lists read this. */
  edgeEvery?: number;
  /** CIV-3491: the slowest stop on the stretch where every stop reads slower than the row (sharedStretchStopsTop); the row reads "every headway–unevenTop min". */
  unevenTop?: number;
  hover: HoveredBranch;
}

export interface CardGroup {
  /** The direction group the rows come from (also the hour chart's input). */
  source: RouteCardDirectionGroup;
  dirId: number;
  boundLabel?: string;
  shared: CardSharedRow | null;
  /** A route that fails the filter as a whole can still have a shared stretch that passes. */
  onlySharedPasses: boolean;
  rows: CardRow[];
  /** Span-only branches not already a row: one row each when there is one, else one row naming them all. */
  spanRows: CardSpanRow[];
  hasVisibleRows: boolean;
}

export interface RouteCardModelInput {
  directions: ShapeProperties[];
  routeShortName: string | null;
  routeLongName: string | null;
  directionGroups: RouteCardDirectionGroup[];
  agencyFeatures?: readonly GeoJSON.Feature[];
  period: TimePeriod;
  maxHeadway: number;
  nightView: boolean;
  /** Compare (CIV-844). */
  stableColors: boolean;
  /** Not read: the card and its report show span rows whether or not the irregular-service filter is on (#1230). */
  hideSpan: boolean;
  /** CIV-995 (b): rows read their stretch's values (default). false keeps each row's own trips: the lists' range and History
   * (routeCardLowestHeadway) and the stop card's no-number words (routeCardNoNumberWords) don't change with the card. */
  stretchValues?: boolean;
  /** #1506: the map colours lines section by section (beta, FEATURES.segmentColours); see RouteCardRowContext.sectionColours. */
  sectionColours?: boolean;
  /** CIV-1959 B3: the trunk line and each branch's own reading or no number, from the pieceReadings data. Behind BRANCH_READINGS_ENABLED. */
  branchReadings?: boolean;
}

export interface RouteCardModel {
  stretchMode: boolean;
  contract: RouteContract | undefined;
  allDay: { filterValue: number | null; limited: boolean } | undefined;
  noRegularService: boolean;
  noRegularLabel: string;
  /** CIV-1251: what a row the card can't give a number reads (noNumberRowLabel): Irregular in a period, or overnight on the Night card. */
  limitedWord: string;
  hasPeriodService: boolean;
  hasPartialPeriodService: boolean;
  /** The longest rider-meaningful gap for the uneven notice (0: none). Read only when the beta flag is on. */
  unevenGap: () => number;
  primaryMultiBranch: RouteCardDirectionGroup | undefined;
  activeRangeDirections: ShapeProperties[];
  doesNotRun: boolean;
  /** Identical unnamed directions shown as one. */
  collapseGroups: boolean;
  /** The groups the card shows, after collapsing identical unnamed directions. */
  displayGroups: RouteCardDirectionGroup[];
  showDirectionSections: boolean;
  groups: CardGroup[];
  /** Each shown row's number, for the part-period filter notice (CIV-1069). */
  rowHeadways: number[];
  reportServiceLines: string[];
}

/** A row matches the hovered one by headsign (or the core row's headsigns) and, when the hovered row has one, its pattern (#1064). */
export function matchesHoveredBranch(hoveredBranch: HoveredBranch | null, headsign: string | null | undefined, routeVariant: string | null | undefined): boolean {
  return (hoveredBranch?.headsign === headsign || hoveredBranch?.headsigns?.includes(headsign ?? '') === true)
    && (!hoveredBranch?.routeVariant || (routeVariant ?? '') === hoveredBranch.routeVariant);
}

/** The row is the hovered one (the Shared stretch row's hover lights only itself, not the rows it combines). */
export function rowIsHovered(hoveredBranch: HoveredBranch | null, row: { dirId: number; feature: ShapeProperties }): boolean {
  return dirIdNum(hoveredBranch?.directionId) === dirIdNum(row.dirId) && hoveredBranch?.isCore !== true
    && matchesHoveredBranch(hoveredBranch, row.feature.headsign, row.feature.routeVariant);
}

/** The Shared stretch / Combined row of this group is hovered. */
export function sharedIsHovered(hoveredBranch: HoveredBranch | null, dirId: number): boolean {
  return hoveredBranch?.isCore === true && dirIdNum(hoveredBranch.directionId) === dirIdNum(dirId);
}

/** CIV-1456: the row's branch ID, from processing's headsign code, the route_variant or a lettered short name, in that order. */
export function rowBranchCode(row: Pick<ShapeProperties, 'branchCode' | 'routeVariant' | 'routeShortName'>, base: string): string | null {
  return branchCodeOf(row.branchCode, base) ?? branchCodeOf(row.routeVariant, base) ?? branchCodeOf(row.routeShortName, base);
}

/** A row label led by its branch ID, in the card's "variant · label" form; unchanged with no ID or one it already shows. */
export function withBranchCode(label: string, code: string | null): string {
  if (!code) return label;
  if (!label) return code;
  return label.toUpperCase().startsWith(code.toUpperCase()) ? label : `${code} · ${label}`;
}

function rowHover(dirId: number, headsign: string | null | undefined, routeVariant?: string | null): HoveredBranch | null {
  if (!headsign) return null;
  return { directionId: dirId, headsign, ...(routeVariant ? { routeVariant } : {}) };
}

/**
 * One direction's card lines, label and value, row by row: the shared stretch (with each branch's spread), each branch
 * row and each span-only row. The one reading of what the card shows, for the issue report (#1230) and Live's Scheduled
 * rows (CIV-2045: Live reads the card's rows, never its own range across stops).
 */
export function cardGroupLines(group: CardGroup, gi: number, limitedWord: string, /** The shared line adds each branch's spread (the report); off where the branch rows follow on screen (Live). */ branchSpread = true): { label: string; value: string; shared?: true }[] {
  const shown = group.rows.map(row => ({ row, value: row.night ? null : row.display(null).value }));
  const branchHeadways = [...new Set(shown
    .map(({ value }) => (value && !value.isLimited ? value.headway : undefined))
    .filter((h): h is number => h != null))].sort((a, b) => a - b);
  const sharedLines = group.shared
    ? [{ label: group.shared.label, value: `${group.shared.edgeText ?? frequencyText(group.shared.headway, group.shared.unevenTop, 'about')}${!branchSpread || branchHeadways.length === 0 ? ''
      // CIV-3750: the spread under the one range rule (CIV-1143 B): ends under 5 min apart read as the slowest branch. No
      // ratio cap: every branch's own row follows with its number, as a list's slow line does (CIV-2909).
      : `; each branch ${frequencyWithLowText(branchHeadways[branchHeadways.length - 1], branchHeadways[0], 'about', { maxRatio: Infinity })}`}`, shared: true as const }]
    : [];
  // The report's whole job is completeness: a row whose label is empty (redundant with its section) still gets one (#300).
  const branchLines = shown.map(({ row }) => ({ label: row.label || row.feature.headsign?.trim() || directionBranchFallback(row.feature.directionId ?? gi), value: reportRowValueText(row) }));
  const spanLines = group.spanRows.filter(span => span.label).map(span => ({ label: span.label, value: limitedWord }));
  return [...sharedLines, ...branchLines, ...spanLines];
}

/**
 * The words a row's value shows on the card (RouteDirectionRow): its limited words, the trunk-to-branch range, its own
 * words or its number. Null data reads "no data for this period", never a claim that nothing runs (#297).
 */
/**
 * CIV-3750: the Shared stretch row's figure, one reading for the card and its Live schedule line: CIV-3491's range like its
 * stops (the number, then the slowest stop, which sharedStretchStopsTop already checked), else the number with its own words.
 * The Live map card had dropped the range and read one number beside the same row's range off Live.
 */
export function sharedRowFigure(shared: Pick<CardSharedRow, 'headway' | 'edgeText' | 'unevenTop'>): { headway: number; trunkHeadway?: number; headwayLabel?: string } {
  return shared.unevenTop != null
    ? { headway: shared.unevenTop, trunkHeadway: shared.headway }
    : { headway: shared.headway, headwayLabel: shared.edgeText };
}

export function reportRowValueText(row: CardRow): string {
  if (row.night) return row.night.grade != null ? headwayAbout(row.night.grade) : noNumberRowLabel({ nightView: true });
  const { value, limitedLabel } = row.display(null);
  if (value.isLimited) return limitedLabel ?? LIMITED_SERVICE_LABEL;
  if (value.headway == null) return 'no data for this period';
  const range = frequencyShown(value.trunkHeadway, value.headway);
  if (range?.top != null) return frequencyText(range.value, range.top, 'about');
  return value.headwayLabel ?? headwayAbout(value.headway);
}

/**
 * CIV-3805 (#2106; manager 2026-12-02, Option 1's own words "when the row above already names where it goes"): a row
 * that would read "from A to B" names only "from A" when the row directly above it, as shown, ends with "to B". A row
 * shortened this way no longer names B, so the next row keeps its destination.
 */
export function shortenUnderSameDestination(rows: CardRow[]): CardRow[] {
  const out: CardRow[] = [];
  for (const row of rows) {
    const above = out[out.length - 1];
    const short = row.originOnly && above && above.label.endsWith(row.originOnly.destination) ? row.originOnly.label : null;
    out.push(short ? { ...row, label: short } : row);
  }
  return out;
}

export function buildRouteCardModel(input: RouteCardModelInput): RouteCardModel {
  const { directions, directionGroups, agencyFeatures, period, maxHeadway, nightView, stableColors } = input;
  const stretchValues = input.stretchValues !== false;
  const branchReadings = input.branchReadings ?? BRANCH_READINGS_ENABLED;
  // Frequency focus: rows come from the stretches, and the route-level number is the filter's own value with its range.
  const stretchMode = hasStretchRoles(directions);
  const contract = routeFilterContract(directions, period);
  // All day reads the route's all-day filter value (routeAllDayHeadway), the same as the lists.
  const allDay = period === 'all' ? routeFilterAllDayContract(directions) : undefined;
  const noRegularService = (contract != null && contract.filterValue == null && contract.runs)
    || (allDay != null && allDay.filterValue == null);
  const noRegularLabel = noNumberRowLabel({ nightView });
  const limitedWord = noRegularLabel;
  // #1823: rows whose stretch another destination's row runs too read their own trips (rowStretchRunByOthers).
  const stretchRunByOthers = new Set(stretchMode && stretchValues ? directionGroups.flatMap(group =>
    group.realTier.filter(d => rowStretchRunByOthers(d, group.directionFeatures ?? group.realTier, period))) : []);
  const hasPeriodService = period === 'all' || directionGroups.some(group =>
    // #773: a row that reads "Runs irregularly" for a long gap (waitNotCadence) still runs in the period.
    group.realTier.some(direction => { const t = rowTrips(direction, period, { stretch: stretchValues, stretchRunByOthers: stretchRunByOthers.has(direction) }); return t.value != null || t.waitNotCadence === true; }) ||
    group.span.length > 0,
  );
  const hasPartialPeriodService = period !== 'all' && !hasPeriodService && directions.some(direction =>
    hasDirectionPeriodService(direction, period),
  );
  // Largest multi-branch direction group: the same branches as the Westbound / Eastbound rows.
  const primaryMultiBranch = directionGroups
    .filter(g => g.realTier.length >= 2)
    .sort((a, b) => b.realTier.length - a.realTier.length)[0];
  const activeRangeDirections = sparklineSourceDirections(directions, primaryMultiBranch?.realTier);

  const allLackHeadsigns = directionGroups.every(g => g.realTier.every(d => !d.headsign));
  const groupHeadway = (g: RouteCardDirectionGroup) => g.realTier[0]
    ? buildRouteServiceSummary(g.realTier[0]).branch.value
    : null;
  const collapseGroups = allLackHeadsigns && directionGroups.length > 1 &&
    directionGroups.every(g => groupHeadway(g) === groupHeadway(directionGroups[0]));
  // The filter has no value and the route does not run in this period: no rows, no numbers, no "limited" (the map draws nothing).
  // #1277: a period the route only runs part of (TTC 110 Sunday AM, from 7:52 AM) still runs where a row reads its start or
  // end ("every 30 min from 7:53 AM", rowReadsPeriodEdge): the card shows those rows, and only those (no "limited" beside
  // them), not "no scheduled trips".
  const noFilterValue = contract != null && contract.filterValue == null && !contract.runs;
  const partPeriodGroups = noFilterValue && period !== 'all'
    ? directionGroups
      // CIV-2232: a row whose start or end words gave way to "Runs irregularly" (too few or uneven trips) still runs part of the period.
      .map(group => ({ ...group, realTier: group.realTier.filter(direction => { const t = rowTrips(direction, period, { stretch: stretchValues, branchReadings, stretchRunByOthers: stretchRunByOthers.has(direction) }); return t.partPeriod != null || t.irregularPastHour === true; }), span: [] }))
      .filter(group => group.realTier.length > 0 || sharedStretchEdge(group, period, stretchMode) != null)
    : [];
  const doesNotRun = noFilterValue && partPeriodGroups.length === 0;
  const displayGroups = doesNotRun ? [] : partPeriodGroups.length > 0 ? partPeriodGroups : collapseGroups ? [directionGroups[0]] : directionGroups;
  const needsNumbered = allLackHeadsigns && !collapseGroups && directionGroups.length > 1;
  const showDirectionSections = shouldShowDirectionSections(displayGroups);
  // A destination's name under its direction, the same in the rows and the issue report.
  const destinationLabel = (group: RouteCardDirectionGroup, direction: ShapeProperties, gi: number) => resolveBranchLabel({
    headsign: direction.headsign,
    shortName: input.routeShortName ?? '',
    longName: input.routeLongName ?? '',
    directionId: needsNumbered ? gi : group.dirId,
    multipleDirections: showDirectionSections,
    sectionBoundLabel: showDirectionSections ? group.boundLabel : undefined,
  });
  // CIV-1456: a branch row leads with the branch ID the agency's data names (TTC 52A, GO 41G, Halifax 10B); no ID, no change.
  const base = branchBase(input.routeShortName ?? '');
  // A row speaks for one branch only when nothing else to its destination in that direction carries another ID (or none):
  // a row that stands for 10A, 10B and 10C to one stop, or a stretch row several variants share, gets no ID.
  const destinationKey = (d: ShapeProperties) => (d.headsign ?? '').trim().toLowerCase();
  const rowCode = (group: RouteCardDirectionGroup, d: ShapeProperties): string | null => {
    const code = rowBranchCode(d, base);
    if (!code) return null;
    const key = destinationKey(d);
    if (group.realTier.filter(r => destinationKey(r) === key).length > 1) return code;
    const peers = (group.directionFeatures ?? directions.filter(x => dirIdNum(x.directionId) === dirIdNum(group.dirId))).filter(x => destinationKey(x) === key);
    return peers.every(p => rowBranchCode(p, base) === code) ? code : null;
  };
  // CIV-3036 (Ryan picked 1, 2026-11-26): where another row in the direction leads with a branch ID, a row with none leads
  // with the plain route number, so the rows read alike (TTC "504C · to Roncesvalles", then "504 · to Dundas West").
  const rowLeadCode = (group: RouteCardDirectionGroup, d: ShapeProperties): string | null =>
    rowCode(group, d) ?? ([...group.realTier, ...group.span].some(x => x !== d && rowCode(group, x) != null) ? base : null);
  const branchLabel = (group: RouteCardDirectionGroup, direction: ShapeProperties, gi: number) =>
    withBranchCode(rowLabelWithOrigin(destinationLabel(group, direction, gi), direction, group.realTier), rowLeadCode(group, direction));
  const branchOriginOnly = (group: RouteCardDirectionGroup, direction: ShapeProperties, gi: number): CardRow['originOnly'] => {
    const destination = destinationLabel(group, direction, gi);
    const origin = originOnlyLabel(destination, direction, group.realTier);
    return origin ? { label: withBranchCode(origin, rowLeadCode(group, direction)), destination } : undefined;
  };
  // CIV-3911: filled only while a row under a Shared stretch line with its words is read again (below).
  const ownWordsUnderShared = new Set<ShapeProperties>();
  const rowContext = { period, hoveredHour: null, stretchMode, allDay, contract, noRegularService, maxHeadway, stretchValues, sectionColours: input.sectionColours, branchReadings, stretchRunByOthers, ownWordsUnderShared };
  const rowDisplay = (d: ShapeProperties, pooledMainH?: number, sharedRowShown?: boolean, oneRowMainH?: number) => (hoveredHour: number | null): CardRowDisplay => {
    const value = routeCardRowValue(d, { ...rowContext, hoveredHour, pooledMainH, sharedRowShown, oneRowMainH });
    return {
      value,
      limitedLabel: value.isLimited && value.edgeText ? value.edgeText : value.rowNoRegular || value.isLimited
        ? (word => (stableColors ? keepLastWordsTogether(word) : word))(value.rowNoRegular ? noRegularLabel : limitedWord)
        : undefined,
      // Compare (CIV-844): a row that reads "Irregular" puts the whole
      // destination name on its line and the value under it (the row's own wrap layout), never "to Roncesval…".
      singleLine: !(stableColors && value.rowNoRegular),
      valueEnd: stableColors && value.rowNoRegular,
    };
  };

  const buildGroup = (group: RouteCardDirectionGroup, gi: number, readStamp = true): CardGroup => {
    // CIV-3890: the card's headline comes from the direction's reading (directionReading), as the hour chart's bars do.
    const work = directionHeadlineWork(group, period, { agencyFeatures, maxHeadway, stretchMode, nightView, branchReadings });
    const { groupShared, sharedEdge, hasCoreSummary: groupHasCoreSummary, coreHeadway: groupCoreHeadway } = work.parts;
    // CIV-3886: the headline is the one the release stamped (CIV-3885) where it has one for this view, else the reading's own.
    const stamped = readStamp ? stampedHeadline(group, period, { maxHeadway, nightView, agencyFeatures, branchReadings }) : undefined;
    const headline = stamped !== undefined ? stamped : work.headline;
    // Without branch pieces the headline is the Shared stretch row's own figure; with them it is the trunk line's (below),
    // and the row's figure stays the parts' (its hover still reads it).
    const rowHeadline: SharedStretchReading | null = work.branch?.pieces
      ? (groupHasCoreSummary && groupCoreHeadway != null ? { headway: groupCoreHeadway, ...(sharedEdge ? { edge: sharedEdge } : {}) } : null)
      : headline;
    const onlySharedPasses = groupShared != null && maxHeadway !== Infinity
      && group.realTier.some(d => !featurePassesHeadwayFilter(d, period, maxHeadway));
    const groupSharedStopIds = groupShared?.stopIds ?? (groupHasCoreSummary ? sharedStopIdsForBranches(group.realTier) : []);
    const coreHeadsigns = group.realTier
      .filter(d => !rowIrregularInPeriod(d, period) && d.tier !== 'span' && !/drop[- ]?offs?\s+only/i.test(d.headsign ?? ''))
      .map(d => d.headsign)
      .filter((headsign): headsign is string => !!headsign);
    // CIV-3491 (Ryan, 2026-12-01, "1"): where every stop on the shared stretch reads slower than the row (the stops' pooled
    // evenness test refused the merged departures), the row reads as a range like its stops ("every 15–28 min").
    const unevenTop = groupHasCoreSummary && groupCoreHeadway != null && !sharedEdge && !nightView && period !== 'all'
      ? sharedStretchStopsTop(agencyFeatures, group, period, groupCoreHeadway) : null;
    // CIV-3865: a line read from a stretch that runs unevenly in the period says so ("every 15 min, with one 32 min gap").
    const sharedGap = stretchMode && !nightView && !sharedEdge && groupShared == null ? stretchSharedGap(group, period, groupCoreHeadway) : undefined;
    const sharedRow: CardSharedRow | null = rowHeadline
      ? {
        // CIV-1251: one name for the shared part of a route; how its number was worked out belongs in the glossary.
        label: SHARED_STRETCH_LABEL,
        headway: rowHeadline.headway,
        ...(rowHeadline.edge ? { edgeText: periodEdgeText(rowHeadline.edge) } : sharedGap ? { edgeText: headwayPeriodShape(sharedGap) } : {}),
        ...(unevenTop != null && !sharedGap ? { unevenTop } : {}),
        hover: { directionId: group.dirId, headsigns: coreHeadsigns, sharedStopIds: groupSharedStopIds, sharedHeadway: rowHeadline.headway, isCore: true },
      }
      : null;
    // CIV-1447: a direction whose only row is a branch reads the range from the main stretch to that branch.
    const oneRowMainH = stretchMode && !nightView && sharedRow == null ? oneRowMainStretchHeadway(group, period) ?? undefined : undefined;

    const rows: CardRow[] = group.realTier.map((d, i) => {
      const base = {
        id: `${group.dirId}:${i}:${(d.headsign ?? '').trim().toLowerCase()}:${d.routeVariant?.trim().toLowerCase() ?? ''}`,
        dirId: group.dirId,
        feature: d,
        label: branchLabel(group, d, gi),
        originOnly: branchOriginOnly(group, d, gi),
        hover: rowHover(group.dirId, d.headsign, d.routeVariant),
      };
      if (nightView) {
        // The row's night grade: 30, 60 or 90, the strictest night check it passes, as the Night list reads it
        // (an upper bound, never overstated; CIV-1329).
        const grade = rowNightGrade(d);
        return { ...base, night: { grade, partOfRoute: d.nightServicePartOfRoute === true }, display: rowDisplay(d) };
      }
      const display = rowDisplay(d, group.pooledMain?.feature === d ? group.pooledMain.headway : undefined, sharedRow != null, oneRowMainH);
      // CIV-3802: a row the agency named reads its piece reading (the trunk's, or its own branch's) wherever the data gives it a number,
      // as other branch rows do. A piece with no number (the steadiness test withholds the figure) reads "Irregular", the existing verdict,
      // never the row's own trips: GO LW PM peak "to Aldershot" would read every 60 from the 4 trains that end there. Only rows the pipeline marked (stretchNamedRow).
      const piece = branchReadings ? namedRowPiece(d, period) : null;
      if (!piece) return { ...base, display };
      if (piece.t === 'limited') {
        return { ...base, display: (hoveredHour: number | null): CardRowDisplay => {
          const shown = display(hoveredHour);
          const own = branchRowValue(shown.value, piece, stableColors ? keepLastWordsTogether(noRegularLabel) : noRegularLabel);
          return { ...shown, value: own.value, limitedLabel: own.limitedLabel, singleLine: !stableColors, valueEnd: stableColors };
        } };
      }
      return { ...base, display: (hoveredHour: number | null): CardRowDisplay => {
        const shown = display(hoveredHour);
        return { ...shown, value: branchRowValue(shown.value, piece, noRegularLabel).value, pieceNumber: true as const };
      } };
    });
    // CIV-995 Q2 (Ryan, 2026-11-13): now that a direction's main row reads every bus on its stretch, the Shared stretch row
    // often repeats its number. It is left out when it shows exactly the same number as a main row of the group, and kept
    // whenever they differ (or it words a late start or early end). Only on the card (stretchValues): the stop card's
    // no-number words and the lists read the model as before.
    const repeats = sharedRow != null && stretchValues && !sharedRow.edgeText && rows.some(row => {
      if (row.feature.stretchRole !== 'main' || row.night) return false;
      const v = row.display(null).value;
      // A main row reading the range from that number to its short end (#1502) repeats it too.
      return !v.isLimited && !v.headwayLabel && (v.trunkHeadway ?? v.headway) === sharedRow.headway;
    });
    let shared = repeats ? null : sharedRow;
    let finalRows = rows;
    // CIV-1959 B3 (BRANCH_READINGS_ENABLED, data from ATLAS_BRANCH_READINGS=1): with the headline from the trunk, the branch wait
    // must be visible. The trunk is one line, always shown (no 0.65 rule), and each branch is its own line from its piece:
    // a reading, "every N until HH:MM" for a tail, or the no-number words (noNumberRowLabel) for a piece with too few or uneven trips. A branch the card hid for the period (#1115)
    // gets its line back. The main stretch's own row stays (it names a destination) and the trunk line is left out only when that row already reads the same number.
    const { slotFeatures, hasSlot, pieces } = work.branch
      ?? { slotFeatures: [] as ShapeProperties[], hasSlot: (_index: number) => false, pieces: null };
    if (pieces) {
      // Branch pieces always give a trunk reading; a stamp that says none (a release that disagrees) never blanks the line.
      const trunkValue = (headline ?? work.headline)!.headway;
      // The trunk is one line, always shown, unless a main row already reads exactly that number (Ryan, CIV-995 Q2: not twice).
      const mainRowIsTrunk = pieces.trunk.t === 'reading' && rows.some(row => {
        if (row.feature.stretchRole !== 'main' || row.night) return false;
        const v = row.display(null).value;
        return !v.isLimited && !v.headwayLabel && (v.trunkHeadway ?? v.headway) === trunkValue;
      });
      shared = mainRowIsTrunk ? null : {
        label: SHARED_STRETCH_LABEL,
        headway: trunkValue,
        ...(pieces.trunk.t === 'tail' ? { edgeText: tailText(pieces.trunk), edgeEvery: pieces.trunk.every } : (() => {
          // CIV-3491: the trunk line reads like its stops too.
          const top = period !== 'all' ? sharedStretchStopsTop(agencyFeatures, group, period, trunkValue) : null;
          return top != null ? { unevenTop: top } : {};
        })()),
        hover: sharedRow?.hover ?? { directionId: group.dirId, headsigns: coreHeadsigns, sharedStopIds: groupSharedStopIds, sharedHeadway: trunkValue, isCore: true },
      };
      const rowOf = (d: ShapeProperties, i: number): CardRow => {
        const base = rows.find(r => r.feature === d);
        return base ?? {
          id: `${group.dirId}:piece${d.stretchIndex ?? i}:${(d.headsign ?? '').trim().toLowerCase()}`,
          dirId: group.dirId, feature: d, label: branchLabel(group, d, gi), originOnly: branchOriginOnly(group, d, gi), hover: rowHover(group.dirId, d.headsign, d.routeVariant), display: rowDisplay(d),
        };
      };
      const tailRows = slotFeatures.flatMap((d, i) => {
        const t = pieces.branches.get(d.stretchIndex ?? 0);
        if (!t) return rows.filter(r => r.feature === d);
        const row = rowOf(d, i);
        // A piece's reading counts every trip on that stretch, so it stands for the row only where all of the row's own trips run it
        // (stretchRowPeriods, as rowStretchReading has it), and never reads better than the row's own number today: a destination
        // that shares the stretch with another keeps its own wait, never the pooled one (overstating service is worse). A piece with no number
        // holds either way: the row's trips are a part of the piece's.
        const stands = d.stretchRowPeriods?.includes(period as PeriodKey) ?? false;
        return [{ ...row, display: (hoveredHour: number | null): CardRowDisplay => {
          const shown = row.display(hoveredHour);
          const today = shown.value.isLimited || shown.value.rowNoRegular ? null : shown.value.shownHeadway ?? shown.value.headway ?? null;
          if (t.t !== 'limited') {
            // #2088: a row the card had hidden for the period (#1115) and gets back here has no value of its own (TTC 304 Sunday AM "to Dundas West"
            // showed no figure), so it reads its piece, as a row the piece stands for does.
            if (!stands && (shown.value.headway != null || shown.value.isLimited)) return shown;
            // Atlas Issue Response (CIV-1251, CIV-1411): a branch row keeps the wording and value rule the card's rows always had (its typical spacing,
            // the range, the gap form, its own from / until words); a piece's reading is its stretch's longest wait and never replaces them. Only the
            // source of the trips changes (the branch's own departures), not the words.
            // #2088 again (Centro Sy 20 weekday evening "to 20 James - Lamson"): a row with no value of its own reads its piece's reading.
            if (t.t === 'reading' && (shown.value.headway != null || shown.value.isLimited)) return shown;
            if (t.t === 'tail' && today != null && t.v < today) return shown;
          }
          // CIV-1959 (Ryan: any 3 or more evenly spaced trips get a number; Atlas Issue Response: a branch's own trips decide it, not the
          // piece's pooled list): a row whose own trips pass rule D keeps its own reading, with its from / until words, under a piece with no number.
          if (t.t === 'limited') {
            if (!shown.value.isLimited && !shown.value.rowNoRegular && rowOwnTripsEven(d, period)) return shown;
            const ownT = rowOwnTreatment(d, period);
            if (ownT) { const own = branchRowValue(shown.value, ownT, ''); return { ...shown, value: own.value, limitedLabel: undefined, singleLine: true, valueEnd: false }; }
          }
          // A piece with no number reads and sits as any row with no number does (as rowDisplay has it).
          const own = branchRowValue(shown.value, t, stableColors ? keepLastWordsTogether(noRegularLabel) : noRegularLabel);
          const noNumber = t.t === 'limited';
          return { ...shown, value: own.value, limitedLabel: own.limitedLabel, singleLine: !(stableColors && noNumber), valueEnd: stableColors && noNumber, ...(noNumber ? {} : { pieceNumber: true as const }) };
        } }];
      });
      // #1636: a branch with no feature of its own gets a row named from where it ends ("to Tower Rd"), the words every branch row has. An origin leg
      // (one that comes before the trunk) is named from where it starts, in the existing "from A to B" form, and only when the direction has no named branch row:
      // a named row already speaks for the starting legs (DRT 900 eastbound: "to Ritson every 13-24 min" reads both of its starting legs, so the second gets no row).
      const mainFeature = rows.find(r => r.feature.stretchRole === 'main')?.feature ?? group.directionFeatures?.[0] ?? rows[0]?.feature;
      const unnamedRows = mainFeature ? [...pieces.branches].filter(([index]) => !hasSlot(index)).sort(([a], [b]) => a - b).flatMap(([index, t]): CardRow[] => {
        const name = pieces.names.get(index);
        if (!name) return [];
        if (name.from && [...pieces.branches].some(([other]) => hasSlot(other))) return [];
        const d: ShapeProperties = { ...mainFeature, headsign: name.to ?? mainFeature.headsign, routeVariant: name.from ? `from ${name.from}` : undefined, stopOrder: [`piece${index}`], stretchRole: 'tail', stretchIndex: index };
        const base = rowOf(d, index);
        // The existing origin form needs a row that starts elsewhere to count as a different origin: the direction's own rows,
        // which also let a leg to the same place as a row already there name only its origin (CIV-3805: GO LW "from West Harbour GO").
        const others = group.realTier.length > 0 ? group.realTier : [{ ...d, stopOrder: ['other'] }];
        const destination = destinationLabel(group, d, gi);
        const label = name.from ? rowLabelWithOrigin(destination, d, [d, ...others]) : base.label;
        const origin = name.from ? originOnlyLabel(destination, d, [d, ...others]) : null;
        return [{ ...base, label, originOnly: origin ? { label: origin, destination } : undefined, id: `${group.dirId}:piece${index}:${(d.headsign ?? '').trim().toLowerCase()}`, display: (hoveredHour: number | null): CardRowDisplay => {
          const shown = base.display(hoveredHour);
          const own = branchRowValue(shown.value, t, stableColors ? keepLastWordsTogether(noRegularLabel) : noRegularLabel);
          const noNumber = t.t === 'limited';
          return { ...shown, value: own.value, limitedLabel: own.limitedLabel, singleLine: !(stableColors && noNumber), valueEnd: stableColors && noNumber, ...(noNumber ? {} : { pieceNumber: true as const }) };
        } }];
      }) : [];
      // CIV-2018: a line whose words the card already has is left out, whatever it reads. Two rows "to X" with different numbers contradict each
      // other (RTD 31's "to Front Range Community College" read 61 and 67), so the row already there, or the first of two pieces, stands.
      // CIV-2030: a branch the card hid for the period (#1115) and that gets its line back here was left out of the period's rows when every
      // label was made, so a row to the same place didn't lead with its branch ID or origin (GO 15: "to Aldershot GO" twice, every 59 and every 60).
      // The labels are made again against the rows the card now shows.
      const restored = tailRows.map(r => r.feature).filter(d => !group.realTier.includes(d));
      const shownTier = restored.length > 0 ? { ...group, realTier: [...group.realTier, ...restored] } : null;
      const relabel = (r: CardRow): CardRow => (shownTier ? { ...r, label: branchLabel(shownTier, r.feature, gi), originOnly: branchOriginOnly(shownTier, r.feature, gi) } : r);
      const kept = [...rows.filter(r => r.feature.stretchRole !== 'tail'), ...tailRows].map(relabel);
      const seen = new Set(kept.map(r => r.label));
      finalRows = [...kept, ...unnamedRows.filter(r => { if (seen.has(r.label)) return false; seen.add(r.label); return true; })];
    }
    // #2087: a direction whose rows all drop out of the period while its trunk still has a reading (OC Transpo 62 weekday AM westbound: its one
    // drawn branch has no trips, the trunk runs every 29) read "No trips from 6–9 AM". It keeps the trunk line instead, as any direction with pieces does.
    let trunkOnly = false;
    if (finalRows.length === 0 && !shared && !pieces && branchReadings && stretchMode && !nightView) {
      const t = directionPieceTreatments(group.directionFeatures, period)?.trunk;
      if (t) {
        shared = {
          label: SHARED_STRETCH_LABEL,
          headway: t.v,
          ...(t.t === 'tail' ? { edgeText: tailText(t), edgeEvery: t.every } : {}),
          hover: sharedRow?.hover ?? { directionId: group.dirId, headsigns: coreHeadsigns, sharedStopIds: groupSharedStopIds, sharedHeadway: t.v, isCore: true },
        };
        trunkOnly = true;
      }
    }
    // CIV-3911 (Ryan, 2026-12-03, "1"): a main row never repeats the Shared stretch line's words. Where it shows the very same words, it is
    // read again from its own buses (OC Transpo 40 to Elmvale, weekday PM: "every 31 min, with one 59 min gap", not the line's every 15).
    if (shared?.edgeText && stretchValues) {
      const lineWords = shared.edgeText;
      finalRows = finalRows.map(row => (row.night || row.feature.stretchRole !== 'main' ? row : { ...row, display: (hoveredHour: number | null): CardRowDisplay => {
        const shown = row.display(hoveredHour);
        if (shown.value.edgeText !== lineWords) return shown;
        ownWordsUnderShared.add(row.feature);
        try { return row.display(hoveredHour); } finally { ownWordsUnderShared.delete(row.feature); }
      } }));
    }

    const realHeadsignKeys = new Set(
      group.realTier.map(d => (d.headsign ?? '').trim().toLowerCase()).filter(Boolean),
    );
    const exclusiveSpans = (() => {
      const seen = new Set<string>();
      return group.span.filter(d => {
        const key = (d.headsign ?? '').trim().toLowerCase() || `__dir-${group.dirId}`;
        if (realHeadsignKeys.has((d.headsign ?? '').trim().toLowerCase()) || seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    })();
    // Span-only branches use the same limited row whether or not the irregular-service
    // filter is on: the filter hides them from the map, not from the route's own card.
    const spanRows: CardSpanRow[] = exclusiveSpans.length === 1
      ? [{ label: branchLabel(group, exclusiveSpans[0], gi), feature: exclusiveSpans[0], hover: rowHover(group.dirId, exclusiveSpans[0].headsign, exclusiveSpans[0].routeVariant) }]
      : exclusiveSpans.length > 1
        ? [{ label: exclusiveSpans.map(d => branchLabel(group, d, gi)).filter(Boolean).join(' · '), hover: null }]
        : [];

    return {
      source: group,
      dirId: group.dirId,
      boundLabel: group.boundLabel,
      shared,
      onlySharedPasses,
      rows: shortenUnderSameDestination(finalRows),
      spanRows,
      hasVisibleRows: groupHasCoreSummary || pieces != null || trunkOnly || group.realTier.length > 0 || exclusiveSpans.length > 0,
    };
  };
  // A direction whose stretch features have no row in the period reads its piece readings only where it would otherwise
  // say "No trips" (TTC 304 Sunday AM eastbound read "No trips from 6–9 AM" while its pieces run every 6).
  const builtGroups: CardGroup[] = displayGroups.map((group, gi) => {
    const built = buildGroup(group, gi);
    if (built.hasVisibleRows || !group.idleStretchFeatures) return built;
    // CIV-3886: this reading is the card's own; the stamped headline (directionReadings) is for the direction's groups as
    // built, where it has no rows in the period, so it is not read here (MBTA 33, TTC 304 Sunday AM).
    const read = buildGroup({ ...group, directionFeatures: group.idleStretchFeatures }, gi, false);
    return read.hasVisibleRows ? { ...read, source: group } : built;
  });
  const groups = hasPeriodService ? noTripsInPeriodGroups(builtGroups, period) : builtGroups;

  // #1230: the issue report states what the card shows, row by row, read from the same groups and rows (it used to
  // recompute its own values: TTC 100 AM read "every 32" beside the card's "Shared stretch every 5").
  const reportServiceLines = groups.flatMap((group, gi) => {
    const section = showDirectionSections && group.boundLabel ? [`${group.boundLabel}:`] : [];
    const lines = cardGroupLines(group, gi, limitedWord);
    const shared = lines.filter(l => l.shared).map(l => `- ${l.label} ${l.value}`);
    return [...section, ...shared, ...lines.filter(l => !l.shared).map(l => `- ${l.label}: ${l.value}`)];
  });

  // CIV-1199 (one calculation per fact): the numbers the rows show, read from the shown rows like the issue report above,
  // so the part-period notice never names a number no row shows (Metro Transit 10 Saturday late read "every 26 min"
  // beside its one row's "every 31 min, with one 56 min gap").
  const rowHeadways = groups.flatMap(g => g.rows)
    .map(row => (row.night ? null : row.display(null).value))
    .map(value => (value && !value.isLimited ? value.shownHeadway ?? value.headway : null))
    .filter((h): h is number => typeof h === 'number');

  return {
    stretchMode, contract, allDay, noRegularService, noRegularLabel, limitedWord, hasPeriodService, hasPartialPeriodService,
    unevenGap: () => unevenPeriodMaxGap(directionGroups, period),
    primaryMultiBranch, activeRangeDirections, doesNotRun, collapseGroups, displayGroups, showDirectionSections, groups, rowHeadways, reportServiceLines,
  };
}

/** What a direction's Shared stretch row reads in a period, and where it comes from (CIV-82, CIV-937, CIV-1251). */
interface DirectionSharedStretchParts {
  groupShared: { headway: number; stopIds: string[] } | null;
  stretchShared: number | null;
  sharedEdge: ReturnType<typeof sharedStretchEdge>;
  hasCoreSummary: boolean;
  /** The row's number before the branch readings (CIV-1959) replace it. */
  coreHeadway: number | null;
}

interface SharedStretchContext {
  agencyFeatures?: readonly GeoJSON.Feature[];
  maxHeadway: number;
  stretchMode: boolean;
  nightView: boolean;
}

function directionSharedStretchParts(group: RouteCardDirectionGroup, period: TimePeriod, ctx: SharedStretchContext): DirectionSharedStretchParts {
  const { agencyFeatures, maxHeadway, stretchMode, nightView } = ctx;
  // CIV-82: real pooled departures replace the reciprocal-of-medians estimate when the
  // data has them ("Shared stretch every N"; branch rows keep each branch's own M).
  const groupShared = stretchMode ? null : sharedStretchHeadway(agencyFeatures, group.realTier, period, maxHeadway);
  // CIV-937: with stretch data, the shared main stretch's own value ("Shared stretch every 15") above the branch rows.
  const stretchShared = stretchMode && !nightView ? stretchSharedHeadway(group, period) : null;
  // CIV-1251 row 8 (Ryan, 2026-11-01): branches that take turns on a shared stretch that starts late or ends early. The
  // Shared stretch row carries the stretch's own edge ("Shared stretch every 15 min from 8:07 AM", TTC 110 Sunday AM) and
  // each branch row its own; the branches never read the shared one (rowReadsPeriodEdge).
  const sharedEdge = sharedStretchEdge(group, period, stretchMode && !nightView);
  // A shared or combined value is a daytime reading: none on the Night card (CIV-934).
  const hasCoreSummary = !nightView && (stretchMode ? stretchShared != null || sharedEdge != null : groupShared != null || shouldShowTrunkSummary(group.realTier, period));
  const coreHeadway = sharedEdge?.every ?? groupShared?.headway ?? stretchShared ?? (hasCoreSummary
    ? groupTrunkHeadway(group.realTier, period === 'all' ? 'midday' : period)
    : null);
  return { groupShared, stretchShared, sharedEdge, hasCoreSummary, coreHeadway };
}

/**
 * CIV-1959 B3: a direction's trunk and branch pieces for a period (the pieceReadings data), with the slots the card keeps a
 * line for. Null pieces where the data names none. Only read when branch readings are on, in stretch mode, off the Night card.
 */
function directionBranchPieces(group: RouteCardDirectionGroup, period: TimePeriod) {
  const slotFeatures = stretchRowFeatures(group.directionFeatures ?? [], period).filter(d => d.stretchRole === 'tail');
  // A branch with a feature of its own is named by it. One with none (#1636) is named by the pipeline's `to` (its terminus: a headsign, else a stop
  // name), the same "to <place>" row; a branch with neither (an origin leg, say) has no line, as today. With none that can be named, the card keeps today's rows.
  const treatments = directionPieceTreatments(group.directionFeatures, period);
  const hasSlot = (index: number) => slotFeatures.some(d => (d.stretchIndex ?? 0) === index);
  const named = treatments && new Map([...treatments.branches].filter(([index]) => hasSlot(index) || treatments.names.has(index)));
  const pieces = treatments && named && named.size > 0 ? { ...treatments, branches: named } : null;
  return { slotFeatures, hasSlot, pieces };
}

/**
 * CIV-3890 (refactor P4-a): a direction's reading for a period, the one place the route card's headline and its hour chart
 * come from.
 * - `headline`: what the direction's "Shared stretch" line stands for, or null where the card has none: its number and, where
 *   the card words a late start or early end ("every 30 min until 12:11 AM"), that edge. The trunk line's reading when the
 *   branch readings give one (CIV-1959), else the row's own value (CIV-82, CIV-937, CIV-1251).
 * - `byHour`: the direction's hourly series, as every hour chart draws it (directionHourSeries): each hour of a period where
 *   the card has a line reads that period's headline (CIV-3515), so the chart never adds the branches' waits up itself.
 * With `headlineIn` (directionReadings), the headline is the card's for that direction and period, from the groups the card
 * builds for the period; without it, it is read from `group` itself (the card's own rows, buildRouteCardModel).
 */
export interface DirectionReading {
  readonly headline: SharedStretchReading | null;
  readonly byHour: Record<number, number | null>;
}

interface DirectionReadingContext extends SharedStretchContext {
  branchReadings?: boolean;
  /** The chart's hours (default SPARKLINE_HOURS). */
  hours?: readonly number[];
  /** Each period's headline for a direction, for the hours of other periods (directionReadings). */
  headlineIn?: SharedStretchIn;
}

/** The working behind a direction's headline, which the card's rows read too: the row parts and the branch pieces. */
function directionHeadlineWork(group: RouteCardDirectionGroup, period: TimePeriod, ctx: DirectionReadingContext) {
  const parts = directionSharedStretchParts(group, period, ctx);
  const branch = (ctx.branchReadings ?? BRANCH_READINGS_ENABLED) && ctx.stretchMode && !ctx.nightView ? directionBranchPieces(group, period) : null;
  const pieces = branch?.pieces ?? null;
  const headline: SharedStretchReading | null = pieces
    ? { headway: pieces.trunk.v, ...(pieces.trunk.t === 'tail' ? { edge: copyPeriodEdge(pieces.trunk) } : {}) }
    : parts.hasCoreSummary && parts.coreHeadway != null
      ? { headway: parts.coreHeadway, ...(parts.sharedEdge ? { edge: copyPeriodEdge(parts.sharedEdge) } : {}) }
      : null;
  return { parts, branch, headline };
}

/**
 * CIV-3886 (refactor P4-c): a direction's headline for a period as the pipeline stamped it (directionReading, CIV-3885), or
 * undefined where the card works it out itself: a release without the stamp or without that period, or a view other than
 * the one it was stamped for (a frequency filter, the night view, no agency file, branch readings other than the default).
 * The stamp may sit on every feature of the direction or only its first, so any of the group's features can carry it.
 */
export function stampedHeadline(
  group: RouteCardDirectionGroup,
  period: TimePeriod,
  view: { maxHeadway: number; nightView: boolean; agencyFeatures?: readonly GeoJSON.Feature[]; branchReadings?: boolean },
): SharedStretchReading | null | undefined {
  if (view.maxHeadway !== Infinity || view.nightView || !view.agencyFeatures) return undefined;
  if ((view.branchReadings ?? BRANCH_READINGS_ENABLED) !== BRANCH_READINGS_ENABLED) return undefined;
  const stamped = [...(group.directionFeatures ?? []), ...group.realTier, ...group.span].find(f => f.directionReading)?.directionReading;
  if (!stamped || !(period in stamped)) return undefined;
  const s = stamped[period as PeriodKey | 'all'];
  return s ? { headway: s.headway, ...(s.edge ? { edge: copyPeriodEdge(s.edge) } : {}) } : null;
}

/** A direction's reading for a period (see DirectionReading). Each part is worked out when first read. */
export function directionReading(group: RouteCardDirectionGroup, period: TimePeriod, ctx: DirectionReadingContext): DirectionReading {
  let headline: SharedStretchReading | null | undefined;
  let byHour: Record<number, number | null> | undefined;
  return {
    get headline() {
      if (headline === undefined) headline = ctx.headlineIn ? ctx.headlineIn(group.dirId, period as PeriodKey) : directionHeadlineWork(group, period, ctx).headline;
      return headline;
    },
    get byHour() { return (byHour ??= directionHourSeries(group, period, ctx.hours ?? SPARKLINE_HOURS, ctx.headlineIn)); },
  };
}

/**
 * A route's direction readings, for the hour chart and its checks: `of` reads a direction group the card shows, and
 * `headlineIn` gives each direction's headline in each period, over the direction groups the card builds for that period
 * (`groupsFor`).
 */
export function directionReadings(input: {
  directions: ShapeProperties[];
  agencyFeatures?: readonly GeoJSON.Feature[];
  maxHeadway: number;
  nightView: boolean;
  groupsFor: (period: TimePeriod) => RouteCardDirectionGroup[];
  branchReadings?: boolean;
  hours?: readonly number[];
}): { headlineIn: SharedStretchIn; of: (group: RouteCardDirectionGroup, period: TimePeriod) => DirectionReading } {
  const ctx: DirectionReadingContext = { ...input, stretchMode: hasStretchRoles(input.directions) };
  const groups = new Map<TimePeriod, RouteCardDirectionGroup[]>();
  // CIV-3887 (refactor P4-d): each period's headline is the one the release stamped (CIV-3885) where it has one for this
  // view, as the card reads it (stampedHeadline, CIV-3886), else the direction's own reading. The hour chart's bars read
  // every hour's period through this, so the chart and the card read the same figure.
  const headlineIn: SharedStretchIn = (dirId, period) => {
    if (!groups.has(period)) groups.set(period, input.groupsFor(period));
    const group = groups.get(period)!.find(g => dirIdNum(g.dirId) === dirIdNum(dirId));
    if (!group) return null;
    // A stamped figure wins. A stamped null, or none, reads the direction itself, so a direction with no row in the period
    // still gets its stretch features' figure (CIV-3923) on a release stamped before that fallback existed.
    const stamped = stampedHeadline(group, period, input);
    if (stamped) return stamped;
    // CIV-3923: a direction with no row in the period reads its stretch features' pieces, as the card does (buildRouteCardModel).
    // CIV-3885: only where the card has no row at all; a span row (an irregular route, Drummondville A400) keeps the card's
    // reading, which has no Shared stretch line.
    return directionReading(group, period, ctx).headline
      ?? (group.realTier.length === 0 && group.span.length === 0 && group.idleStretchFeatures
        ? directionReading({ ...group, directionFeatures: group.idleStretchFeatures }, period, ctx).headline : null);
  };
  return { headlineIn, of: (group, period) => directionReading(group, period, { ...ctx, headlineIn }) };
}

/**
 * CIV-1251 row 8: the shared main stretch's own edge for a direction whose rows are branches (no main row reads it), or
 * undefined. A direction with a main row keeps the edge on that row.
 */
function sharedStretchEdge(group: RouteCardDirectionGroup, period: TimePeriod, stretchMode: boolean) {
  if (!stretchMode || period === 'all' || group.realTier.some(d => d.stretchRole === 'main')) return undefined;
  if (!(group.directionFeatures ?? []).some(d => d.stretchRole === 'tail')) return undefined;
  for (const d of group.directionFeatures ?? []) {
    const edge = mainStretchEdge(d, period);
    if (edge) return edge;
  }
  return undefined;
}

/** CIV-1251 row 8: the route card's Shared stretch time for one direction, from the route's features for the day, for the stop card. */
export function routeCardSharedStretchEdge(features: readonly ShapeProperties[], directionId: number, period: TimePeriod) {
  if (period === 'all' || !hasStretchRoles(features)) return undefined;
  const group = buildDirectionGroups({ directions: [...features] }, period).find(g => g.dirId === directionId);
  return group ? sharedStretchEdge(group, period, true) : undefined;
}

/**
 * #2103 (CIV-3800): a direction whose every row runs that day but has none of its own trips in the period, and shows no
 * figure, keeps its rows, each reading the period's no-trips words ("to Sud: No trips from 3–7 PM", STM 480 weekday PM
 * peak, whose Sud trips all run 6:45–10:17 AM), as the direction notice and the stop card say it (CIV-1251), instead of a
 * blank row. Rows stay visible (Ryan, CIV-3676). Only on a card that runs in the period; a direction with no trips all
 * day is left as it is (a separate question).
 */
export function noTripsInPeriodGroups(groups: CardGroup[], period: TimePeriod): CardGroup[] {
  const window = TIME_PERIODS.find(p => p.key === period);
  if (period === 'all' || !window) return groups;
  const shows = (r: CardRow) => { const v = r.display(null).value; return !r.night && (v.headway != null || v.isLimited || v.rowNoRegular); };
  const idle = (g: CardGroup) => g.hasVisibleRows && g.rows.length > 0 && g.spanRows.length === 0 && g.shared?.headway == null && g.rows.every(r => {
    const f = r.feature;
    if (r.night || !f.departuresByHour || !(f.departuresInDay ?? 0)) return false;
    return ownDeparturesInPeriod(f.departuresByHour as Record<string, number>, period as PeriodKey) === 0 && !shows(r);
  });
  const text = noServiceInPeriodText(formatPeriodRangeLong(window.startHour, window.endHour));
  // CIV-3808 (agency setting convergingOriginRows): an origin row with no trips of its own in the period, beside rows that show a figure, keeps its
  // row and reads the same no-trips words (never "Irregular"), whichever of the direction's origins it is.
  const originIdle = (r: CardRow) => {
    const f = r.feature;
    return !!f.originRowOwnTrips && !r.night && !!f.departuresByHour && (f.departuresInDay ?? 0) > 0
      && ownDeparturesInPeriod(f.departuresByHour as Record<string, number>, period as PeriodKey) === 0;
  };
  const sayNoTrips = (r: CardRow): CardRow => ({ ...r, display: (hour: number | null) => {
    const d = r.display(hour);
    return { ...d, value: { ...d.value, isLimited: true }, limitedLabel: text, singleLine: true };
  } });
  return groups.map(g => {
    if (g.rows.some(originIdle)) return { ...g, rows: g.rows.map(r => (originIdle(r) ? sayNoTrips(r) : r)) };
    if (!idle(g) || !groups.some(o => o !== g && (o.shared?.headway != null || o.rows.some(shows)))) return g;
    return { ...g, rows: g.rows.map(r => ({ ...r, display: (hour: number | null) => {
      const d = r.display(hour);
      return { ...d, value: { ...d.value, isLimited: true }, limitedLabel: text, singleLine: true };
    } })) };
  });
}
