import { describe, it, expect } from 'vitest';
import GtfsRealtimeBindings from 'gtfs-realtime-bindings';
import { FEED_DECODE_OPTIONS } from '../../local-api/live-vehicles';
import {
  delayFromTripUpdate,
  delayMinFromDelaySec,
  explicitTripDelaySec,
  gtfsTimeToSec,
  isInTransit,
  scheduledDelaySec,
  serviceDayStartEpoch,
} from '../liveVehicleDelay';

describe('liveVehicleDelay', () => {
  it('parses GTFS times past midnight', () => {
    expect(gtfsTimeToSec('25:30:00')).toBe(25 * 3600 + 30 * 60);
  });

  it('reads explicit delay fields', () => {
    const tu = {
      stopTimeUpdate: [{ arrival: { delay: 120, time: '1000' } }],
    };
    expect(explicitTripDelaySec(tu)).toBe(120);
  });

  // CIV-3817 (#2114): Burlington and Kingston send delay 0 at the timetable's own whole-minute time for stops they don't
  // predict. That is no measurement: the card must never say "On time" from it.
  it('skips a zero delay that only repeats the timetable, and takes the next real one', () => {
    expect(explicitTripDelaySec({ stopTimeUpdate: [{ arrival: { delay: 0, time: 1_796_230_200 } }, { arrival: { delay: 95, time: 1_796_230_475 } }] })).toBe(95);
  });
  it('a trip whose only delays repeat the timetable has no delay (unknown, not on time)', () => {
    expect(explicitTripDelaySec({ stopTimeUpdate: [{ arrival: { delay: 0, time: 1_796_230_200 } }, { departure: { delay: 0 } }] })).toBeNull();
  });
  it('keeps a zero delay at a time off the whole minute, a real prediction', () => {
    expect(explicitTripDelaySec({ stopTimeUpdate: [{ arrival: { delay: 0, time: 1_796_230_217 } }] })).toBe(0);
  });

  it('infers delay from predicted vs scheduled time', () => {
    const serviceDayStart = 1_700_000_000;
    const stopSec = gtfsTimeToSec('08:30:00');
    const predicted = serviceDayStart + stopSec + 180; // 3 min late
    const tripStopTimes = { trip1: { '5612': stopSec } };

    const delaySec = scheduledDelaySec(predicted, 'trip1', '5612', tripStopTimes, serviceDayStart);
    expect(delaySec).toBe(180);
    expect(delayMinFromDelaySec(delaySec!)).toBe(3);
  });

  it('uses vehicle stop context in trip updates without delay fields', () => {
    const serviceDayStart = 1_700_000_000;
    const stopSec = gtfsTimeToSec('10:15:00');
    const predicted = serviceDayStart + stopSec - 60;
    const tu = {
      trip: { tripId: '1373020' },
      stopTimeUpdate: [
        { stopId: '5612', stopSequence: 20, arrival: { time: String(predicted) } },
      ],
    };
    const tripStopTimes = { '1373020': { '5612': stopSec } };

    const delaySec = delayFromTripUpdate(tu, tripStopTimes, serviceDayStart, {
      stopId: '5612',
      currentStatus: 'INCOMING_AT',
    });
    expect(delaySec).toBe(-60);
    expect(delayMinFromDelaySec(delaySec!)).toBe(-1);
  });

  it('computes service day start in a timezone', () => {
    // 2024-01-15 15:00 UTC → morning in Toronto on same calendar day
    const start = serviceDayStartEpoch(1_705_324_800, 'America/Toronto');
    expect(start).toBeLessThan(1_705_324_800);
    expect(1_705_324_800 - start).toBeGreaterThan(0);
    expect(1_705_324_800 - start).toBeLessThan(24 * 3600);
  });
});

// #1752: a live feed decodes current_status as its name; the in-transit check compared it with 'IN_TRANSIT'.
describe('in-transit status from a decoded feed (#1752)', () => {
  const VehiclePosition = GtfsRealtimeBindings.transit_realtime.VehiclePosition;
  function decodedStatus(currentStatus: number): string {
    const FeedMessage = GtfsRealtimeBindings.transit_realtime.FeedMessage;
    const bytes = FeedMessage.encode(FeedMessage.create({
      header: { gtfsRealtimeVersion: '2.0', timestamp: 900 },
      entity: [{ id: 'v1', vehicle: { vehicle: { id: '4400' }, trip: { tripId: 't1' }, currentStatus } }],
    })).finish();
    return FeedMessage.toObject(FeedMessage.decode(bytes), FEED_DECODE_OPTIONS).entity[0].vehicle.currentStatus;
  }

  it('reads a decoded IN_TRANSIT_TO and the recorder\'s number as in transit, and nothing else', () => {
    expect(isInTransit(decodedStatus(VehiclePosition.VehicleStopStatus.IN_TRANSIT_TO))).toBe(true);
    expect(isInTransit(VehiclePosition.VehicleStopStatus.IN_TRANSIT_TO)).toBe(true);
    for (const other of [VehiclePosition.VehicleStopStatus.INCOMING_AT, VehiclePosition.VehicleStopStatus.STOPPED_AT]) {
      expect(isInTransit(decodedStatus(other))).toBe(false);
      expect(isInTransit(other)).toBe(false);
    }
    expect(isInTransit(undefined)).toBe(false);
  });

  it('times an in-transit vehicle from the stop\'s departure, as the decoded feed says it is moving', () => {
    const serviceDayStart = 1_700_000_000;
    const stopSec = gtfsTimeToSec('10:15:00');
    const tu = {
      trip: { tripId: 't1' },
      stopTimeUpdate: [{ stopId: '5612', arrival: { time: String(serviceDayStart + stopSec + 60) }, departure: { time: String(serviceDayStart + stopSec + 120) } }],
    };
    const delay = (currentStatus: string) => delayFromTripUpdate(tu, { t1: { '5612': stopSec } }, serviceDayStart, { stopId: '5612', currentStatus });
    expect(delay(decodedStatus(VehiclePosition.VehicleStopStatus.IN_TRANSIT_TO))).toBe(120);
    expect(delay(decodedStatus(VehiclePosition.VehicleStopStatus.INCOMING_AT))).toBe(60);
  });
});
