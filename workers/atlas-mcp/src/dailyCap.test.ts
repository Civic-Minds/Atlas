import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dailyCapFor } from './dailyCap';

describe('daily call cap per link', () => {
  const env = { DAILY_CALL_CAP: '300' };
  it('gives a link its own cap where it has one and everyone else the shared one', () => {
    expect(dailyCapFor(2000, env)).toBe(2000);
    expect(dailyCapFor(null, env)).toBe(300);
    expect(dailyCapFor(undefined, env)).toBe(300);
    expect(dailyCapFor(0, env)).toBe(300);
  });
  it('keeps the shared cap in both deploy configs and reads each link\'s own from its record', () => {
    for (const f of ['wrangler.jsonc', 'wrangler.pilot-test.jsonc']) {
      const text = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
      expect(text).toMatch(/"DAILY_CALL_CAP": "300"/);
      expect(text).not.toMatch(/TESTER_DAILY_CAPS/);
    }
    expect(readFileSync(new URL('./index.ts', import.meta.url), 'utf8')).toContain('dailyCapFor(tester.dailyCap, env)');
  });
});
