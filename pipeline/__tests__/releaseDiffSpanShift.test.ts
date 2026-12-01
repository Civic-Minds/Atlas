/** CIV-3657: span-shift, the release gate's report-only check on a route's weekday first and last trip. */
import { describe, expect, it } from 'vitest';
import { evaluateAgency, SPAN_SHIFT_MINUTES, spanShifts, summarizeArtifact } from '../releaseDiff.js';

const TODAY = '20261201';

/** One weekday route line per [routeId, directionId, first, last] (minutes after midnight). */
function artifact(lines: Array<[string, number, number, number]>, day = 'Weekday'): string {
  return JSON.stringify({
    atlasSchemaVersion: 2,
    features: lines.map(([routeId, directionId, first, last], i) => ({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: [[-79.4 + i * 0.01, 43.7], [-79.4 + i * 0.01, 43.8]] },
      properties: { routeId, directionId, day, headway: 15, tier: '15', routeType: 3, tripStartFirst: first, tripStartLast: last },
    })),
  });
}

const live = summarizeArtifact(artifact([['97', 0, 311, 1125], ['97', 1, 320, 1130], ['5', 0, 360, 1320]]), null);

describe('span-shift (CIV-3657)', () => {
  it('lists a route whose weekday first trip starts an hour later, with the times, as a yellow flag', () => {
    const next = summarizeArtifact(artifact([['97', 0, 311 + SPAN_SHIFT_MINUTES, 1125], ['97', 1, 320, 1130], ['5', 0, 360, 1320]]), null);
    expect(spanShifts(live, next)).toEqual(['97 dir 0 first 5:11 -> 6:11']);
    const flags = evaluateAgency({ slug: 'ttc', live, next }, [], TODAY).filter(f => f.flag === 'span-shift');
    expect(flags).toEqual([expect.objectContaining({ level: 'yellow', message: expect.stringContaining('97 dir 0 first 5:11 -> 6:11') })]);
  });

  it('names a last trip cut back past midnight in GTFS clock terms', () => {
    const next = summarizeArtifact(artifact([['97', 0, 311, 1125], ['97', 1, 320, 1130], ['5', 0, 360, 1320 + 90]]), null);
    expect(spanShifts(live, next)).toEqual(['5 dir 0 last 22:00 -> 23:30']);
  });

  it('stays quiet under the threshold and when nothing moved', () => {
    const next = summarizeArtifact(artifact([['97', 0, 311 + SPAN_SHIFT_MINUTES - 1, 1125 - 30], ['97', 1, 320, 1130], ['5', 0, 360, 1320]]), null);
    expect(spanShifts(live, next)).toEqual([]);
    expect(evaluateAgency({ slug: 'ttc', live, next: live }, [], TODAY).filter(f => f.flag === 'span-shift')).toEqual([]);
  });

  it('reads weekday lines only, and a route/direction only one side has is left to the other checks', () => {
    const next = summarizeArtifact(artifact([['97', 0, 311, 1125], ['97', 1, 320, 1130], ['5', 0, 360, 1320], ['300', 0, 60, 300]]), null);
    expect(spanShifts(live, next)).toEqual([]);
    const saturday = summarizeArtifact(artifact([['97', 0, 600, 700]], 'Saturday'), null);
    expect(saturday.weekdaySpans).toEqual({});
  });

  it('skips summaries built before span-shift existed', () => {
    const { weekdaySpans: _drop, ...old } = live;
    expect(spanShifts(old, live)).toEqual([]);
  });
});
