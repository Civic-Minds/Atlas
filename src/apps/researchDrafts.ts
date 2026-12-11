import type React from 'react';
import type { ResearchEntry } from '../data/research';
import { EDITORIAL_DRAFTS_MISSING, RESEARCH_EDITORIAL_DRAFTS } from 'virtual:research-drafts';

/**
 * A research story still being built (CIV-1550): main.tsx registers its route and the /research index shows its card with a
 * "Draft" tag, on the dev server only. CIV-5082: drafts live only in the private Atlas-Editorial repo (site/stories/<slug>/,
 * whose index.ts default-exports one of these); scripts/editorialDrafts.ts loads them from a local checkout on the dev
 * server, and a build gets none. Publishing a story moves its folder into Atlas.
 */
export interface EditorialDraft extends Pick<ResearchEntry, 'href' | 'Icon' | 'kind' | 'title'> {
  /** Where it sits among the drafts. */
  order: number;
  Component: React.ComponentType;
  /** Its line in the /research index's full list: what it shows, and the date of its figures (YYYY-MM-DD). */
  index?: { line: string; date: string };
}

export const RESEARCH_DRAFTS: readonly EditorialDraft[] = import.meta.env.DEV ? RESEARCH_EDITORIAL_DRAFTS : [];

/** On the dev server with no Atlas-Editorial checkout: the /research index says the drafts aren't loaded. */
export const DRAFTS_NOT_LOADED: boolean = import.meta.env.DEV && EDITORIAL_DRAFTS_MISSING;
