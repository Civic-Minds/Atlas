# Agency configuration

These files are the canonical source for Atlas agency metadata and feed configuration.
`order.json` preserves the stable display order used by the runtime index.

They generate the runtime bundle at `public/data/index.json` and the catalogs, which are not committed
(CIV-2975): `npm install`, every dev server, `npm run build`, the test run and the git hooks write them.
After editing these files by hand, `npm run build:agency-data` rewrites them at once.

## Mode overrides

`modeOverrides` (optional) corrects a route whose feed route_type gives the wrong mode. Each entry:
`routeType` (the type the feed publishes; the override stops applying if the feed changes it),
`routeShortName` and/or `routeLongName` (exact match), `mode` (0 streetcar, 1 subway/metro, 2 commuter
rail, 3 bus, 4 ferry, 5 cable car, 6 gondola, 11 trolleybus, 12 monorail, 100 light rail) and `reason`.
Run `npm run build:agency-index`; it writes `shared/data/mode-overrides.json`, which CI checks.

## Fix settings: reason, issue and date (CIV-4176)

Every fix setting (stop and route renames, mode overrides, hidden agencies, left-out routes and the rest; the full
list is `EXCEPTION_KINDS` in `scripts/audit/agencyExceptions.ts`) records why, where and when: on each entry as
`reason`, `issue` (a GitHub issue or Linear ID) and `date` (YYYY-MM-DD), or once for the whole setting in the agency's
`exceptionNotes`, e.g. `"exceptionNotes": { "stopRenames": { "reason": "...", "issue": "#123", "date": "2026-12-05" } }`.
Then run `npm run build:agency-exceptions`, which rewrites `docs/data/AGENCY_EXCEPTIONS.md`. CI
(`npm run check:agency-exceptions`) fails on a new fix without all three, on a new config key that isn't classified,
and when the list is stale. Fixes from before 2026-12-05 without them are in `scripts/audit/agency-exceptions-baseline.json`,
which only shrinks.
