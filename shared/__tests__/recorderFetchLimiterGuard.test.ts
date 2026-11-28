import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// #1959 (CIV-3223): the recorder's fetch limiter must belong to one cron run. A module-level count was shared by
// overlapping runs in one isolate, and a run waiting on the other's connections wrote nothing for its minute.
const dir = join(__dirname, '../../workers/gtfs-rt-archiver/src');

describe('recorder fetch limiter guard (#1959)', () => {
  it('nothing counts open fetches at module level outside createFetchLimiter', () => {
    const src = readFileSync(join(dir, 'fetchFeed.ts'), 'utf8').replace(/export function createFetchLimiter[\s\S]*?\n}\n/, '');
    expect(src).not.toMatch(/^(let|const|var) (open|waiting)\b/m);
  });

  it('each scheduled run makes its own limiter and every feed fetch passes it', () => {
    const index = readFileSync(join(dir, 'index.ts'), 'utf8');
    expect(index).toMatch(/async scheduled\([\s\S]*createFetchLimiter\(\)/);
    const calls = index.split('\n').filter(l => l.includes('await fetchFeed('));
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.filter(l => !l.includes('limit: env.fetchLimit'))).toEqual([]);
    const v2 = readFileSync(join(dir, 'v2.ts'), 'utf8').split('\n').filter(l => l.includes('await fetchWithRetry('));
    expect(v2.length).toBeGreaterThan(0);
    expect(v2.filter(l => !l.includes('limit: env.fetchLimit'))).toEqual([]);
  });
});
