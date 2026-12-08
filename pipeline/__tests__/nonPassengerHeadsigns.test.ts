import { describe, expect, it } from 'vitest';
import { uncoveredNonPassengerHeadsigns } from '../filterGtfs';
import type { GtfsData } from '../../types/gtfs';

// CIV-4491: warn when headsigns say a trip carries no passengers and excludeTripHeadsigns doesn't cover them.
const feed = (headsigns: string[]) => ({
  trips: headsigns.map((trip_headsign, i) => ({ trip_id: `t${i}`, route_id: 'r', service_id: 's', trip_headsign })),
}) as unknown as GtfsData;

describe('uncoveredNonPassengerHeadsigns (CIV-4491)', () => {
  it('finds "not in service" and "out of service" in any case and wording around them, most trips first', () => {
    const gtfs = feed(['Out of Service', 'Not In Service', 'Not In Service', 'DROP OFF ONLY - NOT IN SERVICE', 'Downtown']);
    const found = uncoveredNonPassengerHeadsigns(gtfs);
    expect(found[0]).toEqual({ headsign: 'Not In Service', trips: 2 });
    expect(found.map(h => h.headsign).sort()).toEqual(['DROP OFF ONLY - NOT IN SERVICE', 'Not In Service', 'Out of Service']);
  });

  it('a headsign excludeTripHeadsigns lists (whole text, any case) is covered', () => {
    const gtfs = feed(['Not In Service', 'Not In Service', 'Sorry Not In Service']);
    expect(uncoveredNonPassengerHeadsigns(gtfs, ['not in service'])).toEqual([{ headsign: 'Sorry Not In Service', trips: 1 }]);
  });

  it('leaves garage, deadhead and drop-off headsigns alone: real trips carry them (RFTA, NJ Transit, York Region)', () => {
    const gtfs = feed(['Garage/Hunter Creek', '159 FAIRVIEW NJT GARAGE', 'DROP OFF ONLY - EB', 'Deadhead']);
    expect(uncoveredNonPassengerHeadsigns(gtfs)).toEqual([]);
  });
});
