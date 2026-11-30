# CIV-1092: how often the three combining methods disagree

Read-only study, 2026-11-30, data2 chat. Local feed files only, no R2. Code: branch `data2/civ-1092-corridors` at
c2bdb8742 (step 1: every combining rule in `shared/combinedService.ts`).

## Question

Where two or more routes share a street, Atlas has three ways to say how often a bus comes:

- **Add** (`combinedWait`): add up each route's own frequency. Two every-30 routes make every 15, whatever their
  timing. Today: the map's shared-segment colour, the route card's Combined row, the hour chart.
- **Pool** (`pooledReading`): merge the real departures, count two within a minute as one bus, read the typical gap,
  and refuse an uneven list (then show its longest wait). Today: stop values on a shared stretch, the MCP's
  `combined_frequency` and `stop_frequency`.
- **Rider** (`averageRiderWait`): merge the real departures and give the average wait of a rider who turns up at a
  random time, as an even headway. Today: only the parked corridors build.

## Method

`counts.ts` (this folder). A shared stretch is the parked corridors rule: 3+ consecutive stops that 2+ route numbers
serve in the same order. For each stretch, day (Wednesday, Saturday, Sunday of the feed's read week) and period, each
method's figure at every boardable stop, then the median over the stretch's stops. "Add" reads each route's own value at
the stop with the pooled reader, then adds them. Tier = the grading scale's tier (`headwayToTier`). A row is one
stretch in one day and period, so km add up over day-periods.

Agencies (10, Canada and US): TTC, CAT Savannah, YRT, DRT, GRT, MiWay, STM, OC Transpo, SEPTA, Fairfax Connector.
36,988 stretch-periods, 58,505 km of stretch-periods.

## Results

All days and periods (rows where both methods have a figure):

| Pair | Rows | Differ | By more than 2 min | Different tier | km in a different tier |
|---|---|---|---|---|---|
| Add vs Pool | 35,229 | 20,938 (59%) | 15,953 (45%) | 15,545 (44%) | 20,029 |
| Pool vs Rider | 33,359 | 25,533 (77%) | 15,748 (47%) | 13,574 (41%) | 18,053 |
| Add vs Rider | 32,316 | 26,058 (81%) | 16,198 (50%) | 16,459 (51%) | 21,937 |

- Add reads more often than Pool in 17,236 of the 20,938 disagreements, and more often than Rider in 19,464 of 26,058:
  adding frequencies counts buses that leave together, or a minute apart, as separate service.
- Pool refuses the merged list as uneven (and shows its longest wait instead) in 12,958 rows (35%).
- Rider reads between the two in most rows: it reads uneven service as a longer wait than Add, but gives every
  stretch a number where Pool refuses one.

By period (Add vs Pool / Pool vs Rider / Add vs Rider, rows in a different tier):

| Period | Rows | Add vs Pool | Pool vs Rider | Add vs Rider |
|---|---|---|---|---|
| AM peak | 6,946 | 3,495 | 3,305 | 3,812 |
| Midday | 6,993 | 3,213 | 2,792 | 3,393 |
| PM peak | 7,061 | 3,202 | 2,911 | 3,557 |
| Evening | 6,790 | 2,857 | 2,588 | 3,206 |
| Late | 5,571 | 2,094 | 1,768 | 2,280 |
| Overnight | 3,627 | 684 | 210 | 211 |

Weekday midday by agency (stretches; differ / over 2 min / different tier):

| Agency | Stretches | Add vs Pool | Pool vs Rider | Add vs Rider |
|---|---|---|---|---|
| TTC | 646 | 273 / 127 / 175 | 305 / 107 / 147 | 353 / 102 / 199 |
| CAT Savannah | 39 | 37 / 34 / 15 | 39 / 34 / 10 | 37 / 35 / 9 |
| YRT | 301 | 112 / 95 / 86 | 267 / 171 / 88 | 221 / 140 / 103 |
| DRT | 89 | 60 / 43 / 42 | 73 / 46 / 51 | 69 / 38 / 46 |
| GRT | 45 | 25 / 14 / 20 | 34 / 10 / 15 | 43 / 17 / 29 |
| MiWay | 143 | 92 / 61 / 63 | 116 / 61 / 50 | 126 / 72 / 65 |
| STM | 643 | 348 / 277 / 299 | 480 / 274 / 283 | 507 / 241 / 284 |
| OC Transpo | 499 | 189 / 163 / 163 | 312 / 170 / 167 | 318 / 162 / 217 |
| SEPTA | 628 | 427 / 340 / 322 | 540 / 320 / 254 | 570 / 310 / 315 |
| Fairfax | 131 | 82 / 70 / 66 | 111 / 75 / 53 | 109 / 81 / 62 |

These counts cover every shared stretch by the corridors rule, so they are much higher than #2007's count of the route
card's Shared stretch rows (69 of 1,131 disagree), which covers only stretches the card shows.

## Three named streets (weekday midday)

| Street | Routes | Add | Pool | Rider |
|---|---|---|---|---|
| The East Mall, Toronto (#2007, Data's figures) | TTC 123 | card's Shared stretch row: every 10 | stops: every 20; MCP: every 9 | not read |
| Rossland Rd eastbound, Coronation to Anderson, Oshawa (3.6 km) | DRT 916 + 920 | every 10 | uneven: waits up to 20 | every 12 |
| Richmond Hwy, Cooper Rd to Ladson Ln, Fairfax County (4.1 km) | Fairfax Connector 171 + 308 | every 17 | uneven: waits up to 31 | every 22 |

The MCP's `combined_frequency` agrees with the Pool column on both streets it was asked about (Rossland: "uneven: waits
up to 20 min", 36 departures; Richmond Hwy: "uneven: waits up to 31 min", 23 departures; DRT schedule valid to
2026-12-20, Fairfax to 2028-09-30).

## Limits

- Stretches use the corridors rule, not the map's shared-stretch rule (CIV-82), so they include short stretches the map
  never draws as shared.
- One weekday (Wednesday) per feed, not every weekday.
- "Add" here reads each route's own value at the stop, not the published route value the card adds, so it can differ
  a little from the card on the same street.

## Files

- `counts.ts`: the counting script (`npx tsx counts.ts <out.json> <slug>...`, run from the repo's `tmp/` copy).
- `sweep.ts`: step 1's before/after processing sweep (byte-identical on all 10 feeds apart from `generatedAt`).
