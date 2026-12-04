import { describe, expect, it } from 'vitest';
import { buildRouteSortKeyExpression } from '../routeSort';
import { PUBLIC_TIER_MAXES } from '../../../shared/rules/frequency';

describe('buildRouteSortKeyExpression', () => {
  it('gives each map tier its own draw priority, more frequent on top (CIV-4006)', () => {
    const expr = buildRouteSortKeyExpression(['get', 'headway']);
    expect(expr[0]).toBe('case');
    expect(expr[expr.length - 1]).toBe(0);
    const steps = expr.slice(1, -1);
    expect(steps).toHaveLength(PUBLIC_TIER_MAXES.length * 2);
    PUBLIC_TIER_MAXES.forEach((max, i) => {
      expect(steps[i * 2]).toEqual(['<=', ['get', 'headway'], max]);
      expect(steps[i * 2 + 1]).toBe(PUBLIC_TIER_MAXES.length - i);
    });
  });
});
