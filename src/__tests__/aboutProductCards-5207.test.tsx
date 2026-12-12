import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AboutPage from '../pages/AboutPage';
import ProductPage from '../pages/ProductPage';

// CIV-5207 (Ryan, of the About product cards: "Holy up  these pics are not the same size as the product pahe cards",
// "I meant cards"): About's product cards are the product pages' own card (FeatureCard), laid out the same way, so they
// can't drift to another size.
const cardsOf = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('section[data-picture-side]')];

describe('About product cards match the product pages\' cards (CIV-5207)', () => {
  it('renders the same card, with the same classes and the same row layout, as a product page', () => {
    window.history.replaceState(null, '', '/about?productCards=full');
    const about = render(<AboutPage />).container;
    window.history.replaceState(null, '', '/');
    const product = render(<ProductPage product="live" />).container;
    const [a, b] = [cardsOf(about), cardsOf(product)];
    expect(a.length).toBeGreaterThan(0);
    expect(b.length).toBeGreaterThan(1);
    // Same card, picture right then left: class for class with the product page's first and second cards.
    a.forEach((card, i) => expect(card.className).toBe(b[i % 2].className));
    expect(a[0].parentElement!.className.split(' ')).toEqual(expect.arrayContaining(b[0].parentElement!.className.split(' ').filter(c => !/^(py|sm:py)-/.test(c))));
  });

  it('About types no card size of its own', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/pages/AboutPage.tsx'), 'utf8');
    const section = src.slice(src.indexOf('aria-labelledby="products-heading"'), src.indexOf('aria-label={WHAT_ATLAS_SHOWS_LABEL}'));
    expect(section).toContain('<FeatureCard ');
    expect(section).toContain('FEATURE_CARD_SIZES[');
    expect(section).not.toMatch(/<Card\b|pictureSize|grid-cols-|aspect-/);
  });
});
