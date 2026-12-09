# One repo, restructured inside (CIV-4695)

Ryan OK'd the restructure on 2026-12-09: one repo, with `shared/` as a workspace package and the site, pipeline, MCP
and workers each in their own folder with their own tests and tsconfig, and checks that stop any part importing
another's internals. It starts after the Atlas move to Transit-Atlas lands.

Every step is behind the scenes: nothing a visitor, the MCP or the data sees may change. Each step proves that with the
tests plus, where a data path moves, a zero-diff dry run (the release the step builds is byte-identical to main's for
the same feeds).

## Where it stands (survey, 2026-12-09)

- One `package.json` (no workspaces). tsconfigs: root (`src`, `shared`), `tsconfig.api.json`, `tsconfig.pipeline.json`,
  `tsconfig.workers.json`, and one each in `workers/atlas-mcp` and `workers/atlas-live-read` that reach into
  `../../scripts/mcp` and `../../shared`. No `paths`, no aliases, one `vitest.config.ts` for everything.
- `shared/` is imported by every part (src 644 files, pipeline 254, scripts 173, MCP 66, local-api 31, workers 19,
  api 5). Only its tests reach out, apart from one JSON import of `config/parent-agencies.json`.
- Imports the wrong way: the MCP (`scripts/mcp`) reads `src` in about 12 live files (URL state, the docs page, a
  `src/data` JSON), `pipeline` and `local-api` in 6. `src` reads `scripts/mcp` in 5 files (`nowClock`, `toolDefs`).
  `pipeline` reads `scripts` (publishFlags) in 3. `api/share-image.ts` reads `src/lib/dataRelease`. The
  `atlas-live-read` Worker imports 9 `local-api` modules; the `atlas-mcp` Worker imports `scripts/agents/lib/linear`.
- Paths read from the working directory (`public/data`, `config/agencies`, `tmp/`): about 210 live files, 165 tests.
  Anything run from a package folder instead of the repo root breaks them, so the root stays the working directory.
- Guards today: `layerBoundaries.test.ts` (pipeline and shared don't import src), `rulesBoundary`, `cloudOnlyReaders`,
  `scriptsBundle`. Nothing yet stops shared, src or the workers reaching into scripts.

## Steps

Each step is one sub-item under CIV-4695. Steps 1 and 2 come first; 3 to 6 can run in any order after 2; 7 is last.

1. **Boundary guard, as the map stands.** A guard test lists every import from one part into another part's
   internals, with today's count per pair as a baseline that can only shrink (the `onlyShrinks` pattern). Nothing moves.
   Proof: the guard passes on main and fails on a planted import.
2. **Move the wrong-way code into shared.** Each thing two parts both need moves to `shared/`: `nowClock`, URL state
   (`urlSchema`, `shareUrlState`), `dataRelease`, `publishFlags`, the MCP's docs text (out of the React page), the
   `src/data` JSON the MCP reads, the Live readers the `atlas-live-read` Worker uses. Imports change, code doesn't.
   The step-1 baselines drop to zero except the allowlisted pipeline reads of src.
   Proof: full suite, tsc for every tsconfig, the golden MCP run (34 calls) unchanged, and the Workers' bundles build.
3. **shared becomes a workspace package.** Root `package.json` gets `workspaces`; `shared/` gets its own `package.json`
   (`@atlas/shared`, with `exports`) and tsconfig; imports become `@atlas/shared/<module>`. The folder stays where it is.
   Proof: full suite, every tsc, the Vite build's output files identical (hashes aside), wrangler dry-run bundles for
   both Workers, and the golden MCP run unchanged.
4. **The site in its own folder** (`apps/site`: `src`, `index.html`, `vite.config.ts`, its tsconfig and the dom test
   project). Vercel's root and build command move with it; `api/` stays at the root, where Vercel reads it.
   Proof: the Vite build output identical, the guard suites, and a preview deploy checked by the 5182 dev server.
5. **The pipeline in its own folder** (`packages/pipeline`, its tsconfig and test project), still run from the repo
   root so `public/data`, `config/agencies` and `tmp/` resolve as they do now. The GitHub workflows' commands change
   path; nothing else does. Proof: a zero-diff dry run (rebuild of main's feeds: every route file, the tiles and the
   index identical) and the full pipeline test project.
6. **The MCP and the Workers in their own folders** (`packages/mcp` from `scripts/mcp`; each `workers/*` with its own
   `package.json` and tsconfig importing `@atlas/shared` and `@atlas/mcp`, never `../../scripts`). Proof: the golden
   MCP run unchanged on the local server and on a dev deploy of the Worker, and the Live read endpoint's answer for
   TTC unchanged.
7. **The guard at zero, and the old configs gone.** The step-1 guard allows no cross-part import except through a
   package's `exports`; `tsconfig.pipeline.json`, `tsconfig.workers.json` and the Workers' `../../` includes are
   removed; `docs/ARCHITECTURE.md`'s code layout is rewritten.
   Proof: full suite, every package's tsc and tests, and knip clean.

## Rules for every step

- No behaviour change, no data change, no rule change. A step that finds it needs one stops and asks.
- Run from the repo root; no path relative to a package folder.
- One step per branch, merged on its own after its proof.
