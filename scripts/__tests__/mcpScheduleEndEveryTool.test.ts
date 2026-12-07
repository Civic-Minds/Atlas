/**
 * #2246 (CIV-4384): every Atlas Studio answer about an agency gives its schedule's end date (scheduleValidThrough, from
 * validThrough). Reads each tool's handler source; a tool that answers about no one agency's schedule is listed below
 * with why.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TOOLS } from '../mcp/toolDefs';

const DIR = join(import.meta.dirname, '../mcp');
const SOURCES = readdirSync(DIR).filter(f => f === 'tools.ts' || /^[a-zA-Z]+Tools\.ts$/.test(f)).map(f => readFileSync(join(DIR, f), 'utf8'));

/** Tools whose answers carry no one agency's schedule end date, and why. */
const NO_SCHEDULE: Record<string, string> = {
  explain_method: 'explains Atlas\'s terms and methods; no agency',
};
/**
 * Tools that should give it and don't yet (#2246 follow-up). The list must stay exact: a tool that gains the date fails
 * here until it is taken off, so the list only shrinks.
 */
const NOT_YET = ['frequent_coverage', 'network_now', 'on_demand_zones', 'route_bunching', 'route_now', 'route_reliability', 'stop_now'];

const givesEnd = (block: string | null) => block != null && /validThrough\(|scheduleValidThrough|scheduleEnds/.test(block);

function handlerBlock(name: string): string | null {
  for (const src of SOURCES) {
    const at = src.search(new RegExp(`^\\s+${name}: (?:async )?\\(`, 'm'));
    if (at < 0) continue;
    const rest = src.slice(at + 1);
    const next = rest.search(/^\s{2}[a-z_]+: (?:async )?\(/m);
    return next < 0 ? rest : rest.slice(0, next);
  }
  return null;
}

describe('every tool gives the schedule end date (#2246)', () => {
  for (const { name } of TOOLS) {
    if (NO_SCHEDULE[name] || NOT_YET.includes(name)) continue;
    it(name, () => {
      const block = handlerBlock(name);
      expect(block, `no handler found for ${name}`).not.toBeNull();
      expect(givesEnd(block), `${name} answers give no schedule end date`).toBe(true);
    });
  }
  it('the not-yet list is exact: each found, none giving the date', () => {
    for (const name of NOT_YET) {
      const block = handlerBlock(name);
      expect(block, `no handler found for ${name}`).not.toBeNull();
      expect(givesEnd(block), `${name} now gives the date: take it off NOT_YET`).toBe(false);
    }
  });
});
