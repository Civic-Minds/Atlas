/**
 * Atlas Studio's words, in one place (CIV-1801), as Live's are in liveWording.ts: the map page (STUDIO_MAP_TEXT), the
 * schedule changes (STUDIO_CHANGES_TEXT) and the buses needed (STUDIO_VEHICLES_TEXT). Every string is Ryan's
 * word-for-word OK or waiting on it; the CIV-1774 style guard keeps labels out of the components.
 */
import { noDataText } from './noDataText';
import { joinList, plural } from './overflowText';
import { countText } from './numberText';
import { devPlaceholder } from './devPlaceholder';
import { PAGE_NAMES } from './pageNames';
import { vehiclesWord } from './modeVehicles';
import { agencyInSentence } from './agencyArticle';

/** "Routes": the route list's heading on the map page and the group's routes row under Buses Needed. */
const ROUTES = 'Routes';

/** The page menu's entries (CIV-1828): Live (Ryan and Strategy, 2026-11-17), and Fleet, a placeholder name (Ryan, 2026-11-17). */
export const STUDIO_PAGE_NAMES = { live: 'Live', fleet: 'Fleet', schedules: PAGE_NAMES.studioSchedules } as const;

/**
 * A Studio page with no data for the chosen agency (CIV-2054, Ryan's wording for Live): "No Live data for Guelph Transit yet.",
 * then "Live has:" over the agencies it does have. Fleet and Schedules read the same way with their own page name.
 */
export const studioNoPageDataText = (page: string, agency: string) => `No ${page} data for ${agencyInSentence(agency)} yet.`;
export const studioPageHasText = (page: string) => `${page} has:`;

export const STUDIO_MAP_TEXT = {
  route: 'Route',
  allRoutes: 'All routes',
  routes: ROUTES,
  keyTitle: 'Frequency change',
  more: 'More often',
  less: 'Less often',
  same: 'No change',
  none: 'No frequency',
  dashed: 'Dashed: before the change',
} as const;

export const STUDIO_CHANGES_TEXT = {
  intro: (agency: string, day: string, before: string, after: string) => `How the ${agency} ${day} schedule changed between ${before} and ${after}.`,
  // CIV-2058 (Ryan, 2026-11-21: "If there's no earlier fall file, say on the page which two seasons are being compared"; the
  // manager, 2026-11-27: his words settle it; no colon, per his 2026-11-27 "I don't like the use of the : though", CIV-3115).
  seasons: (before: string, after: string) => `This compares a ${before} schedule with a ${after} one, because there’s no earlier ${after} schedule file.`,
  leftOut: (days: string, newer: boolean) => `${days} aren’t compared: the ${newer ? 'newer' : 'older'} schedule file’s calendar leaves out many of their trips.`,
  // The change list's group labels are map panel labels, so sentence case (docs/style/VISUAL.md Case; CIV-1922).
  frequencyTitle: 'Frequency or trips changed',
  hoursTitle: 'First or last trip or trip time changed',
  addedTitle: (n: number) => plural(n, 'Route added', 'Routes added'),
  removedTitle: (n: number) => plural(n, 'Route removed', 'Routes removed'),
  smallTitle: 'Small changes',
  smallIntro: 'Frequency or trip time moved by less than 5 min, first or last trip by less than 15 min, or trips by 1 or 2.',
  // Ryan (CIV-1806): "25 other routes didn't change", the agency's own count.
  unchangedCount: (n: number) => `${n} other ${plural(n, 'route')} didn’t change`,
  before: 'Before',
  after: 'After',
  trips: 'Trips',
  firstTrip: 'First trip',
  lastTrip: 'Last trip',
  tripTime: 'Trip time',
  noData: noDataText('this agency'),
  /** The page has no data for the agency Studio is on: "No data for TTC yet." */
  noDataFor: noDataText,
  noDay: 'These two schedules couldn’t be compared.',
} as const;

/**
 * CIV-2182 proposals, PENDING RYAN'S OK (review page /_review/studio-redesign/): Fleet's change column, and the Schedules
 * list's heading for routes whose change is at another time of day.
 */
/**
 * Fleet's vehicles with no trip, and how many of them are parked at a garage (CIV-2990's count; CIV-3180, #1940: Ryan,
 * 2026-11-28, "first line X not on trip then below it X at garage", number first on two lines): "294 not on a trip", then
 * "230 at garages"; the first line alone where none are at a garage.
 */
export const notOnTripLines = (noTrip: number, atGarage?: number): string[] =>
  [`${countText(noTrip)} not on a trip`, ...(atGarage ? [`${countText(atGarage)} at garages`] : [])];

/** Fleet's chart line for a time of day, "Midday: 1,790 buses" (CIV-2182; CIV-2973 moved it here, unchanged). */
export const fleetPeriodCountText = (periodLabel: string, count: number, word: string) => `${periodLabel}: ${countText(count)} ${word}`;

export const STUDIO_REDESIGN_TEXT = {
  /** Schedules "summary" design: one count per kind of change at the time of day, each opening its routes. */
  summary: { more: (n: number) => `${n} more often`, less: (n: number) => `${n} less often`, added: (n: number) => `${n} added`, removed: (n: number) => `${n} removed` },
  /** The bar's accessible name. */
  summaryLabel: 'Routes by change',
  /** Fleet "now" design (Ryan: "how many vehcles operating right now how many needed for scheduled service at now or x hour"). */
  scheduledNow: 'Scheduled now',
  /** Fleet "now" design: the sparkline of the vehicles the schedule needs in each time of day. */
  scheduledByPeriod: 'Scheduled, by time of day',
  /** Fleet's short caption in place of its intro sentence, "194 routes" (no date: Ryan, 2026-11-25, CIV-2182). */
  fleetCaption: (routes: number) => `${countText(routes)} ${plural(routes, 'route')}`,
  /** The way back from one kind's routes to the summary. */
  allChanges: 'All changes',
} as const;

/** "Midday" → "midday" in a sentence; "AM peak" keeps its capitals. */
const periodInText = (label: string) => (/^\p{Lu}\p{Ll}/u.test(label) ? label[0].toLowerCase() + label.slice(1) : label);

/**
 * CIV-3175 mock-up, PENDING RYAN'S OK (Ryan, 2026-11-28: "I think we hsould group the routes into improved reduced etc then
 * for each rotue in the actual route details say the period that hanged"): Schedules' groups at the time of day, improved
 * (more often, or service added then) and reduced (less often, or service removed then), and each route's change named on
 * its row. Three candidate wordings for the rows, switched in development with ?mockRegroup=1|2|3.
 */
export type RegroupChange = 'more' | 'less' | 'started' | 'stopped';
export const REGROUP_GROUP_TEXT = { improved: (n: number) => `${n} improved`, reduced: (n: number) => `${n} reduced` } as const;
export const REGROUP_ROW_MOCK_TEXT: Record<1 | 2 | 3, (change: RegroupChange, period: string) => string> = {
  1: (c, p) => ({ more: `More often at ${periodInText(p)}`, less: `Less often at ${periodInText(p)}`, started: `${p} service added`, stopped: `${p} service removed` })[c],
  2: (c, p) => `${p}: ${({ more: 'more often', less: 'less often', started: 'service added', stopped: 'service removed' })[c]}`,
  3: (c, p) => ({ more: `More often at ${periodInText(p)}`, less: `Less often at ${periodInText(p)}`, started: `Added at ${periodInText(p)}`, stopped: `Removed at ${periodInText(p)}` })[c],
};
export type RegroupMock = keyof typeof REGROUP_ROW_MOCK_TEXT;

/** "Trains Needed", "Buses Needed" (the page's name), "Vehicles Needed" when modes mix (CIV-2002: Ryan, "This is a train line so why does it say buses"). */
export function vehiclesNeededTitle(modes: readonly number[] | undefined): string {
  const word = vehiclesWord(modes);
  return word === 'buses' ? PAGE_NAMES.studioVehicles : `${word.replace(/\b\p{Ll}/gu, c => c.toUpperCase())} Needed`;
}

/** Fleet's network view heading in sentence case: "Vehicles needed" (CIV-3056: Ryan, 2026-11-26, picked 1 on #1745). The route view keeps `vehiclesNeededTitle`. */
export const fleetNetworkTitle = (modes: readonly number[] | undefined) => `${vehiclesWord(modes).replace(/^\p{Ll}/u, c => c.toUpperCase())} needed`;

/**
 * Fleet's network table (CIV-2002: Ryan, "is this network-wide?"): the schedule's own row is "As scheduled". CIV-2198:
 * its "If every route ran" rows are gone (Ryan doesn't want them).
 */
export const fleetNetworkText = (modes: readonly number[] | undefined) => {
  const word = vehiclesWord(modes);
  // CIV-2056 (Ryan, 2026-11-21: "1" to adding "In service now" next to "As scheduled", Live cities only).
  // CIV-2939 (Ryan, 2026-11-25: "1", a quieter row for vehicles reporting a position with no trip; no note).
  return { asScheduled: 'As scheduled', inServiceNow: 'In service now', notOnTrip: 'Not on a trip', count: word.charAt(0).toUpperCase() + word.slice(1) };
};

/** A time of day with no service: "No trains at this time of day." (CIV-2002: by mode, as the rest of Fleet). */
export const noServiceText = (modes: readonly number[] | undefined) => `No ${vehiclesWord(modes)} at this time of day.`;

export const STUDIO_VEHICLES_TEXT = {
  routes: ROUTES,
  needed: 'Needed',
  running: 'Running time, all directions and branches',
  layover: 'Layover',
} as const;

/** A route's two end stops, "Downtown – Cambrai" (the Route row of the open route's table). Ryan's OK as is (CIV-1834, 2026-11-21: "1"). */
export const routeEndsText = (ends: readonly [string, string]) => `${ends[0]} – ${ends[1]}`;
/** Why the figures cover more than the open route: "12, 31, 601 and 602 share buses. These numbers cover all 4." Ryan's pick (CIV-1834, 2026-11-21: "1"), exact. */
export const groupSharesText = (routes: readonly string[], modes?: readonly number[]) => `${joinList([...routes])} share ${vehiclesWord(modes)}. These numbers cover all ${routes.length}.`;
/** The buses section's title with the newer schedule's date: "Buses Needed · Sep 17" ("Trains Needed" on a train line, CIV-2002). */
export const vehiclesTitleText = (date: string, modes?: readonly number[]) => devPlaceholder(`${vehiclesNeededTitle(modes)} · ${date}`);
