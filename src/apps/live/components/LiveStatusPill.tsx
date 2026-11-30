import { useEffect, useState } from 'react';
import { MAP_BADGE, MAP_BADGE_LABEL } from '../../../styles';
import LegendItem from '../../../components/ui/LegendItem';
import { LIVE_FEED_STATE_LABEL, liveRetryCountdown, livePositionsLastText } from '../../../content/noticeCopy';
import { liveAgencyStatus, worstLiveStatus, type LiveAgencyFeed, type LiveStatus } from '../../../../shared/liveStatus';
import { clockTime } from '../../../../shared/timeText';

/** The colour by state, the status tokens: the dot's, and the pill's word where it is coloured too. */
const STATUS_COLOR: Record<LiveStatus, string> = {
  live: 'var(--status-positive)',
  delayed: 'var(--status-caution)',
  unavailable: 'var(--status-negative)',
};
/** CIV-3237 (Ryan: colour the pill's "Delayed" text orange, as its dot): the states whose word takes the dot's colour. */
const COLORED_WORD: ReadonlySet<LiveStatus> = new Set(['delayed']);

/** CIV-2902 (#1797): one agency's status dot, by the shared Live / Delayed / Unavailable rule, for the Live panel. */
export function LiveStatusDot({ status }: { status: LiveStatus }) {
  return <LegendItem color={STATUS_COLOR[status]}>{null}</LegendItem>;
}

/** How often the pill re-reads its clock, so positions turn Delayed while no new poll arrives. */
const TICK_MS = 5_000;

const timeOf = (sec: number) => { const d = new Date(sec * 1000); return clockTime(d.getHours() * 60 + d.getMinutes()); };

/**
 * CIV-2084 (Ryan picked 1): Live's status in the map's bottom bar, in the "Data up to" pill's style, with a dot: Live,
 * Delayed or Unavailable, the worst among the agencies in view. Its hover says when each agency's positions last came in,
 * and the retry countdown while the feeds are down (CIV-3055: no figures-built date, which read as stale live data).
 */
export function LiveStatusPill({ feeds, retrySeconds = null }: { feeds: readonly LiveAgencyFeed[]; retrySeconds?: number | null }) {
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  useEffect(() => {
    const id = window.setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), TICK_MS);
    return () => window.clearInterval(id);
  }, []);
  const status = worstLiveStatus(feeds.map(f => liveAgencyStatus(f, nowSec)));
  if (!status) return null;
  const title = [
    ...feeds.map(f => livePositionsLastText(f.name, f.newestSec == null ? null : timeOf(f.newestSec))),
    ...(retrySeconds != null ? [liveRetryCountdown(retrySeconds)] : []),
  ].join('\n');
  return (
    <div className={`${MAP_BADGE} h-8 max-sm:h-[32px]`} role="status" title={title}>
      {/* The shared swatch (LegendItem) for the dot, the word beside it. */}
      <LegendItem color={STATUS_COLOR[status]}>
        <span className={MAP_BADGE_LABEL} style={COLORED_WORD.has(status) ? { color: STATUS_COLOR[status] } : undefined}>{LIVE_FEED_STATE_LABEL[status]}</span>
      </LegendItem>
    </div>
  );
}
