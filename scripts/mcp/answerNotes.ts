/**
 * CIV-4524: the Atlas Studio MCP's answer notes (the note, ...Note and howToRead fields its tools return), in one place,
 * as the site's words are in shared/noticeCopy (MCP-only, so it lives beside the tools). Every string is word for word what the tools sent before the move: a
 * wording change is a visible change and needs Ryan. The guard in scripts/mcp/answerNotesGuard.test.ts keeps new
 * notes from being typed inline in scripts/mcp.
 */
import { headwayEveryList, headwayOrBetter } from '../../shared/headwayText';
import { STUDIO_TARGETS } from '../../shared/studioVehicles';

interface NamedRoute { name: string; mode: string }

const routeAndMode = (r: NamedRoute) => `${r.name} (${r.mode.toLowerCase()})`;

export const MCP_ANSWER_NOTES = {
  // find_route
  findRoute: 'Call the other tools with the agency and route exactly as listed here. When more than one could be meant, ask which.',

  // route_frequency
  branches: 'Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a "via" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin.',
  alsoNamed: (asked: unknown, others: readonly NamedRoute[], answer: NamedRoute) =>
    `"${asked}" also names ${others.map(routeAndMode).join(', ')}. This answer is ${routeAndMode(answer)}; say so, name the other, and offer it.`,
  sameName: (agency: string) => `Other ${agency} routes with the same name, often a night or express version on the same street. A rider on this street can use them too; combined_frequency between two stops counts them together.`,

  // routes_at_frequency
  shownSlower: (minutes: number) => `Not counted as ${headwayOrBetter(minutes)}: the map's every-${minutes} filter keeps these routes, but their route list shows "Irregular" or nothing that often. If you name them, give what "shown" says.`,
  noneMeeting: (minutes: number) => `No route meets ${headwayOrBetter(minutes)} in this part of the day. Say so, then give the most frequent route running (mostFrequentRunning) and how many routes run at all (routesRunningInPeriod of routesOnDay).`,
  leftOutByRule: (minutes: number) => `These routes' typical wait is ${headwayOrBetter(minutes)}, but some of their waits in this part of the day run longer, so the map's every-${minutes} filter leaves them out. Name them when you answer.`,

  // compare_agencies
  vs: 'Each agency\'s vs block is the same count on the vs day and part of the day; change is its routesMeeting minus the first.',
  sameAgency: (names: readonly string[], agency: string) => `${names.map(n => `"${n}"`).join(' and ')} are the same agency (${agency}), shown once.`,

  // service_amounts (CIV-4446: inService is interim wording; Editorial's one line replaces it)
  serviceAmountsNotBuilt: (agency: string) => `Atlas has not built service amounts for ${agency} yet: they come with its next schedule rebuild.`,
  inService: 'Trip-hours count scheduled time in service only. An agency\'s published revenue hours also include layover at the ends of the line, so they run higher; Atlas has no figure for layover or trips to and from the garage.',
  total: 'The agency total is the sum of the routes listed here; its span runs from the earliest first trip to the latest last trip.',
  notCounted: 'These routes are on the map that day but have no trips in Atlas\'s timetable, so they are not in the total.',
  km: 'tripsWithoutKm are trips with no shape to measure; their km is not in the figure.',

  // buses_needed
  nowDay: (day: string) => `It's ${day} there now, but buses-needed figures are for a weekday.`,
  olderSchedule: (feed: string) => `These figures come from an older schedule file (${feed}) than the newest one on this Mac.`,
  targets: `Atlas Studio works buses out only for ${headwayEveryList(STUDIO_TARGETS, 'comma')} minutes. For any other frequency, say Atlas has no figure; don't work one out yourself.`,
  // CIV-4418 round 1 (B6): an assistant added Kingston's routes one by one and called the sum Atlas's.
  busesHowToRead: "'scheduledNow' is buses on these routes at the middle of the period; 'neededAtCurrentFrequency' is buses needed at each pattern's own frequency (running time plus layover, divided by the minutes between buses, rounded up once for the group). Where branches share a middle section, a target is for that middle, and its trips go to the branches in their current shares ('WithBranchesEven' splits them evenly). Trips to and from the garage are not in schedules and not counted. 'runningMinutesAllPatterns' and 'layoverMinutesAllPatterns' add up every direction and branch of the group (short turns left out), so they are not one round trip: never divide them by a frequency to check or replace a count. Atlas gives no total across groups: asked to add them up, count each group once (routes listed together in routesSharingBuses share the same buses, so never add them route by route) and say the total is your sum, not an Atlas figure.",

  // routes_near
  noPlaceMatch: 'No stop name matches every part of that place. Try a station or a street name as the stops are named.',

  // stop_frequency
  giveStop: 'Give a stop name or corner (stop), or one stop\'s ID (stop_id).',
  stopIdNotFound: (agency: string, stopId: string | null) => `${agency} has no stop with ID ${stopId}. Ask by the stop's name instead.`,
  severalStops: 'Several stops match. Ask which one is meant, or call again with one of these names exactly.',
  noStopMatch: 'No stop name matches every part of that. Try the stop as the agency names it, or a corner.',
  routeNotHere: (wanted: string | null, name: string, servingHere: readonly string[]) => `Route ${wanted} doesn't stop at ${name}${servingHere.length ? `; the routes that do are ${servingHere.join(', ')}` : ''}. Atlas gives no figure for ${wanted} here: say it doesn't stop here, and give no other route's figure as ${wanted}'s.`,

  // route_now and the other Live tools
  noLiveRoute: (id: unknown) => `Atlas has no Live figures for route ${id} yet.`,

  // route_history and network_history
  noHistory: "Atlas's History has no data for this agency.",
  noHistoryRoute: (routes: number | undefined, route: unknown) => `Atlas's History has ${routes} routes for this agency, none matching "${route}".`,
  // #1951: the note gave a cause (the edge-of-period rule) that didn't hold for TTC 504 Late, which runs every 10 until 2 AM.
  routeHistory: 'Each schedule is one Atlas kept from that time; a part of the day with no figure is left out. Older schedules may lack weekend figures. A History figure for the current schedule can differ from route_frequency\'s for the same part of the day: give both and say they disagree, with no cause.',
  networkNotPublished: "Atlas's History has this agency, but its whole-network view isn't published yet. Use route_history for each route asked about.",
  noNetworkDayFigures: (dayType: string) => `Atlas's History has no ${dayType} figures by part of the day for this agency${dayType === 'Weekday' ? '' : '; it has Weekday ones'}.`,
  networkHistory: "Only the years listed: Atlas's History has no schedule for this agency in other years. routesRunning counts the routes with service in this part of the day that year. A route carried from an older schedule hadn't changed since. The newest year counts only the routes History holds a schedule for in that year, so it can list fewer routes than run today (#2235): give its routesRunning as History's count, never as the agency's route total. Route numbers can change between years, so a route that leaves one year and one that joins may be the same service. For today's schedule use routes_at_frequency; its figure can differ.",

  // routes_by_hours
  afterMidnight: 'A last trip after midnight counts as that night, not as early.',

  // schedule_changes
  noComparison: 'Atlas has not built a schedule comparison for this agency.',
  staleComparison: 'This comparison is between schedules as of those dates. The agency may have changed its schedule since, so before saying a route was removed or cut, check route_frequency for today\'s schedule.',
  changesHowToRead: "before and after are Atlas's frequency grades: the route's slower direction and quietest part, as the map colours it. waitMinutes gives the typical waits behind them: a small change in wait can cross into the next grade. tripsPerDay is the route's trips that day. A big grade change with about the same trips usually means one long gap or a branch end, not a cut: check route_frequency's 'shown' before calling it one.",
} as const;
