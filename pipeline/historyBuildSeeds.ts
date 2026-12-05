/**
 * build-history.ts's manual seeds: case-study data for agencies with pre-pipeline snapshots.
 */
import type { ArchiveChange } from './historyBuildArchive.js';

// Manually seeded historical data for agencies with pre-pipeline snapshots.
// Each entry is written as if it came from atlas-archive: { headway, routeLongName, label? }.
export const BASE_HISTORY: Array<{
  slug: string;
  routes: Array<{
      routeShortName: string;
      routeLongName: string;
      currentRouteShortNames?: string[];
      snapshots: Array<{ periodKey: string; headway: number; label?: string }>;
  }>;
}> = [
  {
    slug: 'gcrta',
    routes: [
      {
        routeShortName: 'HealthLine',
        routeLongName: 'Euclid Avenue BRT',
        currentRouteShortNames: ['HL'],
        snapshots: [
          { periodKey: '20080101', headway: 5 },
        ],
      },
    ],
  },
  {
    slug: 'nfta',
    routes: [
      {
        routeShortName: '45',
        routeLongName: 'METRO RAIL',
        currentRouteShortNames: ['145'],
        snapshots: [],
      },
    ],
  },
];

/** 2. Merge BASE_HISTORY manual seeds into archiveRoutes (a period already archived is kept). */
export function mergeBaseHistory(archiveRoutes: Record<string, Record<string, ArchiveChange[]>>): void {
  for (const agency of BASE_HISTORY) {
    if (!archiveRoutes[agency.slug]) archiveRoutes[agency.slug] = {};
    for (const route of agency.routes) {
      if (!archiveRoutes[agency.slug][route.routeShortName]) {
        archiveRoutes[agency.slug][route.routeShortName] = [];
      }
      for (const snap of route.snapshots) {
        const exists = archiveRoutes[agency.slug][route.routeShortName].some(e => e.periodKey === snap.periodKey);
        if (!exists) {
          archiveRoutes[agency.slug][route.routeShortName].push({
            periodKey: snap.periodKey,
            headway: snap.headway,
            routeLongName: route.routeLongName,
            label: snap.label,
          });
        }
      }
    }
  }
}
