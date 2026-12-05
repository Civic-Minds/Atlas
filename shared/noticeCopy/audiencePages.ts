import { BACK_PLACES } from '../backLinks';
import { DAY_TYPES, dayInSentence } from '../dayTypes';
import { PUBLIC_TIER_MAXES } from '../config';
import { headwayEveryList } from '../headwayText';
import { joinList } from '../overflowText';
import { longDate } from '../dateText';
import { searchPlaceholder } from './emptyStates';
import { stopRouteNoTripsNotice } from './routeCardNotices';

// ---- For Transit Planners and For Researchers pages (CIV-1793): Ryan's words, 2026-11-16, word for word ----
/** One feature card's words: a title of about five words (title case) and two sentences that never name Atlas. */
export type FeatureCardCopy = { title: string; text: string; /** Shows the Beta tag beside the title. */ beta?: boolean };

/** The About page's headline (CIV-1206 D), a sentence, so it stays sentence case. */
export const ABOUT_HEADLINE = 'Find the transit service that actually runs.';

/** What Atlas is, in one line: the About page's hero. Its home is shared/pageNames, so the search descriptions use it too. */
export { ATLAS_MAP_SUMMARY } from '../pageNames';

/** The About page's closing section heading, above ATLAS_INTRO_TEXT (CIV-1733). */
export const ABOUT_CLOSER_HEADING = 'Built for looking closer.';

/** The "Where the Data Comes From" section on the For Transit Planners and For Researchers pages (CIV-1724). */
export const DATA_SOURCE_TITLE = 'Where the Data Comes From';

export const dataSourceText = (agencies: string, countries: string) =>
  `Atlas covers ${agencies} transit agencies in ${countries}. It reads each agency’s published GTFS feed and checks most feeds for updates every week, so a service change shows up soon after the agency publishes it. If an agency’s schedule has run out, Atlas says so on the map.`;

/** For Transit Planners: the hero's line (CIV-1788), the seven cards in a planner's workflow order (CIV-1710) and the demo card. */
export const PLANNERS_COPY = {
  intro: 'See how often every route runs, at every hour, across every agency in the region. It’s built for agency planners, consultants and city and regional staff.',
  cards: {
    frequency: { title: 'See Frequency, Not Just Routes', text: `Every route is coloured by its headway: ${headwayEveryList(PUBLIC_TIER_MAXES)} min, or less often. Pick a frequency and only the routes that meet it stay on the map — so you can check your network against your own standard.` },
    // Ryan: "Probably need to be edited later ngl"; the text is unchanged for now.
    dayTime: { title: 'Service by Day, Time and Span', text: `Switch between ${joinList(DAY_TYPES.map(dayInSentence))}, then pick a time of day from AM peak to overnight, so peak, off-peak and owl service each get their own map. Compare puts two of them side by side on desktop, and any route opens an hourly chart of its headways and span of service.` },
    agencies: { title: 'Every Agency on One Map', text: 'Transit doesn’t stop at an agency’s border, and neither does the map. See every agency’s routes together, or filter to just one.' },
    beforeAfter: { title: 'Before and After a Schedule Change', text: 'Compare two versions of a schedule route by route: frequency, trips, span and trip time. Routes are grouped by how much they changed.', beta: true },
    vehiclesNeeded: { title: 'Vehicles Needed at Every Frequency', text: 'Pick a route and a time of day to see how many vehicles it runs now, and how many it would need for more frequent service. Routes that share vehicles are counted together.', beta: true },
    delays: { title: 'Where Delays Build Up', text: 'Every TTC streetcar’s position is recorded each minute and checked against the schedule. Each route’s page shows where delays start, which stops run late most often and how this week compares with last.', beta: true },
    share: { title: 'Share What You Find', text: 'Send a link that opens the same place and settings, with the latest schedules. Or export a map image with a dated source line, ready for a slide deck or a report.' },
  } satisfies Record<string, FeatureCardCopy>,
  demo: 'We’ll explore your network with you and show how the map can back up your next service review.',
};

/** For Researchers: the three cards (History is beta only) and the demo card. Its hero line is ATLAS_INTRO_TEXT. */
export const RESEARCHERS_COPY = {
  cards: {
    history: { title: 'How Service Changed, Year by Year', text: 'Past schedules are kept as dated snapshots, so a study of service growth or cuts can start from what was actually scheduled. Pick a year to map an agency’s routes as they ran then, and open any route to see its frequency over the years.', beta: true },
    compareCities: { title: 'Compare Cities on One Map', text: 'Put two maps side by side, each with its own city, day, time of day and frequency. Set one network’s weekday against its Sunday, or one city’s rush hour against another’s.' },
    cite: { title: 'Maps You Can Cite', text: 'Every exported map has a source and a date on it, so it’s ready to cite. A link opens the same view with the latest schedules.' },
  } satisfies Record<string, FeatureCardCopy>,
  demo: 'We’ll explore your research question with you and show how the map can back up your next study.',
};

/**
 * Atlas Studio for AI assistants (CIV-3254): the feature page and its About card. Every word is proposed, waiting on
 * Ryan's word-for-word OK (Strategy's contents list: examples, coverage, exclusions, hosted only, the privacy line,
 * never overstated). Counts come from their shared sources: `agencies` from coverageAgenciesText, `excluded` from
 * the MCP settings (redistributionExcludedSlugs).
 */
/** The schedule end date Atlas's answer quoted in the AI assistant page's example (TTC, November 28, 2026). */
const AI_EXAMPLE_SCHEDULE_END = '20261221';

export const AI_ASSISTANT_COPY = {
  intro: 'Ask your AI assistant how often a route runs, and it answers with Atlas’s own figures from the published schedules on the Atlas map, with the hours each answer covers and the date the schedule runs to.',
  cards: {
    ask: { title: 'Ask in Your Own Words', text: 'Ask the way you’d ask a colleague, such as “How often does the 504 run on Sunday mornings?” The answer gives the figures and says where they come from.' },
    // Atlas's answer on November 28, 2026 (hosted MCP, route_frequency TTC 504, Sunday, 8 AM–12 PM). A dated quote, not a live figure.
    example: { title: 'A Real Answer', text: `Asked “How often does the 504 run on Sunday mornings?”, it answered: the first trip leaves at 7:37 AM, and from 9 AM each branch runs every 10 minutes, with a streetcar every 5 minutes on the busiest part of the route, from the schedule valid through ${longDate(AI_EXAMPLE_SCHEDULE_END)}.` },
    covers: { title: 'Schedules and Live Readings', text: 'How often each route runs at each time of day and the routes near a corner or station; how a route has changed over the years and the vehicles it needs, where Atlas has them. Where Atlas records live positions, it also says where vehicles are bunched or far apart right now.' },
    hosted: { title: 'Nothing to Install', text: 'It runs on Atlas’s own server. You add one private link to Claude as a custom connector, or to Claude Code with one command.' },
    privacy: { title: 'Your Questions', text: 'Atlas keeps the questions asked through the tool, and deletes yours if you ask.' },
  } satisfies Record<string, FeatureCardCopy>,
  coverage: (agencies: string, excluded: string): FeatureCardCopy => ({ title: 'Every Agency on the Map, With a Few Exceptions', text: `It answers for the ${agencies} agencies on the Atlas map, except ${excluded} whose data terms don’t allow Atlas to pass their data on to other tools.` }),
  access: 'It’s open by invitation while we test it. Ask for a link and we’ll set it up with you.',
  /** The About page's card, on the same switch as the page (FEATURES.aiAssistant). */
  aboutCard: { title: 'Ask Atlas From Your AI Assistant', text: 'Ask Claude how often a route runs and get Atlas’s own figures, from the same published schedules as the map.', link: 'See how it works' },
};

/** The top bar's hint on a phone, where the box has room for one word. */
export const SEARCH_SHORT_PLACEHOLDER = 'Find';

/** The map's search box hint. */
export const SEARCH_ROUTES_PLACEHOLDER = searchPlaceholder('routes');

/** The Bustang connections list with no trips on the chosen day (CIV-101). */
export const NO_BUSTANG_TRIPS = 'No Bustang trips this day.';

/** The Bustang connections view's search box (CIV-101): it finds routes. */
export const SEARCH_BUSTANG_PLACEHOLDER = searchPlaceholder('routes');

/** The Night service view's search box. */
export const SEARCH_NIGHT_PLACEHOLDER = searchPlaceholder('agencies or routes');

/** Live's search box. */
export const SEARCH_VEHICLES_PLACEHOLDER = searchPlaceholder('vehicles');

/** About's agency list. */
export const SEARCH_AGENCIES_PLACEHOLDER = searchPlaceholder('agencies');

/** Settings: the hidden-routes list. */
export const SEARCH_HIDDEN_ROUTES_PLACEHOLDER = searchPlaceholder('hidden routes');

/** Settings: the hidden feeds list. */
export const SEARCH_FEEDS_PLACEHOLDER = searchPlaceholder('feeds');

/** The agency filter chip's list, where the box is narrow. */
export const SEARCH_ANY_PLACEHOLDER = searchPlaceholder();

/** The nearby-routes panel's title and the back link to it, in sentence case (Ryan, CIV-1160 question 7, 2026-11-13). */
export const NEAR_YOU_TITLE = 'Near you';

/** The report action's name on the map menu, the cards and the info panel (Ryan, CIV-1160 question 6, 2026-11-13). */
export const REPORT_A_PROBLEM = 'Report a problem';

/** The day, time and mode pickers' names, the same on every filter surface (Ryan, CIV-1160 question 6, 2026-11-13). */
export const DAY_LABEL = 'Day';

export const TIME_LABEL = 'Time';

export const MODE_LABEL = 'Mode';

/** The full-day frequency chart's axis unit (CIV-1311, Ryan's wording 2026-11-03). */
export const TRIPS_PER_HOUR_LABEL = 'Trips per hour';

// The default title of an exported map image.
export const DEFAULT_EXPORT_TITLE = 'Transit map';

// The privacy settings title and the About panel link that opens it.
export const PRIVACY_SETTINGS_TITLE = 'Privacy & analytics';

// The button that tries a failed load again.
export const RETRY_LABEL = 'Retry';

/**
 * Every close (X) button's screen-reader name, in one place (CIV-1569), mirroring backLinkLabel: "Close " + the thing
 * it closes ("Close filters", "Close chart", "Close About Atlas"). A common thing is lower case; a name keeps its case.
 */
export const CLOSE_PLACES = {
  filters: 'filters',
  settings: 'settings',
  schedule: 'schedule',
  chart: 'chart',
  reportForm: 'report form',
  exportDialog: 'export dialog',
  whatsNew: 'what’s new',
  privacySettings: 'privacy and analytics settings',
  aboutAtlas: BACK_PLACES.aboutAtlas,
} as const;

export function closeLabel(place: string): string {
  return `Close ${place}`;
}

/** The clear (X) button inside a search box, to screen readers. */
export const CLEAR_SEARCH_LABEL = 'Clear search';

// Route card: a direction with no rows in the chosen period, by its times as the stop card says it (CIV-1251): "No trips from 9 AM–3 PM".
export const noServiceInPeriodText = (periodRange: string) => stopRouteNoTripsNotice(periodRange);

// Filter panel: the route settings shown outside the Frequency view.
export const SETTINGS_APPLY_TO_FREQUENCY_MAP = 'These settings apply to the Frequency map.';

// Filter panel: the Compare map B note beside the B badge.
export const COMPARE_B_PICKER_NOTE = 'The frequency, day and time above are map A; pick map B here. Modes and agencies apply to both maps. Leave Compare from the More menu.';
