/**
 * CIV-3641 (CIV-3534 Phase 2, step a): the one place a screen, page or tool reads a route row's published hourly waits
 * (headwayByHour) and filter number (routeFilterHeadway); stretch readings (stretchMeta) are read through
 * shared/measuringStop.ts (CIV-3513), whose guard allows no other stretch-slot reads. Each accessor returns exactly
 * what its readers read from the field today, with no rule of its own: moving a reader here changes no value. Picking
 * one rule where readers differ (direction, irregular, the "all" period) is a later, separate step that goes to Ryan.
 *
 * Every reader imports from here (src/utils/routeReading.ts holds the app's period readings built on top).
 * The route-reading guard (src/utils/__tests__/routeReadingGuard.test.ts) allows only these two files to name the fields.
 */
import type { HeadwayByHour } from './routeProperties.js';

type WithHours = { headwayByHour?: HeadwayByHour | null };

/** The row's typical wait in each clock hour, as published (undefined when the row has none). */
export function hourlyHeadways(row: WithHours): HeadwayByHour | undefined {
  return row.headwayByHour ?? undefined;
}

/** The row's typical wait in one clock hour (undefined when not published for that hour). */
export function headwayInHour(row: WithHours, hour: number): number | null | undefined {
  return row.headwayByHour?.[hour];
}

/** The filter's number for a row in a period (the map's frequency filter and colour): shared/routeHeadwayFilter.ts. */
export { routeFilterHeadway as filterHeadway } from './routeHeadwayFilter.js';
