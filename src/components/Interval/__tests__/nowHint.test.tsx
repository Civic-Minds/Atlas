import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NOW_PERIOD_HINT, NOW_PERIOD_LABEL } from '../../../../shared/noticeCopy';
import { NOW_PERIOD } from '../../../utils/nowPeriod';
import { ChipOptions } from '../ChipMenu';
import { NowPeriodHint, PeriodPicker, periodChoices } from '../pickers';
import { PERIOD_KEYS } from '../../../hooks/useIntervalStats';

// CIV-4570 (Ryan, 2026-12-08): Now's hint sits directly under the Now option, only while Now is hovered or selected.
const nowButton = () => screen.getByRole('button', { name: new RegExp(`^${NOW_PERIOD_LABEL}`) });

describe('Now\'s hint in the pill picker', () => {
  it('is hidden until Now is hovered, and shown while Now is picked', () => {
    const { rerender } = render(<PeriodPicker value="midday" onChange={() => {}} now={{ active: false, pick: () => {} }} />);
    expect(screen.queryByText(NOW_PERIOD_HINT)).toBeNull();
    fireEvent.mouseEnter(nowButton());
    expect(nowButton().nextElementSibling?.textContent).toBe(NOW_PERIOD_HINT);
    fireEvent.mouseLeave(nowButton());
    expect(screen.queryByText(NOW_PERIOD_HINT)).toBeNull();
    rerender(<PeriodPicker value="midday" onChange={() => {}} now={{ active: true, pick: () => {} }} />);
    expect(nowButton().nextElementSibling?.textContent).toBe(NOW_PERIOD_HINT);
  });
});

describe('Now\'s hint in the chip menu', () => {
  const menu = (value: string) => (
    <ChipOptions value={value} onPick={() => {}}
      options={periodChoices(PERIOD_KEYS, 'midday').map(([key, label]) => ({ key, label, ...(key === NOW_PERIOD ? { below: <NowPeriodHint /> } : {}) }))} />
  );

  // CIV-4920: the line stays in place and eases open and shut (data-open), so the rows below glide rather than jump.
  const line = () => nowButton().nextElementSibling!;
  it('sits directly under Now, open only while Now is hovered or picked', () => {
    const { rerender } = render(menu('evening'));
    expect(line().textContent).toBe(NOW_PERIOD_HINT);
    expect(line().getAttribute('data-open')).toBe('false');
    expect(line().getAttribute('aria-hidden')).toBe('true');
    fireEvent.mouseEnter(nowButton());
    expect(line().getAttribute('data-open')).toBe('true');
    fireEvent.mouseLeave(nowButton());
    expect(line().getAttribute('data-open')).toBe('false');
    rerender(menu(NOW_PERIOD));
    expect(line().getAttribute('data-open')).toBe('true');
  });
  it('stays open while the pointer moves down from Now onto its line (CIV-4920)', () => {
    render(menu('evening'));
    fireEvent.mouseEnter(nowButton());
    // Moving from the button to the line beneath stays inside the row's wrapper, so no leave fires on it.
    fireEvent.mouseOver(line());
    expect(line().getAttribute('data-open')).toBe('true');
    expect(line().className).toMatch(/transition-\[grid-template-rows,opacity\]/);
  });
});
