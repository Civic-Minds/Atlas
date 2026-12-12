import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AboutPage from '../pages/AboutPage';
import ProductPage from '../pages/ProductPage';
import { FEATURE_CARD_SIZES, type FeatureCardSize } from '../components/FeatureCard';
import { RESEARCH_TILE_PICTURE } from '../components/ResearchTile';
import { PRODUCT_CARDS } from '../content/productCards';

// CIV-5224 (Ryan: one card in "multiple sizes … but pull from the same info/code/editorial", "Full", "Compact" and Mini): one
// feature card with named sizes from one source, and each product's card content from one source.
const SRC = resolve(process.cwd(), 'src');
const files = (dir: string): string[] => readdirSync(dir).flatMap(n => {
  const p = join(dir, n);
  if (n === '__tests__' || n === 'node_modules') return [];
  return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) ? [p] : [];
});
const users = files(SRC).filter(p => !p.endsWith('FeatureCard.tsx')).map(p => ({ p, src: readFileSync(p, 'utf8') })).filter(f => f.src.includes('<FeatureCard'));

describe('feature card sizes and content (CIV-5224)', () => {
  it('no page types a card size of its own: no class on a feature card, and every run of them uses a named size\'s list', () => {
    expect(users.length).toBeGreaterThan(3);
    for (const { p, src } of users) {
      expect(src, p).not.toMatch(/<FeatureCard\b[^>]*\bclassName=/);
      // A run of cards (a .map of them) is laid out by its size's list; a single card (Request a demo) has no list.
      if (/\.map\([^;]*?<FeatureCard\b/.test(src)) expect(src, p).toMatch(/FEATURE_CARD_SIZES(\.\w+|\[\w+\])\.list/);
    }
  });

  it('About and the product pages take product words from the one content source, never their own copy', () => {
    for (const name of ['pages/AboutPage.tsx', 'pages/ProductPage.tsx']) {
      const src = readFileSync(join(SRC, name), 'utf8');
      expect(src, name).toContain('PRODUCT_CARDS');
      expect(src, name).not.toMatch(/PRODUCT_SUBHEADINGS|PAGE_NAMES\.(liveProduct|studioProduct|aiAssistant)|ATLAS_MAP_ONE_LINE/);
    }
  });

  it('a product page\'s title and subheading are its card\'s', () => {
    const { container } = render(<ProductPage product="live" />);
    expect(container.textContent).toContain(PRODUCT_CARDS.live.title);
    expect(container.textContent).toContain(PRODUCT_CARDS.live.line);
  });

  for (const size of Object.keys(FEATURE_CARD_SIZES) as FeatureCardSize[]) {
    it(`About at ${size}: every card is the shared card at that size, in that size's list`, () => {
      window.history.replaceState(null, '', `/about?productCards=${size}`);
      const { container } = render(<AboutPage />);
      window.history.replaceState(null, '', '/');
      const cards = [...container.querySelectorAll<HTMLElement>(`section[data-card-size="${size}"]`)];
      expect(cards.length).toBe(Object.values(PRODUCT_CARDS).filter(c => c.show).length);
      for (const c of cards) for (const cls of FEATURE_CARD_SIZES[size].card.split(' ')) expect(c.classList).toContain(cls);
      expect(cards[0].parentElement!.className).toContain(FEATURE_CARD_SIZES[size].list);
      if (size === 'compact') expect(cards[0].querySelector('img')!.className).toBe(RESEARCH_TILE_PICTURE);
    });
  }
});
