/**
 * CIV-4450 (TransLink 321 only, agency config rowPrefersRunningPattern): mark the listed routes' features so a card row two
 * patterns share goes to the one with trips in the period before the one that draws more stops (#2086). Listed routes only:
 * every TransLink route changed 46 rows on 13 routes, every agency 304 rows on 15 of 19 checked.
 */
export function markRowPrefersRunningPattern(
  features: Array<{ properties: unknown }>,
  routes: readonly string[] | undefined,
): void {
  if (!routes?.length) return;
  const listed = new Set(routes);
  for (const feature of features) {
    const props = feature.properties as Record<string, unknown>;
    if (listed.has(String(props.routeShortName ?? ''))) props.rowPrefersRunningPattern = true;
  }
}
