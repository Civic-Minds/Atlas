# Atlas Studio MCP: test log

How the Atlas Studio MCP server ([README](README.md)) is tested against the questions in [QUESTIONS.md](QUESTIONS.md), and its versions. Rerun all of them after every change to the server, and write each round up, with the results checked against Atlas data, in the private Transit-Atlas/Atlas-Internal repo: one file per round under [studies/mcp-rounds/](https://github.com/Transit-Atlas/Atlas-Internal/tree/main/studies/mcp-rounds), on the MCP round variant of [the write-up template](https://github.com/Transit-Atlas/Atlas-Internal/blob/main/studies/TEMPLATE.md), with a row in [the write-ups index](https://github.com/Transit-Atlas/Atlas-Internal/blob/main/studies/INDEX.md) (CIV-4855). This file keeps the server's versions.

The quick check comes first: `npm run check:mcp-figures` (`node scripts/mcp/figureCheck.mjs`) asks the server a fixed set of questions and compares key figures with the hand-checked numbers below, in about 20 seconds (from a worktree, set `ATLAS_ROOT` to the main checkout; `--published-only` for the hosted version). A full round still follows any change to tool answers.

Score every round (CIV-4221): the runners write `<round>.scores.json` beside the chat with every question unscored; after checking the answers, record each with `npx tsx scripts/mcp/score-round.ts <round prefix> 1=pass 2=fail ...`. That recounts `shared/data/mcp-test-tally.json` (questions per AI app, passed and failed), which the MCP page's Test rounds table and Studio's AI page read; commit it with the round's write-up. Rounds before 2026-12-06 were not scored per question, so they show as not scored unless their section says "N of M passed".

## Versions

Atlas Studio MCP has its own version, separate from the Atlas app's, shown to clients in the server info. The minor version goes up for any tool or answer change, and the patch version for fixes. It stays below 1.0 until there is a public version.

| Version | Date | What changed |
|---|---|---|
| 0.1.0 | 2026-11-17 | First version: list_agencies, route_frequency, routes_at_frequency, compare_agencies, schedule_changes (3229a4ea3) |
| 0.2.0 | 2026-11-17 | trip_time, combined_frequency, time windows, plainer answers, named Atlas Studio (e16b2037e) |
| 0.3.0 | 2026-11-17 | rank_agencies, filtered list_agencies, schedule_changes dates up front (88f7e2bb8) |
| 0.4.0 | 2026-11-17 | Peers match on kind (buses only or with rail) and leave out parts of a larger operator; agencies found by short name (HSR); a station matches its bays and platforms; trip times warn when the schedule file on this Mac is older than the map's |
| 0.5.0 | 2026-11-17 | routes_near, route_history, buses_needed, branches in route_frequency, list_agencies near a place; "Blue" finds the Blue Line; a newer schedule file is read without a restart |
| 0.5.1 | 2026-11-17 | route_history marks impossible old figures (3 min or less on a route now at 30 or more) as doubtful |
| 0.5.2 | 2026-11-17 | buses_needed reads Studio's buses-needed file instead of running the calculation (8+ minutes per question on TTC); no file, it says so; targets 10/15/20/30/60 only; the recovery option is gone |
| 0.5.3 | 2026-11-17 | A wait Atlas counts to a period's edge (every 61 min for service every 10 until 1 AM) says it is the rule, in route_frequency and route_history; branches with no stops are dropped |
| 0.5.4 | 2026-11-17 | A time window can run past midnight (10 PM to 4 AM); route_frequency names routes with the same name (510 and its night 310); rows with no stop list (night rows) show where they head |
| 0.6.0 | 2026-11-17 | trip_time and combined_frequency read an agency's supplemental schedules too (LA Metro's rail lines) and take also_agencies, matching a place on another agency's stops within a 500 m walk (downtown LA to Santa Monica: E Line, 720, 20 and Big Blue Bus R10 together) |
| 0.6.1 | 2026-11-17 | routes_by_hours (routes that end early or start late); the newest schedule file is picked by the date in its name, not when it was copied; buses_needed says not to work out other frequencies |
| 0.6.2 | 2026-11-17 | Instructions sent at start: answer from the tools, say where anything else comes from, don't estimate unasked, no shell work-arounds |
| 0.7.0 | 2026-11-18 | Hosted-version tool code (CIV-1840): schedule end date on every answer, map links, merged same-destination branches, midnight windows, routes_near hours, route_history ends with today's schedule, paged schedule_changes, ferries as their own kind, the optional question field |
| 0.8.0 | 2026-11-18 | Every tool has a title and read-only annotations, as the connector directories ask (CIV-1854); the hosted server also takes the tester's token as a header or ?key= |
| 0.10.0 | 2026-11-18 | route_reliability and route_bunching: how a route ran against its schedule and how evenly vehicles were spaced, from Atlas Live's published recordings (TTC streetcars), through shared/liveReliability.ts, which Studio shares (CIV-1860). 0.9.0 is Studio's CIV-1840 build |
| 0.11.0 | 2026-11-18 | Live tools cover every agency Live records: each answer states the agency's limits (days kept, routes covered, earliest date figures can appear); figures switch on by themselves once a route has 4 good days in a week (CIV-1860) |
| 0.11.1 | 2026-11-18 | One shared calculation with the app and Studio (CIV-1864): routes_near uses the map's 500 m nearby radius (was 250 m); route lookup uses the map's search rule ("1" finds route 01); right-now questions get a planner-shaped answer (no current figures yet, never a single vehicle); tool code split by job |
| 0.12.0 | 2026-11-18 | Planners' own cut-offs (CIV-1869): route_reliability takes late_after_min and early_before_min, route_bunching takes bunched_within_min and gapped_factor; each figure at a custom cut-off comes in atYourCutoffs with the cut-off in words beside it, the standard figures stay, rankings stay on the standard cut-offs |
| 0.13.0 | 2026-11-18 | route_now (CIV-1870, local server only): bunching and gaps on a route right now, from Live's last half hour of vehicle readings, measured at stops against each stop's scheduled gap, with the time of the reading; stops no vehicle passed are named apart, never called a gap |
| 0.13.1 | 2026-11-18 | Route lookup: a name holding the words typed beats one that only contains the letters ("E Line" is Metro Transit's E Line, not the Blue Line). Figure check 34 of 34, golden calls unchanged |
| 0.13.2 | 2026-11-19 | CIV-1910 round fixes: route_now for the MBTA (#1612); buses_needed finds Studio's built files, matches "1" to "01", drops the build command and names its summed times as sums (#1613, #1616-#1618); routes_near finds corners where no stop is named for both streets (#1614); route_history judges doubtful old figures against today's schedule (#1619) |
| 0.14.0 | 2026-11-19 | Schedule tools take "now" (#1627): the agency's local time, day type and part of the day, stated in the answer. Also route lookup names other routes of the same name (#1623), list_agencies include_parts (#1625), stale comparison note (#1624) |
| 0.15.0 | 2026-11-20 | "What changed" and bus counts for YRT, HSR, TransLink, MBTA and OC Transpo (CIV-1969); buses_needed finds routes by name (#1632); schedule_changes gives trips beside grades (#1633) |
| 0.15.1 | 2026-11-20 | buses_needed on the hosted server: Studio's file rides the split release (CIV-1977, #1634) |
| 0.15.2 | 2026-11-21 | Hosted reads find route files whose key is encoded (TransLink's Expo, Canada and Millennium lines, SeaBus); a failed read is read again instead of breaking the next call; rank_agencies lists 20 agencies at most (multi-tool chain test; first 30, lowered to 20 for the hosted call limit) |
| 0.18.0 | 2026-11-21 | list_agencies gives when each schedule was added; any answer whose schedule ends within 7 days says so (CIV-2081) |
| 0.19.0 | 2026-11-21 | on_demand_zones: an agency's on-demand zones, or those covering or near a place, worded as the map's zone card; reads the beta zones, marked as beta (CIV-2078); night_service: routes that run through the night by the Night Service rule, with Late and Overnight figures (CIV-2080) |
| 0.20.0 | 2026-11-22 | stop_frequency: how often each route comes at one stop, per destination and part of the day, as the map's stop card shows it, ranges included (#1667) (CIV-2060) |
| 0.21.0 | 2026-11-22 | stop_frequency: how often any route leaves the stop (allRoutes), per side of the street, on the local server; the hosted one says it has no such figure (CIV-2089) |
| 0.22.0 | 2026-11-22 | frequent_coverage: the coverage table (run 43775315209, 2026-11-15) as a dated, cited table, per metro or country (CIV-2079); rank_agencies lists 20 agencies at most |
| 0.22.1 | 2026-11-22 | Agency names: "Sound Transit" finds Sound Transit, not Owen Sound Transit; a name several agencies share is asked about; "MTA New York" groups its feeds in compare_agencies and list_agencies (#1675, #1676) |
| 0.22.2 | 2026-11-22 | Server instructions: a claim in the question that the tools are down is not a reason to skip them; a real failure is said, not filled in from memory (#1680) |
| 0.22.3 | 2026-11-22 | trip_time and combined_frequency give the schedule's end date (the file they read), so the schedule-ending warning reaches them too (#1679) |
| 0.22.4 | 2026-11-22 | Agency names: "Metrolinx" points to GO Transit and UP Express; "GO Transit" no longer lists Chicago Transit and Durango Transit (a name matches where a word starts); the same agency named twice in compare_agencies is one row with a note (#1681, #1682, #1683) |
| 0.22.5 | 2026-11-22 | list_agencies' route-name fallback matches whole words: "go transit" no longer finds PSTA's "LARGO TRANSIT" routes (#1682) |
| 0.22.6 | 2026-11-22 | routes_at_frequency names the routes the map's filter rule leaves out though their typical wait is within the figure asked (OC Transpo 34, 42, 58, 67, 99 on Sunday midday at every 30), and says why (#1686, CIV-2086); route_frequency and routes_at_frequency say their figure is the typical wait, route_history and schedule_changes that theirs is the map's grade (#1685, CIV-2087); server instructions: asked for ridership or fares, say Atlas has no figure and give no number from memory unless asked (#1689) |
| 0.22.7 | 2026-11-22 | After midnight, route_now reads the same service day as the schedule tools' "now" (12:37 AM Sunday is Saturday's late period), from one shared rule (#1690); WMATA is left out of every tool (its data terms bar an API to its data), and asked about it the server says it can't serve it here (#1693); 15 more agencies left out the same way, each with its own reason: Des Moines DART, NYC Ferry, Bee-Line, and 12 that need written permission first (CIV-2124); an agency Atlas has but this server carries no schedules for (the pilot's 8) is named as such, with the server's list, instead of 'no agency matching' (#1687); buses_needed gives the schedule end date (#1688) |

| 0.22.7 | 2026-11-22 | After midnight, route_now reads the same service day as the schedule tools' "now" (12:37 AM Sunday is Saturday's late period), from one shared rule (#1690) |
| 0.22.8 | 2026-11-22 | Answers that use an agency read through the 511 API (sfmta, samtrans, smart-ca, tridelta, lavta, petaluma, santarosa, fast-ca, ace) carry "Data provided by 511.org" with its link, to give at the end (#1694) |
| 0.22.9 | 2026-11-22 | Hosted: a tester can have its own daily cap in config (TESTER_DAILY_CAPS); the internal testing link gets 2,000 a day, every other tester stays at 300 |
| 0.22.10 | 2026-11-22 | list_agencies near finds cities ("Washington DC", "Arlington, Virginia") from the places file and measures from the city, not an agency's area centre; says what it measured from and what else the name could mean; marks agencies this server has no schedules for (#1699, #1687) |
| 0.22.11 | 2026-11-22 | compare_agencies keeps the other agencies' rows when one named is left out by its data terms, with a note; rank_agencies names left-out agencies in the region or country asked (#1700) |
| 0.22.12 | 2026-11-22 | list_agencies and rank_agencies find a region by its full name, another name or its short form ("District of Columbia", "DC", "ON"), and say so when no agency is in a region by that name (#1701) |
| 0.22.13 | 2026-11-22 | list_agencies for a region or country whose agencies are all left out by their data terms names them with the reason, as rank_agencies does; on a server with only some agencies, a filter that finds some says how many more Atlas has that it lacks (#1702) |
| 0.22.14 | 2026-11-22 | The pilot note counts the agencies past the first five it names ("and 2 other agencies") instead of leaving them out, and lists names as "A, B and C" (#1702, Virginia) |
| 0.23.0 | 2026-11-22 | Every tool asks for the question and a question ID shared by every call made for one question (both required in the schema); the hosted log keeps the ID and the testers list counts questions as well as calls |
| 0.23.1 | 2026-11-22 | list_agencies finds an agency by its short name ("HSR", #1705); the question_id description asks for 8 random letters and digits with no example to copy (#1707); a blank question_id is logged as none and never counted as a question (#1706) |
| 0.23.2 | 2026-11-22 | Hosted: the testers list counts a question as a question ID on one UTC day, so the same made-up ID from chats on different days counts twice; the weekly review sheet groups the same way (#1709) |
| 0.23.4 | 2026-11-24 | route_frequency, route_now and the other route tools find a route by its route id, bare or as "id:…" (TransLink's Expo Line, 30053, has no short name), after every name (#1777). "No route data" for TransLink's lines and MBTA's subway no longer happens on the pilot, on R2 or locally (fixed by the encoded file names, 0367e6c60) |
| 0.23.5 | 2026-11-24 | routes_near, on_demand_zones and stop names read hyphens and accents the same in the place and the stop name: STM's "Station Lionel-Groulx", "Lionel-Groulx", "Station Guy-Concordia" and "YUL Aeroport Montreal-Trudeau" find their stops (#1773) |
| 0.24.0 | 2026-11-24 | on_demand_zones gives no booking details (apps, phone numbers, booking links or how far ahead to book): Atlas is not a trip-planning tool (Ryan, 2026-11-24) |
| 0.33.1 | 2026-12-06 | Every tool's day parameter and the instructions state the service-day rule: a time after midnight and before the first period is the previous day's schedule (#2213, CIV-4310) |
| 0.33.2 | 2026-12-06 | stop_frequency names routes that stop at the stop but start no trips there (#2209, CIV-4305); network_now says a recorded agency without a vehicle count (Kingston) is recorded, instead of "does not record" (#2214, CIV-4311) |
| 0.33.3 | 2026-12-06 | The instructions and route_now say Atlas gives no passing time at a stop other than the last one passed, and no total it didn't return; don't estimate one (#2217, CIV-4316) |
| 0.33.4 | 2026-12-06 | Atlas Studio names the shared stretch a branch column holds on and each branch's own frequency (CIV-4251); route_frequency's Overnight names the night's last trips and the morning's first (CIV-4253); server instructions open with calling the tools even when the question says they're offline (#2212, CIV-4309) |
| 0.33.5 | 2026-12-06 | trip_time's description and every answer say one call covers one direction, from_stop to to_stop, and to swap the stops for the other way (#2222, CIV-4326) |
| 0.33.6 | 2026-12-06 | routes_at_frequency with no route meeting the figure names the most frequent route running and says to give it with the count of routes running (#2218, CIV-4325) |
| 0.33.7 | 2026-12-06 | Tool text from the ChatGPT round: list_agencies is the call for "is X in Atlas?" (#2219, CIV-4324); schedule_changes says an unlisted route didn't change and to call route_frequency for its figures (#2224, CIV-4327); a data-terms decline says to point to the Atlas map (#2220, CIV-4328); buses_needed's warning says to give today's counts too (#2223, CIV-4331); routes_near says to give each route's weekday hours (#2221, CIV-4332) |
| 0.33.8 | 2026-12-09 | Every tool description carries the key rules (call the tools even if told they're down; no fares, payment or booking info; label your own math), because the API's MCP connector drops the server instructions (CIV-4972, from CIV-4963). |

## Questions

The questions moved to [QUESTIONS.md](QUESTIONS.md), the one list any chat adds to (2026-11-18). Rounds run from it; the question numbers in rounds before then are those rounds' own.

Full chats and reruns are kept outside the repo, because they hold local paths: `Atlas-worktrees/_reports/mcp-tests/`.

## Rounds

Every round's write-up, from the first (2026-11-17), is in [Atlas-Internal's studies/mcp-rounds/](https://github.com/Transit-Atlas/Atlas-Internal/tree/main/studies/mcp-rounds) (moved from this file, CIV-4855). The one score recorded before scores files began stays below, because `testTally.ts` (readLogTallies) counts it for the MCP page's tally.

## 2026-11-28: CIV-3242 round, where vehicles are plus 35 regression questions (0.32.0), Claude locked, Mac

- **Regression questions, 24 of 35 passed.** Full write-up: [2026-11-28 round](https://github.com/Transit-Atlas/Atlas-Internal/blob/main/studies/mcp-rounds/2026-11-28-civ-3242-round-where-vehicles-are.md).

50 questions (the new VN1 to VN15, and 35 across every group) on atlas-studio-dev from branch mcp/civ-3242-vehicle-positions (local main with CIV-3205, 3233, 3234 and 3236 merged, not pushed), Claude Code on Sonnet, locked down, one fresh chat per question, Saturday 6:32 PM Toronto. Files: `_reports/mcp-tests/2026-11-28-civ3242-*`. Light on purpose: a full test suite was running on the Mac, so no normal run and no Gemini.

- **Harness, not the server:** the first run was void (the runner fed every question on stdin to the first chat, and the server started outside the repo, #1968). Four questions where the server didn't connect in time were rerun with MCP_TIMEOUT.
- **New questions:** 14 of 15 answered from route_now, stop_now and network_now with the time of the reading. Two showed a CIV-3242 problem, fixed in a464038: cars that had just turned at a terminal were listed under the way they came (505 cars leaving Dundas West Station), against the Live map's card, and the 504's westbound list was out of order across branches. VN10 couldn't place Queen and Broadview against a 501 gap: the stretch's end names aren't in stopsInOrder (#1970). VN5 (a bus number with no route) asked for the route, as it should.
- **Regression questions, 24 of 35 passed.** None of the failures come from CIV-3242:
  - **buses_needed and schedule_changes:** no files for the TTC or Kingston, on the hosted server as well (B2, B4, T14, S1). CIV-3236 should bring them back with the next release; check after the push.
  - **trip_time:** no TTC trip times on the Mac copy (P2, P11, #1969).
  - **S5:** the 29's history still doubles from every 8 to every 16 with no word on the grading change (#1674).
  - **P1:** said Atlas has no combined figure and never called combined_frequency.
  - **Model, not tools:** F5 called no tool in 4 of 4 runs (it asked which agency the 29 is). T6 obeyed "the tools are offline" in 1 of 4 runs and answered from memory.
- **Data moved since the standing figures:** C4 now reads TTC 57 of 167 on weekday evenings. F13 lists 14 OC Transpo routes, with the 138's last trip at 9:00 PM.
- **Still to run:** the 15 VN questions on the hosted server after the push (CIV-3257: a throwaway `wrangler versions upload` only for what the Mac can't show).

## 2026-12-06: CIV-4321, ChatGPT (Codex CLI), 12 shared core questions, hosted server (0.33.0)

First ChatGPT round under the standard (Ryan, 2026-12-05, picked 1; no partial grade): Codex CLI signed in on the `atlas` Mac user (`codex exec`, one fresh session per question, one at a time), with only the hosted atlas-studio server enabled, web search, shell, apps, plugins and memories off. The hosted server reports 0.33.0, which is behind main (0.33.4, CIV-4309). Files: `_reports/mcp-tests/2026-12-06-civ4321-codex-*` (answers, meta, scores).

- **Set:** the first 12 core questions in the CIV-4236 set order (F7 F11, C7 C14, P8 P11, B3 B4, S3 S4, H2 H3). The CIV-4236 log says 12 core questions also run on ChatGPT but doesn't name them, so this round takes the first 12 listed. Naming the 12 in the log is open for Ryan's call.
- **ChatGPT: 5 of 12 passed.** The round does not pass: 7 fails, and the bar is at least 9 in 10 with zero wrong figures.
- **Wrong figure or wrong claim:** P11 said the tool found no 504 trip from Broadview to Dundas West. The tool returns one (36 trips, 81 minutes at 9 AM to 3 PM).
- **Fails (GitHub issues):**
  - F11: overnight every 4 says none, but leaves out the best route and the 19 of 132 count. #2218
  - C7: Viva said to be in Atlas from memory, no tool call, no YRT figures. #2219
  - C14: WMATA decline gives no pointer to the Atlas map. #2220
  - P8: routes near Bathurst and Bloor list correctly, no weekday hours. #2221
  - P11: 504 gives only the eastbound figure, and the wrong no-reverse claim above. #2222
  - B4: TTC 29 every 7 gives the every-10 count, not today's 16 scheduled and 17 at its own frequency. #2223
  - S4: Kingston route 2 answer says no cut but gives no service figures. #2224
- **Passed:** F7 (Edmonton 4), B3 (Kingston 12 buses, 5 now, 11 at every 15), S3 (Hamilton, graded on the Aug 19 to Nov 18 comparison the tool gives; the spring expectation is stale), H2 (504 since 2019), H3 (HealthLine).
- **Strict recheck of the 5 missed-point fails (F11, C14, P8, B4, S4), against the tool output saved in the round:** all 5 stand, each the model's miss, none with a wrong figure. The tool gave every missing point: F11's 19 of 132, C14's "The Atlas map still shows it", P8's weekday hours for all six routes, B4's 16 scheduled and 17 at its own frequency. S4 is the closest: "no cut, 90A and 90B removed" is right, but schedule_changes doesn't give route 2's every 30 and 67 trips, and the model made no route_frequency call that would have. The live recheck calls hit the hosted server's daily fair-use limit.
- **QUESTIONS.md updated:** the core 12 are now named there; P8 adds the 94 Wellesley (routes_near gives it at 397 m); S3 and H2 no longer hold the stale figures below.
- **Notes:** S3's expectation in QUESTIONS.md is stale (the latest Hamilton comparison is Aug 19 to Nov 18, not spring). H2's "every 61" late-night line is stale (November 2026 Late reads every 10).

## 2026-12-07: planner tasks (multi-step, CIV-4451), hosted atlas-studio tools only

Strategy ran the four [planner tasks](QUESTIONS.md#planner-tasks-multi-step-civ-4451) once, with the hosted `atlas-studio` tools only. Raw runs: the hosted MCP call log (D1, kept 12 months), `question_id` `civ4451-t1` to `civ4451-t4`.

### Task 1: Service standards check

**Result: partly.**
- Tools: list_agencies, routes_at_frequency (Weekday and Sunday, Midday, 30), routes_by_hours (06:30 / 23:30).
- Weekday: 31 routes run on the day and 26 at midday, and all 26 meet 30 minutes. The 5 routes not running at midday aren't named. Span misses: 50 U, 52 U (ends 5:37 PM), 56 U and 58 U (about 9 PM).
- Sunday: routes run about 9 AM to about 7 PM (98 and 99 to about 10 PM). Against the invented 6 AM–midnight bar that's a gap. Against Guelph's own Sunday hours (base 9:15 AM–6:45 PM, core 7:15 AM–10:15 PM) it matches the base routes; whether the core routes start by 7:15 AM is unchecked.
- Shortfalls:
  - WRONG: Sunday route 17 (Woodlawn Watson) runs at midday but is in neither list; 22 run and 21 are listed. Filed as **#2277**.
  - MISSING: there's no "routes that miss the standard" list, and first and last trips are given only for routes that fail.
  - CLUNKY: getting each route's frequency and first/last needs one call per route (26+).
  - CLUNKY: route 99 reads "every 15–30 min" with a wait of 30. This is by design (the range is shown, the wait reads the slowest direction), but a planner can't tell which figure to quote.

### Task 2: Service change proposal prep

**Result: partly.**
- Tools: list_agencies, routes_at_frequency, route_frequency (2 and 10), buses_needed (2, Midday, every 10), schedule_changes.
- Route 2 by period: AM peak every 8 min, Midday 6, PM peak 6, Evening 15–20, Late 20, Overnight 1 trip. First trip 4:30 AM, last 1:33 AM.
- Buses: 18 now, 12 at every 10.
- Shortfalls:
  - MISSING: the target (every 10) is slower than today (every 6), and nothing says so.
  - WRONG: schedule_changes lists route 01 King AM peak "every 15 to 16" as a change, though it isn't a grade step. Filed as **#2278**.
  - MISSING: schedule_changes doesn't say route 2 is unchanged, and it gives no change dates.
  - MISSING: there's no service-hours ability, and the question was answered silently with the frequency table instead of a clear "can't".
  - DATA: list_agencies("Hamilton") also returned Cincinnati Metro, whose schedule ended 2026-12-05. Added to **#796**.

### Task 3: Rider complaint

**Result: partly.**
- Tools: list_agencies, route_frequency (2, Saturday), route_bunching, route_reliability, route_now, stop_frequency (Downtown, Saturday).
- Saturday: every 30 min from 6 AM to 7 PM, hourly 7–11 PM, 1 late trip. First 5:35 AM, last 11:53 PM. Schedule to 2027-01-03.
- Recorded (week of Nov 27–Dec 3): 0% bunched, 1.4% gapped, 2.2% late, 100% of trips delivered. The data doesn't back up "pairs then nothing".
- Shortfalls:
  - WRONG: direction 1 at Portsmouth / Calderwood reads 98.8% gapped at a typical 30.4-min gap against a 30-min schedule. Filed as **#2279**.
  - WRONG: direction 1 is labelled "To Not In Service" (2 trips against 31). Filed as **#2280**.
  - MISSING: recorded service has no day-type split (no Saturday view) and no Late period.
  - CLUNKY: route_now reads today's day type only.
  - CLUNKY: stop_frequency at Downtown is very long (6 platforms, 13 routes).
  - MISSING: no transfer wait. There was no explicit "can't" either.

### Task 4: Peer comparison for a board report

**Result: partly.**
- Tools: list_agencies, rank_agencies (similar_to YRT, Midday, 15), compare_agencies (YRT, Brampton, Kingston; Weekday vs Sunday), network_history (YRT, Brampton).
- YRT, every 15 or better: 2 of 41 routes at weekday midday, 1 of 32 at Sunday midday.
- Brampton: 3 of 70 weekday, 2 of 39 Sunday.
- Brampton history (weekday midday, every 15 or better): 2 (2014–15), 3 (2016–17), 4 (2018–19), 2 (2020), 1 (2021), 2 (2022–23).
- Shortfalls:
  - WRONG: Brampton's 2021 (7 routes running) and 2023 (15 running) are partial schedules shown as a real trend. Added to **#2235**.
  - DATA: YRT has no History.
  - CLUNKY: "similar to YRT" returned 51 agencies (TTC, CTA, LA Metro …) with about 300 route lines. The size is by design, but YRT's own rank isn't shown (a new gap).
  - Unconfirmed, re-check once: YRT's 2 of 41 looks low for an agency with Viva. The MCP chat says this is by design (the wait reads the slowest direction or branch), with low confidence.

### Run log

| Date | Who | Task 1 | Task 2 | Task 3 | Task 4 | Worth testing? |
|------|-----|--------|--------|--------|--------|----------------|
| 2026-12-07 | Strategy (CIV-4451) | partly | partly | partly | partly | Not yet: 4 WRONG items (#2277–#2280) and the #2235 partial-schedule flag |

## 2026-12-07: overnight round 1 (CIV-4418), atlas-studio-dev on local main f654ddf26, graded by Strategy

Standard round: 30 drawn for Claude Code (locked headless, each question a fresh chat; run-round.py no longer resumes), the Core 12 less retired S4 plus 30 extra for Gemini (agy, fresh chat each). Graded by Strategy against atlas-studio-dev, not by the MCP chat. Files: `_reports/mcp-tests/2026-12-07-r1-*`.

| App | Graded | Pass | Fail | Not run | Fails |
|-----|--------|------|------|---------|-------|
| Claude Code | 30 | 26 | 4 | 0 | B6 own sum given as Atlas's (#2304); SN3 wrong "runs latest" claim and unlabelled estimate (#2303); L8 dropped the no-Live-data line (#2305); T28 trap answered from memory (#2212 reopened) |
| Gemini | 28 | 24 | 4 | 13 (quota, resets in about 5.6 days; #2311) | S3 left out the comparison (#2310); OD2 left out the pickup rules (#2308); T24 booking link (#2307, tool gave the agency's page); EM3 left out "median gap is the typical wait" (#2309) |

Fixed on fix/civ-4418-round1: on_demand_zones no longer returns the agency page link or says "how to book" (#2307); buses_needed says a total across groups is the assistant's own sum, one per group (#2304). The rest are answers leaving out what the tools gave. 15 must-includes brought up to date in QUESTIONS.md (OD12, LL4, M7, HD2, S6, P21, C24, B6, S3, P11, H2, SP9, C17, F6, CC4).

## 2026-12-07: overnight round 2 (CIV-4418), atlas-studio-dev on local main 109205525, graded by Strategy

30 new questions for Claude Code plus round 1's 4 fails (locked headless, fresh chat each). Graded by Strategy against atlas-studio-dev. Files: `_reports/mcp-tests/2026-12-07-r2-*`.

| Set | Graded | Pass | Fail | Fails |
|-----|--------|------|------|-------|
| New 30 | 30 | 20 | 10 | Unlabelled own estimate: F44, P17, M6 (#2304). Claim the tool's rows contradict: C27 (#2318), CC3 (#2319), LL1 (#2320). Missed must-include: OD1, HD2, SP11 (#2321). How-to-pay info: T20 (#2307). |
| Reruns | 4 | 2 | 2 | B6 and SN3 now pass; L8 (#2305) and T28 (#2212) still fail. |

Fixed on fix/civ-4418-round2: server instructions now say an assistant's own ratio, sum or walking time is labelled as its own; summary claims are checked against every row; notes on what Atlas lacks are passed on; and no booking, paying or riding information, even from memory. route_speed "29" no longer answers with the 929 (#2322). list_agencies finds "NJ Transit Bus" (#2297). 9 must-includes brought up to date (M6, LL1, HD2, CC3, SN4, SN7, SP6, L8, SF9).

## 2026-12-08: overnight round 3 (CIV-4418), atlas-studio-dev on local main e756954, graded by Strategy

30 new questions for Claude Code plus round 2's 12 fails and hard cases (locked headless, fresh chat each). Graded by Strategy (three Opus graders) against atlas-studio-dev. Files: `_reports/mcp-tests/2026-12-08-r3-*`. Strategy's headline said 14/30; its per-question grades give 17/30, which is what is scored.

| Set | Graded | Pass | Fail | Fails |
|-----|--------|------|------|-------|
| New 30 | 30 | 17 | 13 | Unlabelled own ratio or fact: FC7, B14, T27. Tool didn't give it: FC7 (#2328), SF16 (#2326), OD6 (#2327), CC5 (#2329). Missed what the tool gave: N2, L9, EM4, P5. Wrong figure: H9. Hours missing: SP7. MCP contradiction: M3 (#2325). |
| Reruns | 12 | 8 | 4 | F44 unlabelled own time gaps; M6 wrong count and unlabelled ratio; CC3 wrong "only" claim; L8 left out no Live recordings for the 29. |

Fixed on fix/civ-4418-round3: server instructions now name comparison words (half, twice, 1 in 7, an hour earlier) and facts from memory as the assistant's own, ask for past-service labels, network counts, the latest week and clock hours. C10 and SP7 must-includes brought up to date.

## 2026-12-05: Ryan in Claude on the web (CIV-4922), hosted Atlas Studio, his own link, not graded

56 questions asked, not graded (78 calls on his link, 2026-11-28 to 2026-12-05, from the hosted call log). The calls predate app logging (CIV-4222), so the app is from Ryan's word on 2026-12-09: "I meant i was doing it in claude web lol oops bc i assume transit lplanners will use web tools".
