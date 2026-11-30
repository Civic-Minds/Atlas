import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveStatusPill, LiveStatusPanel, liveStatusRows } from '../LiveStatusPill';
import { LIVE_FEED_STATE_LABEL, LIVE_NO_LOCATIONS_NOW } from '../../../../content/noticeCopy';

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

  // CIV-3237, Ryan's words (2026-11-29): "clicking on it shows a panel", then "use the normal agency list layout but put
  // updated x mins ago or smth".
  describe('the list the Live button opens (CIV-3237)', () => {
    const sec = now / 1000;
    const fresh = (slug: string, name: string) => ({ slug, name, newestSec: sec - 5, failed: false });
    const late = (slug: string, name: string) => ({ slug, name, newestSec: sec - 180, failed: false });
    const down = (slug: string, name: string) => ({ slug, name, newestSec: null, failed: true });

    it('is empty when every agency in view is live: no panel, and the pill is not a button', () => {
      expect(liveStatusRows([fresh('ttc', 'TTC'), fresh('go', 'GO Transit')], sec)).toEqual([]);
      render(<><LiveStatusPill feeds={[fresh('ttc', 'TTC')]} onToggle={() => {}} /><LiveStatusPanel feeds={[fresh('ttc', 'TTC')]} /></>);
      expect(screen.getByRole('status').tagName).toBe('DIV');
      expect(screen.queryByTestId('live-status-panel')).toBeNull();
    });

    it('has one row per delayed or unavailable agency: the name, and how long ago its locations updated', () => {
      expect(liveStatusRows([late('ttc', 'TTC'), fresh('go', 'GO Transit'), down('brampton', 'Brampton Transit')], sec)).toEqual([
        { slug: 'ttc', name: 'TTC', status: 'delayed', value: 'Updated 3 min ago' },
        { slug: 'brampton', name: 'Brampton Transit', status: 'unavailable', value: LIVE_NO_LOCATIONS_NOW },
      ]);
    });

    it('draws each row as the agency list does, the name on the left and the value on the right', () => {
      render(<LiveStatusPanel feeds={[late('ttc', 'TTC'), fresh('go', 'GO Transit')]} />);
      const panel = screen.getByTestId('live-status-panel');
      expect(panel).toHaveTextContent(LIVE_FEED_STATE_LABEL.delayed);
      expect(panel).toHaveTextContent('TTC');
      expect(panel).toHaveTextContent('Updated 3 min ago');
      expect(panel).not.toHaveTextContent('GO Transit');
      expect(panel.querySelector('button')).toBeNull();
    });
  });
});
