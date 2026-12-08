import { useEffect, useState } from 'react';
import { MAP_URL, currentSearch, readUrlParam, urlParamUpdate } from '../../utils/urlSchema';
import { syncUrlParams } from '../../utils/syncUrlParams';
import { NOW_PERIOD, type PeriodSetting } from '../../utils/nowPeriod';

/**
 * CIV-4422: a Studio page's Time choice (Fleet, Live) in the link, as the map's: it opens on the link's p (Now when there is
 * none, or the page doesn't list that period) and writes p=now or the period picked, so a shared Studio link opens on it.
 */
export function useStudioTimeSetting<K extends string>(keys: readonly K[]): [K | typeof NOW_PERIOD, (setting: K | typeof NOW_PERIOD) => void] {
  const [setting, setSetting] = useState<K | typeof NOW_PERIOD>(() => {
    const fromLink = readUrlParam(currentSearch(), MAP_URL.period);
    return fromLink && (keys as readonly string[]).includes(fromLink) ? fromLink as K : NOW_PERIOD;
  });
  useEffect(() => { syncUrlParams(urlParamUpdate(MAP_URL.period, setting as PeriodSetting)); }, [setting]);
  return [setting, setSetting];
}
