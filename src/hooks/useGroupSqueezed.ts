import { useEffect, useRef, useState, type RefObject } from 'react';

/**
 * True while the group's content is wider than the group (CIV-3883, #2136: on a narrow phone the top bar's left group
 * would otherwise run under the search button). Once squeezed it stays so until the group is at least as wide as the
 * content was, so taking something away to make room doesn't flip it straight back.
 */
export function useGroupSqueezed(ref: RefObject<HTMLElement | null>, enabled: boolean): boolean {
  const [squeezed, setSqueezed] = useState(false);
  const needed = useRef(0);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof ResizeObserver === 'undefined') return;
    const check = () => {
      if (el.scrollWidth > el.clientWidth + 1) {
        needed.current = Math.max(needed.current, el.scrollWidth);
        setSqueezed(true);
      } else if (el.clientWidth >= needed.current) {
        setSqueezed(false);
      }
    };
    const ro = new ResizeObserver(check);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    const mo = new MutationObserver(check);
    mo.observe(el, { childList: true, subtree: true, characterData: true });
    check();
    return () => { ro.disconnect(); mo.disconnect(); };
  }, [ref, enabled]);
  return enabled && squeezed;
}
