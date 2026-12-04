import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import LiveCityList, { liveCityPlaces } from '../LiveCityList';
import { AgencyList, AgencyListRow } from '../../../../components/ui/AgencyList';
import ArrowLink from '../../../../components/ui/ArrowLink';
import { LIVE_AGENCY_BBOXES, LIVE_AGENCY_PLACES, LIVE_AGENCY_SLUGS } from '../../../../../shared/livePollingConfig';
import { agencyNames } from '../../../../../shared/agencyName';
import { BROWSE_LIVE_AGENCIES_LINK } from '../../../../../shared/noticeCopy';
import type { Agency } from '../../../../App';

// CIV-3188: the Live map's city list moved out of LiveVehicles.tsx into one shared component. `Before` is the map's markup
// as it was in LiveVehicles.tsx before the move, frozen here, so the map's list provably doesn't change.
function Before({ agencies, onPlace, onInfoOpen }: { agencies: Agency[]; onPlace: (slug: string) => void; onInfoOpen?: (...a: unknown[]) => void }) {
  const eligible = new Set(LIVE_AGENCY_SLUGS);
  const livePlaces = Object.keys(LIVE_AGENCY_BBOXES)
    .filter(slug => eligible.has(slug))
    .map(slug => {
      const agency = agencies.find(a => a.slug === slug);
      return { slug, ...agencyNames({ name: agency?.name ?? LIVE_AGENCY_PLACES[slug] ?? slug, cities: agency?.cities, displayArea: agency?.displayArea }).card };
    })
    .sort((a, b) => a.primary.localeCompare(b.primary));
  return (
    <>
      <AgencyList>
        {livePlaces.map(p => (
          <AgencyListRow key={p.slug} primary={p.primary} secondary={p.secondary} onClick={() => onPlace(p.slug)} />
        ))}
      </AgencyList>
      {onInfoOpen && (
        <ArrowLink as="button" tone="inline" size="xs" onClick={() => onInfoOpen('agencies', { featureFilter: 'live' })} className="mx-4 mb-2">
          {BROWSE_LIVE_AGENCIES_LINK}
        </ArrowLink>
      )}
    </>
  );
}

// One agency with its catalogue name and cities, so both the catalogue path and the LIVE_AGENCY_PLACES fallback are covered.
const first = Object.keys(LIVE_AGENCY_BBOXES).find(s => LIVE_AGENCY_SLUGS.includes(s))!;
const AGENCIES = [{ slug: first, name: 'Sample Transit', cities: ['Sampletown'] }] as unknown as Agency[];

describe('Live city list (CIV-3188)', () => {
  for (const [label, withInfo] of [['with the agencies link', true], ['without it', false]] as const) {
    it(`renders exactly what the map rendered before the move, ${label}`, () => {
      const info = withInfo ? vi.fn() : undefined;
      const before = render(<Before agencies={AGENCIES} onPlace={() => {}} onInfoOpen={info} />).container.innerHTML;
      const after = render(<LiveCityList agencies={AGENCIES} onPick={() => {}} onInfoOpen={info} />).container.innerHTML;
      expect(after).toBe(before);
      expect(after.length).toBeGreaterThan(0);
    });
  }

  it('lists every Live place once, sorted by card name', () => {
    const places = liveCityPlaces(AGENCIES);
    expect(places.map(p => p.slug).sort()).toEqual(Object.keys(LIVE_AGENCY_BBOXES).filter(s => LIVE_AGENCY_SLUGS.includes(s)).sort());
    expect(places.map(p => p.primary)).toEqual([...places.map(p => p.primary)].sort((a, b) => a.localeCompare(b)));
  });

  it('hands a pick to the caller (the map flies there; Studio passes its own) and opens agencies filtered to Live', () => {
    const onPick = vi.fn();
    const onInfoOpen = vi.fn();
    const { getAllByRole, getByText } = render(<LiveCityList agencies={AGENCIES} onPick={onPick} onInfoOpen={onInfoOpen} />);
    fireEvent.click(getAllByRole('button')[0]);
    expect(onPick).toHaveBeenCalledWith(liveCityPlaces(AGENCIES)[0].slug);
    fireEvent.click(getByText(BROWSE_LIVE_AGENCIES_LINK));
    expect(onInfoOpen).toHaveBeenCalledWith('agencies', { featureFilter: 'live' });
  });
});
