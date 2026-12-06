# Adding a transit agency

Maintainer and contributor runbook for onboarding one new agency (or a small batch) into Atlas. This is repository documentation, not user-facing product documentation.

This is the single canonical procedure for adding or updating an agency. [`AGENCY_BACKLOG.md`](AGENCY_BACKLOG.md) § Workflow points here so there is one source of truth for the actual mechanics. See [`MAP_UPDATES.md`](MAP_UPDATES.md) for keeping already-published agencies current (refreshes, batch publishing) and [`COVERAGE_GAP_DISCOVERY.md`](COVERAGE_GAP_DISCOVERY.md) for finding new candidates in the first place.

## Integrating a new transit agency

France launch items: see [France pre-launch checklist](../engineering/france-pre-launch.md).

**Stop before step 3 if this is the first agency for a country with zero live agencies yet** (e.g. any France/Belgium/Spain candidate right now). Steps 1-2 (dry-run + local preview) are always fine to run freely — nothing in them touches R2. Step 3 onward writes real data to the live bucket: for an already-live country, that's routine once an agency is validated; for a brand-new country, publishing its first agency is a country-launch decision, not just a routine agency add, and needs separate maintainer sign-off. A `shows` setting other than public (below) only hides an agency from the UI *after* its data is already live on R2 — it is not a substitute for staying offline, and a previously-hidden agency should not be treated as precedent for publishing the next one in the same country.

**Where a new agency shows (CIV-4187):** every agency's config has one optional `shows` setting, the only place that says where its data shows (the map, agency pages, History, Night, Live, the MCP). A new agency that should stay off the public site starts as `"shows": "mac"` (a city hidden from the public map stays out of public History and Night too, CIV-4187 Q1): `mac` is the local dev build only, `preview` adds the preview and beta builds, `public` (or no `shows` at all) is everywhere, `nowhere` is none. Remove the setting to launch it. The old `hiddenInProduction` and `betaOnly` fields are gone and must not be written; the rules are in `docs/product/decisions/rules-live.md` ("One setting per city").

**Hard refuse:** `npm run process` without `--dry-run` will exit with an error for any country that still has zero production-visible agencies (France and Mexico today: all 143 configured agencies there are set to `mac` in `shows`). `npm run refresh` skips those agencies so weekly jobs don't keep rewriting them. After Ryan explicitly authorizes the country launch (or an intentional pre-launch R2 fix), re-run with `--i-am-launching-country`. See `pipeline/countryLaunchGate.ts`.

1. Obtain the GTFS ZIP download link (preferring a stable agency URL or Mobility Database link), and check its data licence (§ Checking the feed's licence below) before you publish.
2. **Optional but recommended for a new/unfamiliar feed**: preview it locally first, with nothing written to R2 or any repo file:
   ```bash
   npm run process -- <feed-url-or-local-zip> <slug> "[Display Name]" "[lat,lon]" --dry-run
   ```
   Writes the real processed artifacts to `tmp/process-preview/<slug>/` on local disk — inspect route/shape counts, tier distribution, headsigns, etc. before trusting the feed enough to publish it. No R2 credentials needed for this mode. This is exactly the kind of check that caught Guadalajara's shape corruption and mislabeled headsigns (#219/#227/#244) — do it before publishing, not after.

   Then run the automated version of that same check:
   ```bash
   npm run route-report -- <slug>
   ```
   Reads the dry-run preview and prints a route × direction × day frequency table, plus three flags that have each caught a real bug before: a terminal headway far above the best headway anywhere on the route (Niagara 301, #241), near-duplicate headsigns on the same route+direction (Niagara typo, #242), and shapes that needed truncation/de-interleaving during parsing (Guadalajara, #219/#244 — recorded in `<slug>-shape-anomalies.json` alongside the other preview artifacts). A flag isn't automatically a bug — branching routes legitimately have faster segments than their terminal, for instance — but each one is worth a manual look before publishing. Pass `--live` to run the same report against an already-published agency's current R2 data instead (shape-anomaly detection isn't available in `--live` mode — it's only captured during parsing).

   With the dry-run preview on disk and `VITE_USE_LOCAL_PREVIEWS=true` set (local previews are opt-in), the dev server serves files from `tmp/process-preview/<slug>/` for any unversioned `/atlas-data/atlas/<slug>*.json` request before falling back to the real R2 proxy, and likewise for the versioned `/atlas-data/atlas/releases/{id}/agencies/<slug>.json` path a published data release loads agency data from (the agency's routes then draw on the release's live tiles with the local JSON's values and segments). See § Incremental PMTiles build below for previewing the agency's routes drawn on the map itself.
3. Process the feed for real (already-live countries only — France/Mexico/etc. hard-refuse without the launch flag):
   ```bash
   npm run process -- <feed-url-or-local-zip> <slug> "[Display Name]" "[lat,lon]"
   # Country launch only, after explicit maintainer approval:
   # npm run process -- <feed> <slug> "[Name]" "[lat,lon]" --i-am-launching-country
   ```
4. Add or edit `config/agencies/<slug>.json` with `region`, `feedUrl`, `mdbFeedUrl`, and `bbox`.
   - **Name fields (#1245)**: the config stores `officialName`, plus at most one of `commonName` (the name riders use: "BART", "The M") or `nameQualifier` (what tells same-named agencies apart: "Kelowna", "Trains"). `npm run build:agency-index` builds the registry `name` ("Bay Area Rapid Transit (BART)") from them. A new agency's file from `npm run process` has a plain `name`; replace it with these fields.
   - **Check the slug isn't already taken by a different agency before writing the file** — `cat config/agencies/<slug>.json` first if it already exists, and compare the `officialName`/`region` against what you're about to add. A common city name (e.g. "Nice") can coincidentally collide with an existing agency's slug (e.g. NICE Bus, Nassau NY); `scripts/build-agency-index.ts` only rejects two *different files* sharing a slug, so it cannot catch one file's content being silently overwritten in place. On a real collision, disambiguate with a suffix (`nice-fr`, matching the existing `springfield-mo` pattern) rather than reusing the slug.
   - **bbox vs. center**: if an agency's service area is larger than ±0.4/0.5° from its center (e.g. statewide or regional services like Bustang), add an explicit `bbox: [s, w, n, e]`. Without it, the GeoJSON won't load into the sidebar for viewports outside the ±0.5° window — route cards won't appear even though PMTiles renders the routes.
   - If the official URL is dead or unreliable, use the Mobility Database current-feed URL `https://files.mobilitydatabase.org/{feed-id}/latest.zip` (e.g. `mdb-721`); `npm run find-mdb` prints it. Do not use dated snapshot URLs or the retired Google-hosted `mdb-latest` mirror (frozen since 2026-06-04) — refresh rewrites both to `latest.zip` as a fallback, but new configs should point at `latest.zip` directly.
   - **Add the slug to `config/agencies/order.json`.** `build:agency-index` only includes slugs listed there; an agency file that isn't in `order.json` is silently left out of `index.json`.
5. Generate the runtime index:
   ```bash
   npm run build:agency-index
   ```
6. Refresh the agency and set up supplemental feeds/history config:
   ```bash
   npm run refresh -- <slug> --force
   ```
7. **Build and publish a data release — do not skip this:**
   ```bash
   npm run build-pmtiles          # builds tiles + agency snapshots and uploads an immutable release under atlas/releases/{id}/
   npm run verify-pmtiles-remote
   npm run build-history
   npm run publish-data-release   # moves atlas/release.json; refuses unless tiles and agency data carry the same release ID
   ```
   (`npm run refresh-release -- <slug>` runs refresh plus all of these in order; how it works and how it stops is described in [`MAP_UPDATES.md`](MAP_UPDATES.md#manual-feed-refreshes).) Do not hand-copy an `atlas.pmtiles` to R2 (for example with `rclone`): tiles outside a release are not paired with any agency data, and the deployed app never reads them. The root archive and `upload-pmtiles` are retired (CIV-2995).
   The deployed app reads both the map tiles and the per-agency route data (search, sidebar route cards) from the active data release. Routes are drawn from an aggregate `atlas.pmtiles` archive built from *every* agency's current GeoJSON, and the public map only changes when a new release is built and published.

   **This step has been skipped before and shipped silently broken agencies** — the route exists in search results and the sidebar card, with real headway data, but nothing draws on the map, because the aggregate tile file was never rebuilt to include it. It doesn't error; it just quietly renders nothing for that agency. Confirmed twice: a newly-added agency (GTrans) that never got its first PMTiles build, and an existing agency (LA Metro) whose rail lines were added to the feed but the PMTiles rebuild step was missed on that change.

   Verify the rebuild actually picked up the new/changed agency:
   ```bash
   npm run verify-pmtiles-coverage
   ```
   PMTiles builds require a successful `refresh` or real `process` handoff first, so stale agency artifacts cannot be repackaged accidentally. `--allow-stale-data` is reserved for an explicitly intentional repack. The coverage check compares every agency slug in `index.json` against which slugs actually have route features in the PMTiles archive and fails loudly on any gap; agencies whose `shows` says anything but public, or that are marked `pmtilesPending`, are exempt. `build-pmtiles` already runs it against the local archive before uploading; run it standalone to re-check the release named in `tmp/atlas-release-manifest.json` (or the root archive when no manifest is present). It also catches an existing agency whose feed changed (new routes, new mode) without a rebuild.
8. Commit the agency source file (`config/agencies/<slug>.json`) and `order.json`. `public/data/index.json` and the catalogs are generated from them and not committed (CIV-2975); `shared/data/mode-overrides.json` and `agency-short-names.json` are, when they change. Publishing the data release is a separate live action (goes straight to R2, not part of git history) — see [`ARCHITECTURE.md`](../ARCHITECTURE.md) for the R2 bucket layout.

**Browser cache**: the browser caches agency GeoJSON in IndexedDB keyed by slug plus the active release ID (or the R2 `atlas/data-version.json` stamp when no release is available), so publishing a new data release invalidates old entries automatically. A mid-week fix to an existing agency reaches browsers once it is published in a release. `CACHE_BUILD` in `shared/cacheBuild.ts` only affects the bundle-local weekly fallback key used when neither is reachable.

## Checking the feed's licence

Every agency has a row in the Notion **Atlas data licences** table (https://app.notion.com/p/4249563c9a49812586ecf3bd486ae87e), one row per slug. Add the new agency's row before publishing. The table, not the agency config, is the record. It was built in CIV-3014 (rounds 1–3, 2026-11-26).

**What counts.** Atlas downloads the public GTFS zip, turns it into maps and frequency figures, and shows those publicly. The private Studio planner tool (MCP) uses them too. Atlas offers no public downloads. So the question is: do the terms let Atlas use, change and publicly show the data, without a sign-up or a purpose limit?

1. **Where to look, in this order:** the agency's GTFS or developer page, then the portal or host that serves the configured feed, then the site terms (only if they mention data or developers). Registries and mirrors (Mobility Database, Transitland) and vendor hosts (Trillium, Passio, nationalrtap, Remix) are not the licence. For a Mobility Database mirror, find the agency's own feed and check that.
2. **Quote it.** Copy the grant sentence word for word, plus any sentence that limits purpose, changes, sharing or commercial use, into **Quoted clause**. Put the document link in **Licence URL**. If a page won't load with curl or WebFetch (blocked sites, JavaScript-only pages), open it in Chrome, then try the web.archive.org copy. Terms often move when a site is redesigned.
3. **Fill the permission columns** (Share, Modify, Commercial use, Purpose limit, Sign-up needed, Pass terms on, Can be withdrawn, No logos, Credit required) from the quoted text, not from memory. Then pick the **Verdict**: OK, OK with conditions, Restricted, No licence found, or Could not read. Any "No" on Share or Modify, or "Yes" on Purpose limit or Sign-up needed, makes it Restricted. Add a **Restriction type**.
4. **No licence found counts as usable** (Ryan, 2026-11-26: "if there is no license then I would assume we are ok to use it"). Still record the verdict as "No licence found" so these rows stay separate from the licensed ones. The table's "Safe for Atlas today" view includes both.
5. **Restricted means stop and ask Ryan** before publishing. If it is published anyway, an agency whose terms bar serving its data to other tools gets `"mcp": "nowhere"` in its `shows` setting (config/agencies/<slug>.json) and its reason in `shared/rules/redistribution.ts`, which keeps it out of the MCP (see DECISIONS, 2026-11-22).

**Shared terms (one document covers several feeds):**
- France: the licence is the `licence` field for the dataset in the transport.data.gouv.fr API (`lov2` / `fr-lo` = Licence Ouverte, `odc-odbl` = ODbL). Both are open; credit the producer and, for Licence Ouverte, the last-update date.
- 511 SF Bay (MTC) feeds: the 511 Data Disseminator Agreement needs a token and written acceptance, so they are Restricted.
- 511NY feeds (hosted on `datatools-511ny`): the NYSDOT Developer's Access Agreement needs an access request and approval, and says the data "cannot be altered in any way". Restricted. Only an archived copy survives: https://web.archive.org/web/20251215034007/https://511ny.org/developers/daa
- BC Transit: one set of terms covers every BC Transit system.

## Incremental PMTiles build (single new, isolated agency)

A full `npm run build-pmtiles` downloads every agency's GeoJSON and retippecanoes the entire archive — expensive, and unnecessary just to validate one small new agency (e.g. proof-of-concept international coverage). `pipeline/build-pmtiles-incremental.ts` (`npm run build-pmtiles-incremental -- <slug> [--dry-run]`) instead builds tippecanoe outputs for just that one agency's routes/stops/corridors and `tile-join`s them into a local copy of the live release's map tiles, without touching any other agency's tiles. It is preview only (CIV-2995): it requires `--dry-run` and never uploads; publish through a full release.

**When this is safe**: a brand-new agency, not yet published, whose service area does not geographically overlap any existing Atlas agency.

**When this is NOT safe — use the full `npm run build-pmtiles` instead**:
- **Updating an existing, already-published agency** (new routes, a feed refresh, a data fix). Incremental tile-join can only *add* tiles, never remove them — "replacing" an existing agency's tiles this way would leave both the old and new versions of its features present (duplicate/stale rendering), not a clean update. Removing the old version first is a genuinely harder problem and is intentionally out of scope for this script.
- **A new agency whose bbox overlaps any existing agency's bbox**, even partially. The stops layer is built with tippecanoe `--drop-densest-as-needed`, which decides which stops to drop at each zoom *relative to everything else sharing a tile*. A full rebuild makes that decision once, jointly, across every agency's stops. Tile-joining a new agency's independently-built `stops.pmtiles` into the existing archive does not redo that joint decision for any tile the two agencies share — you'd get whatever each side's tippecanoe run decided in isolation, which is a different (and wrong) answer than a full rebuild would produce for that shared area. This is the same category of "silently wrong, not loudly broken" risk called out in the PMTiles-skip warning above, just triggered by overlap instead of a skipped rebuild.

The script enforces both boundaries itself before doing any tippecanoe/tile-join work, and refuses with a clear error rather than guessing:
1. Scans the live release's map tiles (via bounded HTTP range requests near the agency's own bbox — no full download needed just to check) for the slug. Refuses if it's already present.
2. Compares the agency's bbox (explicit `bbox` in `index.json`, or the same center-padding fallback the rest of the app uses when one isn't set) against every other agency's bbox. Refuses on any rectangle overlap — deliberately conservative (bbox rectangles, not real geometry): a false "safe" here ships a real map correctness bug, so it errs toward refusing.

Both checks are pure logic, unit tested in `pipeline/__tests__/incrementalPmtilesSafety.test.ts` without needing tippecanoe or real R2 access.

```bash
# Build a local preview and see what would change (never uploads):
npm run build-pmtiles-incremental -- <slug> --dry-run
```

It downloads the live release's map tiles and runs the real tippecanoe/tile-join steps locally, so the size and feature-count report reflects reality.

**Previewing the dry-run's merged tiles visually, before ever uploading**: copy the local dry-run output to the well-known preview path and restart the local dev server:
```bash
cp tmp/incremental-pmtiles-build/<slug>/atlas.pmtiles tmp/atlas-pmtiles-preview.pmtiles
```
`vite.config.ts`'s dev proxy serves this file directly (with proper Range-request support) for `atlas.pmtiles` requests instead of proxying to R2, with zero writes to the live bucket. It only does so when `VITE_USE_LOCAL_PREVIEWS=true` is set **and** a matching `tmp/atlas-preview-manifest.json` exists (written by `npm run build-pmtiles -- --dry-run`; the incremental script does not write one) — a preview archive without its manifest is ignored so local tiles are never paired with live agency data. Requires a dev server restart to pick up; delete the preview file to go back to normal behavior.
