/**
 * CIV-2894 (Ryan, 2026-11-24): where the Live page reads its vehicles: the cloud recorder (CIV-2073 v2 snapshots) through
 * the read-only atlas-live-read Worker (workers/atlas-live-read), so /apps/live needs nothing running on the Mac. One place
 * for the URL and the origins it answers.
 */
import { RECORDER_SLUGS } from './liveArchiveFeeds.js';
import { agencyShows } from './agencyShows.js';
import { LIVE_READ_ORIGIN } from './rules/paths.js';

/** The Worker's address (workers.dev). */
export const LIVE_CLOUD_ORIGIN = LIVE_READ_ORIGIN;

/** CIV-2939: the cloud reader's path for an agency's latest whole-network vehicle count (Fleet's "In service now"). */
export const LIVE_NETWORK_COUNT_PATH = '/live/network-count';
/** Its URL for an agency. */
export const liveCloudNetworkCountUrl = (slug: string) => `${LIVE_CLOUD_ORIGIN}${LIVE_NETWORK_COUNT_PATH}?agency=${encodeURIComponent(slug)}`;

/** CIV-3763: the path for an agency's whole-network counts through its last complete service day of today's day type (Fleet's chart). */
export const LIVE_NETWORK_BY_HOUR_PATH = '/live/network-count-by-hour';
/** Its URL for an agency. */
export const liveCloudNetworkByHourUrl = (slug: string) => `${LIVE_CLOUD_ORIGIN}${LIVE_NETWORK_BY_HOUR_PATH}?agency=${encodeURIComponent(slug)}`;

/** The cloud reader's URL for an agency's vehicles. */
export const liveCloudVehiclesUrl = (slug: string) => `${LIVE_CLOUD_ORIGIN}/live/vehicles?agency=${encodeURIComponent(slug)}`;

/** Atlas's own sites and any localhost port (the dev servers). */
const ALLOWED_ORIGIN = /^(https:\/\/([a-z0-9-]+\.)*transitatlas\.fyi|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;

/** The origin to echo in Access-Control-Allow-Origin, or null for any other caller. */
export const liveVehiclesCorsOrigin = (origin: string | null): string | null => (origin && ALLOWED_ORIGIN.test(origin) ? origin : null);

/**
 * CIV-2914, CIV-4076, CIV-4187: the agencies the public cloud reader answers for: the recorder's agencies (RECORDER_SLUGS)
 * whose `liveMap` setting shows publicly. The reader is public, so it asks as "public" whatever runs this code.
 */
export const liveCloudServes = (slug: string): boolean => RECORDER_SLUGS.includes(slug) && agencyShows(slug, 'liveMap', 'public');
/** Vehicles: the same list (every agency it serves is on the recorder). */
export const liveCloudServesVehicles = liveCloudServes;

/** The cloud reader's URLs for a route's Live files (CIV-2914), in place of the local API's /api/live-*. */
/** The Live analysis reads atlas-live-read serves besides vehicles (CIV-2914). */
/** 'speed' (CIV-4074): Studio's Speed files; the cloud reader never serves them (a 404), so only a dev build's local API answers. */
export type LiveCloudRead = 'segments' | 'dashboard' | 'recent' | 'agency' | 'gaps' | 'stop' | 'lateness' | 'speed';
export const liveCloudUrl = (what: LiveCloudRead, params: Record<string, string>) =>
  `${LIVE_CLOUD_ORIGIN}/live/${what}?${new URLSearchParams(params).toString()}`;
