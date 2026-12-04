import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Measures an element's width, so a chart's layout follows the column it sits in, not the window (CIV-2083: one copy
 * for the Live strips and the charts). Put `ref` on the element; `width` is 0 until it is measured.
 *
 * CIV-4053: the run-time rows and the period band read through here too. `round` gives whole pixels (the run-time rows'
 * label placement); `beforePaint` measures in a layout effect, so the first paint already has the width (the run-time rows).
 * Each caller passes the same options on every render.
 */
export function useElementWidth<T extends HTMLElement = HTMLDivElement>({ round = false, beforePaint = false }: { round?: boolean; beforePaint?: boolean } = {}) {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);
  const useMeasureEffect = beforePaint ? useLayoutEffect : useEffect;
  useMeasureEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const w = el.getBoundingClientRect().width || el.clientWidth || 0;
      setWidth(round ? Math.round(w) : w);
    };
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [round]);
  return [ref, width] as const;
}
