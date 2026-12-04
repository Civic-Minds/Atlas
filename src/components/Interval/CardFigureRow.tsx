import React from 'react';
import RouteDirectionRow from './RouteDirectionRow';

type RowProps = React.ComponentProps<typeof RouteDirectionRow>;

/**
 * Which side a card row's figure goes to when it doesn't fit beside the name. One setting for every card row, so the
 * Shared stretch line and the destination rows can't line up differently again (CIV-3973, Ryan 2026-12-03: "Then refactor").
 * 'end' is the destination rows' side (CIV-3040, Ryan 2026-11-26, pick 1; CIV-3973, Ryan 2026-12-04, pick A: "1").
 */
export const CARD_WRAPPED_VALUE_SIDE: 'start' | 'end' = 'end';

/**
 * One row of a route card or a stop card: the Shared stretch line and each destination row draw through this one layout
 * (stop cards too: CIV-3973, Ryan 2026-12-04, pick B: "1"). A figure too long for the name's line wraps onto a line of its
 * own on the CARD_WRAPPED_VALUE_SIDE; a long name wraps in full, never cut (CIV-1165). The layout props are set here only,
 * so a caller can't give one row a layout of its own (guard: cardFigureRowGuard.test.tsx).
 */
export default function CardFigureRow(props: Omit<RowProps, 'wrapLongValue' | 'singleLine' | 'wrappedValueSide'>) {
  return <RouteDirectionRow {...props} wrapLongValue wrappedValueSide={CARD_WRAPPED_VALUE_SIDE} />;
}
