import { PUBLIC_TIER_MAXES } from '../../shared/rules/frequency';

/**
 * Higher priority draws later, keeping the most frequent lines visible at overlaps. One step per map tier
 * (PUBLIC_TIER_MAXES), fastest highest; Infrequent and no service draw at the bottom (CIV-4006).
 */
export function buildRouteSortKeyExpression(headwayExpr: unknown): unknown[] {
  return ['case',
    ...PUBLIC_TIER_MAXES.flatMap((max, i) => [['<=', headwayExpr, max], PUBLIC_TIER_MAXES.length - i]),
    0,
  ];
}
