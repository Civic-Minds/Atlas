import { forwardRef, useEffect, useState } from 'react';
import { MAP_BADGE, MAP_BADGE_LABEL, PANEL_TITLE } from '../../../styles';
import LegendItem from '../../../components/ui/LegendItem';
import ListRow from '../../../components/ui/ListRow';
import Panel, { PanelBody, PanelTitleBar } from '../../../components/ui/Panel';
import { LIVE_FEED_STATE_LABEL, liveStatusListLine } from '../../../content/noticeCopy';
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

/** How often the pill and its list re-read the clock, so positions turn Delayed while no new poll arrives. */
const TICK_MS = 5_000;
function useNowSec() {
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  useEffect(() => {
    const id = window.setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), TICK_MS);
    return () => window.clearInterval(id);
  }, []);
  return nowSec;
}

const timeOf = (sec: number) => { const d = new Date(sec * 1000); return clockTime(d.getHours() * 60 + d.getMinutes()); };

/**
 * CIV-3237 (Ryan, 2026-11-29: picked 1, then "I meant a thing like the locate me panel", "clicking on it shows a panel"):
 * the list the Live button opens. Only the agencies in view that are delayed or unavailable, one line each, named unless
 * it's the only agency in view. Empty when all are live. (The retry countdown stays in the map's loading pill, CIV-1768.)
 */
export function liveStatusLines(feeds: readonly LiveAgencyFeed[], nowSec: number): string[] {
  return feeds
    .filter(f => liveAgencyStatus(f, nowSec) !== 'live')
    .map(f => liveStatusListLine(f.newestSec == null ? null : timeOf(f.newestSec), feeds.length === 1 ? null : f.name));
}

interface PillProps {
  feeds: readonly LiveAgencyFeed[];
  /** Whether its list is open, and the toggle; with nothing to list (all live) the pill isn't a button. */
  open?: boolean;
  onToggle?: () => void;
}

/**
 * CIV-2084 (Ryan picked 1): Live's status in the map's bottom bar, in the "Data up to" pill's style, with a dot: Live,
 * Delayed or Unavailable, the worst among the agencies in view. CIV-3237: when something is delayed or unavailable, a
 * click opens LiveStatusPanel in Live's card column, as the "Error" pill opens its card (CIV-1057); no hover text.
 */
export function LiveStatusPill({ feeds, open = false, onToggle }: PillProps) {
  const nowSec = useNowSec();
  const status = worstLiveStatus(feeds.map(f => liveAgencyStatus(f, nowSec)));
  if (!status) return null;
  const content = (
    // The shared swatch (LegendItem) for the dot, the word beside it.
    <LegendItem color={STATUS_COLOR[status]}>
      <span className={MAP_BADGE_LABEL} style={COLORED_WORD.has(status) ? { color: STATUS_COLOR[status] } : undefined}>{LIVE_FEED_STATE_LABEL[status]}</span>
    </LegendItem>
  );
  const pillClass = `${MAP_BADGE} h-8 max-sm:h-[32px]`;
  if (status === 'live' || !onToggle) return <div className={pillClass} role="status">{content}</div>;
  return (
    <button type="button" className={`${pillClass} cursor-pointer`} aria-expanded={open} onClick={onToggle} data-live-status-pill>
      {content}
    </button>
  );
}

/**
 * CIV-3237: the card the Live button opens, at the top of Live's card column above its route list, from the same card
 * pieces as the map errors card (MapErrorsPanel) and closed the same way (a tap outside it). Its title is the pill's own
 * word. Nothing renders when every agency in view is live.
 */
export const LiveStatusPanel = forwardRef<HTMLDivElement, { feeds: readonly LiveAgencyFeed[] }>(
  function LiveStatusPanel({ feeds }, ref) {
    const nowSec = useNowSec();
    const status = worstLiveStatus(feeds.map(f => liveAgencyStatus(f, nowSec)));
    const lines = liveStatusLines(feeds, nowSec);
    if (!status || status === 'live' || lines.length === 0) return null;
    return (
      <Panel enter ref={ref} className="shrink-0" data-testid="live-status-panel">
        <PanelTitleBar>
          <span className={PANEL_TITLE}>{LIVE_FEED_STATE_LABEL[status]}</span>
        </PanelTitleBar>
        <PanelBody>
          {lines.map(line => (
            <ListRow key={line} as="div" variant="spaced" className="text-xs text-[var(--text-muted)] cursor-default">{line}</ListRow>
          ))}
        </PanelBody>
      </Panel>
    );
  },
);
