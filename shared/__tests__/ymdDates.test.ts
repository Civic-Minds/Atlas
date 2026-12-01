import { afterEach, describe, expect, it } from 'vitest';
import { addDaysYmd } from '../ymdDates';
import { addDaysYmd as serviceDatesAddDaysYmd } from '../../pipeline/serviceDates';

// CIV-3681: the copies this one replaced, word for word (pipeline/serviceDates.ts and pipeline/transit-calendar.ts),
// so the table below proves the shared helper gives what each gave.
const serviceDatesCopy = (ymd: string, days: number): string => {
  const d = new Date(Number(ymd.slice(0, 4)), Number(ymd.slice(4, 6)) - 1, Number(ymd.slice(6, 8)));
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
  return `${r.getFullYear()}${String(r.getMonth() + 1).padStart(2, '0')}${String(r.getDate()).padStart(2, '0')}`;
};
const transitCalendarCopy = (ymd: string, days: number): string => {
  const d = new Date(parseInt(ymd.substring(0, 4)), parseInt(ymd.substring(4, 6)) - 1, parseInt(ymd.substring(6, 8)));
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
  return `${r.getFullYear()}${String(r.getMonth() + 1).padStart(2, '0')}${String(r.getDate()).padStart(2, '0')}`;
};

// Month and year ends, leap days (2024, 2028; 2100 is not one), DST changes, a day a zone skipped (Apia, 2011-12-30).
const DATES = ['20241231', '20250101', '20240228', '20240229', '20240301', '20250228', '20250301', '20280229', '21000228',
  '20260308', '20261101', '20260331', '20261025', '20111229', '20111230', '20111231', '20270630', '20271231'];
const OFFSETS = [-400, -366, -365, -31, -7, -1, 0, 1, 2, 3, 7, 28, 30, 31, 365, 366, 400];
// The pipeline's zone first (pipeline/pipelineTimeZone.ts), then zones with DST at midnight, half hours and a skipped day.
const ZONES = ['America/Toronto', 'UTC', 'America/Sao_Paulo', 'America/Santiago', 'Asia/Kolkata', 'Australia/Lord_Howe', 'Pacific/Apia'];

describe('addDaysYmd, one shared copy (CIV-3681)', () => {
  const tz = process.env.TZ;
  afterEach(() => { process.env.TZ = tz; });

  it('gives what both old copies gave, over month and year ends, leap days and time zones', () => {
    let cases = 0;
    for (const zone of ZONES) {
      process.env.TZ = zone;
      for (const ymd of DATES) for (const days of OFFSETS) {
        const now = addDaysYmd(ymd, days);
        expect(now, `${zone} ${ymd} ${days}`).toBe(serviceDatesCopy(ymd, days));
        expect(now, `${zone} ${ymd} ${days}`).toBe(transitCalendarCopy(ymd, days));
        cases++;
      }
    }
    expect(cases).toBe(ZONES.length * DATES.length * OFFSETS.length);
  });

  it('is the one serviceDates re-exports', () => {
    expect(serviceDatesAddDaysYmd).toBe(addDaysYmd);
  });

  it('reads the calendar plainly in the pipeline\'s zone', () => {
    process.env.TZ = 'America/Toronto';
    expect(addDaysYmd('20240228', 1)).toBe('20240229');
    expect(addDaysYmd('20241231', 1)).toBe('20250101');
    expect(addDaysYmd('20250301', -1)).toBe('20250228');
    expect(addDaysYmd('20261101', 1)).toBe('20261102');
  });
});
