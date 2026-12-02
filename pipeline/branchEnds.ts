/**
 * #1719 (CIV-2889): a hand-checked branch end for one agency's route, where the row's stop list (stopOrder, all-day stops
 * only) stops short of where its trips really end. TTC 501 toward Long Branch: its Humber–Long Branch stops run only at
 * night, so the list ends at Humber Loop and Atlas Studio folded the branch into "Humber".
 *
 * An agency override, not a rule for every agency (FIXING_PIPELINE_ISSUES.md): attempts at a general rule moved hundreds of
 * other ends. Each entry applies only while the row's list still ends at `from`, so it switches itself off when the feed
 * changes. The drawn stops and the map don't change; only the MCP's branch list reads `endStopId`.
 */
export interface BranchEndOverride {
  /** Route short name. */
  route: string;
  /** The row's headsign, exactly as published. */
  headsign: string;
  /** The stop the row's stop list ends at today. */
  from: string;
  /** The stop its trips really end at (checked against the agency's GTFS). */
  to: string;
}

/** The end stop to publish for a row, or undefined where no override applies. */
export function branchEndOverride(
  overrides: readonly BranchEndOverride[] | undefined,
  row: { routeShortName?: unknown; headsign?: unknown },
  stopOrder: readonly string[],
): string | undefined {
  if (!overrides?.length || stopOrder.length === 0) return undefined;
  const last = stopOrder[stopOrder.length - 1];
  const hit = overrides.find(o => o.route === String(row.routeShortName ?? '') && o.headsign === String(row.headsign ?? '') && o.from === last);
  return hit && hit.to !== last ? hit.to : undefined;
}
