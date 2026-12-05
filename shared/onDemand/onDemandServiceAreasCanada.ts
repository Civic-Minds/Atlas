import { HSR_MY_RIDE_STOP_FEATURES } from './hsrMyRideStops';
import { LEAMINGTON_LT_GO_STOP_FEATURES } from './leamingtonLtGoStops';
import { COBOURG_ON_DEMAND_STOP_FEATURES } from './cobourgOnDemandStops';
import { EDMONTON_ON_DEMAND_FEATURES, EDMONTON_ON_DEMAND_STOPS, EDMONTON_ON_DEMAND_ZONE_METADATA } from './edmontonOnDemandData';
import { HAMILTON_TRANS_CAB_SERVICE_AREAS, HAMILTON_TRANS_CAB_SOURCE, HAMILTON_TRANS_CAB_TRANSFER_POINTS, HAMILTON_TRANS_CAB_WEST_GLANBROOK_HOURS } from './transCabServiceArea';
import type { OnDemandAvailability, OnDemandPickup } from '../onDemandAvailability';
import { polygonFeature, ON_DEMAND_ROLLOUT } from './onDemandServiceAreasShared';

/**
 * Agency-owned service-area geometry for services that do not publish route
 * shapes. Keep the source URL beside the geometry so the map never presents
 * an inferred boundary as scheduled-route data.
 */
export const BWG_ON_DEMAND_SERVICE_AREA: GeoJSON.Feature<GeoJSON.Polygon> = {
  type: 'Feature',
  properties: {
    agencySlug: 'bwg',
    serviceType: 'on-demand',
    sourceUrl: 'https://www.rideargo.com/cities/bwg#scroll-offset',
    sourceLabel: 'Official Argo source map',
  },
  geometry: {
    type: 'Polygon',
    coordinates: [[
      [-79.55773129948528, 44.13139696540665],
      [-79.55814206717234, 44.12973015198938],
      [-79.5684572099634, 44.12717858098307],
      [-79.5696880669539, 44.12982261896309],
      [-79.5818373769259, 44.12854779970323],
      [-79.58170077280808, 44.12673550990198],
      [-79.58299733492184, 44.126637836140645],
      [-79.58593198688412, 44.12526638328981],
      [-79.58804776112108, 44.12639301417744],
      [-79.59957889898286, 44.1246268994027],
      [-79.59732900943276, 44.12046452773228],
      [-79.59971769856476, 44.11992567260202],
      [-79.60074013879994, 44.1218846982261],
      [-79.60701660566266, 44.120855559763015],
      [-79.59978956512752, 44.09316305450017],
      [-79.58511291974548, 44.09640281136157],
      [-79.58183507149586, 44.085511628277004],
      [-79.5770536731919, 44.08491648280247],
      [-79.5740491618818, 44.08687867637684],
      [-79.56503452392965, 44.0896243582541],
      [-79.55909473540221, 44.09369623716407],
      [-79.56073326072357, 44.104190342784676],
      [-79.55554293480915, 44.113751315758265],
      [-79.54953322123734, 44.11252558079329],
      [-79.5460506688907, 44.11237850370313],
      [-79.54611874450767, 44.11414352049897],
      [-79.55274370425197, 44.11610458550251],
      [-79.5554065493027, 44.117967529451874],
      [-79.55684059996976, 44.12051671280892],
      [-79.55404059174714, 44.12321290133488],
      [-79.55499905104973, 44.12654533360438],
      [-79.55103635079213, 44.12688914668769],
      [-79.55055823387339, 44.1300261455865],
      [-79.55294916264782, 44.130368863344415],
      [-79.55390576759396, 44.14262016941413],
      [-79.55773586282743, 44.14192872035048],
      [-79.55759778295163, 44.140607205411214],
      [-79.55691113269718, 44.13521996940875],
      [-79.55718551428798, 44.13281791824093],
      [-79.55773129948528, 44.13139696540665],
    ]],
  },
};
const CALEDON_SOURCE_URL = 'https://www.rideargo.com/cities/caledon#scroll-offset';
const CALEDON_SOURCE_LABEL = 'Official Argo source map';
const BRAMPTON_SOURCE_URL = 'https://www.rideargo.com/cities/brampton#scroll-offset';
const BRAMPTON_SOURCE_LABEL = 'Official Argo source map';

export const CALEDON_ON_DEMAND_SERVICE_AREAS: GeoJSON.Feature<GeoJSON.Polygon>[] = [
  polygonFeature('caledon', CALEDON_SOURCE_URL, CALEDON_SOURCE_LABEL, [[-79.706173, 43.838852], [-79.69836, 43.844772], [-79.694961, 43.847711], [-79.694861, 43.849112], [-79.694482, 43.850188], [-79.696899, 43.851416], [-79.700155, 43.856246], [-79.713441, 43.879364], [-79.713662, 43.880796], [-79.715427, 43.884083], [-79.718223, 43.88785], [-79.728447, 43.906875], [-79.732716, 43.903382], [-79.734629, 43.903965], [-79.735068, 43.902318], [-79.741902, 43.896802], [-79.750138, 43.895106], [-79.75477, 43.89182], [-79.749624, 43.887846], [-79.76786, 43.870567], [-79.758377, 43.868553], [-79.74757, 43.869242], [-79.706173, 43.838852]]),
  polygonFeature('caledon', CALEDON_SOURCE_URL, CALEDON_SOURCE_LABEL, [[-79.846023, 43.714124], [-79.835339, 43.723872], [-79.842591, 43.729357], [-79.826239, 43.74105], [-79.820872, 43.737627], [-79.814685, 43.743705], [-79.820196, 43.747791], [-79.810238, 43.753448], [-79.823099, 43.765248], [-79.823873, 43.765458], [-79.825758, 43.765528], [-79.827934, 43.765388], [-79.829577, 43.76483], [-79.832816, 43.763538], [-79.84877, 43.75184], [-79.836337, 43.741991], [-79.859241, 43.723753], [-79.846023, 43.714124]]),
  polygonFeature('caledon', CALEDON_SOURCE_URL, CALEDON_SOURCE_LABEL, [[-79.867314, 43.853504], [-79.856638, 43.863248], [-79.860354, 43.867145], [-79.850117, 43.875099], [-79.854533, 43.878728], [-79.848899, 43.884189], [-79.858645, 43.891454], [-79.887317, 43.868179], [-79.867314, 43.853504]]),
];

export const BRAMPTON_ON_DEMAND_SERVICE_AREAS: GeoJSON.Feature<GeoJSON.Polygon>[] = [
  polygonFeature('brampton-argo', BRAMPTON_SOURCE_URL, BRAMPTON_SOURCE_LABEL, [[-79.74368150847472, 43.65625168700123], [-79.74307183357908, 43.656784886790376], [-79.73966993331851, 43.659925961301894], [-79.73533160687057, 43.6638065727299], [-79.73350833377296, 43.66546495058532], [-79.72828880420087, 43.670300757145924], [-79.7250092562267, 43.67331613246262], [-79.72354318077586, 43.67466623894774], [-79.72246489983166, 43.675662778035274], [-79.72001964660045, 43.677882534024434], [-79.71849760218011, 43.67924798420964], [-79.71695211321756, 43.68065618360313], [-79.71736797234873, 43.68083061804316], [-79.71827908485469, 43.68147986068141], [-79.71856589106605, 43.6815915458501], [-79.72020951127391, 43.682828046323294], [-79.72305565501436, 43.68489753434608], [-79.7262576324482, 43.68710206917564], [-79.7280813693896, 43.6883489079577], [-79.72889297980427, 43.688907310675944], [-79.73018051447751, 43.68982298979938], [-79.730953896112, 43.690371660296165], [-79.73179294222442, 43.6910944205014], [-79.7320493760756, 43.6916623836523], [-79.7325600997962, 43.692986529621436], [-79.73284483347457, 43.6937915445198], [-79.73310019533487, 43.69439293173431], [-79.73344310983332, 43.694846605817816], [-79.7339100572351, 43.695453257658755], [-79.73420474215135, 43.695860085305014], [-79.73458668861961, 43.69617665103607], [-79.73670445846508, 43.69772434733048], [-79.7393383012747, 43.69967570651545], [-79.74090919304406, 43.700786342651014], [-79.7415519810021, 43.7011971704797], [-79.74170646979019, 43.701429001550025], [-79.74302755868165, 43.70233556029072], [-79.74316729519423, 43.70234229502174], [-79.74362376780216, 43.70255780601795], [-79.74393118812941, 43.70275311218842], [-79.74485457668267, 43.703057143126784], [-79.74562778538592, 43.70335346701319], [-79.7465903168341, 43.70394037980901], [-79.74750933261052, 43.704473216474895], [-79.74976659058726, 43.70585855388691], [-79.75042801008003, 43.706242409793305], [-79.7509496930609, 43.706350158377774], [-79.75254268930418, 43.70655218645231], [-79.7532134204374, 43.70665319944388], [-79.7539679976052, 43.70686869494287], [-79.75437789137557, 43.707050518667074], [-79.75538399426647, 43.706215471827164], [-79.75594585788266, 43.705563908078744], [-79.75629054128078, 43.70511270366981], [-79.75828411552712, 43.70316642483928], [-79.7632165542957, 43.69877882697085], [-79.76487048037609, 43.6973214785007], [-79.76873677935305, 43.6936321914113], [-79.76949482880663, 43.692922144617], [-79.76990831032626, 43.692722831725234], [-79.77016673627625, 43.69252351817062], [-79.77225137227396, 43.69056771877811], [-79.77362964400729, 43.68980780499439], [-79.77566259481446, 43.68937178454212], [-79.77695003767846, 43.6892248703395], [-79.77980995152616, 43.689486483632265], [-79.78347960001665, 43.68995987621335], [-79.78427210626371, 43.69025885907649], [-79.78496124213038, 43.69069487308005], [-79.7874593596477, 43.68850231341315], [-79.77330909171967, 43.678031808679094], [-79.7706214618393, 43.67602569460175], [-79.7684506838589, 43.67429365396586], [-79.76565274905302, 43.67235836029258], [-79.75896146762986, 43.66745205638753], [-79.75716971437627, 43.666131035468595], [-79.7552229480495, 43.66463551419318], [-79.74864816755611, 43.659776422647326], [-79.74368150847472, 43.65625168700123]]),
];

const GRT_ROUTE_79_SOURCE_URL = 'https://www.grt.ca/schedules-and-maps/route-79-breslau/';
const GRT_ROUTE_79_SOURCE_LABEL = 'GRT Route 79 Breslau service-area page';

/** Agency-exported service areas supplied with the GRT GTFS-Flex submission. */
export const GRT_ROUTE_79_SERVICE_AREAS: GeoJSON.Feature<GeoJSON.Polygon>[] = [
  polygonFeature('grt', GRT_ROUTE_79_SOURCE_URL, GRT_ROUTE_79_SOURCE_LABEL, [[-80.42123866280916, 43.47780011316376], [-80.4211853096475, 43.47876434085523], [-80.4216863606679, 43.48023505572255], [-80.4192924878812, 43.481251720333624], [-80.41812208583677, 43.482651996599714], [-80.41703360733544, 43.48658782475166], [-80.4164196583893, 43.48767778864385], [-80.4173596925983, 43.48788191174806], [-80.41759003269844, 43.488418916386784], [-80.41738191852383, 43.4886321885935], [-80.41574778521611, 43.48866671681424], [-80.4136645346084, 43.491002992689296], [-80.41480734791804, 43.49307715404797], [-80.41662328632691, 43.49251845299731], [-80.41727421068508, 43.4937113163365], [-80.41620732986271, 43.49444103367461], [-80.41516203084885, 43.494457125093], [-80.4130547763138, 43.49129342924156], [-80.41073609160154, 43.492441111355056], [-80.39967906150707, 43.49625228952081], [-80.39538123296357, 43.49753155929725], [-80.39413187333284, 43.495997981717274], [-80.39863676798699, 43.49447857214776], [-80.39755186893528, 43.49255458771178], [-80.39549907348017, 43.49322961648244], [-80.39314264818583, 43.488941204763584], [-80.39502259180348, 43.48817099704271], [-80.3911226446781, 43.482256151898454], [-80.4030085917442, 43.47881445179668], [-80.40176764591939, 43.4760979918133], [-80.4013866604559, 43.47326690259556], [-80.39357325957393, 43.47358309055148], [-80.38774923931186, 43.47530907135713], [-80.3854501692343, 43.472169843107615], [-80.39230832080212, 43.47000177938049], [-80.39350518785055, 43.472898981727084], [-80.40099514420875, 43.47236668866801], [-80.39653032904826, 43.46406914174635], [-80.39580364374956, 43.46021772651695], [-80.39117363551124, 43.4631413155013], [-80.37872378147088, 43.455567237438935], [-80.38083622273074, 43.45109977505321], [-80.38888021226761, 43.44776956075848], [-80.39112851596735, 43.448638655648786], [-80.39127007091083, 43.45127158009487], [-80.39239070124692, 43.453659945250905], [-80.39610043031864, 43.45645287494551], [-80.404055072143, 43.458157417985], [-80.4176393940084, 43.4629237774266], [-80.42142636342572, 43.46695545012188], [-80.4251372753951, 43.472304783656135], [-80.42246062022653, 43.476280987591764], [-80.42123866280916, 43.47780011316376]], 'GRT Breslau'),
  polygonFeature('grt', GRT_ROUTE_79_SOURCE_URL, GRT_ROUTE_79_SOURCE_LABEL, [[-80.49443725710348, 43.45547235592864], [-80.49173159621365, 43.45628336370633], [-80.49156169216815, 43.455586197419805], [-80.49389363605513, 43.45476800957203], [-80.49443725710348, 43.45547235592864]], 'Victoria Street / Weber Street (Kitchener GO / Rail Station)'),
  polygonFeature('grt', GRT_ROUTE_79_SOURCE_URL, GRT_ROUTE_79_SOURCE_LABEL, [[-80.44444499740065, 43.47348601251692], [-80.44326787915396, 43.473675018902185], [-80.44039307786078, 43.47443055128929], [-80.43989604995308, 43.47344736475124], [-80.43940128562498, 43.4735723375129], [-80.43884198681192, 43.47271835176866], [-80.43849063242934, 43.47226011054074], [-80.43838307496989, 43.471932049334704], [-80.43898539676853, 43.47172375558826], [-80.43878462283561, 43.4713696545717], [-80.43914242834164, 43.47125010335189], [-80.44044314423252, 43.47073400324263], [-80.44074771819163, 43.47068336912281], [-80.44105229215056, 43.47066204948082], [-80.441334449539, 43.4705758621267], [-80.4416492286278, 43.47047411394163], [-80.44311390709946, 43.469975498981015], [-80.44412447544397, 43.469642642840206], [-80.44466819101532, 43.47050880364161], [-80.44421801790969, 43.47071260438305], [-80.44484942954092, 43.47176980968023], [-80.44554568270469, 43.47228115845959], [-80.44582533211123, 43.472708155929176], [-80.44527320379188, 43.47309869974776], [-80.44444499740065, 43.47348601251692]], 'Route 204 iXpress Connection'),
  polygonFeature('grt', GRT_ROUTE_79_SOURCE_URL, GRT_ROUTE_79_SOURCE_LABEL, [[-80.49714293713683, 43.45442424046199], [-80.4968017410051, 43.45390443185388], [-80.4976861192888, 43.45214574688964], [-80.50111913351175, 43.45309873175288], [-80.49714293713683, 43.45442424046199]], 'King Street / Victoria Street (Central Station)'),
];

/**
 * Hamilton runs two separate on-demand services. myRide Waterdown is stop-based
 * (no zone polygon); every shaded zone belongs to Trans-Cab alone, so each zone
 * carries its own service name rather than a combined label.
 */
export const HAMILTON_MY_RIDE_SERVICE_AREA = {
  features: HAMILTON_TRANS_CAB_SERVICE_AREAS,
  stopFeatures: [...HSR_MY_RIDE_STOP_FEATURES, ...HAMILTON_TRANS_CAB_TRANSFER_POINTS],
  sourceUrl: 'https://www.hamilton.ca/home-neighbourhood/hsr/schedule-route-tools/hsr-myride-demand',
  sourceLabel: 'HSR myRide service details',
  sourceRetrievedAt: '2026-09-24',
  serviceHours: 'Monday–Friday 5 AM–1:30 AM; Saturday 6 AM–1:30 AM; Sunday 6 AM–12:30 AM.',
  serviceName: 'myRide Waterdown On-Demand',
  // hamilton.ca: myRide is "a 'stop-to-stop' service" between its listed stops.
  pickup: { method: 'fixed-stops' } satisfies OnDemandPickup,
  // From the HSR myRide GTFS-Flex booking windows (stop_times, regular calendar); each day's
  // 00:00–01:30 window belongs to the previous evening's service.
  availability: {
    Weekday: [{ startHour: 5, endHour: 25.5 }],
    Saturday: [{ startHour: 6, endHour: 25.5 }],
    Sunday: [{ startHour: 6, endHour: 24.5 }],
  } satisfies OnDemandAvailability,
  zoneMetadata: Object.fromEntries(
    HAMILTON_TRANS_CAB_SERVICE_AREAS.map(zone => [
      (zone.properties as { areaName: string }).areaName,
      {
        serviceName: HAMILTON_TRANS_CAB_SOURCE.serviceName,
        serviceHours: HAMILTON_TRANS_CAB_SOURCE.serviceHours,
        hoursNote: HAMILTON_TRANS_CAB_SOURCE.hoursNote,
        availability: HAMILTON_TRANS_CAB_SOURCE.availability,
        pickup: HAMILTON_TRANS_CAB_SOURCE.pickup,
        ...((zone.properties as { areaName: string }).areaName === 'West Glanbrook' ? HAMILTON_TRANS_CAB_WEST_GLANBROOK_HOURS : {}),
      },
    ]),
  ),
};

export const GRT_ROUTE_79_SERVICE_AREA = {
  features: GRT_ROUTE_79_SERVICE_AREAS,
  sourceUrl: GRT_ROUTE_79_SOURCE_URL,
  sourceLabel: GRT_ROUTE_79_SOURCE_LABEL,
  sourceRetrievedAt: '2026-09-24',
  serviceHours: 'Monday–Friday: 6–10 AM, 2–6 PM, and 10:45–11:45 PM.',
  serviceName: 'Route 79 Breslau On-Demand',
  tripRules: 'Trips can start and end anywhere in Breslau, or at the Kitchener connection points outside it.',
  zoneMetadata: Object.fromEntries(
    GRT_ROUTE_79_SERVICE_AREAS
      .map(zone => (zone.properties as { areaName: string }).areaName)
      .filter(areaName => areaName !== 'GRT Breslau')
      .map(areaName => [areaName, { pickup: { method: 'connection-points' } as OnDemandPickup }]),
  ),
  availability: {
    Weekday: [
      { startHour: 6, endHour: 10 },
      { startHour: 14, endHour: 18 },
      { startHour: 22.75, endHour: 23.75 },
    ],
    Saturday: [],
    Sunday: [],
  } satisfies OnDemandAvailability,
};

export const EDMONTON_ON_DEMAND_SERVICE_AREA = {
  features: EDMONTON_ON_DEMAND_FEATURES,
  stopFeatures: EDMONTON_ON_DEMAND_STOPS,
  sourceUrl: 'https://www.edmonton.ca/ets/on-demand-transit',
  sourceLabel: 'City of Edmonton On Demand Transit map',
  sourceRetrievedAt: '2026-10-10',
  serviceName: 'ETS On Demand',
  pickup: { method: 'fixed-stops' } satisfies OnDemandPickup,
  tripRules: "Trips must start or end at the neighbourhood’s assigned transit hub.",
  zoneMetadata: EDMONTON_ON_DEMAND_ZONE_METADATA,
};

/** Stop-to-stop service; the Town publishes stops but no zone boundary, so no polygon is drawn. */
export const COBOURG_ON_DEMAND_SERVICE_AREA = {
  features: [] as GeoJSON.Feature<GeoJSON.Polygon>[],
  stopFeatures: COBOURG_ON_DEMAND_STOP_FEATURES,
  sourceUrl: 'https://www.cobourg.ca/home-property/public-transit/',
  sourceLabel: 'Town of Cobourg On Demand stop map',
  sourceRetrievedAt: '2026-10-10',
  serviceName: 'Cobourg Transit On Demand',
  pickup: { method: 'fixed-stops' } satisfies OnDemandPickup,
  serviceHours: 'Monday–Friday 6:15 AM–9 PM; Saturday 8:15 AM–6:45 PM; Sunday 8:45 AM–3:45 PM.',
  availability: {
    Weekday: [{ startHour: 6.25, endHour: 21 }],
    Saturday: [{ startHour: 8.25, endHour: 18.75 }],
    Sunday: [{ startHour: 8.75, endHour: 15.75 }],
  } satisfies OnDemandAvailability,
};

const MUSKOKA_DRT_SOURCE_URL = 'https://services1.arcgis.com/5Av2OaC0epjp7wD3/arcgis/rest/services/District_DRT_Phase_1_2_Service_Area/FeatureServer/0';
const MUSKOKA_DRT_SOURCE_LABEL = 'District of Muskoka DRT Phase 1.2 service-area layer';

/** Phase 1.2 boundary from the District's Muskoka Transit map layer (shared by the District, 2026-10-10; the District confirmed the map is accurate by email, 2026-11-16, CIV-1726). */
export const MUSKOKA_DRT_SERVICE_AREAS: GeoJSON.Feature<GeoJSON.Polygon>[] = [
  polygonFeature('muskoka-drt', MUSKOKA_DRT_SOURCE_URL, MUSKOKA_DRT_SOURCE_LABEL, [[-79.4077152, 44.9529788], [-79.4032798, 44.9561251], [-79.3728407, 44.9774685], [-79.3439002, 44.9848119], [-79.3081787, 44.9958112], [-79.3067381, 44.9958082], [-79.3052975, 44.9958051], [-79.3042755, 44.995055], [-79.3032535, 44.994305], [-79.2934102, 44.9632788], [-79.2866319, 44.9539609], [-79.2864992, 44.9536933], [-79.2966717, 44.9513184], [-79.3069017, 44.9528217], [-79.315803, 44.9547237], [-79.3247044, 44.9566257], [-79.3328826, 44.9410456], [-79.3367645, 44.9380121], [-79.3371182, 44.9375305], [-79.3418409, 44.9346937], [-79.3427982, 44.9328802], [-79.3432247, 44.9304398], [-79.3423143, 44.922776], [-79.3413954, 44.9190104], [-79.342168, 44.9152448], [-79.3402223, 44.9097488], [-79.3389749, 44.9062743], [-79.3370644, 44.8844842], [-79.316817, 44.8621791], [-79.3072504, 44.8597086], [-79.3066488, 44.8584999], [-79.3058082, 44.8518377], [-79.3049624, 44.8504717], [-79.303916, 44.8490171], [-79.3030869, 44.8470107], [-79.3044458, 44.8423644], [-79.3050614, 44.8415642], [-79.3052579, 44.8415559], [-79.3103344, 44.844052], [-79.3152368, 44.8428652], [-79.3191929, 44.8330676], [-79.3217043, 44.8316157], [-79.3252953, 44.8308877], [-79.3292206, 44.834774], [-79.3278866, 44.8421985], [-79.3262193, 44.8486372], [-79.3233728, 44.8498247], [-79.3210232, 44.85286], [-79.3333512, 44.8622671], [-79.3401877, 44.8784994], [-79.3632891, 44.8953735], [-79.3744411, 44.9057426], [-79.3802287, 44.9043417], [-79.3823942, 44.9040877], [-79.3834324, 44.9045138], [-79.3836606, 44.9051671], [-79.3845995, 44.9062938], [-79.3855446, 44.9074313], [-79.3869595, 44.9080818], [-79.3893576, 44.9090797], [-79.3922771, 44.909778], [-79.3929347, 44.9110871], [-79.3954027, 44.912433], [-79.398119, 44.9142205], [-79.4128431, 44.9211411], [-79.4172611, 44.9300973], [-79.4143063, 44.9322555], [-79.4075591, 44.9288784], [-79.4001746, 44.9279133], [-79.3946318, 44.924222], [-79.3911119, 44.9290531], [-79.4077152, 44.9529788]], 'Gravenhurst–Bracebridge'),
];

export const MUSKOKA_DRT_ON_DEMAND_AGENCY = {
  slug: 'muskoka-drt',
  name: 'District DRT (Muskoka)',
  region: 'Ontario',
  center: [44.913, -79.352] as [number, number],
  url: '',
  bbox: [44.8308877, -79.4172611, 44.9958112, -79.2864992] as [number, number, number, number],
  cities: ['Gravenhurst, Ontario', 'Bracebridge, Ontario'],
  displayArea: 'Gravenhurst–Bracebridge',
  onDemandOnly: true,
  ...ON_DEMAND_ROLLOUT,
  websiteUrl: 'https://www.muskoka.on.ca/DRT',
  onDemandServiceArea: {
    features: MUSKOKA_DRT_SERVICE_AREAS,
    sourceUrl: MUSKOKA_DRT_SOURCE_URL,
    sourceLabel: MUSKOKA_DRT_SOURCE_LABEL,
    sourceRetrievedAt: '2026-10-10',
    serviceName: 'District DRT',
    serviceHours: 'Monday–Friday 7 AM–7 PM; no service on statutory holidays.',
    hoursNote: 'No service on statutory holidays.',
    pickup: { method: 'curb-to-curb', note: 'There are no fixed stops.' } satisfies OnDemandPickup,
    availability: {
      Weekday: [{ startHour: 7, endHour: 19 }],
      Saturday: [],
      Sunday: [],
    } satisfies OnDemandAvailability,
  },
};

const WINKLER_SOURCE_URL = 'https://www.winkler.ca/';
const WINKLER_SOURCE_LABEL = 'City of Winkler On-Demand Transit service zone (agency-supplied)';

/** Service zone the City of Winkler emailed as GeoJSON (2024-11-05 export, received 2026-10-10); two separate pieces. */
export const WINKLER_ON_DEMAND_SERVICE_AREAS: GeoJSON.Feature<GeoJSON.Polygon>[] = [
  polygonFeature('winkler', WINKLER_SOURCE_URL, WINKLER_SOURCE_LABEL, [[-97.9783008, 49.1778446], [-97.9783129, 49.1834679], [-97.9783219, 49.1923396], [-97.9783819, 49.1998413], [-97.9672797, 49.1998634], [-97.9562176, 49.1998843], [-97.9477443, 49.1998866], [-97.9447689, 49.1998845], [-97.9390086, 49.1998883], [-97.9337496, 49.199889], [-97.9333356, 49.1998893], [-97.9331461, 49.1998896], [-97.9111109, 49.1999076], [-97.8996293, 49.1999154], [-97.8996449, 49.192625], [-97.8996896, 49.1778552], [-97.9087838, 49.1778568], [-97.9087838, 49.1775715], [-97.9087906, 49.1703471], [-97.9087723, 49.163554], [-97.9087716, 49.1628167], [-97.9185833, 49.1628054], [-97.9198251, 49.1628037], [-97.9206611, 49.1628029], [-97.9280895, 49.1627935], [-97.9306388, 49.1627903], [-97.9315583, 49.1627893], [-97.953794, 49.1627772], [-97.9648417, 49.1627702], [-97.9649221, 49.1751747], [-97.9684832, 49.1751696], [-97.9760075, 49.1751585], [-97.9760239, 49.1778457], [-97.9783008, 49.1778446]], 'Winkler'),
  polygonFeature('winkler', WINKLER_SOURCE_URL, WINKLER_SOURCE_LABEL, [[-98.0021383, 49.1919164], [-98.0017235, 49.1903899], [-98.0017176, 49.1875389], [-98.0049455, 49.1879215], [-98.0048666, 49.1921499], [-98.0021383, 49.1919164]], 'Winkler'),
];

export const WINKLER_ON_DEMAND_AGENCY = {
  slug: 'winkler',
  name: 'Winkler On-Demand Transit',
  region: 'Manitoba',
  center: [49.1813, -97.9523] as [number, number],
  url: '',
  bbox: [49.1627702, -98.0049455, 49.1999154, -97.8996293] as [number, number, number, number],
  cities: ['Winkler, Manitoba'],
  displayArea: 'Winkler',
  onDemandOnly: true,
  ...ON_DEMAND_ROLLOUT,
  websiteUrl: WINKLER_SOURCE_URL,
  onDemandServiceArea: {
    features: WINKLER_ON_DEMAND_SERVICE_AREAS,
    sourceUrl: WINKLER_SOURCE_URL,
    sourceLabel: WINKLER_SOURCE_LABEL,
    sourceRetrievedAt: '2026-10-10',
    serviceName: 'Winkler On-Demand Transit',
    serviceHours: 'Weekdays 6 AM–6 PM; Saturday 9 AM–6 PM.',
    hoursNote: 'No holiday service.',
    pickup: { method: 'door-to-door' } satisfies OnDemandPickup,
    availability: {
      Weekday: [{ startHour: 6, endHour: 18 }],
      Saturday: [{ startHour: 9, endHour: 18 }],
      Sunday: [],
    } satisfies OnDemandAvailability,
  },
};

const ST_ALBERT_SOURCE_URL = 'https://stalbert.ca/city/transit/tools/via/';
const ST_ALBERT_SOURCE_LABEL = 'St. Albert Transit GTFS-Flex export (agency-supplied)';

/** Zone from St. Albert Transit's GTFS-Flex export (2026-09-29); trips run between the 470 bus stops inside it. */
export const ST_ALBERT_ON_DEMAND_SERVICE_AREAS: GeoJSON.Feature<GeoJSON.Polygon>[] = [
  polygonFeature('st-albert', ST_ALBERT_SOURCE_URL, ST_ALBERT_SOURCE_LABEL, [[-113.679648, 53.659179], [-113.682995, 53.635114], [-113.662138, 53.612869], [-113.650894, 53.594433], [-113.646175, 53.590256], [-113.600855, 53.61623], [-113.590608, 53.610974], [-113.588765, 53.619159], [-113.579066, 53.622977], [-113.575074, 53.625394], [-113.565106, 53.633308], [-113.564656, 53.65202], [-113.600855, 53.660603], [-113.606005, 53.669452], [-113.613043, 53.672808], [-113.639972, 53.677549], [-113.677201, 53.673139], [-113.679648, 53.659179]], 'St. Albert'),
];

export const ST_ALBERT_ON_DEMAND_AGENCY = {
  slug: 'st-albert',
  name: 'St. Albert Transit (StAT)',
  region: 'Alberta',
  center: [53.634, -113.624] as [number, number],
  url: '',
  bbox: [53.590256, -113.682995, 53.677549, -113.564656] as [number, number, number, number],
  cities: ['St. Albert, Alberta'],
  displayArea: 'St. Albert',
  onDemandOnly: true,
  ...ON_DEMAND_ROLLOUT,
  websiteUrl: ST_ALBERT_SOURCE_URL,
  onDemandServiceArea: {
    features: ST_ALBERT_ON_DEMAND_SERVICE_AREAS,
    sourceUrl: ST_ALBERT_SOURCE_URL,
    sourceLabel: ST_ALBERT_SOURCE_LABEL,
    sourceRetrievedAt: '2026-09-29',
    serviceName: 'StAT On-Demand',
    serviceHours: 'Monday–Friday 6:35 PM–midnight; Saturday 6:30 PM–midnight; Sunday 5:55 AM–7 PM.',
    hoursNote: 'Holidays follow Sunday hours.',
    pickup: { method: 'fixed-stops', note: 'Trips use the St. Albert Transit bus stops inside the shaded area.' } satisfies OnDemandPickup,
    availability: {
      Weekday: [{ startHour: 18.583, endHour: 24 }],
      Saturday: [{ startHour: 18.5, endHour: 24 }],
      Sunday: [{ startHour: 5.917, endHour: 19 }],
    } satisfies OnDemandAvailability,
  },
};

export const LEAMINGTON_LT_GO_ON_DEMAND_AGENCY = {
  slug: 'leamington',
  name: 'LT-Go (Leamington)',
  region: 'Ontario',
  center: [42.0365, -82.5994] as [number, number],
  url: '',
  bbox: [42.013602, -82.622378, 42.059424, -82.57644] as [number, number, number, number],
  cities: ['Leamington, Ontario'],
  displayArea: 'Leamington',
  onDemandOnly: true,
  ...ON_DEMAND_ROLLOUT,
  websiteUrl: 'https://www.leamington.ca/our-community/transit/ltgo-on-demand-transit/',
  onDemandServiceArea: {
    features: [] as GeoJSON.Feature<GeoJSON.Polygon>[],
    stopFeatures: LEAMINGTON_LT_GO_STOP_FEATURES,
    sourceUrl: 'https://www.leamington.ca/our-community/transit/ltgo-on-demand-transit/#LTGObusstoplocations',
    sourceLabel: 'Town of Leamington LT-Go stop map',
    sourceRetrievedAt: '2026-10-10',
    serviceName: 'LT-Go On-Demand',
    serviceHours: 'Monday–Friday 6 AM–9:30 PM; Saturday 7 AM–9:30 PM; Sunday 8 AM–7 PM.',
    pickup: { method: 'fixed-stops' } satisfies OnDemandPickup,
    availability: {
      Weekday: [{ startHour: 6, endHour: 21.5 }],
      Saturday: [{ startHour: 7, endHour: 21.5 }],
      Sunday: [{ startHour: 8, endHour: 19 }],
    } satisfies OnDemandAvailability,
  },
};

export const BWG_ON_DEMAND_AGENCY = {
  slug: 'bwg',
  name: 'BWG Transit',
  region: 'Ontario',
  center: [44.1115, -79.57] as [number, number],
  url: '',
  bbox: [44.08491648280247, -79.60701660566266, 44.14262016941413, -79.5460506688907] as [number, number, number, number],
  cities: ['Bradford, Ontario'],
  displayArea: 'Bradford West Gwillimbury',
  onDemandOnly: true,
  ...ON_DEMAND_ROLLOUT,
  websiteUrl: 'https://www.townofbwg.com/living-in-bwg/roads-and-transit/transit/',
  onDemandServiceArea: {
    features: [BWG_ON_DEMAND_SERVICE_AREA],
    sourceUrl: 'https://www.rideargo.com/cities/bwg#scroll-offset',
    sourceLabel: 'Argo service-area map',
    sourceRetrievedAt: '2026-09-22',
    serviceHours: 'Mon–Fri 6:30 AM–7:30 PM; Sat 7:30 AM–7:30 PM; no Sunday service',
    hoursNote: 'No service on statutory holidays.',
    availability: {
      Weekday: [{ startHour: 6.5, endHour: 19.5 }],
      Saturday: [{ startHour: 7.5, endHour: 19.5 }],
      Sunday: [],
    } satisfies OnDemandAvailability,
  },
};

export const CALEDON_ON_DEMAND_AGENCY = {
  slug: 'caledon',
  name: 'Caledon Transit',
  region: 'Ontario',
  center: [43.81, -79.80] as [number, number],
  url: '',
  bbox: [43.714124, -79.887317, 43.906875, -79.694482] as [number, number, number, number],
  cities: ['Caledon, Ontario'],
  displayArea: 'Caledon',
  onDemandOnly: true,
  ...ON_DEMAND_ROLLOUT,
  websiteUrl: 'https://www.caledon.ca/en/town-services/transit.aspx',
  onDemandServiceArea: {
    features: CALEDON_ON_DEMAND_SERVICE_AREAS,
    sourceUrl: CALEDON_SOURCE_URL,
    sourceLabel: CALEDON_SOURCE_LABEL,
    sourceRetrievedAt: '2026-09-22',
    serviceHours: 'Mon–Fri 5:30 AM–8 PM; Sat–Sun 7 AM–7 PM.',
    hoursNote: 'Holidays follow Sunday hours.',
    // Town of Caledon by email (2026-10-10): door-to-door within the zones; Brampton and YRT
    // transfers use designated points at BRT stops on Mayfield Rd and two YRT stops on Barons St.
    pickup: {
      method: 'door-to-door',
      note: 'Transfers to Brampton Transit or York Region Transit use designated pickup points at their bus stops, set when you book.',
    } satisfies OnDemandPickup,
    availability: {
      Weekday: [{ startHour: 5.5, endHour: 20 }],
      Saturday: [{ startHour: 7, endHour: 19 }],
      Sunday: [{ startHour: 7, endHour: 19 }],
    } satisfies OnDemandAvailability,
  },
};

export const BRAMPTON_ON_DEMAND_AGENCY = {
  slug: 'brampton-argo',
  name: 'Brampton Downtown Argo',
  region: 'Ontario',
  center: [43.683, -79.75] as [number, number],
  url: '',
  bbox: [43.65625168700123, -79.7874593596477, 43.707050518667074, -79.71695211321756] as [number, number, number, number],
  cities: ['Brampton, Ontario'],
  displayArea: 'Brampton Downtown',
  onDemandOnly: true,
  ...ON_DEMAND_ROLLOUT,
  websiteUrl: 'https://www.brampton.ca/EN/residents/transit/Pages/Welcome.aspx',
  onDemandServiceArea: {
    features: BRAMPTON_ON_DEMAND_SERVICE_AREAS,
    sourceUrl: BRAMPTON_SOURCE_URL,
    sourceLabel: BRAMPTON_SOURCE_LABEL,
    sourceRetrievedAt: '2026-09-22',
    serviceHours: 'Mon–Fri 5:30 AM–9:30 PM; no Saturday or Sunday service',
    hoursNote: 'No service on statutory holidays.',
    availability: {
      Weekday: [{ startHour: 5.5, endHour: 21.5 }],
      Saturday: [],
      Sunday: [],
    } satisfies OnDemandAvailability,
  },
};
