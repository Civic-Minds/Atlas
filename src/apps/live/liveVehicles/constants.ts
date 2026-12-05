import { LIVE_AGENCY_SLUGS } from '../../../../shared/livePollingConfig';
import { RECORDER_SLUGS } from '../../../../shared/liveArchiveFeeds';
import { agencyShows, showsWhereOfMode } from '../../../../shared/agencyShows';
import { ATLAS_MODE, LIVE_ENABLED } from '../../../../shared/rules/flags';

/**
 * CIV-4187 (Ryan picked "1": "Show Spokane in Live on your local build only, public site unchanged"): the recorder's agencies
 * that Live's map list doesn't carry but whose `liveMap` setting shows them in this build join the map. Today that is Spokane,
 * on the Mac's dev build only ("mac"); a preview or public build gets none. The public cloud reader still refuses them, so
 * their vehicles come from the local API's read of the recorder's snapshots (liveRead's dev fallback).
 */
export const LOCAL_ONLY_LIVE_SLUGS: readonly string[] = LIVE_ENABLED
  ? RECORDER_SLUGS.filter(slug => !LIVE_AGENCY_SLUGS.includes(slug) && agencyShows(slug, 'liveMap', showsWhereOfMode(ATLAS_MODE)) && !agencyShows(slug, 'liveMap', 'public'))
  : [];

// Eligible slugs: the one list of live agencies (CIV-1691, CIV-1797), plus the local-only ones above.
export const ELIGIBLE_SLUGS = new Set([...LIVE_AGENCY_SLUGS, ...LOCAL_ONLY_LIVE_SLUGS]);
