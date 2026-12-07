import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProductPage from '../pages/ProductPage';
import { PAGE_NAMES } from '../../shared/pageNames';
import { DATA_SOURCE_TITLE, LIVE_PRODUCT_COPY } from '../../shared/noticeCopy';

// CIV-4301: Live's product page, laid out like For Researchers from the same shared parts, in Ryan's approved words.
describe('Live product page (CIV-4301)', () => {
  it('has its title, its cards, Where the Data Comes From and Request a Demo', () => {
    render(<ProductPage />);
    expect(screen.getByRole('heading', { level: 1, name: PAGE_NAMES.liveProduct })).toBeInTheDocument();
    for (const name of [...Object.values(LIVE_PRODUCT_COPY.cards).map(c => c.title), DATA_SOURCE_TITLE, 'Request a Demo']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
  });

  it('opens with Ryan\'s approved line, with no colon', () => {
    expect(LIVE_PRODUCT_COPY.intro).toBe('Atlas Live shows where vehicles are right now, and where service runs late or bunches up.');
  });

  it('says how late is Late in his words, from the shared limit', () => {
    expect(LIVE_PRODUCT_COPY.cards.week.text).toBe('Each route’s page shows how many trips ran late this week against last week, and at which hours. Late means more than 5.5 minutes behind schedule.');
  });

  it('alternates the picture side of every card', () => {
    const { container } = render(<ProductPage />);
    const sides = [...container.querySelectorAll('[data-picture-side]')].map(c => c.getAttribute('data-picture-side'));
    expect(sides.length).toBeGreaterThan(2);
    sides.slice(1).forEach((side, i) => expect(side).not.toBe(sides[i]));
  });
});
