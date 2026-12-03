/**
 * CIV-3641 (CIV-3534 Phase 2, step a): the one place a screen, page or tool reads a route row's published hourly waits
 * (headwayByHour), stretch readings (stretchMeta) and filter number (routeFilterHeadway). Stretch readings are built on
 * shared/measuringStop.ts (CIV-3513), whose guard allows no other stretch-slot reads. Each accessor returns exactly
 * what its readers read from the field today, with no rule of its own: moving a reader here changes no value. Picking
 * one rule where readers differ (direction, irregular, the "all" period) is a later, separate step that goes to Ryan.
 *
 * Every reader imports from here (src/utils/routeReading.ts holds the app's period readings built on top).
 * The route-reading guard (src/utils/__tests__/routeReadingGuard.test.ts) allows only these two files to name the fields.
 */
import type { HeadwayByHour } from './routeProperties.js';
import { directionStretch } from './measuringStop.js';

/** The property name of a row's published hourly waits, for a script that copies the field whole (build-headway-filter-fixture.ts). */
export const HOURLY_FIELD = 'headwayByHour' as const;

/** A row that may carry published hourly waits (for readers' own parameter types). */
export type WithHours = { headwayByHour?: HeadwayByHour | null };

/** A row that may carry stretch readings, typed by its readers' own main and tail shapes. */
export type WithStretches<M, T = M> = { stretchMeta?: { main?: M | null; tails?: T[] } | null };

/** The row's typical wait in each clock hour, as published (undefined when the row has none). */
export function hourlyHeadways(row: WithHours): HeadwayByHour | undefined {
  return row.headwayByHour ?? undefined;
}

/** A copy of the row with its hourly waits replaced (the route card's map-stop reading, src/utils/routeCardMapStop.ts). */
export function withHourlyHeadways<T extends WithHours>(row: T, hourly: HeadwayByHour): T {
  return { ...row, headwayByHour: hourly };
}

/** The row's typical wait in one clock hour (undefined when not published for that hour). */
export function headwayInHour(row: WithHours, hour: number): number | null | undefined {
  return row.headwayByHour?.[hour];
}

/**
 * Stretch readings come from shared/measuringStop.ts (CIV-3513): the direction's main stretch (directionStretch), its
 * branch stretches in order (tailStretches), every stretch (allStretches) and the stretch a card row stands for (rowStretch).
 */
export { directionStretch as mainStretch, tailStretches as branchStretches, allStretches, rowStretch as ownStretch } from './measuringStop.js';

/** The main stretch of the first row in a list that carries one (null when none does), as the route card reads it. */
export function firstMainStretch<M>(rows: readonly Parameters<typeof directionStretch<M>>[0][]): M | null {
  return directionStretch(rows.find(row => directionStretch(row)));
}

/**
 * CIV-3677: puts a feature's stretch readings back on a properties object, for the one mover that splits them between the
 * route file and the sections file (shared/agencySections.ts). Writes exactly the object it is given.
 */
export function setStretches<M, T>(props: Record<string, unknown>, stretches: { main: M | null; tails: T[] }): void {
  props.stretchMeta = stretches;
}

/** The filter's number for a row in a period (the map's frequency filter and colour): shared/routeHeadwayFilter.ts. */
export { routeFilterHeadway as filterHeadway } from './routeHeadwayFilter.js';
