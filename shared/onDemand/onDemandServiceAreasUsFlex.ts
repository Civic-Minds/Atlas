import { GTFS_FLEX_METADATA } from './metroMicroFlexMetadata';
import { C_TRAN_CURRENT_FLEX_STOPS } from './ctranCurrentFlexStops';
import { ALL_POINTS_DIAL_A_RIDE_FEATURES, ASPEN_DOWNTOWNER_FEATURES, BAY_TRANSIT_EXPRESS_FEATURES, CAT_DIAL_A_RIDE_FEATURES, DURANGO_MICROTRANSIT_FEATURES, GLTC_FLEX_FEATURES, ISLAND_TRANSIT_GO_STOPS, SAM_RIDES_FEATURES, SNOQUALMIE_DOOR_TO_DOOR_FEATURES, TCTD_DIAL_A_RIDE_FEATURES, VALLEY_METRO_METROFLX_FEATURES } from './flexBatchData';
import type { OnDemandAvailability, OnDemandPickup, OnDemandZoneDetails } from '../onDemandAvailability';
import { RFTA_CARBONDALE_DOWNTOWNER_FEATURE } from './onDemandOfficialLayers';
import { loadFlexZones, polygonFeature, ON_DEMAND_ROLLOUT } from './onDemandServiceAreasShared';

const METRO_MICRO_FLEX_FEATURES = loadFlexZones('metro-transit');
/* C-TRAN zones: reproduced with permission granted by C-TRAN under its GTFS data license. */
const C_TRAN_CURRENT_FLEX_FEATURES = loadFlexZones('ctran');
/* RTD FlexRide zones: RTD's public FlexRide Areas layer (RTD_GIS_Current_Runboard, layer 7), retrieved 2026-10-26 (CIV-951). */
const RTD_FLEXRIDE_FEATURES = loadFlexZones('rtd-denver');
export const METRO_MICRO_SERVICE_AREA = {
  // The Flex export includes a "Bloomington placeholder" location that is not a running zone.
  features: METRO_MICRO_FLEX_FEATURES.filter(feature => !/placeholder/i.test(String((feature.properties as { areaName?: string } | null)?.areaName ?? ''))),
  sourceUrl: 'https://svc.metrotransit.org/mtgtfs/gtfs-flex.zip',
  sourceLabel: 'Metro Transit GTFS-Flex feed',
  sourceRetrievedAt: '2026-09-24',
  serviceName: 'Metro micro',
  zoneMetadata: GTFS_FLEX_METADATA.zoneMetadata,
};

// Hours from The Current page and the Rider's Digest effective 2026-09-13 (checked 2026-10-11).
const C_TRAN_HOURS_SOURCE = { url: 'https://www.c-tran.com/thecurrent', retrievedAt: '2026-10-11' };
const C_TRAN_ZONE_HOURS: OnDemandZoneDetails = {
  serviceName: 'The Current',
  serviceHours: 'Monday\u2013Friday 5:30 AM\u20137 PM; Saturday and Sunday 8 AM\u20136 PM.',
  availability: { Weekday: [{ startHour: 5.5, endHour: 19 }], Saturday: [{ startHour: 8, endHour: 18 }], Sunday: [{ startHour: 8, endHour: 18 }] },
  hoursSource: C_TRAN_HOURS_SOURCE,
};
const C_TRAN_PORT_HOURS: OnDemandZoneDetails = {
  serviceName: 'The Current',
  serviceHours: 'Monday\u2013Friday 5:30 AM\u20137 PM.',
  availability: { Weekday: [{ startHour: 5.5, endHour: 19 }], Saturday: [], Sunday: [] },
  hoursSource: C_TRAN_HOURS_SOURCE,
};

export const C_TRAN_CURRENT_SERVICE_AREA = {
  features: C_TRAN_CURRENT_FLEX_FEATURES,
  stopFeatures: C_TRAN_CURRENT_FLEX_STOPS,
  // C-TRAN's own service-area layer. The GTFS-Flex zip cited before holds only C-VAN paratransit.
  sourceUrl: 'https://services5.arcgis.com/T6Y1WlK8fKvVXSi3/arcgis/rest/services/The_Current_Service_Areas/FeatureServer/0',
  sourceLabel: 'C-TRAN The Current service-area and virtual-stop layers',
  sourceRetrievedAt: '2026-10-11',
  serviceName: 'The Current',
  zoneMetadata: Object.fromEntries(
    ['La Center', 'Ridgefield', 'Camas/Washougal', 'WSU-Vancouver/Salmon Creek', 'Rose Village', 'Battle Ground', 'Port of Vancouver']
      .map(zone => [zone, zone === 'Port of Vancouver' ? C_TRAN_PORT_HOURS : C_TRAN_ZONE_HOURS]),
  ) as Record<string, OnDemandZoneDetails>,
};

const RTD_FLEXRIDE_ZONE_PAGES = 'https://www.rtd-denver.com/routes-services/other-services/flexride/flexride-service-areas';
/** One zone's hours from its RTD page (checked 2026-10-26). RTD lists Sunday and holidays together. */
function rtdFlexRideZone(page: string, serviceHours: string, availability: OnDemandAvailability): OnDemandZoneDetails {
  return {
    serviceName: 'FlexRide',
    serviceHours,
    // RTD's hours tables are headed "Sunday/Holiday"; with no Sunday service there is none on holidays either.
    hoursNote: availability.Sunday?.length ? 'Holidays run the Sunday hours.' : 'No holiday service.',
    availability,
    hoursSource: { url: `${RTD_FLEXRIDE_ZONE_PAGES}/${page}`, retrievedAt: '2026-10-26' },
  };
}
const RTD_WEEKDAY_ONLY = (start: number, end: number): OnDemandAvailability => ({ Weekday: [{ startHour: start, endHour: end }], Saturday: [], Sunday: [] });

/** RTD FlexRide (Denver region): 13 zones. Pickup type isn't stated on RTD's pages, so none is shown. */
export const RTD_FLEXRIDE_SERVICE_AREA = {
  features: RTD_FLEXRIDE_FEATURES,
  sourceUrl: 'https://services5.arcgis.com/1fZoXlzLW6FCIUcE/arcgis/rest/services/RTD_GIS_Current_Runboard/FeatureServer/7',
  sourceLabel: 'RTD FlexRide Areas layer (RTD GIS)',
  sourceRetrievedAt: '2026-10-26',
  serviceName: 'FlexRide',
  zoneMetadata: {
    Brighton: rtdFlexRideZone('brighton', 'Monday\u2013Friday 5:30 AM\u20137 PM.', RTD_WEEKDAY_ONLY(5.5, 19)),
    Broomfield: rtdFlexRideZone('broomfield', 'Monday\u2013Friday 5:30 AM\u20139 PM; Saturday 9 AM\u20136 PM; Sunday 9 AM\u20134 PM.', { Weekday: [{ startHour: 5.5, endHour: 21 }], Saturday: [{ startHour: 9, endHour: 18 }], Sunday: [{ startHour: 9, endHour: 16 }] }),
    DTC: rtdFlexRideZone('dtc', 'Monday\u2013Friday 5:30 AM\u201310 PM; Saturday 7 AM\u201310 PM.', { Weekday: [{ startHour: 5.5, endHour: 22 }], Saturday: [{ startHour: 7, endHour: 22 }], Sunday: [] }),
    Evergreen: rtdFlexRideZone('evergreen', 'Monday\u2013Friday 5:30 AM\u20137 PM; Saturday 9 AM\u20137 PM.', { Weekday: [{ startHour: 5.5, endHour: 19 }], Saturday: [{ startHour: 9, endHour: 19 }], Sunday: [] }),
    Golden: rtdFlexRideZone('golden', 'Monday\u2013Friday 5:30 AM\u20137 PM; Saturday 8 AM\u20137 PM.', { Weekday: [{ startHour: 5.5, endHour: 19 }], Saturday: [{ startHour: 8, endHour: 19 }], Sunday: [] }),
    'Green Mountain': rtdFlexRideZone('green-mountain', 'Monday\u2013Friday 5:30 AM\u20137 PM.', RTD_WEEKDAY_ONLY(5.5, 19)),
    'Interlocken/Westmoor': rtdFlexRideZone('interlocken-westmoor', 'Monday\u2013Friday 5:30 AM\u20139 PM.', RTD_WEEKDAY_ONLY(5.5, 21)),
    Longmont: rtdFlexRideZone('longmont', 'Monday\u2013Friday 5:30 AM\u20137 PM; Saturday and Sunday 9 AM\u20136 PM.', { Weekday: [{ startHour: 5.5, endHour: 19 }], Saturday: [{ startHour: 9, endHour: 18 }], Sunday: [{ startHour: 9, endHour: 18 }] }),
    Louisville: rtdFlexRideZone('louisville', 'Monday\u2013Friday 5:30 AM\u20137 PM.', RTD_WEEKDAY_ONLY(5.5, 19)),
    Parker: rtdFlexRideZone('parker', 'Monday\u2013Friday 6 AM\u20136 PM.', RTD_WEEKDAY_ONLY(6, 18)),
    'South Jeffco': rtdFlexRideZone('south-jeffco', 'Monday\u2013Friday 5:30 AM\u20137 PM; Saturday 8 AM\u201310 PM.', { Weekday: [{ startHour: 5.5, endHour: 19 }], Saturday: [{ startHour: 8, endHour: 22 }], Sunday: [] }),
    Superior: rtdFlexRideZone('superior', 'Monday\u2013Friday 5:30 AM\u20137 PM.', RTD_WEEKDAY_ONLY(5.5, 19)),
    'Thornton/I-25 North': rtdFlexRideZone('thornton', 'Monday\u2013Friday 5:30 AM\u20137 PM.', RTD_WEEKDAY_ONLY(5.5, 19)),
  } satisfies Record<string, OnDemandZoneDetails>,
};

const WEX_EXPRESS_SOURCE_URL = 'https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/State_County/MapServer/1';
const WEX_EXPRESS_SOURCE_LABEL = 'U.S. Census Bureau TIGERweb county boundary (Wexford County, Michigan)';

/**
 * CIV-1726: Wex Express (Cadillac/Wexford Transit Authority) covers all of Wexford County, as the agency confirmed by
 * email (2026-11-16, CIV-1655). The zone is the county's Census boundary, simplified to about 50 m.
 */
export const WEX_EXPRESS_SERVICE_AREAS: GeoJSON.Feature<GeoJSON.Polygon>[] = [
  polygonFeature('wex-express', WEX_EXPRESS_SOURCE_URL, WEX_EXPRESS_SOURCE_LABEL, [[-85.577123,44.164914],[-85.334777,44.165118],[-85.338404,44.425376],[-85.336269,44.454172],[-85.334,44.512303],[-85.455929,44.512311],[-85.817802,44.512969],[-85.817906,44.480766],[-85.820822,44.360027],[-85.821186,44.164197],[-85.577123,44.164914]] as [number, number][], 'Wexford County'),
];

export const WEX_EXPRESS_ON_DEMAND_AGENCY = {
  slug: 'wex-express',
  name: 'Wex Express',
  region: 'Michigan',
  center: [44.339, -85.578] as [number, number],
  url: '',
  bbox: [44.164197, -85.821186, 44.512969, -85.334] as [number, number, number, number],
  cities: ['Cadillac, Michigan'],
  displayArea: 'Wexford County',
  onDemandOnly: true,
  ...ON_DEMAND_ROLLOUT,
  websiteUrl: 'https://wexexpress.us',
  onDemandServiceArea: {
    features: WEX_EXPRESS_SERVICE_AREAS,
    sourceUrl: WEX_EXPRESS_SOURCE_URL,
    sourceLabel: WEX_EXPRESS_SOURCE_LABEL,
    sourceRetrievedAt: '2026-11-22',
    serviceName: 'Wex Express',
    // The agency publishes when rides can be requested, not separate service hours (wexexpress.us, 2026-11-22).
    serviceHours: 'Ride requests Monday–Friday 5 AM–6 PM and Saturday 9 AM–noon.',
    hoursNote: 'These are the hours the agency takes ride requests; it doesn’t publish separate service hours.',
    pickup: { method: 'door-to-door' } satisfies OnDemandPickup,
    availability: {
      Weekday: [{ startHour: 5, endHour: 18 }],
      Saturday: [{ startHour: 9, endHour: 12 }],
      Sunday: [],
    } satisfies OnDemandAvailability,
  },
};

// Public on-demand zones from agencies' own GTFS-Flex feeds (Trillium-hosted, retrieved 2026-10-10).
// Hours, booking and pickup come from each agency's official page; where the feed disagrees, the page wins.
// Fields the page is silent on are left unset.
const FLEX_RETRIEVED_AT = '2026-10-10';

export const VALLEY_METRO_METROFLX_SERVICE_AREA = {
  features: VALLEY_METRO_METROFLX_FEATURES,
  sourceUrl: 'https://www.valleymetro.com/services/metroflx',
  sourceLabel: 'Valley Metro GTFS-Flex feed and MetroFLX page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'MetroFLX',
  serviceHours: 'Monday–Saturday 8:45 PM–12:45 AM; Sunday 9 AM–6 PM.',
  hoursNote: 'Last trips 12:15 AM (5:30 PM on Sundays). No service on major holidays.',
  pickup: { method: 'door-to-door' } satisfies OnDemandPickup,
  availability: {
    Weekday: [{ startHour: 20.75, endHour: 24.75 }],
    Saturday: [{ startHour: 20.75, endHour: 24.75 }],
    Sunday: [{ startHour: 9, endHour: 18 }],
  } satisfies OnDemandAvailability,
};

export const GLTC_FLEX_SERVICE_AREA = {
  features: GLTC_FLEX_FEATURES,
  sourceUrl: 'https://gltconline.com/flex/',
  sourceLabel: 'GLTC GTFS-Flex feed and GLTC Flex page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'GLTC Flex',
  serviceHours: 'Monday–Saturday 5:15 AM–7:15 PM.',
  availability: {
    Weekday: [{ startHour: 5.25, endHour: 19.25 }],
    Saturday: [{ startHour: 5.25, endHour: 19.25 }],
    Sunday: [],
  } satisfies OnDemandAvailability,
};

export const SNOQUALMIE_DOOR_TO_DOOR_SERVICE_AREA = {
  features: SNOQUALMIE_DOOR_TO_DOOR_FEATURES,
  sourceUrl: 'https://svtbus.org/door-to-door/',
  sourceLabel: 'Snoqualmie Valley Transportation GTFS-Flex feed and Door-to-Door page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'Door-to-Door',
  serviceHours: 'Weekdays 6 AM–8 PM; weekends 6:30 AM–7 PM.',
  hoursNote: 'Trips in the Carnation, Duvall and Monroe area run shorter hours: weekdays 7:30 AM–4:30 PM, weekends 8 AM–4 PM.',
  pickup: { method: 'door-to-door' } satisfies OnDemandPickup,
  availability: {
    Weekday: [{ startHour: 6, endHour: 20 }],
    Saturday: [{ startHour: 6.5, endHour: 19 }],
    Sunday: [{ startHour: 6.5, endHour: 19 }],
  } satisfies OnDemandAvailability,
};

const ASPEN_DOWNTOWNER_DAILY = {
  Weekday: [{ startHour: 10, endHour: 23 }],
  Saturday: [{ startHour: 10, endHour: 23 }],
  Sunday: [{ startHour: 10, endHour: 23 }],
} satisfies OnDemandAvailability;

export const ASPEN_DOWNTOWNER_SERVICE_AREA = {
  features: [...ASPEN_DOWNTOWNER_FEATURES, RFTA_CARBONDALE_DOWNTOWNER_FEATURE],
  sourceUrl: 'https://www.aspen.gov/270/Downtowner',
  sourceLabel: 'RFTA GTFS-Flex feed and City of Aspen Downtowner page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'Downtowner',
  serviceHours: 'Daily 10 AM–11 PM.',
  pickup: { method: 'door-to-door' } satisfies OnDemandPickup,
  availability: ASPEN_DOWNTOWNER_DAILY,
  // Carbondale's Downtowner is its own service; hours aren't confirmed, so it's drawn faded.
  zoneMetadata: {
    Carbondale: { serviceName: 'Carbondale Downtowner' },
  },
};

const DURANGO_MICROTRANSIT_DAILY = {
  Weekday: [{ startHour: 17, endHour: 24 }],
  Saturday: [{ startHour: 17, endHour: 24 }],
  Sunday: [{ startHour: 17, endHour: 24 }],
} satisfies OnDemandAvailability;

export const DURANGO_MICROTRANSIT_SERVICE_AREA = {
  features: DURANGO_MICROTRANSIT_FEATURES,
  sourceUrl: 'https://www.durangoco.gov/1724/DuranGO-Microtransit',
  sourceLabel: 'Durango Transit GTFS-Flex feed and DuranGO! Microtransit page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'DuranGO! Microtransit',
  serviceHours: 'Daily 5 PM–midnight',
  pickup: { method: 'curb-to-curb' } satisfies OnDemandPickup,
  availability: DURANGO_MICROTRANSIT_DAILY,
};

export const SAM_RIDES_SERVICE_AREA = {
  features: SAM_RIDES_FEATURES,
  sourceUrl: 'https://www.ci.sandy.or.us/transit/page/sam-rides-demand-response-dial-ride-service',
  sourceLabel: 'Sandy Area Metro GTFS-Flex feed and SAM rides page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'SAM rides',
  serviceHours: 'Weekdays 5:30 AM–9 PM; Saturday 10:15 AM–4:30 PM; no Sunday service',
  hoursNote: "No service on New Year’s Day, Memorial Day, Independence Day, Labor Day, Thanksgiving or Christmas.",
  tripRules: 'Trips can start and end anywhere in the area within 3 miles of Sandy.',
  availability: {
    Weekday: [{ startHour: 5.5, endHour: 21 }],
    Saturday: [{ startHour: 10.25, endHour: 16.5 }],
    Sunday: [],
  } satisfies OnDemandAvailability,
};

export const TCTD_DIAL_A_RIDE_SERVICE_AREA = {
  features: TCTD_DIAL_A_RIDE_FEATURES,
  sourceUrl: 'https://nwconnector.org/dial-a-ride-tctd/',
  sourceLabel: 'Tillamook County Transportation District GTFS-Flex feed and Dial-A-Ride page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'TCTD Dial-A-Ride',
  serviceHours: 'Weekdays 6 AM–6 PM.',
  pickup: { method: 'door-to-door' } satisfies OnDemandPickup,
  availability: {
    Weekday: [{ startHour: 6, endHour: 18 }],
    Saturday: [],
    Sunday: [],
  } satisfies OnDemandAvailability,
};

export const CAT_DIAL_A_RIDE_SERVICE_AREA = {
  features: CAT_DIAL_A_RIDE_FEATURES,
  sourceUrl: 'https://www.ridecatbus.org/dial-a-ride/',
  sourceLabel: 'Columbia Area Transit GTFS-Flex feed and Dial-A-Ride page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'CAT Dial-A-Ride',
  serviceHours: 'Weekdays 8:15 AM–4:45 PM.',
  hoursNote: 'No holiday service.',
  availability: {
    Weekday: [{ startHour: 8.25, endHour: 16.75 }],
    Saturday: [],
    Sunday: [],
  } satisfies OnDemandAvailability,
};

export const BAY_TRANSIT_EXPRESS_SERVICE_AREA = {
  features: BAY_TRANSIT_EXPRESS_FEATURES,
  sourceUrl: 'https://www.baytransit.org/express/',
  sourceLabel: 'Bay Transit GTFS-Flex feed and Bay Transit Express page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'Bay Transit Express',
  serviceHours: 'Weekdays 8 AM–5 PM.',
  pickup: { method: 'virtual-stops', note: 'Riders meet the vehicle at a nearby corner shown in the app.' } satisfies OnDemandPickup,
  availability: {
    Weekday: [{ startHour: 8, endHour: 17 }],
    Saturday: [],
    Sunday: [],
  } satisfies OnDemandAvailability,
};

export const ISLAND_TRANSIT_GO_SERVICE_AREA = {
  features: [] as GeoJSON.Feature<GeoJSON.Polygon>[],
  stopFeatures: ISLAND_TRANSIT_GO_STOPS,
  sourceUrl: 'https://www.islandtransit.org/on-demand',
  sourceLabel: 'Island Transit GTFS-Flex feed and GO! on-demand page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'Island Transit GO!',
  serviceHours: 'Weekdays: Zone 3 (Oak Harbor) 8 AM–6 PM; Zone 58 (Clinton) 8 AM–5 PM.',
  // Stops are not tied to drawn zones, so the map uses the shorter Zone 58 day for both.
  hoursNote: 'Zone 3 (Oak Harbor) runs until 6 PM.',
  pickup: { method: 'fixed-stops' } satisfies OnDemandPickup,
  availability: {
    Weekday: [{ startHour: 8, endHour: 17 }],
    Saturday: [],
    Sunday: [],
  } satisfies OnDemandAvailability,
};

export const ALL_POINTS_DIAL_A_RIDE_SERVICE_AREA = {
  features: ALL_POINTS_DIAL_A_RIDE_FEATURES,
  sourceUrl: 'https://www.allpointstransit.com/dial-a-ride/',
  sourceLabel: 'All Points Transit GTFS-Flex feed and Dial-A-Ride page',
  sourceRetrievedAt: FLEX_RETRIEVED_AT,
  serviceName: 'All Points Dial-A-Ride',
  serviceHours: 'Weekdays 6 AM–4 PM.',
  hoursNote: 'No service on the last Friday of the month.',
  pickup: { method: 'door-to-door' } satisfies OnDemandPickup,
  availability: {
    Weekday: [{ startHour: 6, endHour: 16 }],
    Saturday: [],
    Sunday: [],
  } satisfies OnDemandAvailability,
};
