# Live polling

Reference for Atlas's live GTFS-RT integration status — which agencies are polled, which are parked, and per-agency feed quirks. Split out of `AGENCIES.md` since this is substantial, actively-growing, live-data-integration reference distinct from static coverage.

For where this fits in the platform's future direction, see [Live Data Infrastructure](../roadmap/TECHNICAL.md#live-data-infrastructure).

**Status:** which feeds are recording and which are paused (with the date and reason) is kept in one place, `LIVE_ARCHIVE_SHARDS` in `shared/liveArchiveFeeds.ts` (`RECORDING_SLUGS`, `liveFeedStatus`). Studio, Live and the Atlas Studio MCP read it from there, and a test fails if a shard marked recording has no cron in its `workers/gtfs-rt-archiver/wrangler*.toml`, or a paused one has one. This page doesn't repeat the list. All recordings go to atlas-live, kept 60 days (CIV-1906); the paused shards' older data expired under the old 30-day rule. Run `npm run audit-live-state` to see the live crons, the newest snapshot per prefix and the lifecycle rules.

---

## Running Live

One command: `npm run live`. It checks the setup first (`node_modules`, `.env.local`, free ports), starts the API server
(port 5001) and Vite (port 5100) together, and prints the address, `http://localhost:5100/apps/live`. Ctrl-C stops both.
For a second copy use other ports: `ATLAS_API_PORT=5003 ATLAS_VITE_PORT=5197 npm run live`.
Live needs no key for TTC vehicles. The R2 keys in `.env.local` are only for recent positions and history. Where Live is switched
on is in [`FEATURE_FLAGS.md`](../FEATURE_FLAGS.md).

## Live polling

The Live Vehicles UI, feed configuration, and the `/api/live-vehicles` handler
(`local-api/live-vehicles.ts`, never deployed) are in the repository, and gated by `LIVE_ENABLED` (see
[`FEATURE_FLAGS.md`](../FEATURE_FLAGS.md) for where it is on). The handler polls configured feeds for
local use (`npm run dev:api` with `npm run dev:live`). Feed configuration lives in
[`shared/livePollingConfig.ts`](../../shared/livePollingConfig.ts). An agency is only
eligible when its feed needs no API key or its config is marked `active`; the API
also requires any key to be set.

The agencies below are configured or previously tested, not live in the public
product.

### Configured feeds

When a new realtime feed is added, run `npx tsx scripts/live/rt-direction-check.ts --slug <slug>` once (read-only): it reports per route any trips whose realtime direction_id differs from the static feed's (CIV-3224; Burlington 371, 374, 3710 and 3712 say 0 on every trip).

| Agency | Slug | Routes | API Key | Feed |
|--------|------|--------|---------|------|
| Burlington Transit | `burlington` | 1, 10 | none | opendata.burlington.ca |
| Toronto Transit Commission | `ttc` | 503, 504; streetcar network map-only | none | gtfsrt.ttc.ca |
| TransLink | `translink` | 99 B-Line (not marked `active`) | `TRANSLINK_API_KEY` | gtfsapi.translink.ca |
| STM (Montreal) | `stm` | 55 (not marked `active`) | `STM_API_KEY` | api.stm.info |
| Hamilton Street Railway | `hamilton` | 01, 10 | none | opendata.hamilton.ca |
| Edmonton Transit System | `edmonton` | 004 | none | gtfs.edmonton.ca |
| York Region Transit | `yrt` | VIVA Blue | none | rtu.york.ca |
| Halifax Transit | `halifax` | 1, 2, 4, 5, 7A, 7B, FerD | none | gtfs.halifax.ca |
| SF Muni | `sfmta` | J, K, L, M, N, T | `MUNI_511_API_KEY` | api.511.org |

### Configured but parked

| Agency | Slug | Status | Notes |
|--------|------|--------|-------|
| LA Metro rail | `lacmta` | Parked | Rail routes are configured but waiting for the Swiftly credential to be restored before activation. |

### Keys in hand, not yet wired up

| Agency | Slug | Key Type | Notes |
|--------|------|----------|-------|
| King County Metro | `kcm` | OBA key stored | Feed was returning 0 vehicles at peak — likely route_id prefix mismatch (`1_100512` etc.). Verify IDs against live feed before enabling. |
| Sound Transit | `soundtransit` | Same OBA key | Route filter uses `40_512`, `40_545` — unverified. |

### Not yet requested

| Agency | Notes |
|--------|-------|
| CTA (Chicago) | Feed is non-standard JSON, not GTFS-RT protobuf. Needs a custom adapter. |
| Foothill Transit | Silver Streak (`20707`). Requires IP whitelist — email info@foothilltransit.org. |
| Madison Metro Transit | Rapid Route A. Free key at metromap.cityofmadison.com/dev-account. |
| Miami-Dade Transit | Swiftly — same form as LA Metro. Same key once activated. |
| RTC Southern Nevada (Vegas) | Swiftly — same key as Miami-Dade once activated. |

### Feed pace (measured 2026-11-21)

How often each Live feed refreshes and how often its vehicles report GPS, measured over 4 minutes at 5 s polling (CIV-2073,
logged at Ryan's request). Median/p90 in seconds. The recorder polls each feed at the slower of the two medians.

| Agency | Feed refresh | Vehicle GPS | Recorder pace |
|--------|--------------|-------------|---------------|
| `ttc` | 30/40 | 31/35 | 30 s |
| `yrt` | 15/15 | 35/37 | 30 s |
| `burlington` | 30/30 | 30/31 | 30 s |
| `halifax` | 15/15 | 30/33 | 30 s |
| `edmonton` | 30/30 | 30/31 | 30 s |
| `hamilton` | 60/60 | 61/66 | 60 s |
| `sfmta` | ~60 (upper bound) | ~61 | 90 s, positions only (511 key limit: about 60 requests an hour; Ryan, 2026-11-21); 60 s with trip updates once 511 raises it (CIV-2074) |

Not measured: `translink`, `stm` and `lacmta`. Their keys are not on the dev Mac, so those cities don't run locally.
`kingston` and `mbta` are recorded but not in `LIVE_POLLING_ROUTES`, and their pace is not measured yet.

Per-agency live feed quirks (trip-ID mismatches, missing routes, protobuf issues) are tracked in [`KNOWN_ISSUES.md`](KNOWN_ISSUES.md) § Feed issues, alongside static-feed quirks — one home for "this agency's feed is weird" rather than splitting live vs. static.

---

## History archiving

2026-10-14: cron triggers removed from atlas-gtfs-rt-archiver-hamilton (restored 2026-11-18), -stm, -burlington-halifax and -ttc-trips (scripts kept; restore with `* * * * *`). TTC positions kept running every minute (Ryan, 2026-11-15); Hamilton was switched back on 2026-11-18 (Ryan). Retention on atlas-live was a bucket-wide 30-day delete rule, plus a 90-day rule; the 30-day one decided.

2026-11-15 (CIV-1682): Kingston Transit records every minute for the Atlas Studio demo, from its own worker (`wrangler.kingston.toml`, archive-only: not a Live agency) into its own bucket, atlas-live-kingston, kept 60 days.

2026-11-18 (CIV-1906, Ryan): one Live bucket. atlas-live keeps everything 60 days (one lifecycle rule replaces the 30- and 90-day rules), the Kingston Worker writes to atlas-live under the same keys as the others, and Kingston's earlier objects were copied over. atlas-live-kingston was deleted the same day, after a check found 0 differences (Ryan's yes).

The previous Cloudflare Worker setup wrote to private R2 bucket `atlas-live`. Five
small Workers covered TTC positions, TTC trips, Hamilton, STM, and Burlington plus
Halifax. Each shard ran every minute; trip-update archives ran every 5 minutes,
while vehicle-position samples ran every minute. Which shards still run is in Status above; the setup should be
treated as a legacy design, not the committed shape of the next hosted collector.
An R2 lifecycle rule enforces **60-day** retention (30 days before CIV-1906).
Deploy the configs separately: `wrangler.toml`, `wrangler.ttc-trips.toml`,
`wrangler.hamilton.toml`, `wrangler.stm.toml`, and
`wrangler.burlington-halifax.toml` (plus `wrangler.kingston.toml`). The STM shard also needs its own
`STM_API_KEY` secret after deployment.

This is **not** the same set as client Live Vehicles (`LIVE_POLLING_ROUTES`). The archived feeds and shards are listed in `shared/liveArchiveFeeds.ts` (URLs must match `shared/livePollingConfig.ts`); the Worker in `workers/gtfs-rt-archiver/` reads them from there. Only `wrangler.toml` (TTC positions), `wrangler.hamilton.toml` and `wrangler.kingston.toml` have a `[triggers]` cron; the other three have none, matching Cloudflare.

### Trip-update archives (every ~5 min)

Written to `{slug}/{YYYY-MM-DD}/{unix-seconds}.json`. None of the five agencies below is recorded now, and their data has expired; Kingston's are recorded now.

| Agency | Slug | Notes |
|--------|------|-------|
| Toronto Transit Commission | `ttc` | Public feed |
| Burlington Transit | `burlington` | Public feed |
| Hamilton Street Railway | `hamilton` | Public feed |
| STM (Montreal) | `stm` | Requires Worker secret `STM_API_KEY` |
| Halifax Transit | `halifax` | Public feed |

### Vehicle-position archives (every 1 min)

Written to `positions/{slug}/{YYYY-MM-DD}/{unix-seconds}.json`. For the MBTA only route ids Green-B to Green-E, Mattapan, the Silver Line 741, 742, 743, 746, 749 and 751, and buses 23, 57, 66 and 111 are kept. Which feeds record now: see Status above. Used for live history and measured headway/speed analysis.

CIV-2217: the readers of this archive (the weekly Live report and Studio Live through `scripts/live/live-fetch-archive.ts`, the MCP's reliability and bunching data, the streetcar scripts) read an agency on the cloud recorder (`RECORDER_SLUGS`) from its v2 snapshots (`live/{slug}/{date}/{slot}.json`) and this archive only for the part of a day before the first v2 snapshot (`shared/liveArchiveDay.ts`). Checked on Hamilton, 2026-11-23 (v2 from 20:56 UTC): the same 38 routes, 546 vehicles and 3,982 trips as v1 alone, 0.9% fewer position samples (13 of the 184 v2 slots after the switch were missing). The v1 crons keep running until the switch is signed off.

| Agency | Slug | Filter |
|--------|------|--------|
| Toronto Transit Commission | `ttc` | The routes Live analyses (`LIVE_TTC_ANALYSED_ROUTES`: streetcars and the Ten-Minute Network, CIV-2174) |
| Burlington Transit | `burlington` | All vehicle positions |
| Hamilton Street Railway | `hamilton` | All vehicle positions |
| STM (Montreal) | `stm` | All vehicle positions; requires Worker secret `STM_API_KEY` |
| Halifax Transit | `halifax` | All vehicle positions |

All other agencies: **static** history snapshots only (headway diffs via `atlas-archive`, written on each pipeline refresh) — not GTFS-RT archives.

## Local validation

Live can be tested locally without Workers or new R2 writes. Local fixtures or a
local API can fetch and normalize a small number of feeds while the Live UI and
replay behavior are rebuilt. This is a development/testing path, not a decision
about the final hosted architecture.

---

## Notes

- **511 SF Bay API key**: one key covers SF Muni (`SF`), AC Transit (`AC`), and VTA (`SC`). Atlas uses `MUNI_511_API_KEY` and the provider's `api_key` query parameter.
- **TTC trip IDs**: Clever Devices RT trip IDs don't match Toronto Open Data static IDs — time-based spatial fallback required. ~20% direct match rate.
- **Halifax trip IDs**: RT trip IDs differ from static — spatial fallback handles matching.
