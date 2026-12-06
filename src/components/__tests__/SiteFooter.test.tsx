import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SiteFooter, { footerGroups } from '../SiteFooter';
import { FEATURES } from '../../../shared/config';
import { FOOTER_HEADINGS, PAGE_NAMES } from '../../../shared/pageNames';
import { ABOUT_PATH, AGENCY_INDEX_PATH } from '../../../shared/pagePaths';
import { LIVE_PATH, STUDIO_PATH } from '../../../shared/rules/paths';
import { LIVE_MAP_TITLE } from '../../../shared/liveWording';

// A mutable copy of the flags, so each test can turn Studio and Live on (local) or off (public).
vi.mock('../../../shared/config', async importOriginal => {
  const actual = await importOriginal<typeof import('../../../shared/config')>();
  return { ...actual, FEATURES: { ...actual.FEATURES } };
});

const flags = FEATURES as { studio: boolean; live: boolean };
const original = { studio: flags.studio, live: flags.live };
afterEach(() => { flags.studio = original.studio; flags.live = original.live; });

describe('SiteFooter', () => {
  it('keeps Terms and Privacy in their own bottom row, not in the link columns', () => {
    render(<SiteFooter />);
    const legal = screen.getByRole('navigation', { name: 'Legal links' });
    expect(within(legal).getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
    expect(within(legal).getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');

    const columns = screen.getByRole('navigation', { name: 'Footer links' });
    expect(within(columns).queryByRole('link', { name: 'Terms' })).toBeNull();
    expect(within(columns).queryByRole('link', { name: 'Privacy' })).toBeNull();
  });

  // CIV-4300 (Ryan, 2026-12-06): Explore: Map; Product: Live/Studio; Atlas: About and Agencies.
  it('reads Explore: Map; Product: Studio, Live; Atlas: About, Agencies (CIV-4300)', () => {
    flags.studio = true;
    flags.live = true;
    expect(footerGroups()).toEqual([
      { title: FOOTER_HEADINGS.explore, links: [{ href: '/', label: PAGE_NAMES.map }] },
      { title: FOOTER_HEADINGS.product, links: [{ href: STUDIO_PATH, label: PAGE_NAMES.studio }, { href: LIVE_PATH, label: LIVE_MAP_TITLE }] },
      { title: FOOTER_HEADINGS.atlas, links: [{ href: ABOUT_PATH, label: PAGE_NAMES.about }, { href: AGENCY_INDEX_PATH, label: PAGE_NAMES.agencies }] },
    ]);
    render(<SiteFooter />);
    expect(screen.getByRole('link', { name: PAGE_NAMES.studio })).toHaveAttribute('href', STUDIO_PATH);
  });

  it('keeps For Planners and For Researchers out of Product: they are not products (CIV-4300)', () => {
    flags.studio = true;
    flags.live = true;
    const labels = footerGroups().flatMap(g => g.links.map(l => l.label));
    expect(labels).not.toContain(PAGE_NAMES.plannersLink);
    expect(labels).not.toContain(PAGE_NAMES.researchers);
  });

  it('shows no empty Product column when Studio and Live are off (public)', () => {
    flags.studio = false;
    flags.live = false;
    expect(footerGroups().map(g => g.title)).toEqual([FOOTER_HEADINGS.explore, FOOTER_HEADINGS.atlas]);
    render(<SiteFooter />);
    expect(screen.queryByText(FOOTER_HEADINGS.product)).toBeNull();
  });
});
