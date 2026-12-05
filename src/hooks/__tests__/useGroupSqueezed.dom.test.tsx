import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useGroupSqueezed } from '../useGroupSqueezed';

// CIV-3883 (#2136): at 320–390 px the phone top bar's left group (logo, wordmark, More) ran under the round search button.
describe('useGroupSqueezed (#2136)', () => {
  let fire: () => void = () => {};
  afterEach(() => { vi.unstubAllGlobals(); });

  const group = (client: number, scroll: number) => {
    const el = document.createElement('div');
    const size = { client, scroll };
    Object.defineProperty(el, 'clientWidth', { get: () => size.client });
    Object.defineProperty(el, 'scrollWidth', { get: () => size.scroll });
    return { el, size };
  };

  it('is squeezed while the content overflows, and stays so until the group has room for all of it again', () => {
    vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { fire = cb; } observe() {} disconnect() {} });
    const { el, size } = group(180, 235);
    const { result } = renderHook(() => useGroupSqueezed({ current: el }, true));
    expect(result.current).toBe(true);
    // The wordmark steps aside: the content now fits, but the group is still narrower than it needed. No flip back.
    size.scroll = 150;
    act(() => fire());
    expect(result.current).toBe(true);
    // A wider phone (or rotation): room for the whole group again.
    size.client = 240; size.scroll = 240;
    act(() => fire());
    expect(result.current).toBe(false);
  });

  it('is never squeezed when off (wider than a phone)', () => {
    vi.stubGlobal('ResizeObserver', class { constructor(cb: () => void) { fire = cb; } observe() {} disconnect() {} });
    const { el } = group(180, 235);
    const { result } = renderHook(() => useGroupSqueezed({ current: el }, false));
    expect(result.current).toBe(false);
  });
});

describe('phone top bar: the wordmark gives way, not More (#2136 guard)', () => {
  it('the top bar hides the wordmark while its left group is squeezed on a phone', () => {
    // The top bar's JSX lives in appView/AppHeaderBar.tsx since the App.tsx split (CIV-4094).
    const app = ['../../App.tsx', '../../appView/AppHeaderBar.tsx'].map(f => readFileSync(resolve(__dirname, f), 'utf8')).join('\n');
    expect(app).toMatch(/useGroupSqueezed\(headerLeftRef, isPhone\)/);
    expect(app).toMatch(/hideWordmark=\{phoneSearchExpanded \|\| topBarSqueezed\}/);
  });
});
