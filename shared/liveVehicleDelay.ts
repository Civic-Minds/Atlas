import GtfsRealtimeBindings from 'gtfs-realtime-bindings';

/** GTFS HH:MM:SS (may exceed 24h) → seconds from service-day midnight. */
export function gtfsTimeToSec(t: string): number {
  const [hh, mm, ss = '0'] = t.split(':');
  return Number(hh) * 3600 + Number(mm) * 60 + Number(ss);
}

/** Local midnight (in `timeZone`) for the calendar day containing `epochSec`. */
export function serviceDayStartEpoch(epochSec: number, timeZone: string): number {
  const date = new Date(epochSec * 1000);
  const local = new Date(date.toLocaleString('en-US', { timeZone }));
  const diffMs = date.getTime() - local.getTime();
  local.setHours(0, 0, 0, 0);
  return Math.floor((local.getTime() + diffMs) / 1000);
}

type StopTimeEvent = { time?: string | number; delay?: string | number } | null | undefined;

function eventEpoch(event: StopTimeEvent): number | null {
  if (event?.time == null) return null;
  const t = Number(event.time);
  return Number.isFinite(t) ? t : null;
}

function eventDelaySec(event: StopTimeEvent): number | null {
  if (event?.delay == null) return null;
  const d = Number(event.delay);
  return Number.isFinite(d) ? d : null;
}

/**
 * CIV-3817 (#2114): a stop's delay of exactly 0 with its time on a whole minute (or no time) repeats the timetable; it
 * is not a measurement. One read of the feeds, 2026-12-02 midday, trips with a vehicle on the road: every zero-delay
 * stop time sat on a whole minute in Burlington (82 of 82) and Kingston (478 of 478), against 1% and 0% of their non-zero
 * delays; 19% in YRT. Taken as real, it made Live say "On time" with no data, against #866 (unknown, never on time).
 * A real prediction of exactly 0 s on a whole minute reads the same and is left out too: unknown, never overstated.
 */
function timetableEcho(event: StopTimeEvent, delay: number): boolean {
  if (delay !== 0) return false;
  const time = eventEpoch(event);
  return time == null || time % 60 === 0;
}

/** Read explicit delay from trip-level or any stop update (feeds like Burlington), skipping timetable echoes. */
export function explicitTripDelaySec(tripUpdate: {
  delay?: string | number;
  stopTimeUpdate?: Array<{ arrival?: StopTimeEvent; departure?: StopTimeEvent }>;
}): number | null {
  if (tripUpdate.delay != null) {
    const d = Number(tripUpdate.delay);
    if (Number.isFinite(d)) return d;
  }
  for (const stu of tripUpdate.stopTimeUpdate ?? []) {
    for (const event of [stu.arrival, stu.departure]) {
      const delay = eventDelaySec(event);
      if (delay != null && !timetableEcho(event, delay)) return delay;
    }
  }
  return null;
}

export function scheduledDelaySec(
  predictedEpoch: number,
  tripId: string,
  stopId: string,
  tripStopTimes: Record<string, Record<string, number>>,
  serviceDayStart: number,
): number | null {
  const schedSec = tripStopTimes[tripId]?.[stopId];
  if (schedSec == null) return null;
  return predictedEpoch - (serviceDayStart + schedSec);
}

function pickStopUpdate(
  tripUpdate: { stopTimeUpdate?: Array<{ stopId?: string; stopSequence?: number; arrival?: StopTimeEvent; departure?: StopTimeEvent }> },
  opts: { stopId?: string; stopSequence?: number },
) {
  const stus = tripUpdate.stopTimeUpdate ?? [];
  if (opts.stopId) {
    const byStop = stus.find(s => String(s.stopId) === String(opts.stopId));
    if (byStop) return byStop;
  }
  if (opts.stopSequence != null) {
    const bySeq = stus.find(s => Number(s.stopSequence) === Number(opts.stopSequence));
    if (bySeq) return bySeq;
  }
  return stus.length > 0 ? stus[stus.length - 1] : null;
}

const { VehicleStopStatus } = GtfsRealtimeBindings.transit_realtime.VehiclePosition;
const IN_TRANSIT_TO = VehicleStopStatus.IN_TRANSIT_TO;

/**
 * #1752: whether a vehicle is between stops. A live feed decodes current_status as its name ("IN_TRANSIT_TO", enums as
 * strings) and a recording stores the number (2); both count. The name comes from the bindings: the hand-typed
 * 'IN_TRANSIT' never matched a decoded feed.
 */
export function isInTransit(currentStatus?: string | number | null): boolean {
  const status = String(currentStatus ?? '');
  return status === String(IN_TRANSIT_TO) || status === VehicleStopStatus[IN_TRANSIT_TO];
}

function predictedEpochForStop(
  stu: { arrival?: StopTimeEvent; departure?: StopTimeEvent },
  currentStatus?: string | number,
): number | null {
  if (isInTransit(currentStatus)) {
    return eventEpoch(stu.departure) ?? eventEpoch(stu.arrival);
  }
  return eventEpoch(stu.arrival) ?? eventEpoch(stu.departure);
}

/** Delay for a trip update when the feed omits `delay` (e.g. TTC) but includes predicted times. */
export function delayFromTripUpdate(
  tripUpdate: {
    trip?: { tripId?: string };
    stopTimeUpdate?: Array<{ stopId?: string; stopSequence?: number; arrival?: StopTimeEvent; departure?: StopTimeEvent }>;
  },
  tripStopTimes: Record<string, Record<string, number>> | undefined,
  serviceDayStart: number,
  opts?: { stopId?: string; stopSequence?: number; currentStatus?: string | number },
): number | null {
  const explicit = explicitTripDelaySec(tripUpdate);
  if (explicit != null) return explicit;

  const tripId = tripUpdate.trip?.tripId;
  if (!tripId || !tripStopTimes) return null;

  const stu = pickStopUpdate(tripUpdate, opts ?? {});
  if (!stu?.stopId) return null;

  const predicted = predictedEpochForStop(stu, opts?.currentStatus);
  if (predicted == null) return null;

  return scheduledDelaySec(predicted, tripId, String(stu.stopId), tripStopTimes, serviceDayStart);
}

export function delayMinFromDelaySec(delaySec: number): number {
  return Math.round(delaySec / 60 * 10) / 10;
}
