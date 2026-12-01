import { createHash } from 'node:crypto';
import type { GtfsData } from '../types/gtfs.js';
import { latestAdvertisedServiceDate } from './feedFreshness.js';
import { validateGtfs, type ValidationIssue, type ValidationReport } from './validation.js';
import { bboxOversized, bboxUndersized, pointsExtent, stopsBbox } from '../shared/agencyBbox.js';

export interface CurrentFeedAgency {
  slug: string;
  name?: string;
  bbox?: [number, number, number, number] | null;
  lastFeedExpiry?: string | null;
}

export interface CurrentFeedFinding {
  slug: string;
  hash: string;
  agencyNames: string[];
  routeCount: number;
  tripCount: number;
  stopCount: number;
  shapeCount: number;
  feedExpiry: string | null;
  registryExpiry: string | null;
  expiryMismatch: boolean;
  geographyMismatch: boolean;
  /** #1793: the configured bbox reaches past the feed's stops (rounded outward), so the map credits and loads it too widely. */
  bboxOversized: boolean;
  /** #1794: the feed's stops reach past the configured bbox, so near that edge the map may not load, credit or list it. */
  bboxUndersized: boolean;
  shapeAnomalies: {
    total: number;
    truncated: number;
    deinterleaved: number;
    clusteredJumps: number;
    repairedClusteredJumps: number;
  };
  validation: Pick<ValidationReport, 'errors' | 'warnings' | 'infos' | 'issues'>;
}

function feedExpiry(gtfs: GtfsData): string | null {
  return latestAdvertisedServiceDate({
    feedInfoEnd: gtfs.feedInfo?.map(info => info.feed_end_date ?? null).find(Boolean) ?? null,
    calendarEnds: gtfs.calendar?.map(calendar => calendar.end_date) ?? [],
    calendarDates: gtfs.calendarDates,
  });
}

function geographyMismatch(gtfs: GtfsData, bbox: CurrentFeedAgency['bbox']): boolean {
  if (!bbox || bbox.length !== 4) return false;
  const [south, west, north, east] = bbox;
  const coordinates = gtfs.stops
    .map(stop => [Number(stop.stop_lat), Number(stop.stop_lon)] as const)
    .filter(([lat, lon]) => Number.isFinite(lat) && Number.isFinite(lon));
  return coordinates.length > 0 && coordinates.every(([lat, lon]) =>
    lat < south || lat > north || lon < west || lon > east
  );
}

export function summarizeCurrentFeed(
  agency: CurrentFeedAgency,
  buffer: Buffer,
  gtfs: GtfsData,
  validation: ValidationReport = validateGtfs(gtfs, agency.name ?? agency.slug),
): CurrentFeedFinding {
  const anomalies = gtfs.shapeAnomalies ?? [];
  const hash = createHash('sha256').update(buffer).digest('hex');
  const actualExpiry = feedExpiry(gtfs);
  return {
    slug: agency.slug,
    hash,
    agencyNames: [...new Set(gtfs.agencies.map(entry => entry.agency_name).filter(Boolean))],
    routeCount: gtfs.routes.length,
    tripCount: gtfs.trips.length,
    stopCount: gtfs.stops.length,
    shapeCount: gtfs.shapes.length,
    feedExpiry: actualExpiry,
    registryExpiry: agency.lastFeedExpiry ?? null,
    expiryMismatch: actualExpiry !== (agency.lastFeedExpiry ?? null),
    geographyMismatch: geographyMismatch(gtfs, agency.bbox),
    bboxOversized: (() => {
      const stops = stopsBbox(gtfs.stops.map(stop => [Number(stop.stop_lat), Number(stop.stop_lon)] as const));
      return !!agency.bbox && agency.bbox.length === 4 && !!stops && bboxOversized(agency.bbox, stops);
    })(),
    bboxUndersized: (() => {
      const extent = pointsExtent(gtfs.stops.map(stop => [Number(stop.stop_lat), Number(stop.stop_lon)] as const));
      return !!agency.bbox && agency.bbox.length === 4 && !!extent && bboxUndersized(agency.bbox, extent);
    })(),
    shapeAnomalies: {
      total: anomalies.length,
      truncated: anomalies.filter(anomaly => anomaly.truncated).length,
      deinterleaved: anomalies.filter(anomaly => anomaly.deinterleaved).length,
      clusteredJumps: anomalies.filter(anomaly => anomaly.clusteredJumps).length,
      repairedClusteredJumps: anomalies.filter(anomaly => anomaly.repairedClusteredJumps).length,
    },
    validation: {
      errors: validation.errors,
      warnings: validation.warnings,
      infos: validation.infos,
      issues: validation.issues,
    },
  };
}

export function aggregateValidationIssues(findings: CurrentFeedFinding[]): Record<string, {
  severity: ValidationIssue['severity'];
  feeds: number;
  occurrences: number;
}> {
  const aggregate: Record<string, { severity: ValidationIssue['severity']; feeds: number; occurrences: number }> = {};
  for (const finding of findings) {
    for (const issue of finding.validation.issues) {
      const current = aggregate[issue.code];
      if (current) {
        current.feeds += 1;
        current.occurrences += issue.count ?? 1;
      } else {
        aggregate[issue.code] = {
          severity: issue.severity,
          feeds: 1,
          occurrences: issue.count ?? 1,
        };
      }
    }
  }
  return aggregate;
}
