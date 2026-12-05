import React from 'react';
import { History as HistoryIcon } from 'lucide-react';
import { AGENCY_LIST_FILTERS, PILL_SCROLL_ROW } from '../../styles';
import RegionFilterPills from '../../components/RegionFilterPills';
import Panel, { PanelTitleBar } from '../../components/ui/Panel';
import { AgencyList, AgencyListRow, AgencyRegionSection } from '../../components/ui/AgencyList';
import ArrowLink from '../../components/ui/ArrowLink';
import PanelEmpty from '../../components/ui/PanelEmpty';
import { HISTORY_LOAD_FAILED, HISTORY_TITLE, loadingText, NO_AGENCIES_MATCH, RETRY_HINT, RETRY_LABEL } from '../../../shared/noticeCopy';
import type { AgencyHistory } from './types';

export function HistoryChooserPanel({ chooserFrameClassName, frameStyle, historyData, historyLoadFailed, historyRegions, regionFilter, setRegionFilter, loadHistoryConfig, agenciesByRegion, agencyListNameParts, onAgencyPick }: {
  chooserFrameClassName: string;
  frameStyle: React.CSSProperties;
  historyData: AgencyHistory[] | null;
  historyLoadFailed: boolean;
  historyRegions: string[];
  regionFilter: Set<string>;
  setRegionFilter: React.Dispatch<React.SetStateAction<Set<string>>>;
  loadHistoryConfig: () => void;
  agenciesByRegion: [string, AgencyHistory[]][];
  agencyListNameParts: (slug: string, fallbackName: string) => { primary: string; secondary?: string };
  /** Opens the agency (and saves the typed search as a recent one). */
  onAgencyPick: (slug: string) => void;
}) {
  return (
        <Panel
          sidebar
          className={`overflow-y-auto custom-scrollbar ${chooserFrameClassName}`}
          style={frameStyle}
          onMouseDown={e => e.preventDefault()}
        >
          <PanelTitleBar icon={<HistoryIcon className="w-3 h-3 text-[var(--text-dim)] shrink-0" />} title={HISTORY_TITLE} />
          {(
            <>
              {historyData !== null && !historyLoadFailed && (
                <div className={AGENCY_LIST_FILTERS}>
                  <div className={PILL_SCROLL_ROW} style={{ scrollbarWidth: 'none' }}>
                  <RegionFilterPills
                    regions={historyRegions}
                    selectedRegions={regionFilter}
                    setSelectedRegions={setRegionFilter}
                  />
                  </div>
                </div>
              )}
              {historyData === null && (
                <PanelEmpty kind="loading">{loadingText('history')}</PanelEmpty>
              )}
              {historyData !== null && historyLoadFailed && (
                <PanelEmpty
                  kind="error"
                  action={<ArrowLink as="button" tone="inline" size="xs" onClick={loadHistoryConfig} className="shrink-0 whitespace-nowrap">{RETRY_LABEL}</ArrowLink>}
                >
                  {HISTORY_LOAD_FAILED} {RETRY_HINT}
                </PanelEmpty>
              )}
              {historyData !== null && !historyLoadFailed && agenciesByRegion.length === 0 && (
                <PanelEmpty>{NO_AGENCIES_MATCH}</PanelEmpty>
              )}
              {agenciesByRegion.length > 0 && (
                <AgencyList>
                  {agenciesByRegion.map(([region, agencies]) => (
                    <AgencyRegionSection key={region} region={region}>
                      {agencies.map(agency => (
                        <AgencyListRow
                          key={agency.slug}
                          {...agencyListNameParts(agency.slug, agency.name)}
                          title={agency.name}
                          onClick={() => {
                            onAgencyPick(agency.slug);
                          }}
                        />
                      ))}
                    </AgencyRegionSection>
                  ))}
                </AgencyList>
              )}
            </>
          )}
        </Panel>
  );
}
