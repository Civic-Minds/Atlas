/**
 * CIV-3971: the agencies each data check found, kept as a hidden line in the "Data check report" issue, so the next report
 * can name the agencies that are new since it rather than everything again.
 */
const MARKER = /<!-- data-check-agencies (\{.*?\}) -->/;

/** The hidden line recording each check's agencies. */
export function agencyMarker(agencies: Record<string, string[]>): string {
  return `<!-- data-check-agencies ${JSON.stringify(agencies)} -->`;
}

/** Each check's agencies, as a report's hidden line records them; {} when there is none. */
export function reportAgencies(markdown: string): Record<string, string[]> {
  const m = MARKER.exec(markdown);
  try { return m ? JSON.parse(m[1]) : {}; } catch { return {}; }
}

/** Agencies each check finds now that the previous report didn't list for that check. */
export function newAgencies(now: Record<string, string[]>, before: Record<string, string[]>): Record<string, string[]> {
  return Object.fromEntries(Object.entries(now)
    .map(([id, agencies]) => [id, agencies.filter(a => !(before[id] ?? []).includes(a))] as const)
    .filter(([, agencies]) => agencies.length > 0));
}
