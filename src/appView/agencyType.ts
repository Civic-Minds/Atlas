import type { FeedQuality } from '../../shared/feedQuality';
import type { OnDemandArea } from '../../shared/onDemandAvailability';
import type { AgencyCatalogEntry } from '../../shared/agencyCatalog';

/**
 * An agency as the app reads it: the catalog entry (shared/agencyCatalog.ts, one home for its fields), with the
 * artifact URL always set, the feed quality typed, and the fields only the app reads.
 */
export interface Agency extends Omit<AgencyCatalogEntry, 'url' | 'feedQuality'> {
  officialName?: string;
  commonName?: string;
  nameQualifier?: string;
  /** Artifact URL on R2. Derived at load time from slug if absent (see getAgencyArtifactUrls). */
  url: string;
  region?: string;
  feedQuality?: FeedQuality;
  /** Agency-published direction names keyed by route short name and GTFS direction_id. */
  directionLabels?: Record<string, Record<string, string>>;
  /** The agency's destination for a direction, keyed like directionLabels, where its trip headsign names the wrong end (RFTA HC). */
  directionHeadsigns?: Record<string, Record<string, string>>;
  // Pipeline / source fields (present in the JSON even if not in this UI-focused type)
  feedUrl?: string | null;
  mdbFeedUrl?: string;
  supplementalFeedUrls?: string[];
  /** Agency-level service represented by a boundary rather than route GeoJSON. */
  onDemandOnly?: boolean;
  onDemandServiceArea?: OnDemandArea;
}
