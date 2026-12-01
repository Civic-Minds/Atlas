/**
 * CIV-3681: GTFS calendar dates (YYYYMMDD) as local-time Dates, and adding days to one. One copy for the pipeline's
 * calendar code (pipeline/serviceDates.ts, pipeline/transit-calendar.ts). Local time, as that code's calendar math is:
 * the pipeline pins its zone (pipeline/pipelineTimeZone.ts). Imports nothing.
 */

/** A YYYYMMDD date at local midnight. */
export function ymdToDate(ymd: string): Date {
  return new Date(Number(ymd.slice(0, 4)), Number(ymd.slice(4, 6)) - 1, Number(ymd.slice(6, 8)));
}

/** The YYYYMMDD date `days` days after `ymd` (before it when negative). */
export function addDaysYmd(ymd: string, days: number): string {
  const d = ymdToDate(ymd);
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
  return `${r.getFullYear()}${String(r.getMonth() + 1).padStart(2, '0')}${String(r.getDate()).padStart(2, '0')}`;
}
