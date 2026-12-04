// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { StopCard } from '../StopCard';
import type { StopRoute } from '../../../../../shared/stopRoutes';
import { PILL_COUNT } from '../../../../styles';

// CIV-3320 (Ryan picked 4b, 2026-11-30: "similar to the live pill should the number in the agency pill be not bolded then
// i think 4b"): a stop served by more than one agency lists its routes under a heading per agency, with the agency filter as
// one sideways-scrolling row of the agency card's pills, each count in the top bar's non-bold count style.
const route = (shortName: string, agencyName: string): StopRoute => ({
  shortName, agencyName, longName: shortName, branches: [],
  label: { text: shortName, primary: shortName, secondary: null } as never,
  noNumber: { rKey: `${agencyName}::${shortName}`, text: 'Runs irregularly in this period' },
});
const ALL = [route('504', 'TTC'), route('510', 'TTC'), route('LW', 'GO Transit')];
const card = (filter: string | null) => (
  <StopCard
    currentStop={{ stopName: 'Union Station' } as never}
    setSelectedStop={vi.fn()} setSelectedRoute={vi.fn()}
    stopAgencies={['TTC', 'GO Transit']} stopAgencyFilter={filter} setStopAgencyFilter={vi.fn()}
    filteredStopRoutes={filter ? ALL.filter(r => r.agencyName === filter) : ALL} stopRoutes={ALL}
    period="midday" nearbyConnections={[]}
  />
);
const pill = (name: string) => screen.getAllByRole('button').find(b => b.textContent?.startsWith(`${name} `))!;

describe('stop card grouped by agency (CIV-3320)', () => {
  it('puts each agency\'s routes under its own heading', () => {
    const { container } = render(card(null));
    const text = container.textContent ?? '';
    expect(text.indexOf('504')).toBeLessThan(text.indexOf('LW'));
    expect(screen.getAllByText('TTC').length).toBeGreaterThan(0);
    expect(screen.getAllByText('GO Transit').length).toBeGreaterThan(0);
  });

  it('shows one pill per agency with its route count, the count not bold', () => {
    render(card(null));
    expect(pill('TTC').textContent).toBe('TTC 2');
    expect(pill('GO Transit').textContent).toBe('GO Transit 1');
    const count = within(pill('TTC')).getByText('2', { exact: false });
    expect(count.className).toBe(PILL_COUNT);
    expect(count.className).toContain('font-normal');
  });

  it('keeps every agency\'s count when one is picked (no "0" on the others)', () => {
    render(card('TTC'));
    expect(pill('GO Transit').textContent).toBe('GO Transit 1');
    expect(screen.queryByText('LW')).toBeNull();
  });

  it('uses one scrolling row for the pills, never wrapping', () => {
    render(card(null));
    const row = pill('TTC').parentElement!;
    expect(row.className).toContain('overflow-x-auto');
    expect(row.className).not.toContain('flex-wrap');
  });

  it('lists the pills in the headings\' order, whatever order the stop names its agencies in', () => {
    render(
      <StopCard
        currentStop={{ stopName: 'Union Station' } as never}
        setSelectedStop={vi.fn()} setSelectedRoute={vi.fn()}
        stopAgencies={['GO Transit', 'TTC']} stopAgencyFilter={null} setStopAgencyFilter={vi.fn()}
        filteredStopRoutes={ALL} stopRoutes={ALL} period="midday" nearbyConnections={[]}
      />,
    );
    const names = screen.getAllByRole('button').map(b => b.textContent ?? '').filter(t => /^(TTC|GO Transit) \d+$/.test(t));
    expect(names).toEqual(['TTC 2', 'GO Transit 1']);
  });
});
