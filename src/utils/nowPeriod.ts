import { useEffect, useState } from 'react';
import { periodKeyForHour } from '../../shared/rules/periods';
import type { TimePeriod } from '../../shared/cardTypes';

/**
 * CIV-4422 (Ryan, 2026-12-07: "default opens on now ... then in the url it says now as a property ... then if u change it
 * then the url shared link reflects that"): a Time picker's "Now" choice. A page opens on Now, which follows the clock; the
 * link says p=now; picking a period writes that period, so a shared link opens on what was chosen. The one helper every
 * Time picker reads, so no page works out "now" on its own.
 */
export const NOW_PERIOD = 'now' as const;

/** What a Time picker holds: a period, or Now (the period it is, by the clock). */
export type PeriodSetting = TimePeriod | typeof NOW_PERIOD;

/** How often a Now picker looks at the clock; periods change on the hour, so the map moves within half a minute of it. */
export const NOW_PERIOD_CHECK_MS = 30_000;

/**
 * The period it is now at an agency (its IANA timezone; the viewer's clock without one). After midnight and before 6 AM
 * is the previous service day's Late or Overnight, as the shared period rules read hours (periodKeyForHour).
 */
export function getNowPeriodForTimezone(timezone?: string | null, now: Date = new Date()): TimePeriod {
  if (!timezone) return periodKeyForHour(now.getHours()) ?? 'all';
  try {
    const hourStr = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: timezone }).format(now);
    // "24" at midnight in some locales/environments -- normalize to 0.
    const hour = parseInt(hourStr, 10) % 24;
    return periodKeyForHour(hour) ?? 'all';
  } catch {
    // Invalid/unrecognized IANA name (bad upstream agency_timezone value) -- don't crash the app over it.
    return periodKeyForHour(now.getHours()) ?? 'all';
  }
}

/** The period a setting reads: itself, or for Now the period it is at that moment. */
export function resolvePeriodSetting(setting: PeriodSetting, timezone?: string | null, now: Date = new Date()): TimePeriod {
  return setting === NOW_PERIOD ? getNowPeriodForTimezone(timezone, now) : setting;
}

/** The period a setting reads, kept current: while it is Now, it moves to the next period when the clock crosses into it. */
export function useNowPeriod(setting: PeriodSetting, timezone?: string | null): TimePeriod {
  const [clockPeriod, setClockPeriod] = useState(() => getNowPeriodForTimezone(timezone));
  useEffect(() => {
    if (setting !== NOW_PERIOD) return;
    const look = () => setClockPeriod(getNowPeriodForTimezone(timezone));
    look();
    const id = setInterval(look, NOW_PERIOD_CHECK_MS);
    return () => clearInterval(id);
  }, [setting, timezone]);
  return setting === NOW_PERIOD ? clockPeriod : setting;
}

/** A Time picker's Now choice, for pickers that offer it: whether it is picked, and the call that picks it. */
export interface NowPeriodChoice {
  active: boolean;
  pick: () => void;
}
