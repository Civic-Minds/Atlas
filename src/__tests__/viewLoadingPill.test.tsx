import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PageMapOverlayProvider, usePageMapOverlay } from '../context/PageMapOverlay';
import { ViewLoadingPill } from '../components/ViewLoadingPanel';
import { loadingText } from '../../shared/noticeCopy';
import { PAGE_NAMES } from '../../shared/pageNames';

// CIV-3216: Studio's cold open hands its loading words to the map's loading pill instead of showing a card.
function PillWords() {
  return <div data-testid="pill">{usePageMapOverlay().pageLoading ?? ''}</div>;
}

describe('ViewLoadingPill', () => {
  it('sets the map pill words while mounted and clears them after', () => {
    const { rerender, container } = render(<PageMapOverlayProvider><ViewLoadingPill what={PAGE_NAMES.studio} /><PillWords /></PageMapOverlayProvider>);
    expect(screen.getByTestId('pill').textContent).toBe(loadingText(PAGE_NAMES.studio));
    expect(container.querySelector('[data-panel]')).toBeNull();
    rerender(<PageMapOverlayProvider><PillWords /></PageMapOverlayProvider>);
    expect(screen.getByTestId('pill').textContent).toBe('');
  });

  // CIV-4419: Studio shows no second, mid-screen loading pill beside the map's own one.
  it('keeps the mid-screen loading pill out of Studio', () => {
    const app = readFileSync(resolve(__dirname, '../App.tsx'), 'utf8');
    const beforeStatusPill = app.slice(0, app.indexOf('${MAP_STATUS_SLOT}'));
    expect(beforeStatusPill.slice(beforeStatusPill.lastIndexOf('{!'))).toMatch(/^\{!inStudio && \(agenciesLoadState === 'loading' \|\| modeCatchingUp\) && \(/);
  });
});
