import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { groupHistoryAgencies } from '../../utils/historyGroups';
import { loadHistoryConfig as loadHistoryConfigShared } from '../../utils/historyConfig';
import { agencyQualifiesForHistory } from '../../../shared/historyEligibility';
import type { AgencyHistory } from './types';
import { withUsableSnapshots } from './historySnapshots';

export function useHistoryConfig({ active, catalogBySlug }: {
  active: boolean;
  catalogBySlug: Map<string, { parentAgency?: string }>;
}) {
  const [historyData, setHistoryData] = useState<AgencyHistory[] | null>(null);
  const [historyLoadFailed, setHistoryLoadFailed] = useState(false);

  const loadHistoryConfig = useCallback(() => {
    setHistoryLoadFailed(false);
    loadHistoryConfigShared()
      .then(data => {
        setHistoryData(data);
      })
      .catch((err) => {
        console.error("Failed to fetch history config from R2:", err);
        setHistoryData([]);
        setHistoryLoadFailed(true);
      });
  }, []);

  // History stays mounted so mode switches don't remount it, but its multi-megabyte config is only fetched
  // the first time History is actually opened.
  const historyConfigRequested = useRef(false);
  useEffect(() => {
    if (!active || historyConfigRequested.current) return;
    historyConfigRequested.current = true;
    loadHistoryConfig();
  }, [active, loadHistoryConfig]);

  // One entry per agency or region (CIV-1963): a parent's feeds are one History agency (historyGroups.ts).
  const historyEntries = useMemo(() => {
    // Snapshots with no label or a future year (bad upstream data) are left out everywhere (#1030).
    const usable = (historyData ?? []).map(withUsableSnapshots).filter(a => a.routes.some(r => r.snapshots.length > 0));
    return groupHistoryAgencies(usable, slug => catalogBySlug.get(slug)?.parentAgency);
  }, [historyData, catalogBySlug]);
  const historyAgencies = useMemo(() => historyEntries.map(e => e.agency).filter(a => agencyQualifiesForHistory(a)), [historyEntries]);
  /** Each feed's History entry (its parent's under one), and each entry's feeds. */
  const entryOf = useMemo(() => new Map(historyEntries.flatMap(e => e.members.map(m => [m, e.agency.slug] as const))), [historyEntries]);
  const membersOf = useMemo(() => new Map(historyEntries.map(e => [e.agency.slug, e.members])), [historyEntries]);
  return { historyData, historyLoadFailed, loadHistoryConfig, historyEntries, historyAgencies, entryOf, membersOf };
}
