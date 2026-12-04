# Live route analysis (schema v3)

The analysis is built locally; where the Live pages are switched on is in [FEATURE_FLAGS.md](../FEATURE_FLAGS.md). The TTC feed has no delay values, so the route analysis is our own calculation from archived
vehicle positions and the timetable.

## Build it

`npm run live:analyze -- 505` (or several routes, or `all`; `--days 14` for a longer window). It reads `../_live-data`
(`archive/` = archived positions, `gtfs/candidates/surface` = the TTC surface timetable) and writes
`../_live-data/out/ttc-<route>-segments.json`, which the local-only `/api/live-segments` serves (`local-api/`, never deployed).

## Refresh the published report files (cloud)

The report pages on beta read `atlas/live/ttc/<route>.json`, `agency.json` and `manifest.json` from the public bucket. The
`live-report-refresh.yml` workflow rebuilds them from the last 15 service dates. It runs and publishes every day at 09:17 UTC
(CIV-1690), for TTC only, and can also be run by hand. GitHub sometimes drops a scheduled run, so backups at 14:17 and
19:17 UTC run only when the day's publish hasn't succeeded yet, and the manager's check-in flags a refresh whose last
success (`scripts/ci/refresh-last-success.sh`) is over 30 hours old (CIV-2177):

- `gh workflow run live-report-refresh.yml` (mode `no-publish`, the default) builds everything with the read-only R2 keys and
  writes nothing. The run artifact `live-report-files-<run id>` holds the files and `review/summary.md`: the weeks covered, the
  days with good recordings, how well each service date's positions matched its timetable, and each route's headline numbers
  for both weeks. Review that first.
- `-f mode=publish` runs only from `main`. A separate job saves the published files as the artifact `live-report-backup-<run id>`
  and then replaces them (`scripts/live/live-publish-upload.ts`). It refuses an incomplete file set and data older than what is
  published, and stops if it could not save the published set. To undo, upload a backup folder back with
  `--from <backup> --allow-older --upload`. Publishing is an R2 write: it
  needs the same go-ahead as any other.

A window that spans a TTC timetable change uses each service date's own timetable (`scripts/live/live-gtfs-for-window.ts` unpacks
every stored surface zip the window needs into `gtfs/candidates/surface-feeds/`). The run stops when a day's positions match
its timetable below 90%, when another stored timetable matches a day better than the one chosen, or when the fetch could not
read more than 2% of a day's snapshots.

Atlas Studio's Live files, for every city Live records (the TTC included since CIV-2186), are rebuilt in the cloud every
day (CIV-2077; Ryan picked "Add those two checks and switch on a daily automatic run for every Studio city, matching TTC").
The workflow `studio-live-refresh.yml` runs Live's route analysis for each of them (`scripts/studio/studio-live-cloud.ts`; the
TTC's routes are `LIVE_TTC_ANALYSED_ROUTES`) and uploads the files Studio's Live page reads
(`<slug>-<route>-segments.json`, `-gaps.json`, `<slug>-agency.json`) to the PRIVATE Live bucket (`atlas-mcp-live`) under
`studio-live/`. The repository is public (CIV-1716), so the log shows counts only and the job uploads no artifact and saves
no cache. The Mac's dev server reads those files straight from the bucket with the read-only key (`local-api/liveFiles.ts`;
Ryan, CIV-2186: "the polling happens in the cloud so why is anything happening on my Mac?"): nothing is copied to or built
on the Mac. Setting `LIVE_SEGMENTS_DIR` points it at a local folder instead, for a same-zip comparison; `npm run
studio:sync` fills such a folder from the cloud.

- `gh workflow run studio-live-refresh.yml` (mode `dry-run`, the default) builds with the read-only keys and uploads
  nothing; the log gives the counts. `-f mode=publish` uploads, from `main` only.
- **No half-finished upload**: a run uploads to its own prefix (`studio-live/runs/<run id>/`) and then switches
  `studio-live/current.json` to it in one write. A failed upload removes its prefix and leaves the pointer alone. The
  newest three runs nothing points at are kept; to undo, point an agency back at one of them by hand.
- **No thin weeks**: an agency's new files replace its old ones only when each of its two weeks has at least
  `LIVE_MIN_HEALTHY_DAYS_PER_WEEK` good days on any route. Its first build needs only this week, and so does any build
  after one that had only this week (a city in its first two weeks of recording, CIV-4066). Otherwise it keeps its last files.
- **Daily watch (CIV-3866)**: each publish run keeps one GitHub issue ("Studio Live: stale builds or thin recorder days",
  counts only, #1811) open while any recorded agency's build is `STUDIO_LIVE_STALE_DAYS` (2) or more days old, or a recorder
  covered under 90% of its usual minutes yesterday, and closes it when all is clear (`scripts/studioLiveWatch.ts`).
- The daily run (09:47 UTC, with backups at 14:47 and 19:47 that run only when the day's hasn't succeeded) is off until the repository variable `STUDIO_LIVE_DAILY` is `1`. The first scheduled publish
  needs a go.

Opt-in only: `npm run studio:report` (Kingston, last 15 service dates; `npm run studio:report -- <slug> --days N` for
another) builds the same on this Mac, for a local comparison, plus a time-loss report per route in `$LIVE_DATA/studio/time-loss/`. `LIVE_DATA` defaults to
the one shared folder, `Atlas-worktrees/_live-data`, whichever checkout runs it.

Studio's Fleet and Schedules files (`<slug>-vehicles.json`, `<slug>-before-after.json`; CIV-1974) are built in the cloud
rebuild too (`rebuild-release.yml`: `scripts/studio/studio-builds.ts` from the feeds and dates in `config/studio-builds.json`,
then `scripts/studio/studio-files-upload.ts`) and go to the same private Live bucket under `studio/files/`; the dev server reads
them from there (`local-api/studioFiles.ts`), or from a folder when `STUDIO_DIR` is set. An agency marked `dryRunOnly` is
not built for publishing, so its cloud files stay as uploaded: TTC, Hamilton and Kingston keep the files built on this
Mac (uploaded once with `npx tsx scripts/studio/studio-files-upload.ts --from <folder> --only ttc,hamilton,kingston`, an R2
write that needs a go) until #1710, Hamilton 01's late-night line and Kingston's values are cleared.

One exception, for the hosted Atlas Studio MCP only (CIV-1860, Ryan approved 2026-11-18): the `mcp-live` job in
`live-report-refresh.yml` analyses every recorded agency, Studio agencies included, and writes the MCP's small figure files
(`scripts/mcp/releaseLivePrivate.ts`) to the private bucket `atlas-mcp-live`, which only the hosted MCP Worker binds. Its log
shows counts only (no agency, route or figure) and it uploads no artifact or cache. A route gets figures once its latest week
has the good days `liveFiguresReady` (shared/liveCoverage.ts) needs; until then the MCP states the agency's limits (days
recorded, routes covered). Nothing else about Studio agencies changes: no report pages or files go public.

### Studio's schedule files (the Fleet page)

Studio's Fleet page reads two files per agency, built on this Mac from static GTFS zips. Nothing goes to R2 and the files stay out of git (`tmp/` is ignored). The agency menu lists every agency that has a before-after file.

1. **Pick the agency and two zips.** The slug is the agency's own (`config/agencies/<slug>.json`, e.g. `rtd-denver`), so the run reads the map's preprocessing and excludes. Take an older and a newer feed zip (archived zips are in `/Users/ryan/Developer/Data/GTFS/Files/` or the private `atlas-archive` bucket) and the date to read each at.
2. **Schedule changes** (the before-after file), dates as `YYYY-MM-DD`:
   `nice -n 15 npx tsx scripts/audit/compare-feed-dates.ts --slug <slug> --before <old.zip>@<date> --after <new.zip>@<date> --json tmp/studio/<slug>-before-after.json`
   It also writes `tmp/feed-compare/<slug>.{json,md}`. A date the pipeline cannot read stops the run (exit 2) with a message.
3. **Vehicles needed** (the vehicles file), from the same newer zip, anchored on the same date written `YYYYMMDD`, so both files describe one schedule and week:
   `nice -n 15 npx tsx scripts/studio/vehicles-needed.ts <new.zip> --slug <slug> --anchor <YYYYMMDD> --json tmp/studio/<slug>-vehicles.json`
   It writes every time of day by group of routes that share vehicles, at each target of the public frequency scale (`STUDIO_TARGETS`, 10/15/20/30/60) with the schedule's own layover. A large agency (RTD Denver, 498 groups) takes under half a minute and about 200 KB. Run one at a time.
4. **Check it in Studio.** The Vite dev server reads the folder live (no restart): `/studio?page=fleet&agency=<slug>` must list the agency in its Agency menu, show the change list, and open a route card with the Needed table. A vehicles file alone adds no agency; the before-after file does.

Gotchas:
- `tmp/` belongs to the checkout the dev server runs from. For Ryan's server on 5182 that is `Atlas-worktrees/bundle/tmp/studio/`; a file written in another worktree is invisible there.
- `?route=` must be the key the feed writes, not a tidied one: Hamilton's route 6 is `06` (`?route=06`). The Route menu uses the files' own keys, so only hand-typed addresses go wrong.
- A feed with no block data (Bustang) has no layover, so its vehicles figures need a note on the page before it is added.
Before it is switched on, decide where its output may go: this repository is public, so run artifacts and logs are not private.

The weekly schedule is in the file, off. Before it is turned on (a scheduled run publishes with nobody looking):

- an upload that fails part-way should put the saved files back by itself, or upload to a new prefix and switch once;
- refuse to publish when either week has too few days with good recordings;
- refuse a window that does not end yesterday;
- stop an unattended publish when a headline number moves by more than a set amount from the published one;
- tell someone when a run fails.

## What it measures (the `v3` block)

- **Delay at a stop** = the time the car LEFT the stop (interpolated between archived positions, at the point 25 m past the stop on
  the trip's shape) minus the timetable's departure for that trip at that stop. Departure, not arrival: at terminals a car arrives
  and waits, which would look early. Trips are matched by trip number. A run whose median delay is 15+ minutes off its own trip is
  reassigned if another scheduled trip on the same pattern fits within 3 minutes at 80% of its stops (a swapped trip number),
  otherwise dropped; the counts are in `v3.swaps`. Passages more than an hour off the timetable are dropped and counted.
- **On time** uses the same thresholds as the map (`shared/liveDelayStatus.ts`): early at or below -1.5 min, late at or above +5.5.
  "Early" only means the car left before the timetable's time (cars often wait to leave on time), so the headline is the
  share that is **not late**. Adherence is reported at timepoints (the stops the timetable really schedules) and at all stops.
  Positions come about every minute, so each time is interpolated; `v3.uncertainty.nearCutoffShare` is the share of timepoint
  departures within 0.75 min of a cutoff, where a small error can change the label.
- **B1 adherence** by hour, date, direction and weekday/weekend. **B2 stops with the most delay**: ranked by late share (5.5+ min late,
  at least 30 passages, `lateRank`), with the median and 90th percentile beside it. **B3 where delays start**: the first stretch that adds more than a minute of
  delay in at least half of the runs, and the delay already there at the first stop.
- **B4 bunching**: the gaps between consecutive cars at each stop. Bunched = gap under 2 minutes, gapped = more than twice the
  scheduled gap. Bunching "forms" at the largest step of 10+ points that stays up for the next 3 stops or about 1 km (recovering later does not undo where it formed); a slower climb is
  called gradual (`kind`), and the whole per-stop profile is stored. What lines up with it is
  listed as "linked to": uneven departures at the terminal, stood-still time, running time over the timetable, short turns.

- **Running time** (`v3.runningTime`): from leaving the first stop (25 m past it) to reaching the last, against the timetable's first departure and last arrival, per direction and start hour. Scheduled, typical (median) and 1 in 10 over (90th percentile).
  - `stretch`, `bands`, `byHour` and `weekly.tripTime`: over the stops every regular pattern serves, trimmed to reliably measured ends, so short turns count too (the route pages).
  - `branches`: a line for each regular pattern that runs well past that stretch.
  - `patterns` (CIV-945): every regular pattern timed on its own trips only, over its own stops trimmed to reliably measured ends, the busiest (`main`) first; the others are a `shortTurn` (the main pattern's stops in a row, allowing two loop stops at either end) or a `branch`. `stops` of `patternStops` says how much of the pattern is measured (the 510's Union tunnel end is not). `weekly.mainPatternTrip` is the main pattern's week figure; the planner's Run time for a picked route uses it.
- **Extra wait** (`v3.extraWait`): per stop where the timetable runs every 15 minutes or better, the average wait implied by the actual gaps minus the one implied by the scheduled gaps (sum of squares over twice the sum), per time of day.
- **Service delivered** (`v3.serviceDelivered`): per day, scheduled trips with a vehicle seen under their trip number among those we can judge; trips in feed gaps or covered by unlisted cars are "unknown", not missed. Only days with healthy archive coverage (at least 90% of a normal day's snapshots) count.
- **This week against last** (`v3.weekly`): the same measures (late share, typical trip time, extra wait, bunching share, service delivered) computed by one function over the newest 7 and the previous 7 service dates, healthy days only; compared only when each week has at least 4 healthy days.

The window is the last `--days` service dates (default 7) that the archive and the timetable both cover. The thresholds and
constants are in `shared/stopDelay.ts` and `shared/bunching.ts`.

## Check it

Also `scripts/handcheck/live-triptime-check.py` (end-to-end trip times), `live-extrawait-check.py` (extra wait at one stop) and `live-delivered-check.py` (service delivered for one day).

`python3 scripts/handcheck/live-arrival-check.py --route 505 --obs <obs.json> --gtfs ../_live-data/gtfs/candidates/surface --archive ../_live-data/archive`
recomputes random stop departures (25 m past the stop) from the raw archive and the timetable with separate code and prints both numbers
(`--obs-out` on `scripts/live/live-segment-delay.ts` writes the passages it used).

## The page

`/apps/live/<agency>/<route>` (see [FEATURE_FLAGS.md](../FEATURE_FLAGS.md) for where it is on) shows B1 to B4 and the method from the `v3` block, through the local-only
`/api/live-dashboard?agency=ttc&route=505` (`local-api/`, never deployed). The answer always has a status (`ready`, `held`, `no_analysis`, `unknown_route`) and a plain
reason. Routes held back until a known problem is fixed are listed in `shared/liveDashboard.ts` (`LIVE_DASHBOARD_HOLD`: 512).

Routes that share a number with another service: the 506 runs streetcars and, in parallel, 506B replacement buses, so `live:analyze` passes `--exclude-headsign "replacement bus"` for it and analyses the streetcars only. Runs under trip numbers missing from the timetable (the 501's unscheduled buses) are never matched. Both counts are in `v3.leftOut` and shown on the page.
