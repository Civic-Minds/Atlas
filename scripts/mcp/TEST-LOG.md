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
