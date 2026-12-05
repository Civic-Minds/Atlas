import type { OpenInfoFn } from '../../../components/InfoPanel';
import PanelEmpty from '../../../components/ui/PanelEmpty';
import Tag from '../../../components/ui/Tag';
import { CardHelpNotice } from '../../../components/Interval/cardUi';
import { PANEL_SECTION_HEAD } from '../../../styles';
import { LIVE_COVERED_ROUTES_HEADING, LIVE_NOTHING_ACTIVE, LIVE_NOTHING_ACTIVE_HINT } from '../../../../shared/noticeCopy';
import { BrowseLiveAgenciesLink } from '../components/LiveCityList';

interface Props {
  monitoredRoutes: { key: string; label: string; agencyName: string }[];
  onInfoOpen?: OpenInfoFn;
}

export function LiveNothingActive({ monitoredRoutes, onInfoOpen }: Props) {
  return (
                <>
                  <PanelEmpty detail={<CardHelpNotice message={LIVE_NOTHING_ACTIVE_HINT} />}>{LIVE_NOTHING_ACTIVE}</PanelEmpty>
                  {monitoredRoutes.length > 0 && (
                    <>
                      <div className={`${PANEL_SECTION_HEAD} border-t border-[var(--border-primary)]`}>
                        {LIVE_COVERED_ROUTES_HEADING}
                      </div>
                      <div className="flex flex-wrap gap-1.5 px-4 pb-3">
                        {monitoredRoutes.map(r => (
                          <Tag key={r.key} size="md">{r.agencyName} {r.label}</Tag>
                        ))}
                      </div>
                    </>
                  )}
                  <BrowseLiveAgenciesLink onInfoOpen={onInfoOpen} />
                </>
  );
}
