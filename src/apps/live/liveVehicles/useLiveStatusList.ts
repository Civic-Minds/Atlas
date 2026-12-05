import { useEffect, useRef } from 'react';
import { isInCardLayer } from '../../../utils/cardLayer';
import { useLiveFeedsDown } from '../../../context/LiveVehiclesMapOverlay';

export function useLiveStatusList(active: boolean, hasAnyError: boolean, nextPollAt: number | null) {
  // CIV-1768: every feed in view down: the map's loading pill reads "Unable to load · Retrying in 12s".
  // #1812: these hooks run before the early return below, so leaving or opening Live keeps the hook count the same.
  const { setRetryAt, feeds: liveStatusFeeds, listOpen: liveListOpen, setListOpen: setLiveListOpen } = useLiveFeedsDown();
  // CIV-3237 (Ryan, 2026-11-29: "I meant a thing like the locate me panel", "clicking on it shows a panel"): the Live
  // button's list opens at the top of this card column, closed by a tap outside it or a second click on the button.
  const liveListRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!liveListOpen) return;
    function onPointerDown(e: PointerEvent) {
      const target = e.target as Node;
      if (liveListRef.current?.contains(target) || isInCardLayer(target)) return;
      if ((target as Element).closest?.('[data-live-status-pill]')) return;
      setLiveListOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [liveListOpen, setLiveListOpen]);
  useEffect(() => () => setLiveListOpen(false), [setLiveListOpen]);
  const feedsDownRetryAt = active && hasAnyError ? nextPollAt : null;
  useEffect(() => { setRetryAt(feedsDownRetryAt); }, [feedsDownRetryAt, setRetryAt]);
  useEffect(() => () => setRetryAt(null), [setRetryAt]);
  return { liveStatusFeeds, liveListOpen, liveListRef };
}
