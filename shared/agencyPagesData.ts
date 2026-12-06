import summaries from './data/agency-pages.json';
import type { AgencyPageSummaries, AgencyPageSummary } from './agencyPages';
import { BETA_BUILD } from './config';
import { agencyPagesWhere, agencyShowsOf } from './agencyShows';

export const AGENCY_PAGE_DATA = summaries as unknown as AgencyPageSummaries;

/** The same visibility rule as the map, read from the agency's `agencyPages` setting: preview-only agencies exist on beta, preview and dev builds, never on public. */
const visible = (a: AgencyPageSummary) => agencyShowsOf(a, 'agencyPages', agencyPagesWhere(BETA_BUILD));
const VISIBLE_AGENCIES = AGENCY_PAGE_DATA.agencies.filter(visible);
const bySlug = new Map(VISIBLE_AGENCIES.map(a => [a.slug, a]));

export function getAgencyPageSummary(slug: string | undefined): AgencyPageSummary | undefined {
  return slug ? bySlug.get(slug) : undefined;
}

/** Agencies that get a page: every agency this build may show, including ones with no regular midday service (CIV-965). */
export function agencyPageSummaries(): AgencyPageSummary[] {
  return VISIBLE_AGENCIES;
}
