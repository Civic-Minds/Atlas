import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveStatusPill, LiveStatusPanel, liveStatusLines } from '../LiveStatusPill';
import { LIVE_FEED_STATE_LABEL, LIVE_NO_LOCATIONS_NOW, liveLocationsUpdatedAt } from '../../../../content/noticeCopy';

describe('LiveStatusPill (CIV-2084)', () => {
  const now = Date.UTC(2026, 10, 21, 22, 0, 0);
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(now); });
  afterEach(() => vi.useRealTimers());

  it('names the worst state in view, with no hover text (CIV-3237: a click opens its list instead)', () => {
    const sec = now / 1000;
    const onToggle = vi.fn();
    render(<LiveStatusPill feeds={[{ slug: 'ttc', name: 'TTC', newestSec: sec - 10, failed: false }, { slug: 'yrt', name: 'YRT', newestSec: sec - 3600, failed: false }]} open={false} onToggle={onToggle} />);
    const pill = screen.getByRole('button');
    expect(pill).toHaveTextContent(LIVE_FEED_STATE_LABEL.delayed);
    expect(pill.hasAttribute('title')).toBe(false);
    expect(screen.queryByRole('status')).toBeNull();
    expect(pill.getAttribute('aria-expanded')).toBe('false');
    pill.click();
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('reads Unavailable when a feed failed, and Live when all are fresh', () => {
    const sec = now / 1000;
    const { rerender } = render(<LiveStatusPill feeds={[{ slug: 'ttc', name: 'TTC', newestSec: null, failed: true }]} />);
    expect(screen.getByRole('status')).toHaveTextContent(LIVE_FEED_STATE_LABEL.unavailable);
    rerender(<LiveStatusPill feeds={[{ slug: 'ttc', name: 'TTC', newestSec: sec - 5, failed: false }]} />);
    expect(screen.getByRole('status')).toHaveTextContent(LIVE_FEED_STATE_LABEL.live);
  });

  it('colours the word "Delayed" as its dot, and leaves Live and Unavailable in the pill\'s text colour (CIV-3237)', () => {
    const sec = now / 1000;
    const word = () => screen.getByText(/^(Live|Delayed|Unavailable)$/);
    const dot = () => screen.getByRole('status').querySelector('[aria-hidden="true"]') as HTMLElement;
    const { rerender } = render(<LiveStatusPill feeds={[{ slug: 'ttc', name: 'TTC', newestSec: sec - 3600, failed: false }]} />);
    expect(word().textContent).toBe(LIVE_FEED_STATE_LABEL.delayed);
    expect(word().style.color).toBe('var(--status-caution)');
    expect(dot().getAttribute('style')).toContain('var(--status-caution)');
    rerender(<LiveStatusPill feeds={[{ slug: 'ttc', name: 'TTC', newestSec: sec - 5, failed: false }]} />);
    expect(word().style.color).toBe('');
    rerender(<LiveStatusPill feeds={[{ slug: 'ttc', name: 'TTC', newestSec: null, failed: true }]} />);
    expect(word().style.color).toBe('');
  });

  // CIV-3237, Ryan's words (2026-11-29): picked option 1, "Only the delayed or unavailable agencies, each named unless
  // it's the only agency in view; nothing when all is fine", then "I meant a thing like the locate me panel",
  // "clicking on it shows a panel" and "And keep delayed".
  describe('the list the Live button opens (CIV-3237)', () => {
    const sec = now / 1000;
    const fresh = (slug: string, name: string) => ({ slug, name, newestSec: sec - 5, failed: false });
    const late = (slug: string, name: string) => ({ slug, name, newestSec: sec - 3600, failed: false });
    const down = (slug: string, name: string) => ({ slug, name, newestSec: null, failed: true });

    it('is empty when every agency in view is live: no panel, and the pill is not a button', () => {
      expect(liveStatusLines([fresh('ttc', 'TTC'), fresh('go', 'GO Transit')], sec)).toEqual([]);
      render(<><LiveStatusPill feeds={[fresh('ttc', 'TTC')]} onToggle={() => {}} /><LiveStatusPanel feeds={[fresh('ttc', 'TTC')]} /></>);
      expect(screen.getByRole('status').tagName).toBe('DIV');
      expect(screen.queryByTestId('live-status-panel')).toBeNull();
    });

    it('lists only the delayed or unavailable agencies, each named, when several are in view', () => {
      const lines = liveStatusLines([late('ttc', 'TTC'), fresh('go', 'GO Transit'), down('brampton', 'Brampton Transit')], sec);
      expect(lines).toHaveLength(2);
      expect(lines[0]).toMatch(new RegExp(`^${liveLocationsUpdatedAt('.+')} \\(TTC\\)$`));
      expect(lines[1]).toBe(`${LIVE_NO_LOCATIONS_NOW} (Brampton Transit)`);
      expect(lines.join('\n')).not.toMatch(/GO Transit/);
    });

    it('leaves the name off when only one agency is in view', () => {
      expect(liveStatusLines([late('ttc', 'TTC')], sec)).toEqual([expect.stringMatching(/^Locations last updated at [^()]+$/)]);
      expect(liveStatusLines([down('ttc', 'TTC')], sec)).toEqual([LIVE_NO_LOCATIONS_NOW]);
    });

    it('opens as a card titled with the pill\'s word ("Delayed" kept), with the lines in it', () => {
      render(<LiveStatusPanel feeds={[late('ttc', 'TTC'), fresh('go', 'GO Transit')]} />);
      const panel = screen.getByTestId('live-status-panel');
      expect(panel).toHaveTextContent(LIVE_FEED_STATE_LABEL.delayed);
      expect(LIVE_FEED_STATE_LABEL.delayed).toBe('Delayed');
      expect(panel).toHaveTextContent('(TTC)');
    });
  });
});
