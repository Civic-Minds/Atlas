import { describe, expect, it } from 'vitest';
import * as layout from '../../mapOverlayLayout';
import * as styles from '../../styles';

// CIV-1136: every fixed map overlay's slot comes from the one layout table. A slot that changes here is a visible change,
// listed for Ryan. Step 2 changed three, each the same as before until it matters: the key follows the footer's measured
// height (2rem until measured), and the notice pills sit above the key when it shows (--map-key-h, 0 otherwise).
const PINNED = {
    MAP_TOP_BAR_SLOT: "top-6 left-6 right-6 h-[28px]",
    MAP_FOOTER_ROW_SLOT: "max-sm:contents absolute bottom-6 left-6 right-14 flex items-end justify-between gap-2 pointer-events-none",
    MAP_FOOTER_RIGHT_SLOT: "max-sm:contents ml-auto shrink-0 flex items-end gap-2",
    MAP_FOOTER_NOTICE_SLOT: "flex shrink-0 pointer-events-none",
    MAP_FOOTER_PILLS_PHONE_SLOT: "max-sm:absolute max-sm:bottom-6 max-sm:left-6 max-sm:max-w-[calc(100vw-3rem)]",
    MAP_COUNTS_PHONE_SLOT: "max-sm:absolute max-sm:bottom-16 max-sm:left-6",
    MAP_COUNTS_COMPARE_SLOT: "sm:fixed sm:bottom-6 sm:right-14",
    // CIV-4685: the key shares the footer chip row's left edge (CIV-1922's sidebar edge left it lined up with nothing).
    MAP_LEGEND_SLOT: "absolute max-sm:bottom-[6.5rem] sm:bottom-[calc(2rem+var(--map-footer-h,2rem))] left-6",
    MAP_CONTROLS_SLOT: "absolute bottom-6 right-3 max-sm:right-6",
    MAP_NOTICE_SLOT: "absolute bottom-[calc(6.5rem+var(--map-key-h,0px))] sm:bottom-[calc(2rem+var(--map-footer-h,2rem)+var(--map-key-h,0px))] sm:[html[data-consent-prompt]_&]:bottom-[calc(4.5rem+var(--map-footer-h,2rem)+var(--map-key-h,0px))] left-6 right-24 sm:right-56 flex justify-center",
    MAP_NOTICE_SLOT_RAISED: "absolute bottom-[calc(9rem+var(--map-key-h,0px))] sm:bottom-[calc(4.5rem+var(--map-footer-h,2rem)+var(--map-key-h,0px))] sm:[html[data-consent-prompt]_&]:bottom-[calc(7rem+var(--map-footer-h,2rem)+var(--map-key-h,0px))] left-6 right-24 sm:right-56 flex justify-center",
    MAP_FOOTER_HEIGHT_FALLBACK: "2rem",
    // CIV-2004: the analytics prompt, Data saver and the update notice, centred in one place.
    MAP_PROMPT_SLOT: "fixed inset-x-0 mx-auto w-fit max-w-[calc(100vw-2rem)] top-[4.25rem] sm:top-auto sm:bottom-[calc(2rem+var(--map-footer-h,2rem)+var(--map-key-h,0px))]",
    MAP_STATUS_SLOT: "absolute left-1/2 bottom-5 -translate-x-1/2",
} as const;

describe('map overlay layout', () => {
  it('keeps every slot where it was', () => {
    for (const [name, classes] of Object.entries(PINNED)) expect(layout[name as keyof typeof PINNED]).toBe(classes);
  });
  it('is the only place the slots are defined (styles.ts re-exports it)', () => {
    for (const name of Object.keys(PINNED)) expect(styles[name as keyof typeof styles]).toBe(layout[name as keyof typeof layout]);
  });
  it('keeps the map key on the footer chip row\'s left edge, one row-gap above it (CIV-4685)', () => {
    // Ryan: "positoning of the legend right here is random right". Every left inset the key has is the footer row's.
    const lefts = (slot: string) => slot.split(' ').filter(c => /(^|:)left-/.test(c));
    expect(lefts(layout.MAP_LEGEND_SLOT)).toEqual(lefts(layout.MAP_FOOTER_ROW_SLOT).filter(c => !c.startsWith('max-sm:')));
    expect(layout.MAP_LEGEND_SLOT).not.toMatch(/sidebar-left/);
    // The gap above the row: the row's bottom inset (1.5rem) plus its own chip gap (gap-2, 0.5rem) is the key's 2rem.
    expect(layout.MAP_FOOTER_ROW_SLOT).toContain('gap-2');
    expect(layout.MAP_OVERLAY_ROWS.edge).toBe('bottom-6');
    expect(layout.MAP_OVERLAY_ROWS.aboveFooter).toBe('sm:bottom-[calc(2rem+var(--map-footer-h,2rem))]');
  });
  it('builds the bottom slots from the row table', () => {
    const R = layout.MAP_OVERLAY_ROWS;
    expect(layout.MAP_FOOTER_ROW_SLOT).toContain(R.edge);
    expect(layout.MAP_CONTROLS_SLOT).toContain(R.edge);
    expect(layout.MAP_COUNTS_PHONE_SLOT).toContain(R.phoneCounts);
    expect(layout.MAP_COUNTS_COMPARE_SLOT).toContain(`sm:${R.edge}`);
    expect(layout.MAP_LEGEND_SLOT).toContain(R.aboveFooter);
    expect(layout.MAP_LEGEND_SLOT).toContain(R.phoneAboveCounts);
    expect(layout.MAP_NOTICE_SLOT).toContain(R.notice);
    expect(layout.MAP_NOTICE_SLOT_RAISED).toContain(R.noticeRaised);
    expect(layout.MAP_STATUS_SLOT).toContain(R.status);
  });
  it('Compare puts the loading pills at the screen bottom-right, where they sit outside Compare', () => {
    // Same right inset as the footer row's end in normal mode, so they sit beside the map controls.
    expect(layout.MAP_COUNTS_COMPARE_SLOT).toContain(`sm:${layout.MAP_OVERLAY_EDGES.footerRight}`);
    expect(layout.MAP_FOOTER_ROW_SLOT).toContain(layout.MAP_OVERLAY_EDGES.footerRight);
    // Phones keep their own slot: the compare slot only applies from sm.
    expect(layout.MAP_COUNTS_COMPARE_SLOT.split(' ').every(c => c.startsWith('sm:'))).toBe(true);
  });
});
