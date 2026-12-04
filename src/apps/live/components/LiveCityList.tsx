import { useMemo } from 'react';
import { LIVE_AGENCY_BBOXES, LIVE_AGENCY_PLACES, LIVE_AGENCY_SLUGS } from '../../../../shared/livePollingConfig';
import type { Agency } from '../../../App';
import { agencyNames } from '../../../../shared/agencyName';
import type { OpenInfoFn } from '../../../components/InfoPanel';
import ArrowLink from '../../../components/ui/ArrowLink';
import { AgencyList, AgencyListRow } from '../../../components/ui/AgencyList';
import { BROWSE_LIVE_AGENCIES_LINK } from '../../../../shared/noticeCopy';
import { trimRedundantCity } from '../../../../shared/agencyPages';

/**
 * The Live city list (CIV-3188): every place Live covers, by its card name, plus the link to the agencies list filtered to
 * Live. One component, so the Live map and Studio list the same places the same way; each passes what a pick does (the map
 * flies there, Studio opens its own view).
 */

// The one list of live agencies (CIV-1691, CIV-1797).
const ELIGIBLE_SLUGS = new Set(LIVE_AGENCY_SLUGS);

export interface LiveCityPlace { slug: string; primary: string; secondary?: string }

/** Live-enabled places, sorted by their card name. */
export function liveCityPlaces(agencies: Agency[]): LiveCityPlace[] {
  return Object.keys(LIVE_AGENCY_BBOXES)
    .filter(slug => ELIGIBLE_SLUGS.has(slug))
    .map(slug => {
      const agency = agencies.find(a => a.slug === slug);
      const card = agencyNames({ name: agency?.name ?? LIVE_AGENCY_PLACES[slug] ?? slug, cities: agency?.cities, displayArea: agency?.displayArea }).card;
      // CIV-3240 (#1965): "Halifax Transit · Halifax" repeats the city; the shared rule (trimRedundantCity) drops a place the
      // name already says. "Muni · San Francisco" and "York Region Transit · Vaughan" keep theirs.
      const repeats = card.secondary != null && trimRedundantCity(`${card.primary} (${card.secondary})`) === card.primary;
      return { slug, primary: card.primary, ...(card.secondary != null && !repeats ? { secondary: card.secondary } : {}) };
    })
    .sort((a, b) => a.primary.localeCompare(b.primary));
}

export function BrowseLiveAgenciesLink({ onInfoOpen }: { onInfoOpen?: OpenInfoFn }) {
  if (!onInfoOpen) return null;
  return (
    <ArrowLink as="button" tone="inline" size="xs" onClick={() => onInfoOpen('agencies', { featureFilter: 'live' })} className="mx-4 mb-2">
      {BROWSE_LIVE_AGENCIES_LINK}
    </ArrowLink>
  );
}

export default function LiveCityList({ agencies, onPick, onInfoOpen }: { agencies: Agency[]; onPick: (slug: string) => void; onInfoOpen?: OpenInfoFn }) {
  const places = useMemo(() => liveCityPlaces(agencies), [agencies]);
  return (
    <>
      <AgencyList>
        {places.map(p => (
          <AgencyListRow key={p.slug} primary={p.primary} secondary={p.secondary} onClick={() => onPick(p.slug)} />
        ))}
      </AgencyList>
      <BrowseLiveAgenciesLink onInfoOpen={onInfoOpen} />
    </>
  );
}
