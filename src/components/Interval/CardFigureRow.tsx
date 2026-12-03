import React from 'react';
import RouteDirectionRow from './RouteDirectionRow';

type RowProps = React.ComponentProps<typeof RouteDirectionRow>;

/**
 * Which side a card row's figure goes to when it doesn't fit beside the name. One setting for every card row, so the
 * Shared stretch line and the destination rows can't line up differently again (CIV-3973, Ryan 2026-12-03: "Then refactor").
 * 'end' is the destination rows' side (CIV-3040, Ryan 2026-11-26, pick 1).
 */
export const CARD_WRAPPED_VALUE_SIDE: 'start' | 'end' = 'end';

export default function CardFigureRow(props: Omit<RowProps, 'wrapLongValue' | 'singleLine' | 'wrappedValueSide'>) {
  return <RouteDirectionRow {...props} wrapLongValue wrappedValueSide={CARD_WRAPPED_VALUE_SIDE} />;
}
