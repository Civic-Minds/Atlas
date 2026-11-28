import { render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../context/PageMapOverlay', () => ({ usePageMapOverlay: () => ({ setOverlay: () => {} }) }));
vi.mock('../../../context/StudioMapFrame', () => ({ useStudioMapFrame: () => ({ frameKey: 'k', framedMemory: { current: null } }) }));

const { default: StudioNoData } = await import('../StudioNoData');
const { liveCityPlaces } = await import('../../../components/Live/LiveCityList');
const { studioPageHasText } = await import('../../../../shared/studioWording');

// CIV-3188 (Ryan: "Why does it say 'Live has' if the other screens dont have text like that"): Studio Live's no-data note
// lists the map's own Live cities through the shared LiveCityList, with no heading of its own.
describe('Studio Live no-data note (CIV-3188)', () => {
  it('lists exactly the map\'s Live cities, with no "Live has:" heading', () => {
    render(<StudioNoData pageName="Live" agencyName="Somewhere Transit" rows={[{ slug: 'ttc', primary: 'TTC' }]} onPick={() => {}} agencyMenu={null} headerPortal={null} frameStyle={{}} liveCities={[]} />);
    for (const p of liveCityPlaces([])) expect(screen.getAllByText(p.primary).length).toBeGreaterThan(0);
    expect(screen.queryByText(studioPageHasText('Live'))).toBeNull();
  });

  it('imports the shared list rather than copying it, and Studio passes it on Live', () => {
    const note = readFileSync('src/apps/studio/StudioNoData.tsx', 'utf8');
    expect(note).toContain("from '../../components/Live/LiveCityList'");
    expect(readFileSync('src/apps/studio/Studio.tsx', 'utf8')).toMatch(/liveCities=\{v\.page === 'live'/);
  });
});
