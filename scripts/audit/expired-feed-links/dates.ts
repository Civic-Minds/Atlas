export const dashed = (ymd: string) => `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}`;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** A date in words ("12 November 2026"), from 20261112 or 2026-11-12. Anything else is returned as it is. */
export function dateInWords(date: string): string {
  const match = date.match(/^(\d{4})-?(\d{2})-?(\d{2})$/);
  const month = match ? MONTHS[Number(match[2]) - 1] : undefined;
  return match && month ? `${Number(match[3])} ${month} ${match[1]}` : date;
}

/**
 * Number of the calendar week (Monday to Sunday, UTC) a date falls in. It changes on the same
 * Mondays as the ISO week number, but keeps counting across new year instead of going back to 1.
 */
export function weekIndex(ymd: string): number {
  const days = Date.UTC(Number(ymd.slice(0, 4)), Number(ymd.slice(4, 6)) - 1, Number(ymd.slice(6, 8))) / 86_400_000;
  // Day 0 (1970-01-01) was a Thursday, so the first Monday is day 4.
  return Math.floor((days + 3) / 7);
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * The same list, started at a point that moves each week. When the time cap cuts a run short, the
 * agencies it never reached are nearer the front in later weeks, so every agency gets its turn.
 */
export function rotateForWeek<T>(items: T[], today: string): T[] {
  if (items.length < 2) return items;
  // A step that shares no factor with the list length visits every starting point in turn.
  const step = [7, 5, 3, 2, 1].find(candidate => gcd(candidate, items.length) === 1)!;
  const start = (weekIndex(today) * step) % items.length;
  return [...items.slice(start), ...items.slice(0, start)];
}
