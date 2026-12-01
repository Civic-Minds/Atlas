import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * A box that scrolls sideways when its content (a wide table) is wider than it, with a fade at its right edge while
 * more is to the right, as the route card fades at its bottom (#1188: phone tables looked cut off).
 */
export default function ScrollX({ className = '', scrollClassName = 'overflow-x-auto', fadeFrom = 'from-[var(--bg-app)]', hideScrollbar = false, children }: {
  className?: string;
  /** The scrolling box's own classes: a plain sideways scroll by default, or a pill row's PILL_SCROLL_ROW (CIV-3320). */
  scrollClassName?: string;
  /** The fade's colour, matching what the box sits on: the page by default, a card's panel colour inside a card. */
  fadeFrom?: string;
  /** No scrollbar under the row (a pill row): the fade shows there is more. */
  hideScrollbar?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const check = useCallback(() => {
    const el = ref.current;
    if (el) setMore(el.scrollWidth - el.scrollLeft - el.clientWidth > 8);
  }, []);
  useEffect(() => {
    const el = ref.current;
    check();
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(check);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [check]);
  // Content added after mount (a stop card's agency pills, as each agency loads) can leave the box's own size unchanged,
  // so the resize observer never fires: check again after every render (CIV-3320).
  useEffect(() => { check(); });
  return (
    <div className={`relative ${className}`}>
      <div ref={ref} onScroll={check} className={scrollClassName} style={hideScrollbar ? { scrollbarWidth: 'none' } : undefined}>{children}</div>
      {more && <div data-scroll-fade aria-hidden="true" className={`pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l ${fadeFrom} to-transparent`} />}
    </div>
  );
}
