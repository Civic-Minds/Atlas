import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isPlaceholderFeedEnd, stampFeedMeta, stampNoFeedEnd, stampReplacedTimetable, type FeedMetaFields } from '../refreshMeta';

// CIV-4140 (#2183): a feed_info end like Dutchess's 20501001 wins over its calendar (#875), so the CIV-3115 rule never
// flags it and the MCP showed "valid through 2050-10-01". noFeedEndFor flags it by hand and keeps the flag through
// refreshes while the recorded expiry is still that date.
const TODAY = '2026-12-04';
const handFlagged = (): FeedMetaFields => ({ lastFeedExpiry: '20501001', noFeedEnd: true, noFeedEndFor: '20501001' } as FeedMetaFields);

describe('hand-set no end date (CIV-4140)', () => {
  it('an unchanged feed keeps the hand-set flag, though the rule alone would clear it', () => {
    expect(isPlaceholderFeedEnd('20501001', '20501001', TODAY)).toBe(false);
    const agency = handFlagged();
    expect(stampNoFeedEnd(agency, isPlaceholderFeedEnd('20501001', '20501001', TODAY))).toBe(false);
    expect(agency.noFeedEnd).toBe(true);
  });

  it('the same feed processed again keeps it', () => {
    const agency = handFlagged();
    stampFeedMeta(agency, { feedExpiry: '20501001', feedVersion: null, peekedExpiry: '20501001', peekedVersion: null, todayYmd: TODAY });
    expect(agency.lastFeedExpiry).toBe('20501001');
    expect(agency.noFeedEnd).toBe(true);
  });

  it('a new feed with a real end goes back to the rule', () => {
    const agency = handFlagged();
    stampFeedMeta(agency, { feedExpiry: '20270601', feedVersion: null, peekedExpiry: '20270601', peekedVersion: null, todayYmd: TODAY });
    expect(agency.lastFeedExpiry).toBe('20270601');
    expect(agency.noFeedEnd).toBeUndefined();
  });

  it('a timetable replaced by a newer, ended feed reads as ended (CIV-3926)', () => {
    const agency = { ...handFlagged(), lastFeedStart: '20180101' } as FeedMetaFields;
    expect(stampReplacedTimetable(agency, { candidateExpiry: '20261031', candidateStart: '20261001' })).toBe(true);
    expect(agency.noFeedEnd).toBeUndefined();
  });

  it('an agency config whose hand-set date is still its recorded expiry carries the flag', () => {
    const dir = join(__dirname, '../../config/agencies');
    const current = readdirSync(dir).filter(f => f.endsWith('.json'))
      .map(f => JSON.parse(readFileSync(join(dir, f), 'utf8')) as FeedMetaFields & { slug: string })
      .filter(a => a.noFeedEndFor != null && a.noFeedEndFor === a.lastFeedExpiry);
    for (const a of current) expect([a.slug, a.noFeedEnd]).toEqual([a.slug, true]);
  });
});
