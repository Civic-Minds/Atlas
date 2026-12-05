/**
 * Calls a day per link: the link's own cap (testers.daily_cap, set on the MCP page), or DAILY_CALL_CAP for everyone else.
 * CIV-4222 (Ryan, 2026-12-05: "I don't think any links should be hardcoded right"): this replaces the old
 * name-to-cap list in the deploy config (Ryan, via MCP Breaker, 2026-11-22: the internal testing link gets about 2,000).
 */
export interface CapEnv { DAILY_CALL_CAP: string }

export function dailyCapFor(own: number | null | undefined, env: CapEnv): number {
  const mine = Number(own);
  return own != null && Number.isFinite(mine) && mine > 0 ? mine : Number(env.DAILY_CALL_CAP);
}
