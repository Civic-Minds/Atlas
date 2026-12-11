# Where a route's frequency reading is worked out (CIV-2951)

Ryan asked "Do we need to refactor". Strategy's answer was to map the code first and refactor nothing until the counts are in. This page is that map:
- every place that works out or reshapes a route's "every N min" for a period;
- what each place reads and which shared function it calls or copies;
- how often the places disagree in a real release.

It is read only: no code changed. **Places and copies were brought up to date with main at 0ee7712f5 on 2026-12-09 (CIV-4863)**; each copy carries its CIV-4858 ("Refactor everything") item and is marked gone or remaining. The counts further down are from the first map and were not rerun. The counts come from release-mwvbser2 (552 agencies, 100,327 route-periods: every route, day and period from AM peak to Late). They were computed with main's own functions, public build, trunk rule off. The scan script and its output are in the data worktree's `tmp/civ2951/` (`scan.mts`, `readings.tsv`, `cmp.py`).

## The places (main 0ee7712f5, 2026-12-09)

### 1. Pipeline (works from trip times; writes the artifact fields every other place reads)

| Place | What it works out | Uses / copies |
|---|---|---|
| `pipeline/headway/gaps.ts:66` `typicalOfGaps`; `headway/windows.ts:108` `medianHeadwayInWindow`; `headway/sustained.ts:209` `periodHeadwayInWindow`; `headway/periods.ts:15` `computePeriodHeadways` (all re-exported by `pipeline/headway-utils.ts`) | A period's typical gap, with the alternation rules | **The one gap rule.** |
| `headway/periods.ts:32` `computePeriodCoverageHeadways` | The longest wait in a period, edges included | Its own loop |
| `headway/periods.ts:57` `computePeriodMaxGaps`; `:131` `computeHourMaxGaps` | Each period's and hour's longest gap | The shared one-departure-per-clock-minute step (CIV-4876, CIV-4877, done) |
| `headway/periods.ts:245` `computePeriodHeadwayRanges` | Shortest and longest gap, with one big hole dropped | Its own sorted-gap code (a range, not the typical gap; no CIV-4858 item) |
| `headway/periods.ts:113` `computeHourHeadways`, `:124` `computeHourFigures`, `:153` `computeHourDepartureCounts` | The map's `headwayByHour` (adaptive median); a stretch's `rows.hourly` for the card's hour chart and the MCP's hourly column (the middle gap or the average gap, whichever is longer; same-minute departures count once, CIV-4252); `departuresByHour` | **Two hourly readers** (CIV-4878; its description has the two rules the other way round) |
| `headway/terminal.ts:180` `hasGenuineBranchPattern` | Whether a branch's terminal headway matches the stops before it | The shared `medianOfSorted` (CIV-4861, done) |
| `pipeline/stretchPeriods.ts:449` `stretchPeriods`, `:175` `stretchFilterValue` | One stretch's reading: its spacing if steady and no wait over 60, otherwise its longest wait | `periodFilterValue` (`shared/periodEligibility.ts:11`, the one formula) |
| `pipeline/tripSetRollups.ts:88` `rollupDirection` | A direction's value: its slowest counting stretch (D1), trunk value, period edge, one-gap flag | Above, plus `periodEdge` |
| `tripSetRollups.ts:356` `rollupRoute`, `pipeline/tripSetShadow.ts:105` `stampStretchShadow` | The route's value (the slowest direction). Writes `routeFilterHeadwayByPeriod` (rv_), `routeTrunkHeadwayByPeriod` (tv_), `directionFilterHeadwayByPeriod`, `stretchPeriodEdge`, `stretchPeriodRange`, `stretchMeta`, `pieceReadings` | — |
| `pipeline/rowPeriodValues.ts` (row values, moved out of `process-core.ts` by CIV-4121; `rowPeriodEdge`, `rowPeriodGap` at :255-256) and `pipeline/routeGrading.ts:298` `decidePeriod` (final `headwayByPeriod`) | Each row's own period value | Calls `periodFilterValue` at :238, not `stretchFilterValue` (CIV-4862, in progress); 32 lines still repeated with `process-core.ts` (CIV-4872) |
| `pipeline/pieces.ts:326` `classifyPiecePeriod` | Each piece's reading, tail or limited (`pieceReadings`) | Shared `gapFitsMean` constants; **the mean clause only, not `pooledListIsEven`'s 1.6× clause** (CIV-4884) |
| `pipeline/tripSets.ts:183` `stopPeriodValues`; `pipeline/stopPools.ts:49` `pooledReadingInWindow` | Each stop's value; the pooled reading from merged departures | `stretchFilterValue`; the pooled test |

### 2. Map grade, filter and colour

| Place | What it works out | Uses / copies |
|---|---|---|
| `shared/tileFilterExprs.ts:57` `tileEffectiveHeadwayExpr` | The map's number for a row: tv_ (trunk rule) or rv_, only on a row that runs in the period and isn't span; older fallbacks without rv_ | **The source of truth for the grade** |
| `shared/routeHeadwayFilter.ts:170` `routeFilterHeadway`, `:250` `routeFilterReading` | That expression evaluated per row; the route's lowest = the grade | Calls the above |
| `shared/routeContract.ts:38` `routeContract`, `:71` `routeFilterContract` | The stored rv_ / the stored value as the filter reads it (#1247) | `routeFilterHeadway` |

### 3. Route list rows (sidebar lists, agency card, search, the MCP's `shown`)

| Place | What it works out | Uses / copies |
|---|---|---|
| `shared/effectiveHeadway.ts:240` `routeListFilterDisplay`, `:232` `routeWaitMinutes` | The filter's number plus range low end and edge words: agency pages, the MCP's `waitMinutes`, `schedule_changes` | `routeFilterContract`; row fallbacks |
| `effectiveHeadway.ts:77` `directionSharedHeadway` | A direction's shared value from its rows | **Lower middle value, not `medianHeadway`'s average of the two** (CIV-4879) |
| `effectiveHeadway.ts:263` `routeListDisplay`, `:386` `routeListCellText` | The card's lowest and highest numbers, and the card's words (CIV-1447 "lists must match the card"); with no words, the top reaches the filter's number where that is slower (CIV-2967) | `shared/routeListRange.ts:48` `routeCardRange`, which builds the whole card model |

### 4. Route card rows

| Place | What it works out | Uses / copies |
|---|---|---|
| `shared/routeCardModel.ts:36` `buildRouteCardModel` | The rows, the shared-stretch line, branch lines | `routeFilterContract`, `routeCardRowValue`, `groupTrunkHeadway`, branch readings |
| `shared/routeCardRowValue.ts:135` `routeCardRowValue` | One row's value: variant, pooled, uneven worst wait or fallback | `directionFilterHeadwayByPeriod`, `stretchPeriodHeadway`, `rowTrips` |
| `shared/rowTrips.ts:127` `rowTrips`, `:316` `rowOwnTripsEven`, `:330` `rowOwnTreatment` | A row's own trips, edge and gap words | `rowOwnTreatment` calls `periodFilterValue`; `rowOwnTripsEven` uses the shared `gapFitsMean` but **passes the median, not the mean, and skips the 1.6× clause** (CIV-4883); the 4-trip rule is written twice, by regex near :236 and in `rowOwnTreatment` (CIV-4873) |
| `shared/stretchCard.ts:63` `stretchRowFeatures` | Which feature stands for each stretch slot | — |
| `shared/routeCardTrunk.ts:83` `groupTrunkHeadway`, `:99` `medianHeadway`, `:313` `thinHourHeadway` | The shared part's wait, read from the main stretch (CIV-4164); a median; the hour's own wait for a thin hour | `groupTrunkHeadway` no longer merges branches as 1/Σ(1/h); `thinHourHeadway` uses `minutesPerTrip` (`shared/hourWait.ts:5`); **`medianHeadway` copies `medianOfSortedGaps`** (`pipeline/headway/gaps.ts:29`, CIV-4860) |

### 5. Hourly chart (route card)

| Place | What it works out | Uses / copies |
|---|---|---|
| `shared/hourChartModel.ts:309` `routeHourModel` | Each hour's bar from `headwayByHour`. Branches are merged by the median, and an hour under 0.75× is raised to the period value. The slowest direction wins each hour. | Imports `medianHeadway`; `:293` `stackHeadway` uses `minutesPerTrip`; `thinHourHeadway` |
| The full-day chart's title line | The hovered hour's figure next to its period's name | #1820 (Studio 2): CapMetro 801 reads "Overnight every 15" from one 5:57 trip; 1,854 routes |
| `shared/routeFacts.ts:65` `metricValueForPeriod` (was `periodHeadwayFromByHour`) | A row's period value | A missing period reads the metric's own value, no longer the lowest hour (CIV-4880, done) |

### 6. Stop card

`shared/stopRoutes.ts:260` `buildStopRoutes`, `:128` `stopRowHeadway`: `rowTrips` (stretch off, :320), `rowOwnTreatment` (:626), stop values from `stopPeriodHeadways` (`pipeline/stopDataPublish.ts:120`), and the larger of the row's and the stop's value. `shared/branchReadings.ts:95` `stopBranchReading` for pieces.

### 7. MCP (`scripts/mcp/`; the hosted Worker imports these with no logic of its own)

| Place | What it works out | Uses |
|---|---|---|
| `atlasData/figures.ts:41` `periodFigure`, `atlasData/routes.ts:96` `summarize` (`route_frequency`) | `waitMinutes`, `shown` and `filter` | `routeListFilterDisplay`, `routeListDisplay`, `routeFilterReading` (three readings in one answer) |
| `routes_at_frequency`, `compare_agencies`, `rank_agencies` | Pass/fail at a grade | `filter` (= the map's grade); `routes_at_frequency` also needs `shown` to meet the figure, else lists the route under `shownSlowerThanAsked` (#1952, CIV-4390) |
| `atlasData/branches.ts:96` `hourlyFrequency` | Each hour as the route card's chart reads it | The chart's model (CIV-4882, done) |
| `schedule_changes` (`pipeline/feedCompare.ts:43` `periodFigures`) | Each side's figure | `routeWaitMinutes` |
| `stop_frequency` (`atlasData/stopsNear.ts`), `combined_frequency` | Stop rows; a pooled reading from departure times | `buildStopRoutes`, `stopRowHeadway`; `pooledReadingInWindow` |

### 8. Agency pages and History

- `scripts/build/build-agency-page-summaries.ts` stores `routeListFilterDisplay`, with the text from `routeListDisplay`.
- History (`pipeline/historyRoutePeriods.ts:15` `periodsOf`) **takes the largest raw rv_ across rows. It skips the filter's row and span check (#1247) and the trunk value** (CIV-4881).

### 9. Other median or gap code

`pipeline/transit-utils.ts:34` `computeMedian` (average of the two middle values, unrounded; used by `pipeline/headwayStats.ts:16` and `transit-spacing.ts:62`; no CIV-4858 item); `scripts/audit/route-accuracy-spot-check.ts` (independent on purpose).

## The copies and their items (CIV-4858)

Gone means main no longer has the copy; remaining copies are worked under their item.

| Copy (first map) | Now | Item |
|---|---|---|
| `rowOwnTripsEven` hard-codes 1.75× / +5 | **Gone**: uses the shared `gapFitsMean`. Still passes the median and skips the 1.6× clause | CIV-4883 (remaining) |
| `classifyPiecePeriod` copies the evenness constants | **Gone**: uses the shared `gapFitsMean`. Still tests the mean clause only | CIV-4884 (remaining) |
| `hourChartModel.stackHeadway` / `thinHourHeadway` compute 60 / departures themselves | **Gone**: both use `minutesPerTrip` (`shared/hourWait.ts:5`); `stackHeadway` reads the main stretch's trips (CIV-3615) | CIV-4863 |
| `groupTrunkHeadway` merges branches as 1/Σ(1/h) | **Gone**: reads the main stretch's value (CIV-4164) | CIV-4863 |
| `hourChartModel`'s local median | **Gone**: imports `medianHeadway` | CIV-4863 |
| `rowOwnTreatment` copies `stretchFilterValue` | **Gone**: calls `periodFilterValue` | — |
| process-core re-implements `stretchFilterValue` inline | **Remaining** in `rowPeriodValues.ts` (moved by CIV-4121); calls `periodFilterValue`, not `stretchFilterValue` | CIV-4862 (in progress), CIV-4872 |
| `medianHeadway` copies `medianOfSortedGaps` | **Gone**: one median helper (78379d049) | CIV-4860 |
| `hasGenuineBranchPattern`'s median (not on the first map) | **Gone**: it and the overlap median read the shared `medianOfSorted` (c571f7272) | CIV-4861 |
| `directionSharedHeadway`'s lower median | **Remaining** | CIV-4879 |
| `computePeriodMaxGaps` / `computeHourMaxGaps` own dedupe (not on the first map) | **Gone**: both use the shared one-departure-per-clock-minute step (4534ee688, d90f9ca16) | CIV-4876, CIV-4877 |
| `computeHourHeadways` vs `computeHourFigures` (not on the first map) | **Remaining** | CIV-4878 |
| `periodHeadwayFromByHour`'s own rule | **Gone**: a missing period no longer reads the lowest hour in it (757a0f450) | CIV-4880 |
| History's raw rv_ | **Remaining** | CIV-4881 |
| MCP `hourlyFrequency` per row | **Gone**: Atlas Studio's hours read the route card's chart (432daca16) | CIV-4882 |
| `rowTrips`' 4-trip rule written twice (not on the first map) | **Gone**: the from/until exception reads the start or end time once (a33fb2843) | CIV-4873 |
| `computePeriodHeadwayRanges`' own gap code | **Remaining**: a range, not the typical gap | none |

## How often they disagree (release-mwvbser2)

"Grade" means the public step (10, 15, 20, 30, 60, over 60). A pair disagrees when the two places give different steps, or one gives a number and the other none.

| Pair | Route-periods on different grades | Agencies | What it is |
|---|---:|---:|---|
| Map grade vs route list (also the MCP's `waitMinutes` vs `shown`) | **21,033** (+4,552 where the list reads Irregular) | 525 | By design in part. The grade counts a period's edge waits and the slowest piece; the list shows the card's cadence. Breakdown below. |
| Map grade vs trunk value (beta's rule, CIV-1822; RTD 31 #1786/#1787) | 4,576 | 153 | Trunk better than the slowest piece. CIV-2909 measured the same 4,590. |
| Stored rv_ vs map grade | 1,688 | 237 | All one-sided: a stored value the filter drops (#1247: span or not-running rows), or the reverse (ECAT 45 AM: no stored value, filter 115). |
| Map grade vs History | 1,496 | 238 | History reads the raw rv_ without #1247's row check (Thunder Bay 6 midday: History 222, map none). |
| Route list vs card's highest number | 868 | 207 | All one-sided: the list reads Irregular (CIV-1300) where the card still shows a number (OC Transpo 262 PM: card 63, list Irregular). |
| Map grade vs agency page / MCP `waitMinutes` | 606 | 175 | Almost all one-sided: one-gap routes the page reads as no number (#955). Sudbury 4 midday: map 240, page none. |

Grade vs route list, broken down (where both give a number):

| Kind | Route-periods | Example |
|---|---:|---|
| Grade slower; the list names the edge or gap ("until 9:34 PM", "with one 35 min gap") | 9,732 | Connect Transit GN Saturday evening: grade 86, list "every 30 min until 9:34 PM" (CIV-1248 edge rule, #1749) |
| Grade slower; the list shows a range | 2,274 | NJT 165 Sunday evening: grade 77, list "every 31–59 min" |
| **Grade slower; nothing in the list explains it** | **3,249** | Within 3 minutes of the line (#1755, "62 beside every 60"): 723. Further: 2,526, e.g. VIA 552 Sunday midday grade 60, list "every 30"; TransLink 173 AM grade 41, list "every 17"; GCRTA 10 Late grade 87, list "every 30". These are #1756–#1759's classes. |
| List slower than the grade | 1,184 | CDTA 85 PM: grade 20, list "every 30–40 min" |

Related evidence, folded in:
- **#1756–#1759** (CIV-2088 recount, earlier release): a slower piece, a too-thin direction, one long gap, or a pattern's own cadence sets the grade while the list doesn't show it (670 + 594 + 423 + 41). Here this is the 3,249 "nothing explains it" row, now counted across every period.
- **#1786 / #1787** (RTD 31): the grade and the MCP followed the thin far-north branch ("every 60 min until 5:14 PM") while the trunk ran every 10; the MCP gave no warning. This is the grade-vs-trunk pair.
- **#1760**: readings jump on a sub-minute nudge (TTC 939 AM 10 → 41). The same value is worked out by several rules with hard switches between them (steady vs longest wait, edge rule, alternation), so a small change can flip which rule wins.
- **#1820**: the chart's title line pairs an hour's figure with its period name (1,854 routes).
- **#1839** (recurring root cause, map colour along a line): each stop's section colour is the filter rule read over that stop's own departures (`stopPeriodValues`, pipeline/tripSets.ts), so the same trips grade differently along the line where the period's window cuts them at different times. CapMetro 801 weekday evening's last 8 northbound stops read 15 (more of their gaps fall before the 9 PM drop from 15 to 20) against the route's 20; METRO 26's first stops read 30 (the last 30 minute gap lands inside the window there) against 15. Of 162,916 one-piece direction-periods, 36,905 have a stop off the piece's tier. Since #1839 a one-piece direction colours no stop faster than the piece's reading (CIV-1959 B2); slower stops keep their colour (3,418 direction-periods have stops two tiers or more slower).

## What one shared source would change

- **The grade and the list would come from one reading, with its reason attached** (the edge, the gap, the slow piece). The 9,732 edge cases and the 2,274 ranges are explained disagreements: one function returning `{ value, words, low, high }` would make them the same number told two ways. The 3,249 unexplained cases (#1756–#1759) would become either a shown reason or a grade change, which is a methodology question for Ryan.
- **History, agency pages and the MCP's `waitMinutes` would stop re-reading raw fields.** That ends the 1,496 History and 606 page one-sided gaps, plus the 1,688 stored-vs-filter cases where something reads raw rv_.
- **The copies would go:** the remaining rows of the copies table above, each under its CIV-4858 item. Each copy is a place #1760-style flips can differ.
- **The chart would read the same period reading** for its title line and its period bands (#1820).
- **What it wouldn't settle:** which reading is right, trunk or slowest piece (CIV-2909), or how edges and long gaps count. Those are Ryan's rules. A shared source makes each rule apply everywhere at once, which makes changing one bigger, but visible in one place.
