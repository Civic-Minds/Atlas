import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * CIV-4175 guard: every agency whose cards say "We corrected an error…" (an overrideNote or correctionNotices in its config) links its own
 * GitHub issue, so the Learn more panel's Technical details link is never missing for one of them.
 */
describe('corrected-data agencies link their issue (CIV-4175)', () => {
  const dir = join(__dirname, '..', '..', 'config', 'agencies');
  // A config file holds one agency or a list of them.
  const configs = readdirSync(dir).filter(f => f.endsWith('.json'))
    .flatMap(f => [JSON.parse(readFileSync(join(dir, f), 'utf8'))].flat().filter(c => c && typeof c === 'object').map((c: Record<string, any>) => ({ f: `${f}${c.slug ? ` (${c.slug})` : ''}`, c })));
  // The notice shows for an agency's override note or for Atlas's own correction notes (CIV-1639).
  const corrected = configs.filter(({ c }) => (typeof c.overrideNote === 'string' && c.overrideNote.trim()) || (Array.isArray(c.correctionNotices) && c.correctionNotices.length));
  // Ratchet: agencies whose issue isn't filed yet. Remove a name once its config has issueUrl; never add one.
  const PENDING = ['glensfallstransit.json'];
  it('finds the agencies that show the notice', () => { expect(corrected.length).toBeGreaterThan(0); });
  it('lists no pending agency that already has its issue', () => {
    for (const { f, c } of corrected) if (PENDING.some(p => f.startsWith(p))) expect(c.issueUrl ?? c.issueUrls?.[0]).toBeUndefined();
  });
  it.each(corrected.filter(x => !PENDING.some(p => x.f.startsWith(p))).map(x => [x.f, x.c]))('%s has an Atlas issue link', (_f, c) => {
    const url = c.issueUrl ?? c.issueUrls?.[0];
    expect(url).toMatch(/^https:\/\/github\.com\/Civic-Minds\/Atlas\/issues\/\d+$/);
  });
});
