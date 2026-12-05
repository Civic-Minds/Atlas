import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTopBarPanels } from '../useTopBarPanels';

// CIV-4186 (#2189): the search results and the Live/History note never show together.
describe('the top bar shows one panel at a time', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('clicking Live while the search results are open closes them at once, without waiting for the blur delay', () => {
    const { result } = renderHook(() => useTopBarPanels());
    act(() => result.current.setSearchFocused(true));
    // The press on Live blurs the box first, which only schedules the results to close.
    act(() => { result.current.searchBlurTimer.current = setTimeout(() => result.current.setSearchFocused(false), 150); });
    act(() => result.current.noteFor('Live'));
    expect(result.current.modeNote).toBe('Live');
    expect(result.current.searchFocused).toBe(false);
    // The cancelled blur timer can't fire later and change anything.
    act(() => vi.runAllTimers());
    expect(result.current.modeNote).toBe('Live');
    expect(result.current.searchFocused).toBe(false);
  });

  it('clicking into the search box while the note is open closes the note', () => {
    const { result } = renderHook(() => useTopBarPanels());
    act(() => result.current.noteFor('History'));
    expect(result.current.modeNote).toBe('History');
    act(() => result.current.setSearchFocused(true));
    expect(result.current.searchFocused).toBe(true);
    expect(result.current.modeNote).toBeNull();
  });

  it('clicking the same button again closes its note', () => {
    const { result } = renderHook(() => useTopBarPanels());
    act(() => result.current.noteFor('Live'));
    act(() => result.current.noteFor('Live'));
    expect(result.current.modeNote).toBeNull();
  });
});
