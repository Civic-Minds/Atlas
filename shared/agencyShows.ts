/**
 * CIV-4187 (Ryan, 2026-12-05: "One setting per city which shows where *all* its data shows i think"): the one place that
 * answers "does this agency show here?". An agency's config/agencies/<slug>.json says it once, in `shows`: one word for
 * everything, or an object { "default": <word>, <place>: <word>, ... }. A missing `shows` is "public" everywhere, and a
 * missing place takes the object's `default` (itself "public" when missing). Every part of Atlas reads the setting through
 * agencyShows or agencyShowsValue below; nothing else reads the config field or the generated file.
 *
 * The setting reaches this code as shared/data/agency-shows.json (only the agencies that differ from "public"), generated
 * from the configs by `npm run build:agency-index`, because the Workers bundle shared code and cannot read files.
 */
import generated from './data/agency-shows.json';

/** What a setting can say. "preview" is the preview and beta builds; "mac" is the local dev build, the local API and the local dev MCP. */
export const SHOWS_WORDS = ['public', 'preview', 'mac', 'nowhere'] as const;
export type ShowsWord = (typeof SHOWS_WORDS)[number];

/** The places a setting can cover, each a part of Atlas that lists or answers for an agency. */
export const SHOWS_PLACES = ['map', 'agencyPages', 'history', 'night', 'liveMap', 'liveAnalysis', 'mcp', 'studio'] as const;
export type ShowsPlace = (typeof SHOWS_PLACES)[number];

export type ShowsSetting = ShowsWord | ({ default?: ShowsWord } & Partial<Record<ShowsPlace, ShowsWord>>);

/** Where the running code is: the public site, the pipeline and the hosted tools are "public"; "preview" and "mac" are the more private builds. */
export type ShowsWhere = 'public' | 'preview' | 'mac';

// Public < preview < mac: a word shows in its own tier and every more private one.
const PRIVACY: Record<ShowsWhere, number> = { public: 0, preview: 1, mac: 2 };

/** The browser's build mode (ATLAS_MODE) as a `where`: dev is the Mac, preview and beta are preview, public is public. */
const WHERE_OF_MODE: Record<'public' | 'preview' | 'beta' | 'dev', ShowsWhere> = { public: 'public', preview: 'preview', beta: 'preview', dev: 'mac' };
export const showsWhereOfMode = (mode: keyof typeof WHERE_OF_MODE): ShowsWhere => WHERE_OF_MODE[mode];

// The pipeline, GitHub Actions, the Workers and the hosted MCP never call the setter, so they stay "public". The local API and
// the local dev MCP set "mac" by importing shared/agencyShowsMac.ts before anything else.
let runningWhere: ShowsWhere = 'public';
export const setShowsWhere = (where: ShowsWhere): void => { runningWhere = where; };
export const showsWhere = (): ShowsWhere => runningWhere;

const SETTINGS = (generated as { byAgency: Record<string, ShowsSetting> }).byAgency;

/** The word an agency's setting gives a place (for the Status page); "public" when the agency has no setting. */
export function agencyShowsValue(slug: string, place: ShowsPlace): ShowsWord {
  const setting = SETTINGS[slug];
  if (setting === undefined) return 'public';
  if (typeof setting === 'string') return setting;
  return setting[place] ?? setting.default ?? 'public';
}

/** The agency's own default word (the setting's `default`, or its single word), to mark a place that differs from it. */
export function agencyShowsDefault(slug: string): ShowsWord {
  const setting = SETTINGS[slug];
  if (setting === undefined) return 'public';
  return typeof setting === 'string' ? setting : setting.default ?? 'public';
}

/** Whether the agency shows in this place where the code runs (`where`, defaulting to how this process runs). */
export function agencyShows(slug: string, place: ShowsPlace, where: ShowsWhere = runningWhere): boolean {
  const word = agencyShowsValue(slug, place);
  return word !== 'nowhere' && PRIVACY[where] >= PRIVACY[word];
}
