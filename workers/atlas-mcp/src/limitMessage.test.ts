import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { freeingCallOffset, freesUpAt, isRef, limitText, refOf, requestMoreUrl, retryAfterSeconds, utcTimeText, waitText } from './limitMessage';

describe('the limit answer (CIV-4354)', () => {
  const now = new Date('2026-12-06T10:40:00Z');

  it('finds the counted call whose ageing out brings the count under the cap', () => {
    expect(freeingCallOffset(300, 300)).toBe(0); // the oldest
    expect(freeingCallOffset(305, 300)).toBe(5); // a lowered cap: six must go
    expect(freeingCallOffset(10, 300)).toBe(0);
    expect(freesUpAt('2026-12-05T15:40:00.000Z').toISOString()).toBe('2026-12-06T15:40:00.000Z');
  });

  it('says when, in UTC with the zone named, and how long that is', () => {
    expect(utcTimeText(new Date('2026-12-06T15:40:00Z'))).toBe('3:40 PM UTC on Sunday, December 6');
    expect(waitText(5 * 3_600_000)).toBe('in about 5 hours');
    expect(waitText(80 * 60_000)).toBe('in about an hour');
    expect(waitText(20 * 60_000)).toBe('in about 20 minutes');
    expect(waitText(10_000)).toBe('in about a minute');
    expect(waitText(-5)).toBe('in about a minute');
  });

  it('gives the time, the cap and the form link in one answer', () => {
    const text = limitText(300, new Date('2026-12-06T15:40:00Z'), 'https://mcp.transitatlas.fyi/more/0123456789abcdef', now);
    expect(text).toBe("You've hit your limit for Atlas Studio until 3:40 PM UTC on Sunday, December 6 (in about 5 hours). Each link gets 300 calls in any 24 hours. Need more? Ask for a higher limit here: https://mcp.transitatlas.fyi/more/0123456789abcdef");
    expect(limitText(5000, null, 'u', now)).toContain('limit for Atlas Studio for now. Each link gets 5,000 calls');
    expect(limitText(1, null, 'u', now)).toContain('Each link gets 1 call in any 24 hours');
  });

  it('tells clients when to retry', () => {
    expect(retryAfterSeconds(new Date('2026-12-06T15:40:00Z'), now)).toBe(String(5 * 3600));
    expect(retryAfterSeconds(new Date('2026-12-06T10:40:10Z'), now)).toBe('60');
    expect(retryAfterSeconds(null, now)).toBe('3600');
  });

  it('links the form by a reference, never the token', () => {
    const hash = 'ab'.repeat(32);
    expect(refOf(hash)).toBe('abababababababab');
    expect(isRef(refOf(hash))).toBe(true);
    expect(isRef('abc')).toBe(false);
    expect(isRef('ABABABABABABABAB')).toBe(false);
    expect(requestMoreUrl('abababababababab')).toBe('https://mcp.transitatlas.fyi/more/abababababababab');
    const index = readFileSync(new URL('./index.ts', import.meta.url), 'utf8');
    expect(index).toContain('requestMoreUrl(tester.ref)');
    expect(index).toContain('ref: refOf(hash)');
  });
});
