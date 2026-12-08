import { NOW_PERIOD, type PeriodSetting } from '../../utils/nowPeriod';

/** Studio's one Time choice (CIV-4422), held by the frame (Studio.tsx), which reads and writes it in the link as p. */
export interface StudioTime {
  time: PeriodSetting | string;
  setTime: (setting: PeriodSetting | string) => void;
}

/**
 * CIV-4422: a Studio page's Time choice (Fleet, Live) from the frame's: the link's p when the page lists that period,
 * else Now. The frame owns the address (CIV-1925), so the page never reads or writes it.
 */
export function studioTimeSetting<K extends string>({ time, setTime }: StudioTime, keys: readonly K[]): [K | typeof NOW_PERIOD, (setting: K | typeof NOW_PERIOD) => void] {
  const setting = time !== NOW_PERIOD && (keys as readonly string[]).includes(time) ? time as K : NOW_PERIOD;
  return [setting, setTime];
}
