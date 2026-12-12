# MCP gate: answers changed by this update

Snapshot release-mxg3fst5. 22 changed, 0 new, 0 gone. Read each before merging (CIV-3199).

## standards-mbta

```diff
- {
-  "agency": "Massachusetts Bay Transportation Authority",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 154,
-  "pass": 32,
-  "fail": 122,
-  "routesOnDay": 182,
-  "notRunningInSpan": 28,
-  "totalsNote": "32 pass and 122 fail, 154 routes running in these periods; 28 of the 182 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "19 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (122) are listed with their figures a page at a time (1–40 of 122); passing routes (32) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "7",
-    "name": "7 — City Point - Otis Street & Summer Street",
-    "why": [
-     "Midday: every 45 min (every 24–45 min), not every 15 min or better",
-     "Evening: every 42 min (every 19–42 min), not every 15 min or better"
-    ],
-    "first": "5:15 AM",
-    "last": "10:26 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "8",
-    "name": "8 — Harbor Point - Kenmore Station",
-    "why": [
-     "Midday: every 46 min (every 46 min), not every 15 min or better",
-     "Evening: every 35 min (every 35 min), not every 15 min or better"
-    ],
-    "first": "5:10 AM",
-    "last": "12:25 AM (after midnight)"
-   },
-   {
-    "route": "10",
-    "name": "10 — City Point - Arlington Station",
-    "why": [
-     "Midday: every 37 min (every 37 min), not every 15 min or better",
-     "Evening: every 31 min (every 31 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:15 AM (after midnight)"
-   },
-   {
-    "route": "11",
-    "name": "11 — City Point - Chauncy Street & Summer Street",
-    "why": [
-     "Midday: every 40 min (every 40 min), not every 15 min or better",
-     "Evening: every 61 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:09 AM",
-    "last": "1:15 AM (after midnight)"
-   },
-   {
-    "route": "14",
-    "name": "14 — Roslindale Square - Heath Street",
-    "why": [
-     "Midday: every 63 min (every 63 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "5:40 AM",
-    "last": "7:10 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "16",
-    "name": "16 — Forest Hills Station - Andrew Station or Harbor Point",
-    "why": [
-     "Midday: every 30 min (every 14–30 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:42 AM (after midnight)"
-   },
-   {
-    "route": "17",
-    "name": "17 — Fields Corner Station - Andrew Station",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 73 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "10:05 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "18",
-    "name": "18 — Ashmont Station - Andrew Station",
-    "why": [
-     "Midday: every 95 min (every 85–95 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (1), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:55 AM",
-    "last": "7:05 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "19",
-    "name": "19 — Fields Corner Station - Kenmore or Ruggles Station",
-    "why": [
-     "Midday: every 70 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "5:50 AM",
-    "last": "7:20 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "21",
-    "name": "21 — Ashmont Station - Forest Hills Station",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 20 min (every 20 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "12:39 AM (after midnight)"
-   },
-   {
-    "route": "24",
-    "name": "24 — Wakefield Avenue & Truman Parkway - Ashmont Station",
-    "why": [
-     "Midday: every 40 min (every 40 min), not every 15 min or better",
-     "Evening: every 40 min (every 40 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "1:04 AM (after midnight)"
-   },
-   {
-    "route": "26",
-    "name": "26 — Ashmont Station - Norfolk Street Loop",
-    "why": [
-     "Midday: every 35 min (every 35 min), not every 15 min or better",
-     "Evening: every 32 min (every 32 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:18 AM (after midnight)"
-   },
-   {
-    "route": "29",
-    "name": "29 — Mattapan Station - Jackson Square Station",
-    "why": [
-     "Midday: every 90 min (Irregular), not every 15 min or better",
-     "Evening: every 75 min (every 70–75 min), not every 15 min or better"
-    ],
-    "first": "6:20 AM",
-    "last": "1 AM (after midnight)"
-   },
-   {
-    "route": "30",
-    "name": "30 — Mattapan Station - Forest Hills Station",
-    "why": [
-     "Midday: every 55 min (every 35–55 min), not every 15 min or better",
-     "Evening: every 42 min (every 42 min), not every 15 min or better"
-    ],
-    "first": "5:25 AM",
-    "last": "12:35 AM (after midnight)"
-   },
-   {
-    "route": "33",
-    "name": "33 — River Street & Milton Street - Mattapan Station",
-    "why": [
-     "Midday: every 82 min (every 64 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "5:12 AM",
-    "last": "7:50 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "34",
-    "name": "34 — Dedham Mall - Forest Hills Station",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 29 min (every 29 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:35 AM (after midnight)"
-   },
-   {
-    "route": "34E",
-    "name": "34E — Walpole Center - Forest Hills Station",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 50 min (every 30–50 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1 AM (after midnight)"
-   },
-   {
-    "route": "35",
-    "name": "35 — Dedham Mall or Stimson Street - Forest Hills Station",
-    "why": [
-     "Midday: every 40 min (every 35–40 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "5:20 AM",
-    "last": "9:13 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "36",
-    "name": "36 — Millennium Park or VA Hospital - Forest Hills Station",
-    "why": [
-     "Midday: every 68 min (every 41–135 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:30 AM (after midnight)"
-   },
-   {
-    "route": "37",
-    "name": "37 — Baker Street & Vermont Street - Forest Hills Station",
-    "why": [
-     "Midday: every 43 min (every 43 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "5:40 AM",
-    "last": "7:36 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "38",
-    "name": "38 — Wren Street - Forest Hills Station",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: every 129 min (every 102–129 min), not every 15 min or better"
-    ],
-    "first": "5:30 AM",
-    "last": "11:20 PM"
-   },
-   {
-    "route": "40",
-    "name": "40 — Georgetowne - Forest Hills Station",
-    "why": [
-     "Midday: every 62 min (every 62 min), not every 15 min or better",
-     "Evening: every 103 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:20 AM",
-    "last": "9:35 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "41",
-    "name": "41 — Centre Street & Eliot Street - JFK/UMass Station",
-    "why": [
-     "Midday: every 49 min (every 49 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "5:05 AM",
-    "last": "9:03 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "42",
-    "name": "42 — Forest Hills Station - Nubian Station",
-    "why": [
-     "Midday: every 23 min (every 23 min), not every 15 min or better",
-     "Evening: every 25 min (every 25 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "12:50 AM (after midnight)"
-   },
-   {
-    "route": "43",
-    "name": "43 — Ruggles Station - Park Street Station",
-    "why": [
-     "Midday: every 45 min (every 45 min), not every 15 min or better",
-     "Evening: every 45 min (every 45 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "12:45 AM (after midnight)"
-   },
-   {
-    "route": "44",
-    "name": "44 — Jackson Square Station - Ruggles Station",
-    "why": [
-     "Midday: every 29 min (every 29 min), not every 15 min or better",
-     "Evening: every 29 min (every 23–29 min), not every 15 min or better"
-    ],
-    "first": "5:08 AM",
-    "last": "1:10 AM (after midnight)"
-   },
-   {
-    "route": "45",
-    "name": "45 — Franklin Park - Ruggles Station",
-    "why": [
-     "Midday: every 25 min (every 25 min), not every 15 min or better",
-     "Evening: every 30 min (every 21–30 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1 AM (after midnight)"
-   },
-   {
-    "route": "47",
-    "name": "47 — Central Square, Cambridge - Broadway Station",
-    "why": [
-     "Midday: every 30 min (every 20 min until 10:55 AM, then every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:18 AM",
-    "last": "1 AM (after midnight)"
-   },
-   {
-    "route": "50",
-    "name": "50 — Cleary Square - Forest Hills Station",
-    "why": [
-     "Midday: every 56 min (every 56 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6 AM",
-    "last": "10:25 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "51",
-    "name": "51 — Reservoir Station - Forest Hills Station",
-    "why": [
-     "Midday: every 62 min (every 62 min), not every 15 min or better",
-     "Evening: every 86 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:55 AM",
-    "last": "10 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "52",
-    "name": "52 — Dedham Mall - Watertown Yard",
-    "why": [
-     "Midday: every 52 min (every 52 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:25 AM",
-    "last": "6:51 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "55",
-    "name": "55 — West Fenway - Arlington Station",
-    "why": [
-     "Midday: every 81 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "9:50 AM",
-    "last": "3:50 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "59",
-    "name": "59 — Needham Junction - Watertown Square",
-    "why": [
-     "Midday: every 50 min (every 50 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:05 AM",
-    "last": "7:50 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "60",
-    "name": "60 — Chestnut Hill - Kenmore Station",
-    "why": [
-     "Midday: every 80 min (every 80 min), not every 15 min or better",
-     "Evening: every 60 min (every 34 min until 8:30 PM, then every 60 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "12:16 AM (after midnight)"
-   },
-   {
-    "route": "61",
-    "name": "61 — North Waltham - Waltham Center",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "5:55 AM",
-    "last": "8:11 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "62",
-    "name": "62 — Bedford VA Hospital - Alewife Station",
-    "why": [
-     "Midday: every 63 min (every 58–63 min), not every 15 min or better",
-     "Evening: every 35 min (every 35 min), not every 15 min or better"
-    ],
-    "first": "5:10 AM",
-    "last": "10:25 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "64",
-    "name": "64 — Oak Square - Kendall/MIT Station",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:05 AM",
-    "last": "1:03 AM (after midnight)"
-   },
-   {
-    "route": "65",
-    "name": "65 — Brighton Center - Ruggles Station",
-    "why": [
-     "Midday: every 30 min (every 15 min until 9:50 AM, then every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 14 min until 7:45 PM, then every 30 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "1:05 AM (after midnight)"
-   },
-   {
-    "route": "67",
-    "name": "67 — Turkey Hill - Alewife Station",
-    "why": [
-     "Midday: every 50 min (every 50 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (7), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6 AM",
-    "last": "8:20 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "68",
-    "name": "68 — Harvard Square - Kendall/MIT Station",
-    "why": [
-     "Midday: every 40 min (every 40 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:25 AM",
-    "last": "6:15 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–40 of 122",
-  "more": "Call again with offset 40 for the next 40 failing routes.",
-  "passing": [
-   "1",
-   "9",
-   "15",
-   "22",
-   "23",
-   "28",
-   "31",
-   "32",
-   "39",
-   "57",
-   "66",
-   "71",
-   "73",
-   "77",
-   "104",
-   "109",
-   "110",
-   "111",
-   "116",
-   "B",
-   "Blue Line",
-   "C",
-   "D",
-   "E",
-   "Mattapan Line",
-   "Orange Line",
-   "Red Line",
-   "SL1",
-   "SL2",
-   "SL3",
-   "SL4",
-   "SL5"
-  ],
-  "failing": [
-   "7",
-   "8",
-   "10",
-   "11",
-   "14",
-   "16",
-   "17",
-   "18",
-   "19",
-   "21",
-   "24",
-   "26",
-   "29",
-   "30",
-   "33",
-   "34",
-   "34E",
-   "35",
-   "36",
-   "37",
-   "38",
-   "40",
-   "41",
-   "42",
-   "43",
-   "44",
-   "45",
-   "47",
-   "50",
-   "51",
-   "52",
-   "55",
-   "59",
-   "60",
-   "61",
-   "62",
-   "64",
-   "65",
-   "67",
-   "68",
-   "69",
-   "70",
-   "74",
-   "75",
-   "76",
-   "78",
-   "80",
-   "83",
-   "85",
-   "86",
-   "87",
-   "88",
-   "89",
-   "90",
-   "91",
-   "92",
-   "93",
-   "94",
-   "95",
-   "96",
-   "97",
-   "99",
-   "100",
-   "101",
-   "105",
-   "106",
-   "108",
-   "112",
-   "114",
-   "119",
-   "120",
-   "132",
-   "134",
-   "137",
-   "201",
-   "210",
-   "211",
-   "215",
-   "216",
-   "220",
-   "222",
-   "225",
-   "226",
-   "230",
-   "236",
-   "238",
-   "240",
-   "245",
-   "350",
-   "411",
-   "426",
-   "429",
-   "430",
-   "435",
-   "436",
-   "441",
-   "442",
-   "450",
-   "455",
-   "465",
-   "504",
-   "553",
-   "712",
-   "713",
-   "714",
-   "716",
-   "Charlestown Ferry",
-   "CT3",
-   "East Boston Ferry",
-   "Fairmount Line",
-   "Fall River/New Bedford Line",
-   "Fitchburg Line",
-   "Framingham/Worcester Line",
-   "Franklin/Foxboro Line",
-   "Greenbush Line",
-   "Haverhill Line",
-   "Hingham/Hull Ferry",
-   "Kingston Line",
-   "Lowell Line",
-   "Needham Line",
-   "Newburyport/Rockport Line",
-   "Providence/Stoughton Line"
-  ],
-  "startsAfterSpanOpens": [
-   "55"
-  ],
-  "endsBeforeSpanCloses": [
-   "7",
-   "14",
-   "17",
-   "18",
-   "19",
-   "33",
-   "35",
-   "37",
-   "40",
-   "41",
-   "50",
-   "51",
-   "52",
-   "55",
-   "59",
-   "61",
-   "62",
-   "67",
-   "68",
-   "76",
-   "85",
-   "92",
-   "97",
-   "105",
-   "112",
-   "114",
-   "119",
-   "137",
-   "211",
-   "236",
-   "245",
-   "350",
-   "411",
-   "429",
-   "430",
-   "436",
-   "441",
-   "465",
-   "504",
-   "553",
-   "714",
-   "716",
-   "Charlestown Ferry",
-   "CT3",
-   "East Boston Ferry",
-   "Fairmount Line",
-   "Hingham/Hull Ferry"
-  ],
-  "notRunningRoutes": [
-   "4",
-   "89/93",
-   "121",
-   "131",
-   "171",
-   "202",
-   "217",
-   "351",
-   "354",
-   "424",
-   "428",
-   "439",
-   "441/442",
-   "451",
-   "456",
-   "501",
-   "505",
-   "554",
-   "556",
-   "558",
-   "Franklin Line Shuttle",
-   "Harbor Loop Ferry",
-   "Hingham Ferry",
-   "Lynn Ferry",
-   "Quincy Ferry",
-   "SLW",
-   "Winthrop Ferry",
-   "Worcester Line Shuttle"
-  ],
-  "someTripsOnlyRoutes": [
-   "4",
-   "131",
-   "202",
-   "354",
-   "439",
-   "451",
-   "456",
-   "501",
-   "505",
-   "554",
-   "556",
-   "558",
-   "Franklin Line Shuttle",
-   "Harbor Loop Ferry",
-   "Hingham Ferry",
-   "Lynn Ferry",
-   "Quincy Ferry",
-   "SLW",
-   "Winthrop Ferry"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=mbta&h=15&day=Weekday",
-  "scheduleValidThrough": "2026-12-12",
-  "source": "Atlas's published schedule data for this agency.",
-  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
-  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Massachusetts Bay Transportation Authority",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 154,
+  "pass": 32,
+  "fail": 122,
+  "routesOnDay": 182,
+  "notRunningInSpan": 28,
+  "totalsNote": "32 pass and 122 fail, 154 routes running in these periods; 28 of the 182 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "19 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (122) are listed with their figures a page at a time (1–40 of 122); passing routes (32) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "7",
+    "name": "7 — City Point - Otis Street & Summer Street",
+    "why": [
+     "Midday: every 45 min (every 24–45 min), not every 15 min or better",
+     "Evening: every 42 min (every 19–42 min), not every 15 min or better"
+    ],
+    "first": "5:15 AM",
+    "last": "10:26 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "8",
+    "name": "8 — Harbor Point - Kenmore Station",
+    "why": [
+     "Midday: every 46 min (every 46 min), not every 15 min or better",
+     "Evening: every 35 min (every 35 min), not every 15 min or better"
+    ],
+    "first": "5:10 AM",
+    "last": "12:25 AM (after midnight)"
+   },
+   {
+    "route": "10",
+    "name": "10 — City Point - Arlington Station",
+    "why": [
+     "Midday: every 37 min (every 37 min), not every 15 min or better",
+     "Evening: every 31 min (every 31 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:15 AM (after midnight)"
+   },
+   {
+    "route": "11",
+    "name": "11 — City Point - Chauncy Street & Summer Street",
+    "why": [
+     "Midday: every 40 min (every 40 min), not every 15 min or better",
+     "Evening: every 61 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:09 AM",
+    "last": "1:15 AM (after midnight)"
+   },
+   {
+    "route": "14",
+    "name": "14 — Roslindale Square - Heath Street",
+    "why": [
+     "Midday: every 63 min (every 63 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "5:40 AM",
+    "last": "7:10 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "16",
+    "name": "16 — Forest Hills Station - Andrew Station or Harbor Point",
+    "why": [
+     "Midday: every 30 min (every 14–30 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:42 AM (after midnight)"
+   },
+   {
+    "route": "17",
+    "name": "17 — Fields Corner Station - Andrew Station",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 73 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "10:05 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "18",
+    "name": "18 — Ashmont Station - Andrew Station",
+    "why": [
+     "Midday: every 95 min (every 85–95 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (1), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:55 AM",
+    "last": "7:05 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "19",
+    "name": "19 — Fields Corner Station - Kenmore or Ruggles Station",
+    "why": [
+     "Midday: every 70 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "5:50 AM",
+    "last": "7:20 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "21",
+    "name": "21 — Ashmont Station - Forest Hills Station",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 20 min (every 20 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "12:39 AM (after midnight)"
+   },
+   {
+    "route": "24",
+    "name": "24 — Wakefield Avenue & Truman Parkway - Ashmont Station",
+    "why": [
+     "Midday: every 40 min (every 40 min), not every 15 min or better",
+     "Evening: every 40 min (every 40 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "1:04 AM (after midnight)"
+   },
+   {
+    "route": "26",
+    "name": "26 — Ashmont Station - Norfolk Street Loop",
+    "why": [
+     "Midday: every 35 min (every 35 min), not every 15 min or better",
+     "Evening: every 32 min (every 32 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:18 AM (after midnight)"
+   },
+   {
+    "route": "29",
+    "name": "29 — Mattapan Station - Jackson Square Station",
+    "why": [
+     "Midday: every 90 min (Irregular), not every 15 min or better",
+     "Evening: every 75 min (every 70–75 min), not every 15 min or better"
+    ],
+    "first": "6:20 AM",
+    "last": "1 AM (after midnight)"
+   },
+   {
+    "route": "30",
+    "name": "30 — Mattapan Station - Forest Hills Station",
+    "why": [
+     "Midday: every 55 min (every 35–55 min), not every 15 min or better",
+     "Evening: every 42 min (every 42 min), not every 15 min or better"
+    ],
+    "first": "5:25 AM",
+    "last": "12:35 AM (after midnight)"
+   },
+   {
+    "route": "33",
+    "name": "33 — River Street & Milton Street - Mattapan Station",
+    "why": [
+     "Midday: every 82 min (every 64 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "5:12 AM",
+    "last": "7:50 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "34",
+    "name": "34 — Dedham Mall - Forest Hills Station",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 29 min (every 29 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:35 AM (after midnight)"
+   },
+   {
+    "route": "34E",
+    "name": "34E — Walpole Center - Forest Hills Station",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 50 min (every 30–50 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1 AM (after midnight)"
+   },
+   {
+    "route": "35",
+    "name": "35 — Dedham Mall or Stimson Street - Forest Hills Station",
+    "why": [
+     "Midday: every 40 min (every 35–40 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "5:20 AM",
+    "last": "9:13 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "36",
+    "name": "36 — Millennium Park or VA Hospital - Forest Hills Station",
+    "why": [
+     "Midday: every 68 min (every 41–135 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:30 AM (after midnight)"
+   },
+   {
+    "route": "37",
+    "name": "37 — Baker Street & Vermont Street - Forest Hills Station",
+    "why": [
+     "Midday: every 43 min (every 43 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "5:40 AM",
+    "last": "7:36 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "38",
+    "name": "38 — Wren Street - Forest Hills Station",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: every 129 min (every 102–129 min), not every 15 min or better"
+    ],
+    "first": "5:30 AM",
+    "last": "11:20 PM"
+   },
+   {
+    "route": "40",
+    "name": "40 — Georgetowne - Forest Hills Station",
+    "why": [
+     "Midday: every 62 min (every 62 min), not every 15 min or better",
+     "Evening: every 103 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:20 AM",
+    "last": "9:35 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "41",
+    "name": "41 — Centre Street & Eliot Street - JFK/UMass Station",
+    "why": [
+     "Midday: every 49 min (every 49 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "5:05 AM",
+    "last": "9:03 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "42",
+    "name": "42 — Forest Hills Station - Nubian Station",
+    "why": [
+     "Midday: every 23 min (every 23 min), not every 15 min or better",
+     "Evening: every 25 min (every 25 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "12:50 AM (after midnight)"
+   },
+   {
+    "route": "43",
+    "name": "43 — Ruggles Station - Park Street Station",
+    "why": [
+     "Midday: every 45 min (every 45 min), not every 15 min or better",
+     "Evening: every 45 min (every 45 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "12:45 AM (after midnight)"
+   },
+   {
+    "route": "44",
+    "name": "44 — Jackson Square Station - Ruggles Station",
+    "why": [
+     "Midday: every 29 min (every 29 min), not every 15 min or better",
+     "Evening: every 29 min (every 23–29 min), not every 15 min or better"
+    ],
+    "first": "5:08 AM",
+    "last": "1:10 AM (after midnight)"
+   },
+   {
+    "route": "45",
+    "name": "45 — Franklin Park - Ruggles Station",
+    "why": [
+     "Midday: every 25 min (every 25 min), not every 15 min or better",
+     "Evening: every 30 min (every 21–30 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1 AM (after midnight)"
+   },
+   {
+    "route": "47",
+    "name": "47 — Central Square, Cambridge - Broadway Station",
+    "why": [
+     "Midday: every 30 min (every 20 min until 10:55 AM, then every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:18 AM",
+    "last": "1 AM (after midnight)"
+   },
+   {
+    "route": "50",
+    "name": "50 — Cleary Square - Forest Hills Station",
+    "why": [
+     "Midday: every 56 min (every 56 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6 AM",
+    "last": "10:25 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "51",
+    "name": "51 — Reservoir Station - Forest Hills Station",
+    "why": [
+     "Midday: every 62 min (every 62 min), not every 15 min or better",
+     "Evening: every 86 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:55 AM",
+    "last": "10 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "52",
+    "name": "52 — Dedham Mall - Watertown Yard",
+    "why": [
+     "Midday: every 52 min (every 52 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:25 AM",
+    "last": "6:51 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "55",
+    "name": "55 — West Fenway - Arlington Station",
+    "why": [
+     "Midday: every 81 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "9:50 AM",
+    "last": "3:50 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "59",
+    "name": "59 — Needham Junction - Watertown Square",
+    "why": [
+     "Midday: every 50 min (every 50 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:05 AM",
+    "last": "7:50 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "60",
+    "name": "60 — Chestnut Hill - Kenmore Station",
+    "why": [
+     "Midday: every 80 min (every 80 min), not every 15 min or better",
+     "Evening: every 60 min (every 34 min until 8:30 PM, then every 60 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "12:16 AM (after midnight)"
+   },
+   {
+    "route": "61",
+    "name": "61 — North Waltham - Waltham Center",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "5:55 AM",
+    "last": "8:11 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "62",
+    "name": "62 — Bedford VA Hospital - Alewife Station",
+    "why": [
+     "Midday: every 63 min (every 58–63 min), not every 15 min or better",
+     "Evening: every 35 min (every 35 min), not every 15 min or better"
+    ],
+    "first": "5:10 AM",
+    "last": "10:25 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "64",
+    "name": "64 — Oak Square - Kendall/MIT Station",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:05 AM",
+    "last": "1:03 AM (after midnight)"
+   },
+   {
+    "route": "65",
+    "name": "65 — Brighton Center - Ruggles Station",
+    "why": [
+     "Midday: every 30 min (every 15 min until 9:50 AM, then every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 14 min until 7:45 PM, then every 30 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "1:05 AM (after midnight)"
+   },
+   {
+    "route": "67",
+    "name": "67 — Turkey Hill - Alewife Station",
+    "why": [
+     "Midday: every 50 min (every 50 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (7), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6 AM",
+    "last": "8:20 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "68",
+    "name": "68 — Harvard Square - Kendall/MIT Station",
+    "why": [
+     "Midday: every 40 min (every 40 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:25 AM",
+    "last": "6:15 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–40 of 122",
+  "more": "Call again with offset 40 for the next 40 failing routes.",
+  "passing": [
+   "1",
+   "9",
+   "15",
+   "22",
+   "23",
+   "28",
+   "31",
+   "32",
+   "39",
+   "57",
+   "66",
+   "71",
+   "73",
+   "77",
+   "104",
+   "109",
+   "110",
+   "111",
+   "116",
+   "B",
+   "Blue Line",
+   "C",
+   "D",
+   "E",
+   "Mattapan Line",
+   "Orange Line",
+   "Red Line",
+   "SL1",
+   "SL2",
+   "SL3",
+   "SL4",
+   "SL5"
+  ],
+  "failing": [
+   "7",
+   "8",
+   "10",
+   "11",
+   "14",
+   "16",
+   "17",
+   "18",
+   "19",
+   "21",
+   "24",
+   "26",
+   "29",
+   "30",
+   "33",
+   "34",
+   "34E",
+   "35",
+   "36",
+   "37",
+   "38",
+   "40",
+   "41",
+   "42",
+   "43",
+   "44",
+   "45",
+   "47",
+   "50",
+   "51",
+   "52",
+   "55",
+   "59",
+   "60",
+   "61",
+   "62",
+   "64",
+   "65",
+   "67",
+   "68",
+   "69",
+   "70",
+   "74",
+   "75",
+   "76",
+   "78",
+   "80",
+   "83",
+   "85",
+   "86",
+   "87",
+   "88",
+   "89",
+   "90",
+   "91",
+   "92",
+   "93",
+   "94",
+   "95",
+   "96",
+   "97",
+   "99",
+   "100",
+   "101",
+   "105",
+   "106",
+   "108",
+   "112",
+   "114",
+   "119",
+   "120",
+   "132",
+   "134",
+   "137",
+   "201",
+   "210",
+   "211",
+   "215",
+   "216",
+   "220",
+   "222",
+   "225",
+   "226",
+   "230",
+   "236",
+   "238",
+   "240",
+   "245",
+   "350",
+   "411",
+   "426",
+   "429",
+   "430",
+   "435",
+   "436",
+   "441",
+   "442",
+   "450",
+   "455",
+   "465",
+   "504",
+   "553",
+   "712",
+   "713",
+   "714",
+   "716",
+   "Charlestown Ferry",
+   "CT3",
+   "East Boston Ferry",
+   "Fairmount Line",
+   "Fall River/New Bedford Line",
+   "Fitchburg Line",
+   "Framingham/Worcester Line",
+   "Franklin/Foxboro Line",
+   "Greenbush Line",
+   "Haverhill Line",
+   "Hingham/Hull Ferry",
+   "Kingston Line",
+   "Lowell Line",
+   "Needham Line",
+   "Newburyport/Rockport Line",
+   "Providence/Stoughton Line"
+  ],
+  "startsAfterSpanOpens": [
+   "55"
+  ],
+  "endsBeforeSpanCloses": [
+   "7",
+   "14",
+   "17",
+   "18",
+   "19",
+   "33",
+   "35",
+   "37",
+   "40",
+   "41",
+   "50",
+   "51",
+   "52",
+   "55",
+   "59",
+   "61",
+   "62",
+   "67",
+   "68",
+   "76",
+   "85",
+   "92",
+   "97",
+   "105",
+   "112",
+   "114",
+   "119",
+   "137",
+   "211",
+   "236",
+   "245",
+   "350",
+   "411",
+   "429",
+   "430",
+   "436",
+   "441",
+   "465",
+   "504",
+   "553",
+   "714",
+   "716",
+   "Charlestown Ferry",
+   "CT3",
+   "East Boston Ferry",
+   "Fairmount Line",
+   "Hingham/Hull Ferry"
+  ],
+  "notRunningRoutes": [
+   "4",
+   "89/93",
+   "121",
+   "131",
+   "171",
+   "202",
+   "217",
+   "351",
+   "354",
+   "424",
+   "428",
+   "439",
+   "441/442",
+   "451",
+   "456",
+   "501",
+   "505",
+   "554",
+   "556",
+   "558",
+   "Franklin Line Shuttle",
+   "Harbor Loop Ferry",
+   "Hingham Ferry",
+   "Lynn Ferry",
+   "Quincy Ferry",
+   "SLW",
+   "Winthrop Ferry",
+   "Worcester Line Shuttle"
+  ],
+  "someTripsOnlyRoutes": [
+   "4",
+   "131",
+   "202",
+   "354",
+   "439",
+   "451",
+   "456",
+   "501",
+   "505",
+   "554",
+   "556",
+   "558",
+   "Franklin Line Shuttle",
+   "Harbor Loop Ferry",
+   "Hingham Ferry",
+   "Lynn Ferry",
+   "Quincy Ferry",
+   "SLW",
+   "Winthrop Ferry"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=mbta&h=15&day=Weekday",
+  "scheduleValidThrough": "2026-12-12",
+  "source": "Atlas's published schedule data for this agency.",
+  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
+  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## standards-hamilton

```diff
- {
-  "agency": "Hamilton Street Railway",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 29,
-  "pass": 1,
-  "fail": 28,
-  "routesOnDay": 31,
-  "notRunningInSpan": 2,
-  "totalsNote": "1 pass and 28 fail, 29 routes running in these periods; 2 of the 31 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (28) are listed with their figures a page at a time (1–28 of 28); passing routes (1) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "02",
-    "name": "2 — Barton",
-    "why": [
-     "Evening: every 15 min typical wait is within every 15 min, but the map's filter leaves it out because some waits in the period run longer (every 10 min until 7:55 PM, then every 15 min)"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:33 AM (after midnight)"
-   },
-   {
-    "route": "03",
-    "name": "3 — Cannon",
-    "why": [
-     "Midday: every 30 min (every 15 min until 10:05 AM, then every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:41 AM",
-    "last": "1:20 AM (after midnight)"
-   },
-   {
-    "route": "04",
-    "name": "4 — Bayfront",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:20 AM (after midnight)"
-   },
-   {
-    "route": "05",
-    "name": "5 — Delaware",
-    "why": [
-     "Midday: every 30 min (every 10–30 min), not every 15 min or better",
-     "Evening: every 37 min (every 10–52 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:57 AM (after midnight)"
-   },
-   {
-    "route": "06",
-    "name": "6 — Aberdeen",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 61 min (every 61 min), not every 15 min or better"
-    ],
-    "first": "5:20 AM",
-    "last": "1:29 AM (after midnight)"
-   },
-   {
-    "route": "07",
-    "name": "7 — Locke",
-    "why": [
-     "Midday: every 30 min (every 25–30 min), not every 15 min or better",
-     "Evening: every 62 min (every 62 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "1:18 AM (after midnight)"
-   },
-   {
-    "route": "08",
-    "name": "8 — York",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "5:10 AM",
-    "last": "1:52 AM (after midnight)"
-   },
-   {
-    "route": "10",
-    "name": "10 — B-Line Express",
-    "why": [
-     "Evening: every 30 min (every 12–30 min), not every 15 min or better"
-    ],
-    "first": "5:30 AM",
-    "last": "1:05 AM (after midnight)"
-   },
-   {
-    "route": "11",
-    "name": "11 — Parkdale",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "1:10 AM (after midnight)"
-   },
-   {
-    "route": "16",
-    "name": "16 — Ancaster",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:02 AM (after midnight)"
-   },
-   {
-    "route": "18",
-    "name": "18 — Waterdown Mountaineer",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:15 AM (after midnight)"
-   },
-   {
-    "route": "20",
-    "name": "20 — A-Line Express",
-    "why": [
-     "Midday: every 20 min (every 10 min until 10:44 AM, then every 20 min), not every 15 min or better",
-     "Evening: every 20 min (every 15 min until 7:52 PM, then every 20 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "1:08 AM (after midnight)"
-   },
-   {
-    "route": "21",
-    "name": "21 — Upper Kenilworth",
-    "why": [
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:04 AM",
-    "last": "1:20 AM (after midnight)"
-   },
-   {
-    "route": "22",
-    "name": "22 — Upper Ottawa",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "1:20 AM (after midnight)"
-   },
-   {
-    "route": "23",
-    "name": "23 — Upper Gage",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:20 AM (after midnight)"
-   },
-   {
-    "route": "24",
-    "name": "24 — Upper Sherman",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:05 AM",
-    "last": "1 AM (after midnight)"
-   },
-   {
-    "route": "25",
-    "name": "25 — Upper Wentworth",
-    "why": [
-     "Evening: every 20 min (every 20 min), not every 15 min or better"
-    ],
-    "first": "5:17 AM",
-    "last": "1:20 AM (after midnight)"
-   },
-   {
-    "route": "26",
-    "name": "26 — Upper Wellington",
-    "why": [
-     "Evening: every 20 min (every 20 min), not every 15 min or better"
-    ],
-    "first": "5:09 AM",
-    "last": "1:37 AM (after midnight)"
-   },
-   {
-    "route": "27",
-    "name": "27 — Upper James",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:20 AM (after midnight)"
-   },
-   {
-    "route": "33",
-    "name": "33 — Sanatorium",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 35 min (every 30–35 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "1:20 AM (after midnight)"
-   },
-   {
-    "route": "34",
-    "name": "34 — Upper Paradise",
-    "why": [
-     "Midday: every 61 min (Irregular), not every 15 min or better",
-     "Evening: every 93 min (every 62 min), not every 15 min or better"
-    ],
-    "first": "5:07 AM",
-    "last": "12:30 AM (after midnight)"
-   },
-   {
-    "route": "35",
-    "name": "35 — College",
-    "why": [
-     "Midday: every 40 min (every 20–40 min), not every 15 min or better",
-     "Evening: every 61 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:20 AM (after midnight)"
-   },
-   {
-    "route": "41",
-    "name": "41 — Mohawk",
-    "why": [
-     "Midday: every 40 min (every 20–40 min), not every 15 min or better",
-     "Evening: every 43 min (every 20–43 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:14 AM (after midnight)"
-   },
-   {
-    "route": "43",
-    "name": "43 — Stone Church",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:19 AM (after midnight)"
-   },
-   {
-    "route": "44",
-    "name": "44 — Rymal",
-    "why": [
-     "Midday: every 29 min (every 23–29 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:55 AM (after midnight)"
-   },
-   {
-    "route": "51",
-    "name": "51 — University",
-    "why": [
-     "Evening: every 15 min typical wait is within every 15 min, but the map's filter leaves it out because some waits in the period run longer (every 15 min until 10:33 PM)"
-    ],
-    "first": "5 AM",
-    "last": "2:26 AM (after midnight)"
-   },
-   {
-    "route": "52",
-    "name": "52 — Dundas Local",
-    "why": [
-     "Midday: every 40 min (every 40 min), not every 15 min or better",
-     "Evening: every 40 min (every 40 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "1:18 AM (after midnight)"
-   },
-   {
-    "route": "55",
-    "name": "55 — Stoney Creek Central",
-    "why": [
-     "Midday: every 30 min (every 15–30 min), not every 15 min or better",
-     "Evening: every 30 min (every 16–59 min), not every 15 min or better"
-    ],
-    "first": "5:02 AM",
-    "last": "1:20 AM (after midnight)"
-   }
-  ],
-  "shown": "1–28 of 28",
-  "passing": [
-   "01"
-  ],
-  "failing": [
-   "02",
-   "03",
-   "04",
-   "05",
-   "06",
-   "07",
-   "08",
-   "10",
-   "11",
-   "16",
-   "18",
-   "20",
-   "21",
-   "22",
-   "23",
-   "24",
-   "25",
-   "26",
-   "27",
-   "33",
-   "34",
-   "35",
-   "41",
-   "43",
-   "44",
-   "51",
-   "52",
-   "55"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [],
-  "notRunningRoutes": [
-   "12",
-   "X IND"
-  ],
-  "someTripsOnlyRoutes": [
-   "12"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=hamilton&h=15&day=Weekday",
-  "scheduleValidThrough": "2026-12-26",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 26, 2026.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains public sector Data made available under the City of Hamilton’s Open Data Licence](https://www.hamilton.ca/city-initiatives/strategies-actions/open-data-licence-terms-and-conditions)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Hamilton Street Railway",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 29,
+  "pass": 1,
+  "fail": 28,
+  "routesOnDay": 31,
+  "notRunningInSpan": 2,
+  "totalsNote": "1 pass and 28 fail, 29 routes running in these periods; 2 of the 31 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (28) are listed with their figures a page at a time (1–28 of 28); passing routes (1) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "02",
+    "name": "2 — Barton",
+    "why": [
+     "Evening: every 15 min typical wait is within every 15 min, but the map's filter leaves it out because some waits in the period run longer (every 10 min until 7:55 PM, then every 15 min); the filter keeps it only at every 20 min or better. This period fails by the map's rule, not by its typical wait"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:33 AM (after midnight)"
+   },
+   {
+    "route": "03",
+    "name": "3 — Cannon",
+    "why": [
+     "Midday: every 30 min (every 15 min until 10:05 AM, then every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:41 AM",
+    "last": "1:20 AM (after midnight)"
+   },
+   {
+    "route": "04",
+    "name": "4 — Bayfront",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:20 AM (after midnight)"
+   },
+   {
+    "route": "05",
+    "name": "5 — Delaware",
+    "why": [
+     "Midday: every 30 min (every 10–30 min), not every 15 min or better",
+     "Evening: every 37 min (every 10–52 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:57 AM (after midnight)"
+   },
+   {
+    "route": "06",
+    "name": "6 — Aberdeen",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 61 min (every 61 min), not every 15 min or better"
+    ],
+    "first": "5:20 AM",
+    "last": "1:29 AM (after midnight)"
+   },
+   {
+    "route": "07",
+    "name": "7 — Locke",
+    "why": [
+     "Midday: every 30 min (every 25–30 min), not every 15 min or better",
+     "Evening: every 62 min (every 62 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "1:18 AM (after midnight)"
+   },
+   {
+    "route": "08",
+    "name": "8 — York",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "5:10 AM",
+    "last": "1:52 AM (after midnight)"
+   },
+   {
+    "route": "10",
+    "name": "10 — B-Line Express",
+    "why": [
+     "Evening: every 30 min (every 12–30 min), not every 15 min or better"
+    ],
+    "first": "5:30 AM",
+    "last": "1:05 AM (after midnight)"
+   },
+   {
+    "route": "11",
+    "name": "11 — Parkdale",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "1:10 AM (after midnight)"
+   },
+   {
+    "route": "16",
+    "name": "16 — Ancaster",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:02 AM (after midnight)"
+   },
+   {
+    "route": "18",
+    "name": "18 — Waterdown Mountaineer",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:15 AM (after midnight)"
+   },
+   {
+    "route": "20",
+    "name": "20 — A-Line Express",
+    "why": [
+     "Midday: every 20 min (every 10 min until 10:44 AM, then every 20 min), not every 15 min or better",
+     "Evening: every 20 min (every 15 min until 7:52 PM, then every 20 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "1:08 AM (after midnight)"
+   },
+   {
+    "route": "21",
+    "name": "21 — Upper Kenilworth",
+    "why": [
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:04 AM",
+    "last": "1:20 AM (after midnight)"
+   },
+   {
+    "route": "22",
+    "name": "22 — Upper Ottawa",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "1:20 AM (after midnight)"
+   },
+   {
+    "route": "23",
+    "name": "23 — Upper Gage",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:20 AM (after midnight)"
+   },
+   {
+    "route": "24",
+    "name": "24 — Upper Sherman",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:05 AM",
+    "last": "1 AM (after midnight)"
+   },
+   {
+    "route": "25",
+    "name": "25 — Upper Wentworth",
+    "why": [
+     "Evening: every 20 min (every 20 min), not every 15 min or better"
+    ],
+    "first": "5:17 AM",
+    "last": "1:20 AM (after midnight)"
+   },
+   {
+    "route": "26",
+    "name": "26 — Upper Wellington",
+    "why": [
+     "Evening: every 20 min (every 20 min), not every 15 min or better"
+    ],
+    "first": "5:09 AM",
+    "last": "1:37 AM (after midnight)"
+   },
+   {
+    "route": "27",
+    "name": "27 — Upper James",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:20 AM (after midnight)"
+   },
+   {
+    "route": "33",
+    "name": "33 — Sanatorium",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 35 min (every 30–35 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "1:20 AM (after midnight)"
+   },
+   {
+    "route": "34",
+    "name": "34 — Upper Paradise",
+    "why": [
+     "Midday: every 61 min (Irregular), not every 15 min or better",
+     "Evening: every 93 min (every 62 min), not every 15 min or better"
+    ],
+    "first": "5:07 AM",
+    "last": "12:30 AM (after midnight)"
+   },
+   {
+    "route": "35",
+    "name": "35 — College",
+    "why": [
+     "Midday: every 40 min (every 20–40 min), not every 15 min or better",
+     "Evening: every 61 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:20 AM (after midnight)"
+   },
+   {
+    "route": "41",
+    "name": "41 — Mohawk",
+    "why": [
+     "Midday: every 40 min (every 20–40 min), not every 15 min or better",
+     "Evening: every 43 min (every 20–43 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:14 AM (after midnight)"
+   },
+   {
+    "route": "43",
+    "name": "43 — Stone Church",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:19 AM (after midnight)"
+   },
+   {
+    "route": "44",
+    "name": "44 — Rymal",
+    "why": [
+     "Midday: every 29 min (every 23–29 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:55 AM (after midnight)"
+   },
+   {
+    "route": "51",
+    "name": "51 — University",
+    "why": [
+     "Evening: every 15 min typical wait is within every 15 min, but the map's filter leaves it out because some waits in the period run longer (every 15 min until 10:33 PM); the filter keeps it only at every 30 min or better. This period fails by the map's rule, not by its typical wait"
+    ],
+    "first": "5 AM",
+    "last": "2:26 AM (after midnight)"
+   },
+   {
+    "route": "52",
+    "name": "52 — Dundas Local",
+    "why": [
+     "Midday: every 40 min (every 40 min), not every 15 min or better",
+     "Evening: every 40 min (every 40 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "1:18 AM (after midnight)"
+   },
+   {
+    "route": "55",
+    "name": "55 — Stoney Creek Central",
+    "why": [
+     "Midday: every 30 min (every 15–30 min), not every 15 min or better",
+     "Evening: every 30 min (every 16–59 min), not every 15 min or better"
+    ],
+    "first": "5:02 AM",
+    "last": "1:20 AM (after midnight)"
+   }
+  ],
+  "shown": "1–28 of 28",
+  "passing": [
+   "01"
+  ],
+  "failing": [
+   "02",
+   "03",
+   "04",
+   "05",
+   "06",
+   "07",
+   "08",
+   "10",
+   "11",
+   "16",
+   "18",
+   "20",
+   "21",
+   "22",
+   "23",
+   "24",
+   "25",
+   "26",
+   "27",
+   "33",
+   "34",
+   "35",
+   "41",
+   "43",
+   "44",
+   "51",
+   "52",
+   "55"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [],
+  "notRunningRoutes": [
+   "12",
+   "X IND"
+  ],
+  "someTripsOnlyRoutes": [
+   "12"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=hamilton&h=15&day=Weekday",
+  "scheduleValidThrough": "2026-12-26",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 26, 2026.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains public sector Data made available under the City of Hamilton’s Open Data Licence](https://www.hamilton.ca/city-initiatives/strategies-actions/open-data-licence-terms-and-conditions)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## standards-kingston

```diff
- {
-  "agency": "Kingston Transit",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 24,
-  "pass": 0,
-  "fail": 24,
-  "routesOnDay": 26,
-  "notRunningInSpan": 2,
-  "totalsNote": "0 pass and 24 fail, 24 routes running in these periods; 2 of the 26 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (24) are listed with their figures a page at a time (1–24 of 24); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "1",
-    "name": "1 — Montreal St - St Lawrence College",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:30 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "2",
-    "name": "2 — Division St - Train Station",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 57 min (every 57 min), not every 15 min or better"
-    ],
-    "first": "4:42 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "4",
-    "name": "4 — Downtown - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 64 min (Irregular), not every 15 min or better"
-    ],
-    "first": "6:15 AM",
-    "last": "10:15 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "6",
-    "name": "6 — Cataraqui Centre - St Lawrence College",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6:10 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "7",
-    "name": "7 — Grant Timmins / Dalton - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 59 min (every 30–45 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "10",
-    "name": "10 — Amherstview - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "5:30 AM",
-    "last": "10:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "11",
-    "name": "11 — Cataraqui Centre - Train Station",
-    "why": [
-     "Midday: every 61 min (every 61 min), not every 15 min or better",
-     "Evening: every 110 min (Irregular), not every 15 min or better"
-    ],
-    "first": "6:45 AM",
-    "last": "9:05 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "12",
-    "name": "12 — St. Lawrence College - CFB Kingston",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:25 AM",
-    "last": "5:57 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "13",
-    "name": "13 — Cataraqui North - Waterloo",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: every 59 min (every 59 min), not every 15 min or better"
-    ],
-    "first": "6:07 AM",
-    "last": "10:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "14",
-    "name": "14 — Cataraqui North - INVISTA Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 41 min (every 41 min), not every 15 min or better"
-    ],
-    "first": "5:10 AM",
-    "last": "10:02 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "15",
-    "name": "15 — Centre 70 Park & Ride - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 30 min until 8:58 PM, then every 60 min), not every 15 min or better"
-    ],
-    "first": "6:25 AM",
-    "last": "10:21 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "16",
-    "name": "16 — First Canada - St Lawrence College",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min until 10:04 PM), not every 15 min or better"
-    ],
-    "first": "5:47 AM",
-    "last": "9:43 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "19",
-    "name": "19 — Woodhaven - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "8:20 AM",
-    "last": "11:20 PM"
-   },
-   {
-    "route": "22",
-    "name": "22 — First Canada - Innovation/15",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 103 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:52 AM",
-    "last": "11:38 PM"
-   },
-   {
-    "route": "31",
-    "name": "31 — Providence Care Hospital - St Lawrence College",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "11:25 PM"
-   },
-   {
-    "route": "32",
-    "name": "32 — St. Lawrence College - Providence Care Hospital",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "4:29 AM",
-    "last": "10:15 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "501",
-    "name": "501 — Express - Cataraqui Centre - Downtown",
-    "why": [
-     "Midday: every 30 min (every 15–30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:30 AM",
-    "last": "11:22 PM"
-   },
-   {
-    "route": "502",
-    "name": "502 — Express - Cataraqui Centre - Downtown",
-    "why": [
-     "Midday: every 30 min (every 15–30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:25 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "601",
-    "name": "601 — Express - Queen's / KGH - Innovation / 15",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "6:07 AM",
-    "last": "10:40 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "602",
-    "name": "602 — Express - Innovation / 15 - Queen's / KGH",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "6:06 AM",
-    "last": "11:11 PM"
-   },
-   {
-    "route": "701",
-    "name": "701 — Express - King's Crossing - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 15–30 min), not every 15 min or better",
-     "Evening: every 30 min (every 15–30 min), not every 15 min or better"
-    ],
-    "first": "5:45 AM",
-    "last": "12:05 AM (after midnight)"
-   },
-   {
-    "route": "702",
-    "name": "702 — Express - Cataraqui Centre - King's Crossing",
-    "why": [
-     "Midday: every 30 min (every 15–30 min), not every 15 min or better",
-     "Evening: every 30 min (every 15–30 min), not every 15 min or better"
-    ],
-    "first": "6:05 AM",
-    "last": "11:35 PM"
-   },
-   {
-    "route": "801",
-    "name": "801 — Express - Montreal St Park & Ride - Downtown",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "5:50 AM",
-    "last": "8:15 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "802",
-    "name": "802 — Express - Downtown - Montreal St Park & Ride",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 89 min (Irregular), not every 15 min or better"
-    ],
-    "first": "6:05 AM",
-    "last": "9:25 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–24 of 24",
-  "passing": [],
-  "failing": [
-   "1",
-   "2",
-   "4",
-   "6",
-   "7",
-   "10",
-   "11",
-   "12",
-   "13",
-   "14",
-   "15",
-   "16",
-   "19",
-   "22",
-   "31",
-   "32",
-   "501",
-   "502",
-   "601",
-   "602",
-   "701",
-   "702",
-   "801",
-   "802"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "4",
-   "10",
-   "11",
-   "12",
-   "13",
-   "14",
-   "15",
-   "16",
-   "32",
-   "601",
-   "801",
-   "802"
-  ],
-  "notRunningRoutes": [
-   "19A",
-   "N1"
-  ],
-  "someTripsOnlyRoutes": [
-   "19A"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=kingston&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 24,
+  "pass": 0,
+  "fail": 24,
+  "routesOnDay": 26,
+  "notRunningInSpan": 2,
+  "totalsNote": "0 pass and 24 fail, 24 routes running in these periods; 2 of the 26 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (24) are listed with their figures a page at a time (1–24 of 24); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "1",
+    "name": "1 — Montreal St - St Lawrence College",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:30 AM",
+    "last": "11 PM"
+   },
+   {
+    "route": "2",
+    "name": "2 — Division St - Train Station",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 57 min (every 57 min), not every 15 min or better"
+    ],
+    "first": "4:42 AM",
+    "last": "11 PM"
+   },
+   {
+    "route": "4",
+    "name": "4 — Downtown - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 64 min (Irregular), not every 15 min or better"
+    ],
+    "first": "6:15 AM",
+    "last": "10:15 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "6",
+    "name": "6 — Cataraqui Centre - St Lawrence College",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6:10 AM",
+    "last": "11 PM"
+   },
+   {
+    "route": "7",
+    "name": "7 — Grant Timmins / Dalton - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 59 min (every 30–45 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "11:30 PM"
+   },
+   {
+    "route": "10",
+    "name": "10 — Amherstview - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "5:30 AM",
+    "last": "10:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "11",
+    "name": "11 — Cataraqui Centre - Train Station",
+    "why": [
+     "Midday: every 61 min (every 61 min), not every 15 min or better",
+     "Evening: every 110 min (Irregular), not every 15 min or better"
+    ],
+    "first": "6:45 AM",
+    "last": "9:05 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "12",
+    "name": "12 — St. Lawrence College - CFB Kingston",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:25 AM",
+    "last": "5:57 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "13",
+    "name": "13 — Cataraqui North - Waterloo",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: every 59 min (every 59 min), not every 15 min or better"
+    ],
+    "first": "6:07 AM",
+    "last": "10:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "14",
+    "name": "14 — Cataraqui North - INVISTA Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 41 min (every 41 min), not every 15 min or better"
+    ],
+    "first": "5:10 AM",
+    "last": "10:02 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "15",
+    "name": "15 — Centre 70 Park & Ride - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 30 min until 8:58 PM, then every 60 min), not every 15 min or better"
+    ],
+    "first": "6:25 AM",
+    "last": "10:21 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "16",
+    "name": "16 — First Canada - St Lawrence College",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min until 10:04 PM), not every 15 min or better"
+    ],
+    "first": "5:47 AM",
+    "last": "9:43 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "19",
+    "name": "19 — Woodhaven - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "8:20 AM",
+    "last": "11:20 PM"
+   },
+   {
+    "route": "22",
+    "name": "22 — First Canada - Innovation/15",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 103 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:52 AM",
+    "last": "11:38 PM"
+   },
+   {
+    "route": "31",
+    "name": "31 — Providence Care Hospital - St Lawrence College",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "11:25 PM"
+   },
+   {
+    "route": "32",
+    "name": "32 — St. Lawrence College - Providence Care Hospital",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "4:29 AM",
+    "last": "10:15 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "501",
+    "name": "501 — Express - Cataraqui Centre - Downtown",
+    "why": [
+     "Midday: every 30 min (every 15–30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:30 AM",
+    "last": "11:22 PM"
+   },
+   {
+    "route": "502",
+    "name": "502 — Express - Cataraqui Centre - Downtown",
+    "why": [
+     "Midday: every 30 min (every 15–30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:25 AM",
+    "last": "11:30 PM"
+   },
+   {
+    "route": "601",
+    "name": "601 — Express - Queen's / KGH - Innovation / 15",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "6:07 AM",
+    "last": "10:40 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "602",
+    "name": "602 — Express - Innovation / 15 - Queen's / KGH",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "6:06 AM",
+    "last": "11:11 PM"
+   },
+   {
+    "route": "701",
+    "name": "701 — Express - King's Crossing - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 15–30 min), not every 15 min or better",
+     "Evening: every 30 min (every 15–30 min), not every 15 min or better"
+    ],
+    "first": "5:45 AM",
+    "last": "12:05 AM (after midnight)"
+   },
+   {
+    "route": "702",
+    "name": "702 — Express - Cataraqui Centre - King's Crossing",
+    "why": [
+     "Midday: every 30 min (every 15–30 min), not every 15 min or better",
+     "Evening: every 30 min (every 15–30 min), not every 15 min or better"
+    ],
+    "first": "6:05 AM",
+    "last": "11:35 PM"
+   },
+   {
+    "route": "801",
+    "name": "801 — Express - Montreal St Park & Ride - Downtown",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "5:50 AM",
+    "last": "8:15 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "802",
+    "name": "802 — Express - Downtown - Montreal St Park & Ride",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 89 min (Irregular), not every 15 min or better"
+    ],
+    "first": "6:05 AM",
+    "last": "9:25 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–24 of 24",
+  "passing": [],
+  "failing": [
+   "1",
+   "2",
+   "4",
+   "6",
+   "7",
+   "10",
+   "11",
+   "12",
+   "13",
+   "14",
+   "15",
+   "16",
+   "19",
+   "22",
+   "31",
+   "32",
+   "501",
+   "502",
+   "601",
+   "602",
+   "701",
+   "702",
+   "801",
+   "802"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "4",
+   "10",
+   "11",
+   "12",
+   "13",
+   "14",
+   "15",
+   "16",
+   "32",
+   "601",
+   "801",
+   "802"
+  ],
+  "notRunningRoutes": [
+   "19A",
+   "N1"
+  ],
+  "someTripsOnlyRoutes": [
+   "19A"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=kingston&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-05-02",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## standards-go

```diff
- {
-  "agency": "GO Transit",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 32,
-  "pass": 0,
-  "fail": 32,
-  "routesOnDay": 44,
-  "notRunningInSpan": 12,
-  "totalsNote": "0 pass and 32 fail, 32 routes running in these periods; 12 of the 44 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "10 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (32) are listed with their figures a page at a time (1–32 of 32); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "11",
-    "name": "11 — Brock University",
-    "why": [
-     "Midday: every 120 min (every 120 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "6:12 AM",
-    "last": "8:05 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "12",
-    "name": "12 — Niagara Falls / Burlington",
-    "why": [
-     "Midday: every 67 min (every 35–63 min), not every 15 min or better",
-     "Evening: every 64 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "11:46 PM"
-   },
-   {
-    "route": "15",
-    "name": "15 — Brantford / Aldershot",
-    "why": [
-     "Midday: every 157 min (every 89–151 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "5:15 AM",
-    "last": "12:08 AM (after midnight)"
-   },
-   {
-    "route": "16",
-    "name": "16 — Hamilton / Toronto Express",
-    "why": [
-     "Midday: every 146 min (every 65 min from 11:26 AM), not every 15 min or better",
-     "Evening: every 96 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:15 AM",
-    "last": "12:30 AM (after midnight)"
-   },
-   {
-    "route": "17",
-    "name": "17 — Waterloo / Hamilton",
-    "why": [
-     "Midday: every 120 min (every 55–80 min), not every 15 min or better",
-     "Evening: every 109 min (every 64–97 min), not every 15 min or better"
-    ],
-    "first": "5:05 AM",
-    "last": "9 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "18",
-    "name": "18 — Lakeshore West",
-    "why": [
-     "Midday: no regular frequency (no service), so it does not meet every 15 min",
-     "Evening: every 117 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "2:30 AM (after midnight)"
-   },
-   {
-    "route": "19",
-    "name": "19 — Mississauga / North York",
-    "why": [
-     "Midday: every 45 min (every 40–45 min), not every 15 min or better",
-     "Evening: every 63 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:15 AM",
-    "last": "12:20 AM (after midnight)"
-   },
-   {
-    "route": "21",
-    "name": "21 — Milton",
-    "why": [
-     "Midday: every 68 min (every 23–68 min), not every 15 min or better",
-     "Evening: every 62 min (every 30–62 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "2:20 AM (after midnight)"
-   },
-   {
-    "route": "22",
-    "name": "22 — Milton / Oakville",
-    "why": [
-     "Midday: every 124 min (every 124 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "6:54 AM",
-    "last": "9:10 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "25",
-    "name": "25 — Waterloo / Mississauga",
-    "why": [
-     "Midday: every 63 min (every 63 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "5:25 AM",
-    "last": "11:45 PM"
-   },
-   {
-    "route": "27",
-    "name": "27 — Milton / North York",
-    "why": [
-     "Midday: no regular frequency (Irregular), so it does not meet every 15 min",
-     "Evening: every 60 min (every 55–60 min), not every 15 min or better"
-    ],
-    "first": "5:05 AM",
-    "last": "12:15 AM (after midnight)"
-   },
-   {
-    "route": "29",
-    "name": "29 — Guelph / Mississauga",
-    "why": [
-     "Midday: every 128 min (Irregular), not every 15 min or better",
-     "Evening: every 117 min (every 58–65 min), not every 15 min or better"
-    ],
-    "first": "5:20 AM",
-    "last": "11:55 PM"
-   },
-   {
-    "route": "30",
-    "name": "30 — Kitchener / Vaughan",
-    "why": [
-     "Midday: every 65 min (Irregular), not every 15 min or better",
-     "Evening: every 86 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 6 AM hour",
-    "last": "12:08 AM (after midnight)"
-   },
-   {
-    "route": "33",
-    "name": "33 — Guelph / North York",
-    "why": [
-     "Midday: every 120 min (every 49–63 min), not every 15 min or better",
-     "Evening: every 55 min (every 30–55 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "12:30 AM (after midnight)"
-   },
-   {
-    "route": "36",
-    "name": "36 — Brampton / North York Express",
-    "why": [
-     "Midday: every 120 min (every 60–120 min), not every 15 min or better",
-     "Evening: every 110 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "12:55 AM (after midnight)"
-   },
-   {
-    "route": "40",
-    "name": "40 — Hamilton / Richmond Hill",
-    "why": [
-     "Midday: every 25 min (every 25 min, with one 38 min gap), not every 15 min or better",
-     "Evening: every 65 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:50 AM (after midnight)"
-   },
-   {
-    "route": "41",
-    "name": "41 — Hamilton / Pickering",
-    "why": [
-     "Midday: every 35 min (every 19–35 min), not every 15 min or better",
-     "Evening: every 80 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "10:10 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "47",
-    "name": "47 — Hamilton / Hwy 407 Terminal",
-    "why": [
-     "Midday: no regular frequency (Irregular), so it does not meet every 15 min",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:10 AM (after midnight)"
-   },
-   {
-    "route": "48",
-    "name": "48 — Guelph / Hwy 407 Terminal",
-    "why": [
-     "Midday: every 127 min (every 65 min), not every 15 min or better",
-     "Evening: every 125 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "12:45 AM (after midnight)"
-   },
-   {
-    "route": "56",
-    "name": "56 — Oshawa / Oakville",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 65 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "10:50 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "61",
-    "name": "61 — Richmond Hill",
-    "why": [
-     "Midday: no regular frequency (Irregular), so it does not meet every 15 min",
-     "Evening: every 86 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "1:40 AM (after midnight)"
-   },
-   {
-    "route": "68",
-    "name": "68 — Barrie / Newmarket",
-    "why": [
-     "Midday: no regular frequency (Irregular), so it does not meet every 15 min",
-     "Evening: every 120 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 6 AM hour",
-    "last": "10:55 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "70",
-    "name": "70 — Uxbridge / Mount Joy",
-    "why": [
-     "Midday: every 162 min (Irregular), not every 15 min or better",
-     "Evening: every 85 min (Irregular), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "11:51 PM"
-   },
-   {
-    "route": "88",
-    "name": "88 — Peterborough / Oshawa",
-    "why": [
-     "Midday: every 131 min (every 131 min), not every 15 min or better",
-     "Evening: every 117 min (every 91–117 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "1:04 AM (after midnight)"
-   },
-   {
-    "route": "92",
-    "name": "92 — Oshawa / Yorkdale",
-    "why": [
-     "Midday: every 65 min (every 60–65 min), not every 15 min or better",
-     "Evening: every 121 min (every 61 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "12:50 AM (after midnight)"
-   },
-   {
-    "route": "94",
-    "name": "94 — Pickering / Square One",
-    "why": [
-     "Midday: every 120 min (every 60–130 min), not every 15 min or better",
-     "Evening: every 63 min (Irregular), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "2:30 AM (after midnight)"
-   },
-   {
-    "route": "96",
-    "name": "96 — Oshawa / Finch Express",
-    "why": [
-     "Midday: every 122 min (every 122 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "5 AM",
-    "last": "9:05 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "BR",
-    "name": "BR — Barrie",
-    "why": [
-     "Midday: every 87 min (every 61–66 min), not every 15 min or better",
-     "Evening: every 150 min (every 105–150 min), not every 15 min or better"
-    ],
-    "first": "during the 6 AM hour",
-    "last": "10:24 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "KI",
-    "name": "KI — Kitchener",
-    "why": [
-     "Midday: every 30 min (every 20–120 min), not every 15 min or better",
-     "Evening: every 60 min (every 30–60 min), not every 15 min or better"
-    ],
-    "first": "5:50 AM",
-    "last": "11:34 PM"
-   },
-   {
-    "route": "LE",
-    "name": "LE — Lakeshore East",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5 AM",
-    "last": "12:20 AM (after midnight)"
-   },
-   {
-    "route": "LW",
-    "name": "LW — Lakeshore West",
-    "why": [
-     "Midday: every 30 min (every 30–61 min), not every 15 min or better",
-     "Evening: every 30 min (every 30–61 min), not every 15 min or better"
-    ],
-    "first": "during the 5 AM hour",
-    "last": "11:47 PM"
-   },
-   {
-    "route": "ST",
-    "name": "ST — Stouffville",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "5:03 AM",
-    "last": "10:30 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–32 of 32",
-  "passing": [],
-  "failing": [
-   "11",
-   "12",
-   "15",
-   "16",
-   "17",
-   "18",
-   "19",
-   "21",
-   "22",
-   "25",
-   "27",
-   "29",
-   "30",
-   "33",
-   "36",
-   "40",
-   "41",
-   "47",
-   "48",
-   "56",
-   "61",
-   "68",
-   "70",
-   "88",
-   "92",
-   "94",
-   "96",
-   "BR",
-   "KI",
-   "LE",
-   "LW",
-   "ST"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "11",
-   "17",
-   "22",
-   "41",
-   "56",
-   "68",
-   "96",
-   "BR",
-   "ST"
-  ],
-  "notRunningRoutes": [
-   "31",
-   "32",
-   "37",
-   "38",
-   "43",
-   "52",
-   "65",
-   "67",
-   "71",
-   "90",
-   "MI",
-   "RH"
-  ],
-  "someTripsOnlyRoutes": [
-   "31",
-   "32",
-   "37",
-   "43",
-   "52",
-   "65",
-   "67",
-   "71",
-   "MI",
-   "RH"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=go&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-01-01",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 1, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Data used in this product or service is provided with the permission of Metrolinx. Metrolinx makes no representations or warranties of any kind, express or implied, with respect to the Data and assumes no responsibility for the accuracy or currency of the data used in this product or service.](https://www.gotransit.com/en/partner-with-us/software-developers)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "GO Transit",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 32,
+  "pass": 0,
+  "fail": 32,
+  "routesOnDay": 44,
+  "notRunningInSpan": 12,
+  "totalsNote": "0 pass and 32 fail, 32 routes running in these periods; 12 of the 44 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "10 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (32) are listed with their figures a page at a time (1–32 of 32); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "11",
+    "name": "11 — Brock University",
+    "why": [
+     "Midday: every 120 min (every 120 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "6:12 AM",
+    "last": "8:05 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "12",
+    "name": "12 — Niagara Falls / Burlington",
+    "why": [
+     "Midday: every 67 min (every 35–63 min), not every 15 min or better",
+     "Evening: every 64 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "11:46 PM"
+   },
+   {
+    "route": "15",
+    "name": "15 — Brantford / Aldershot",
+    "why": [
+     "Midday: every 157 min (every 89–151 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "5:15 AM",
+    "last": "12:08 AM (after midnight)"
+   },
+   {
+    "route": "16",
+    "name": "16 — Hamilton / Toronto Express",
+    "why": [
+     "Midday: every 146 min (every 65 min from 11:26 AM), not every 15 min or better",
+     "Evening: every 96 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:15 AM",
+    "last": "12:30 AM (after midnight)"
+   },
+   {
+    "route": "17",
+    "name": "17 — Waterloo / Hamilton",
+    "why": [
+     "Midday: every 120 min (every 55–80 min), not every 15 min or better",
+     "Evening: every 109 min (every 64–97 min), not every 15 min or better"
+    ],
+    "first": "5:05 AM",
+    "last": "9 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "18",
+    "name": "18 — Lakeshore West",
+    "why": [
+     "Midday: no regular frequency (no service), so it does not meet every 15 min",
+     "Evening: every 117 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "2:30 AM (after midnight)"
+   },
+   {
+    "route": "19",
+    "name": "19 — Mississauga / North York",
+    "why": [
+     "Midday: every 45 min (every 40–45 min), not every 15 min or better",
+     "Evening: every 63 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:15 AM",
+    "last": "12:20 AM (after midnight)"
+   },
+   {
+    "route": "21",
+    "name": "21 — Milton",
+    "why": [
+     "Midday: every 68 min (every 23–68 min), not every 15 min or better",
+     "Evening: every 62 min (every 30–62 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "2:20 AM (after midnight)"
+   },
+   {
+    "route": "22",
+    "name": "22 — Milton / Oakville",
+    "why": [
+     "Midday: every 124 min (every 124 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "6:54 AM",
+    "last": "9:10 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "25",
+    "name": "25 — Waterloo / Mississauga",
+    "why": [
+     "Midday: every 63 min (every 63 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "5:25 AM",
+    "last": "11:45 PM"
+   },
+   {
+    "route": "27",
+    "name": "27 — Milton / North York",
+    "why": [
+     "Midday: no regular frequency (Irregular), so it does not meet every 15 min",
+     "Evening: every 60 min (every 55–60 min), not every 15 min or better"
+    ],
+    "first": "5:05 AM",
+    "last": "12:15 AM (after midnight)"
+   },
+   {
+    "route": "29",
+    "name": "29 — Guelph / Mississauga",
+    "why": [
+     "Midday: every 128 min (Irregular), not every 15 min or better",
+     "Evening: every 117 min (every 58–65 min), not every 15 min or better"
+    ],
+    "first": "5:20 AM",
+    "last": "11:55 PM"
+   },
+   {
+    "route": "30",
+    "name": "30 — Kitchener / Vaughan",
+    "why": [
+     "Midday: every 65 min (Irregular), not every 15 min or better",
+     "Evening: every 86 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 6 AM hour",
+    "last": "12:08 AM (after midnight)"
+   },
+   {
+    "route": "33",
+    "name": "33 — Guelph / North York",
+    "why": [
+     "Midday: every 120 min (every 49–63 min), not every 15 min or better",
+     "Evening: every 55 min (every 30–55 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "12:30 AM (after midnight)"
+   },
+   {
+    "route": "36",
+    "name": "36 — Brampton / North York Express",
+    "why": [
+     "Midday: every 120 min (every 60–120 min), not every 15 min or better",
+     "Evening: every 110 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "12:55 AM (after midnight)"
+   },
+   {
+    "route": "40",
+    "name": "40 — Hamilton / Richmond Hill",
+    "why": [
+     "Midday: every 25 min (every 25 min, with one 38 min gap), not every 15 min or better",
+     "Evening: every 65 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:50 AM (after midnight)"
+   },
+   {
+    "route": "41",
+    "name": "41 — Hamilton / Pickering",
+    "why": [
+     "Midday: every 35 min (every 19–35 min), not every 15 min or better",
+     "Evening: every 80 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "10:10 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "47",
+    "name": "47 — Hamilton / Hwy 407 Terminal",
+    "why": [
+     "Midday: no regular frequency (Irregular), so it does not meet every 15 min",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:10 AM (after midnight)"
+   },
+   {
+    "route": "48",
+    "name": "48 — Guelph / Hwy 407 Terminal",
+    "why": [
+     "Midday: every 127 min (every 65 min), not every 15 min or better",
+     "Evening: every 125 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "12:45 AM (after midnight)"
+   },
+   {
+    "route": "56",
+    "name": "56 — Oshawa / Oakville",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 65 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "10:50 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "61",
+    "name": "61 — Richmond Hill",
+    "why": [
+     "Midday: no regular frequency (Irregular), so it does not meet every 15 min",
+     "Evening: every 86 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "1:40 AM (after midnight)"
+   },
+   {
+    "route": "68",
+    "name": "68 — Barrie / Newmarket",
+    "why": [
+     "Midday: no regular frequency (Irregular), so it does not meet every 15 min",
+     "Evening: every 120 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 6 AM hour",
+    "last": "10:55 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "70",
+    "name": "70 — Uxbridge / Mount Joy",
+    "why": [
+     "Midday: every 162 min (Irregular), not every 15 min or better",
+     "Evening: every 85 min (Irregular), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "11:51 PM"
+   },
+   {
+    "route": "88",
+    "name": "88 — Peterborough / Oshawa",
+    "why": [
+     "Midday: every 131 min (every 131 min), not every 15 min or better",
+     "Evening: every 117 min (every 91–117 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "1:04 AM (after midnight)"
+   },
+   {
+    "route": "92",
+    "name": "92 — Oshawa / Yorkdale",
+    "why": [
+     "Midday: every 65 min (every 60–65 min), not every 15 min or better",
+     "Evening: every 121 min (every 61 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "12:50 AM (after midnight)"
+   },
+   {
+    "route": "94",
+    "name": "94 — Pickering / Square One",
+    "why": [
+     "Midday: every 120 min (every 60–130 min), not every 15 min or better",
+     "Evening: every 63 min (Irregular), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "2:30 AM (after midnight)"
+   },
+   {
+    "route": "96",
+    "name": "96 — Oshawa / Finch Express",
+    "why": [
+     "Midday: every 122 min (every 122 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "5 AM",
+    "last": "9:05 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "BR",
+    "name": "BR — Barrie",
+    "why": [
+     "Midday: every 87 min (every 61–66 min), not every 15 min or better",
+     "Evening: every 150 min (every 105–150 min), not every 15 min or better"
+    ],
+    "first": "during the 6 AM hour",
+    "last": "10:24 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "KI",
+    "name": "KI — Kitchener",
+    "why": [
+     "Midday: every 30 min (every 20–120 min), not every 15 min or better",
+     "Evening: every 60 min (every 30–60 min), not every 15 min or better"
+    ],
+    "first": "5:50 AM",
+    "last": "11:34 PM"
+   },
+   {
+    "route": "LE",
+    "name": "LE — Lakeshore East",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5 AM",
+    "last": "12:20 AM (after midnight)"
+   },
+   {
+    "route": "LW",
+    "name": "LW — Lakeshore West",
+    "why": [
+     "Midday: every 30 min (every 30–61 min), not every 15 min or better",
+     "Evening: every 30 min (every 30–61 min), not every 15 min or better"
+    ],
+    "first": "during the 5 AM hour",
+    "last": "11:47 PM"
+   },
+   {
+    "route": "ST",
+    "name": "ST — Stouffville",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "5:03 AM",
+    "last": "10:30 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–32 of 32",
+  "passing": [],
+  "failing": [
+   "11",
+   "12",
+   "15",
+   "16",
+   "17",
+   "18",
+   "19",
+   "21",
+   "22",
+   "25",
+   "27",
+   "29",
+   "30",
+   "33",
+   "36",
+   "40",
+   "41",
+   "47",
+   "48",
+   "56",
+   "61",
+   "68",
+   "70",
+   "88",
+   "92",
+   "94",
+   "96",
+   "BR",
+   "KI",
+   "LE",
+   "LW",
+   "ST"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "11",
+   "17",
+   "22",
+   "41",
+   "56",
+   "68",
+   "96",
+   "BR",
+   "ST"
+  ],
+  "notRunningRoutes": [
+   "31",
+   "32",
+   "37",
+   "38",
+   "43",
+   "52",
+   "65",
+   "67",
+   "71",
+   "90",
+   "MI",
+   "RH"
+  ],
+  "someTripsOnlyRoutes": [
+   "31",
+   "32",
+   "37",
+   "43",
+   "52",
+   "65",
+   "67",
+   "71",
+   "MI",
+   "RH"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=go&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-01-01",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 1, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Data used in this product or service is provided with the permission of Metrolinx. Metrolinx makes no representations or warranties of any kind, express or implied, with respect to the Data and assumes no responsibility for the accuracy or currency of the data used in this product or service.](https://www.gotransit.com/en/partner-with-us/software-developers)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## standards-tcat

```diff
- {
-  "agency": "Tompkins Consolidated Area Transit",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 17,
-  "pass": 0,
-  "fail": 17,
-  "routesOnDay": 24,
-  "notRunningInSpan": 7,
-  "totalsNote": "0 pass and 17 fail, 17 routes running in these periods; 7 of the 24 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "7 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (17) are listed with their figures a page at a time (1–17 of 17); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "10",
-    "name": "10",
-    "why": [
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "7 AM",
-    "last": "7:12 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "11",
-    "name": "11",
-    "why": [
-     "Midday: every 63 min (every 63 min), not every 15 min or better",
-     "Evening: every 45 min (every 45 min), not every 15 min or better"
-    ],
-    "first": "7:08 AM",
-    "last": "2:12 AM (after midnight)"
-   },
-   {
-    "route": "13",
-    "name": "13",
-    "why": [
-     "Midday: every 45 min (every 45 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "7:10 AM",
-    "last": "7:27 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "14",
-    "name": "14",
-    "why": [
-     "Midday: every 61 min (every 61 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:05 AM",
-    "last": "8:34 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "15",
-    "name": "15",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "7:01 AM",
-    "last": "7:41 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "17",
-    "name": "17",
-    "why": [
-     "Midday: no regular frequency (Irregular), so it does not meet every 15 min",
-     "Evening: every 94 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:48 AM",
-    "last": "2:30 AM (after midnight)"
-   },
-   {
-    "route": "20",
-    "name": "20",
-    "why": [
-     "Midday: every 178 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:21 AM",
-    "last": "7:35 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "21",
-    "name": "21",
-    "why": [
-     "Midday: every 135 min (every 135 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (1), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:06 AM",
-    "last": "8:04 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "30",
-    "name": "30",
-    "why": [
-     "Evening: every 25 min (every 25 min), not every 15 min or better"
-    ],
-    "first": "6 AM",
-    "last": "12:10 AM (after midnight)"
-   },
-   {
-    "route": "32",
-    "name": "32",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "7 AM",
-    "last": "10:15 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "43",
-    "name": "43",
-    "why": [
-     "Midday: every 153 min (every 129–153 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:36 AM",
-    "last": "8:55 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "51",
-    "name": "51",
-    "why": [
-     "Midday: every 70 min (every 70 min), not every 15 min or better",
-     "Evening: every 70 min (every 70 min), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "81",
-    "name": "81",
-    "why": [
-     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "4:40 AM",
-    "last": "7:24 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "82",
-    "name": "82",
-    "why": [
-     "Midday: every 18 min (every 18 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "7:21 AM",
-    "last": "8:40 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "90",
-    "name": "90",
-    "why": [
-     "Midday: no regular frequency (no service), so it does not meet every 15 min",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "7:15 PM",
-    "last": "2 AM (after midnight)",
-    "startsAfterSpanOpens": true
-   },
-   {
-    "route": "92",
-    "name": "92",
-    "why": [
-     "Midday: no regular frequency (no service), so it does not meet every 15 min",
-     "Evening: every 30 min (every 30 min from 7:55 PM), not every 15 min or better"
-    ],
-    "first": "7:26 PM",
-    "last": "2:19 AM (after midnight)",
-    "startsAfterSpanOpens": true
-   },
-   {
-    "route": "145",
-    "name": "145 — 14S",
-    "why": [
-     "Midday: every 122 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "10:26 AM",
-    "last": "4:22 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–17 of 17",
-  "passing": [],
-  "failing": [
-   "10",
-   "11",
-   "13",
-   "14",
-   "15",
-   "17",
-   "20",
-   "21",
-   "30",
-   "32",
-   "43",
-   "51",
-   "81",
-   "82",
-   "90",
-   "92",
-   "145"
-  ],
-  "startsAfterSpanOpens": [
-   "90",
-   "92",
-   "145"
-  ],
-  "endsBeforeSpanCloses": [
-   "10",
-   "13",
-   "14",
-   "15",
-   "20",
-   "21",
-   "32",
-   "43",
-   "81",
-   "82",
-   "145"
-  ],
-  "notRunningRoutes": [
-   "31",
-   "36",
-   "37",
-   "40",
-   "52",
-   "65",
-   "67"
-  ],
-  "someTripsOnlyRoutes": [
-   "31",
-   "36",
-   "37",
-   "40",
-   "52",
-   "65",
-   "67"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=tcat&h=15&day=Weekday",
-  "scheduleValidThrough": "2026-12-19",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 19, 2026.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Tompkins Consolidated Area Transit",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 17,
+  "pass": 0,
+  "fail": 17,
+  "routesOnDay": 24,
+  "notRunningInSpan": 7,
+  "totalsNote": "0 pass and 17 fail, 17 routes running in these periods; 7 of the 24 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "7 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (17) are listed with their figures a page at a time (1–17 of 17); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "10",
+    "name": "10",
+    "why": [
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "7 AM",
+    "last": "7:12 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "11",
+    "name": "11",
+    "why": [
+     "Midday: every 63 min (every 63 min), not every 15 min or better",
+     "Evening: every 45 min (every 45 min), not every 15 min or better"
+    ],
+    "first": "7:08 AM",
+    "last": "2:12 AM (after midnight)"
+   },
+   {
+    "route": "13",
+    "name": "13",
+    "why": [
+     "Midday: every 45 min (every 45 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "7:10 AM",
+    "last": "7:27 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "14",
+    "name": "14",
+    "why": [
+     "Midday: every 61 min (every 61 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:05 AM",
+    "last": "8:34 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "15",
+    "name": "15",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "7:01 AM",
+    "last": "7:41 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "17",
+    "name": "17",
+    "why": [
+     "Midday: no regular frequency (Irregular), so it does not meet every 15 min",
+     "Evening: every 94 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:48 AM",
+    "last": "2:30 AM (after midnight)"
+   },
+   {
+    "route": "20",
+    "name": "20",
+    "why": [
+     "Midday: every 178 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:21 AM",
+    "last": "7:35 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "21",
+    "name": "21",
+    "why": [
+     "Midday: every 135 min (every 135 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (1), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:06 AM",
+    "last": "8:04 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "30",
+    "name": "30",
+    "why": [
+     "Evening: every 25 min (every 25 min), not every 15 min or better"
+    ],
+    "first": "6 AM",
+    "last": "12:10 AM (after midnight)"
+   },
+   {
+    "route": "32",
+    "name": "32",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "7 AM",
+    "last": "10:15 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "43",
+    "name": "43",
+    "why": [
+     "Midday: every 153 min (every 129–153 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:36 AM",
+    "last": "8:55 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "51",
+    "name": "51",
+    "why": [
+     "Midday: every 70 min (every 70 min), not every 15 min or better",
+     "Evening: every 70 min (every 70 min), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "11:30 PM"
+   },
+   {
+    "route": "81",
+    "name": "81",
+    "why": [
+     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "4:40 AM",
+    "last": "7:24 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "82",
+    "name": "82",
+    "why": [
+     "Midday: every 18 min (every 18 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "7:21 AM",
+    "last": "8:40 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "90",
+    "name": "90",
+    "why": [
+     "Midday: no regular frequency (no service), so it does not meet every 15 min",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "7:15 PM",
+    "last": "2 AM (after midnight)",
+    "startsAfterSpanOpens": true
+   },
+   {
+    "route": "92",
+    "name": "92",
+    "why": [
+     "Midday: no regular frequency (no service), so it does not meet every 15 min",
+     "Evening: every 30 min (every 30 min from 7:55 PM), not every 15 min or better"
+    ],
+    "first": "7:26 PM",
+    "last": "2:19 AM (after midnight)",
+    "startsAfterSpanOpens": true
+   },
+   {
+    "route": "145",
+    "name": "145 — 14S",
+    "why": [
+     "Midday: every 122 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "10:26 AM",
+    "last": "4:22 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–17 of 17",
+  "passing": [],
+  "failing": [
+   "10",
+   "11",
+   "13",
+   "14",
+   "15",
+   "17",
+   "20",
+   "21",
+   "30",
+   "32",
+   "43",
+   "51",
+   "81",
+   "82",
+   "90",
+   "92",
+   "145"
+  ],
+  "startsAfterSpanOpens": [
+   "90",
+   "92",
+   "145"
+  ],
+  "endsBeforeSpanCloses": [
+   "10",
+   "13",
+   "14",
+   "15",
+   "20",
+   "21",
+   "32",
+   "43",
+   "81",
+   "82",
+   "145"
+  ],
+  "notRunningRoutes": [
+   "31",
+   "36",
+   "37",
+   "40",
+   "52",
+   "65",
+   "67"
+  ],
+  "someTripsOnlyRoutes": [
+   "31",
+   "36",
+   "37",
+   "40",
+   "52",
+   "65",
+   "67"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=tcat&h=15&day=Weekday",
+  "scheduleValidThrough": "2026-12-19",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 19, 2026.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-cambus

```diff
- {
-  "agency": "CAMBUS (University of Iowa)",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 6,
-  "pass": 0,
-  "fail": 6,
-  "routesOnDay": 7,
-  "notRunningInSpan": 1,
-  "totalsNote": "0 pass and 6 fail, 6 routes running in these periods; 1 of the 7 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (6) are listed with their figures a page at a time (1–6 of 6); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "31",
-    "name": "31 — Red Route",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:25 AM",
-    "last": "8:40 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "32",
-    "name": "32 — Blue Route",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:02 AM",
-    "last": "8:40 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "34",
-    "name": "34 — Research Park",
-    "why": [
-     "Midday: every 50 min (every 50 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6 AM",
-    "last": "7:22 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "41",
-    "name": "41 — Hawk Lot-Hospital",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "4:40 AM",
-    "last": "8:20 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "42",
-    "name": "42 — Hawkeye-Pentacrest",
-    "why": [
-     "Midday: every 40 min (every 40 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (7), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:06 AM",
-    "last": "9:06 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "52",
-    "name": "52 — Finkbine-Pentacrest",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "5:21 AM",
-    "last": "9:03 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–6 of 6",
-  "passing": [],
-  "failing": [
-   "31",
-   "32",
-   "34",
-   "41",
-   "42",
-   "52"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "31",
-   "32",
-   "34",
-   "41",
-   "42",
-   "52"
-  ],
-  "notRunningRoutes": [
-   "51"
-  ],
-  "someTripsOnlyRoutes": [
-   "51"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=cambus&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-03-01",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until March 1, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "CAMBUS (University of Iowa)",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 6,
+  "pass": 0,
+  "fail": 6,
+  "routesOnDay": 7,
+  "notRunningInSpan": 1,
+  "totalsNote": "0 pass and 6 fail, 6 routes running in these periods; 1 of the 7 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (6) are listed with their figures a page at a time (1–6 of 6); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "31",
+    "name": "31 — Red Route",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:25 AM",
+    "last": "8:40 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "32",
+    "name": "32 — Blue Route",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (4), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:02 AM",
+    "last": "8:40 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "34",
+    "name": "34 — Research Park",
+    "why": [
+     "Midday: every 50 min (every 50 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6 AM",
+    "last": "7:22 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "41",
+    "name": "41 — Hawk Lot-Hospital",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "4:40 AM",
+    "last": "8:20 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "42",
+    "name": "42 — Hawkeye-Pentacrest",
+    "why": [
+     "Midday: every 40 min (every 40 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (7), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:06 AM",
+    "last": "9:06 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "52",
+    "name": "52 — Finkbine-Pentacrest",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "5:21 AM",
+    "last": "9:03 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–6 of 6",
+  "passing": [],
+  "failing": [
+   "31",
+   "32",
+   "34",
+   "41",
+   "42",
+   "52"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "31",
+   "32",
+   "34",
+   "41",
+   "42",
+   "52"
+  ],
+  "notRunningRoutes": [
+   "51"
+  ],
+  "someTripsOnlyRoutes": [
+   "51"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=cambus&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-03-01",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until March 1, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-emerygoround

```diff
- {
-  "agency": "Emery Go-Round",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 2,
-  "pass": 0,
-  "fail": 2,
-  "routesOnDay": 3,
-  "notRunningInSpan": 1,
-  "totalsNote": "0 pass and 2 fail, 2 routes running in these periods; 1 of the 3 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "compactNote": "Totals first. Failing routes (2) are listed with their figures a page at a time (1–2 of 2); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "Hollis",
-    "name": "Hollis",
-    "why": [
-     "Evening: every 87 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:30 AM",
-    "last": "9:20 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Shell/Pow",
-    "name": "Shell/Pow — Shellmound/Powell WD",
-    "why": [
-     "Evening: every 15 min typical wait is within every 15 min, but the map's filter leaves it out because some waits in the period run longer (every 15 min until 10:15 PM)"
-    ],
-    "first": "6 AM",
-    "last": "10 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–2 of 2",
-  "passing": [],
-  "failing": [
-   "Hollis",
-   "Shell/Pow"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "Hollis",
-   "Shell/Pow"
-  ],
-  "notRunningRoutes": [
-   "Hollis/Holi"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=emerygoround&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-11-27",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until November 27, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Emery Go-Round",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 2,
+  "pass": 0,
+  "fail": 2,
+  "routesOnDay": 3,
+  "notRunningInSpan": 1,
+  "totalsNote": "0 pass and 2 fail, 2 routes running in these periods; 1 of the 3 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "compactNote": "Totals first. Failing routes (2) are listed with their figures a page at a time (1–2 of 2); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "Hollis",
+    "name": "Hollis",
+    "why": [
+     "Evening: every 87 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:30 AM",
+    "last": "9:20 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Shell/Pow",
+    "name": "Shell/Pow — Shellmound/Powell WD",
+    "why": [
+     "Evening: every 15 min typical wait is within every 15 min, but the map's filter leaves it out because some waits in the period run longer (every 15 min until 10:15 PM); the filter keeps it only at every 60 min or better. This period fails by the map's rule, not by its typical wait"
+    ],
+    "first": "6 AM",
+    "last": "10 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–2 of 2",
+  "passing": [],
+  "failing": [
+   "Hollis",
+   "Shell/Pow"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "Hollis",
+   "Shell/Pow"
+  ],
+  "notRunningRoutes": [
+   "Hollis/Holi"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=emerygoround&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-11-27",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until November 27, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-decatur

```diff
- {
-  "agency": "Decatur Public Transit System",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 16,
-  "pass": 0,
-  "fail": 16,
-  "routesOnDay": 16,
-  "notRunningInSpan": 0,
-  "totalsNote": "0 pass and 16 fail, 16 routes running in these periods; 0 of the 16 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "compactNote": "Totals first. Failing routes (16) are listed with their figures a page at a time (1–16 of 16); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "11",
-    "name": "11 — Martin Luther King Drive - Meadowlark",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:26 AM",
-    "last": "6:42 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "12",
-    "name": "12 — Airport - Walmart East",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:32 AM",
-    "last": "6:45 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "21",
-    "name": "21 — Monroe - Aldi's - Walmart North",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:24 AM",
-    "last": "6:44 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "21C",
-    "name": "21C — Monroe - W. Mound - Target - Walmart North",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:45 AM",
-    "last": "6:45 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "22",
-    "name": "22 — St. Mary's Circulator",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:45 AM",
-    "last": "6:59 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "31",
-    "name": "31 — W. Grand - Ravina Park",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:45 AM",
-    "last": "6:57 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "32",
-    "name": "32 — South Shores",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:48 AM",
-    "last": "6:29 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "41",
-    "name": "41 — E. Grand - Richland Community College",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:03 AM",
-    "last": "6:49 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "51",
-    "name": "51 — Jasper - Park 101",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:55 AM",
-    "last": "6:46 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "52",
-    "name": "52 — West Main - Wyckles Road",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:45 AM",
-    "last": "6:47 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "53",
-    "name": "53 — Enterprise - Taylor Road",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:15 AM",
-    "last": "6:28 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "61",
-    "name": "61 — Water - Hickory Point Mall",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:30 AM",
-    "last": "6:48 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "62",
-    "name": "62 — Oakland",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:45 AM",
-    "last": "6:59 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "63",
-    "name": "63 — Decatur - Fairview Plaza",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:45 AM",
-    "last": "6:58 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "71",
-    "name": "71 — Lost Bridge - Walmart East",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "5:33 AM",
-    "last": "6:14 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Trolley",
-    "name": "Decatur Trolley",
-    "why": [
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7 AM",
-    "last": "6:04 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–16 of 16",
-  "passing": [],
-  "failing": [
-   "11",
-   "12",
-   "21",
-   "21C",
-   "22",
-   "31",
-   "32",
-   "41",
-   "51",
-   "52",
-   "53",
-   "61",
-   "62",
-   "63",
-   "71",
-   "Trolley"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "11",
-   "12",
-   "21",
-   "21C",
-   "22",
-   "31",
-   "32",
-   "41",
-   "51",
-   "52",
-   "53",
-   "61",
-   "62",
-   "63",
-   "71",
-   "Trolley"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=decatur&h=15&day=Weekday",
-  "scheduleValidThrough": "2026-12-31",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2026.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Decatur Public Transit System",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 16,
+  "pass": 0,
+  "fail": 16,
+  "routesOnDay": 16,
+  "notRunningInSpan": 0,
+  "totalsNote": "0 pass and 16 fail, 16 routes running in these periods; 0 of the 16 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "compactNote": "Totals first. Failing routes (16) are listed with their figures a page at a time (1–16 of 16); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "11",
+    "name": "11 — Martin Luther King Drive - Meadowlark",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:26 AM",
+    "last": "6:42 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "12",
+    "name": "12 — Airport - Walmart East",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:32 AM",
+    "last": "6:45 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "21",
+    "name": "21 — Monroe - Aldi's - Walmart North",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:24 AM",
+    "last": "6:44 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "21C",
+    "name": "21C — Monroe - W. Mound - Target - Walmart North",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:45 AM",
+    "last": "6:45 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "22",
+    "name": "22 — St. Mary's Circulator",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:45 AM",
+    "last": "6:59 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "31",
+    "name": "31 — W. Grand - Ravina Park",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:45 AM",
+    "last": "6:57 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "32",
+    "name": "32 — South Shores",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:48 AM",
+    "last": "6:29 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "41",
+    "name": "41 — E. Grand - Richland Community College",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:03 AM",
+    "last": "6:49 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "51",
+    "name": "51 — Jasper - Park 101",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:55 AM",
+    "last": "6:46 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "52",
+    "name": "52 — West Main - Wyckles Road",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:45 AM",
+    "last": "6:47 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "53",
+    "name": "53 — Enterprise - Taylor Road",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:15 AM",
+    "last": "6:28 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "61",
+    "name": "61 — Water - Hickory Point Mall",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:30 AM",
+    "last": "6:48 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "62",
+    "name": "62 — Oakland",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:45 AM",
+    "last": "6:59 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "63",
+    "name": "63 — Decatur - Fairview Plaza",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:45 AM",
+    "last": "6:58 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "71",
+    "name": "71 — Lost Bridge - Walmart East",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "5:33 AM",
+    "last": "6:14 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Trolley",
+    "name": "Decatur Trolley",
+    "why": [
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7 AM",
+    "last": "6:04 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–16 of 16",
+  "passing": [],
+  "failing": [
+   "11",
+   "12",
+   "21",
+   "21C",
+   "22",
+   "31",
+   "32",
+   "41",
+   "51",
+   "52",
+   "53",
+   "61",
+   "62",
+   "63",
+   "71",
+   "Trolley"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "11",
+   "12",
+   "21",
+   "21C",
+   "22",
+   "31",
+   "32",
+   "41",
+   "51",
+   "52",
+   "53",
+   "61",
+   "62",
+   "63",
+   "71",
+   "Trolley"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=decatur&h=15&day=Weekday",
+  "scheduleValidThrough": "2026-12-31",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2026.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-las-cruces

```diff
- {
-  "agency": "RoadRUNNER Transit (Las Cruces)",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 10,
-  "pass": 0,
-  "fail": 10,
-  "routesOnDay": 10,
-  "notRunningInSpan": 0,
-  "totalsNote": "0 pass and 10 fail, 10 routes running in these periods; 0 of the 10 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "compactNote": "Totals first. Failing routes (10) are listed with their figures a page at a time (1–10 of 10); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "Blue Aggie Shuttle",
-    "name": "Blue Aggie Shuttle",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7:10 AM",
-    "last": "5:50 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Green Aggie Shuttle",
-    "name": "Green Aggie Shuttle",
-    "why": [
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7 AM",
-    "last": "5:50 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Route 1",
-    "name": "Route 1",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "9:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Route 2",
-    "name": "Route 2",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 120 min (Irregular), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "10 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Route 3",
-    "name": "Route 3",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min until 9:30 PM), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "9:45 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Route 4",
-    "name": "Route 4",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "9:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Route 5",
-    "name": "Route 5",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min until 10:10 PM), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "10 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Route 6",
-    "name": "Route 6",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "9:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Route 7",
-    "name": "Route 7",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "9:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Route 8",
-    "name": "Route 8",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "9:30 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–10 of 10",
-  "passing": [],
-  "failing": [
-   "Blue Aggie Shuttle",
-   "Green Aggie Shuttle",
-   "Route 1",
-   "Route 2",
-   "Route 3",
-   "Route 4",
-   "Route 5",
-   "Route 6",
-   "Route 7",
-   "Route 8"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "Blue Aggie Shuttle",
-   "Green Aggie Shuttle",
-   "Route 1",
-   "Route 2",
-   "Route 3",
-   "Route 4",
-   "Route 5",
-   "Route 6",
-   "Route 7",
-   "Route 8"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=las-cruces&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-12-31",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "RoadRUNNER Transit (Las Cruces)",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 10,
+  "pass": 0,
+  "fail": 10,
+  "routesOnDay": 10,
+  "notRunningInSpan": 0,
+  "totalsNote": "0 pass and 10 fail, 10 routes running in these periods; 0 of the 10 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "compactNote": "Totals first. Failing routes (10) are listed with their figures a page at a time (1–10 of 10); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "Blue Aggie Shuttle",
+    "name": "Blue Aggie Shuttle",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7:10 AM",
+    "last": "5:50 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Green Aggie Shuttle",
+    "name": "Green Aggie Shuttle",
+    "why": [
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7 AM",
+    "last": "5:50 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Route 1",
+    "name": "Route 1",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "9:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Route 2",
+    "name": "Route 2",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 120 min (Irregular), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "10 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Route 3",
+    "name": "Route 3",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min until 9:30 PM), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "9:45 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Route 4",
+    "name": "Route 4",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "9:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Route 5",
+    "name": "Route 5",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min until 10:10 PM), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "10 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Route 6",
+    "name": "Route 6",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "9:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Route 7",
+    "name": "Route 7",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "9:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Route 8",
+    "name": "Route 8",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "9:30 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–10 of 10",
+  "passing": [],
+  "failing": [
+   "Blue Aggie Shuttle",
+   "Green Aggie Shuttle",
+   "Route 1",
+   "Route 2",
+   "Route 3",
+   "Route 4",
+   "Route 5",
+   "Route 6",
+   "Route 7",
+   "Route 8"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "Blue Aggie Shuttle",
+   "Green Aggie Shuttle",
+   "Route 1",
+   "Route 2",
+   "Route 3",
+   "Route 4",
+   "Route 5",
+   "Route 6",
+   "Route 7",
+   "Route 8"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=las-cruces&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-12-31",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-nantucket

```diff
- {
-  "agency": "Nantucket Regional Transit Authority (The WAVE)",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 4,
-  "pass": 0,
-  "fail": 4,
-  "routesOnDay": 4,
-  "notRunningInSpan": 0,
-  "totalsNote": "0 pass and 4 fail, 4 routes running in these periods; 0 of the 4 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "compactNote": "Totals first. Failing routes (4) are listed with their figures a page at a time (1–4 of 4); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "Airport",
-    "name": "Airport",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "7 AM",
-    "last": "8 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Miacomet Loop",
-    "name": "Miacomet Loop",
-    "why": [
-     "Midday: every 45 min (every 45 min), not every 15 min or better",
-     "Evening: every 86 min (Irregular), not every 15 min or better"
-    ],
-    "first": "7 AM",
-    "last": "9:15 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Mid Island Loop",
-    "name": "Mid Island Loop",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 105 min (Irregular), not every 15 min or better"
-    ],
-    "first": "7 AM",
-    "last": "9 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Sconset via Old South Road Route",
-    "name": "Sconset via Old South Road Route — Sconset",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: every 115 min (Irregular), not every 15 min or better"
-    ],
-    "first": "7:15 AM",
-    "last": "9:15 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–4 of 4",
-  "passing": [],
-  "failing": [
-   "Airport",
-   "Miacomet Loop",
-   "Mid Island Loop",
-   "Sconset via Old South Road Route"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "Airport",
-   "Miacomet Loop",
-   "Mid Island Loop",
-   "Sconset via Old South Road Route"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=nantucket&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-03-01",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until March 1, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Nantucket Regional Transit Authority (The WAVE)",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 4,
+  "pass": 0,
+  "fail": 4,
+  "routesOnDay": 4,
+  "notRunningInSpan": 0,
+  "totalsNote": "0 pass and 4 fail, 4 routes running in these periods; 0 of the 4 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "compactNote": "Totals first. Failing routes (4) are listed with their figures a page at a time (1–4 of 4); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "Airport",
+    "name": "Airport",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "7 AM",
+    "last": "8 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Miacomet Loop",
+    "name": "Miacomet Loop",
+    "why": [
+     "Midday: every 45 min (every 45 min), not every 15 min or better",
+     "Evening: every 86 min (Irregular), not every 15 min or better"
+    ],
+    "first": "7 AM",
+    "last": "9:15 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Mid Island Loop",
+    "name": "Mid Island Loop",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 105 min (Irregular), not every 15 min or better"
+    ],
+    "first": "7 AM",
+    "last": "9 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Sconset via Old South Road Route",
+    "name": "Sconset via Old South Road Route — Sconset",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: every 115 min (Irregular), not every 15 min or better"
+    ],
+    "first": "7:15 AM",
+    "last": "9:15 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–4 of 4",
+  "passing": [],
+  "failing": [
+   "Airport",
+   "Miacomet Loop",
+   "Mid Island Loop",
+   "Sconset via Old South Road Route"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "Airport",
+   "Miacomet Loop",
+   "Mid Island Loop",
+   "Sconset via Old South Road Route"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=nantucket&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-03-01",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until March 1, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-fresno-rural

```diff
- {
-  "agency": "Fresno County Rural Transit Agency (FCRTA)",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 3,
-  "pass": 0,
-  "fail": 3,
-  "routesOnDay": 7,
-  "notRunningInSpan": 4,
-  "totalsNote": "0 pass and 3 fail, 3 routes running in these periods; 4 of the 7 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "3 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (3) are listed with their figures a page at a time (1–3 of 3); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "Huron Transit",
-    "name": "Huron Transit",
-    "why": [
-     "Midday: every 210 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "9 AM",
-    "last": "4:18 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Kingsburg-Reedley",
-    "name": "Kingsburg-Reedley",
-    "why": [
-     "Midday: every 210 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7 AM",
-    "last": "3:45 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Sanger Express",
-    "name": "Sanger Express",
-    "why": [
-     "Midday: every 195 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:45 AM",
-    "last": "4:05 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–3 of 3",
-  "passing": [],
-  "failing": [
-   "Huron Transit",
-   "Kingsburg-Reedley",
-   "Sanger Express"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "Huron Transit",
-   "Kingsburg-Reedley",
-   "Sanger Express"
-  ],
-  "notRunningRoutes": [
-   "Coalinga Transit",
-   "Orange Cove Transit",
-   "Southeast Transit",
-   "Westside Transit"
-  ],
-  "someTripsOnlyRoutes": [
-   "Orange Cove Transit",
-   "Southeast Transit",
-   "Westside Transit"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=fresno-rural&h=15&day=Weekday",
-  "scheduleValidThrough": "2026-12-31",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2026.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Fresno County Rural Transit Agency (FCRTA)",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 3,
+  "pass": 0,
+  "fail": 3,
+  "routesOnDay": 7,
+  "notRunningInSpan": 4,
+  "totalsNote": "0 pass and 3 fail, 3 routes running in these periods; 4 of the 7 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "3 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (3) are listed with their figures a page at a time (1–3 of 3); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "Huron Transit",
+    "name": "Huron Transit",
+    "why": [
+     "Midday: every 210 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "9 AM",
+    "last": "4:18 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Kingsburg-Reedley",
+    "name": "Kingsburg-Reedley",
+    "why": [
+     "Midday: every 210 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7 AM",
+    "last": "3:45 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Sanger Express",
+    "name": "Sanger Express",
+    "why": [
+     "Midday: every 195 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:45 AM",
+    "last": "4:05 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–3 of 3",
+  "passing": [],
+  "failing": [
+   "Huron Transit",
+   "Kingsburg-Reedley",
+   "Sanger Express"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "Huron Transit",
+   "Kingsburg-Reedley",
+   "Sanger Express"
+  ],
+  "notRunningRoutes": [
+   "Coalinga Transit",
+   "Orange Cove Transit",
+   "Southeast Transit",
+   "Westside Transit"
+  ],
+  "someTripsOnlyRoutes": [
+   "Orange Cove Transit",
+   "Southeast Transit",
+   "Westside Transit"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=fresno-rural&h=15&day=Weekday",
+  "scheduleValidThrough": "2026-12-31",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2026.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-summit-stage

```diff
- {
-  "agency": "Summit Stage",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 10,
-  "pass": 0,
-  "fail": 10,
-  "routesOnDay": 13,
-  "notRunningInSpan": 3,
-  "totalsNote": "0 pass and 10 fail, 10 routes running in these periods; 3 of the 13 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "3 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (10) are listed with their figures a page at a time (1–10 of 10); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "Boreas Pass Loop",
-    "name": "Boreas Pass Loop",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "7:05 AM",
-    "last": "12:17 AM (after midnight)"
-   },
-   {
-    "route": "Copper Mountain",
-    "name": "Copper Mountain",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "12:30 AM (after midnight)"
-   },
-   {
-    "route": "Frisco - Breckenridge",
-    "name": "Frisco - Breckenridge",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "12:35 AM (after midnight)"
-   },
-   {
-    "route": "Frisco - Silverthorne",
-    "name": "Frisco - Silverthorne",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "6:15 AM",
-    "last": "1 AM (after midnight)"
-   },
-   {
-    "route": "Silverthorne - Dillon - Keystone",
-    "name": "Silverthorne - Dillon - Keystone",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "5:32 AM",
-    "last": "12:15 AM (after midnight)"
-   },
-   {
-    "route": "Silverthorne Loop",
-    "name": "Silverthorne Loop",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "5:58 AM",
-    "last": "12:53 AM (after midnight)"
-   },
-   {
-    "route": "Swan Meadow",
-    "name": "Swan Meadow",
-    "why": [
-     "Evening: every 43 min (every 43 min), not every 15 min or better"
-    ],
-    "first": "6:36 AM",
-    "last": "12:36 AM (after midnight)"
-   },
-   {
-    "route": "Swan Mountain Flyer",
-    "name": "Swan Mountain Flyer",
-    "why": [
-     "Midday: every 120 min (every 120 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:39 AM",
-    "last": "5:20 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Wildernest Loop",
-    "name": "Wildernest Loop",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 60 min (every 60 min), not every 15 min or better"
-    ],
-    "first": "6:15 AM",
-    "last": "12:22 AM (after midnight)"
-   },
-   {
-    "route": "X Flyer",
-    "name": "X Flyer",
-    "why": [
-     "Midday: every 101 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:15 AM",
-    "last": "4:50 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–10 of 10",
-  "passing": [],
-  "failing": [
-   "Boreas Pass Loop",
-   "Copper Mountain",
-   "Frisco - Breckenridge",
-   "Frisco - Silverthorne",
-   "Silverthorne - Dillon - Keystone",
-   "Silverthorne Loop",
-   "Swan Meadow",
-   "Swan Mountain Flyer",
-   "Wildernest Loop",
-   "X Flyer"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "Swan Mountain Flyer",
-   "X Flyer"
-  ],
-  "notRunningRoutes": [
-   "Blue River Commuter",
-   "Lake County Commuter",
-   "Park County Commuter"
-  ],
-  "someTripsOnlyRoutes": [
-   "Blue River Commuter",
-   "Lake County Commuter",
-   "Park County Commuter"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=summit-stage&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-04-17",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 17, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Summit Stage",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 10,
+  "pass": 0,
+  "fail": 10,
+  "routesOnDay": 13,
+  "notRunningInSpan": 3,
+  "totalsNote": "0 pass and 10 fail, 10 routes running in these periods; 3 of the 13 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "3 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (10) are listed with their figures a page at a time (1–10 of 10); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "Boreas Pass Loop",
+    "name": "Boreas Pass Loop",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "7:05 AM",
+    "last": "12:17 AM (after midnight)"
+   },
+   {
+    "route": "Copper Mountain",
+    "name": "Copper Mountain",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "12:30 AM (after midnight)"
+   },
+   {
+    "route": "Frisco - Breckenridge",
+    "name": "Frisco - Breckenridge",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "12:35 AM (after midnight)"
+   },
+   {
+    "route": "Frisco - Silverthorne",
+    "name": "Frisco - Silverthorne",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "6:15 AM",
+    "last": "1 AM (after midnight)"
+   },
+   {
+    "route": "Silverthorne - Dillon - Keystone",
+    "name": "Silverthorne - Dillon - Keystone",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "5:32 AM",
+    "last": "12:15 AM (after midnight)"
+   },
+   {
+    "route": "Silverthorne Loop",
+    "name": "Silverthorne Loop",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "5:58 AM",
+    "last": "12:53 AM (after midnight)"
+   },
+   {
+    "route": "Swan Meadow",
+    "name": "Swan Meadow",
+    "why": [
+     "Evening: every 43 min (every 43 min), not every 15 min or better"
+    ],
+    "first": "6:36 AM",
+    "last": "12:36 AM (after midnight)"
+   },
+   {
+    "route": "Swan Mountain Flyer",
+    "name": "Swan Mountain Flyer",
+    "why": [
+     "Midday: every 120 min (every 120 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:39 AM",
+    "last": "5:20 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Wildernest Loop",
+    "name": "Wildernest Loop",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 60 min (every 60 min), not every 15 min or better"
+    ],
+    "first": "6:15 AM",
+    "last": "12:22 AM (after midnight)"
+   },
+   {
+    "route": "X Flyer",
+    "name": "X Flyer",
+    "why": [
+     "Midday: every 101 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:15 AM",
+    "last": "4:50 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–10 of 10",
+  "passing": [],
+  "failing": [
+   "Boreas Pass Loop",
+   "Copper Mountain",
+   "Frisco - Breckenridge",
+   "Frisco - Silverthorne",
+   "Silverthorne - Dillon - Keystone",
+   "Silverthorne Loop",
+   "Swan Meadow",
+   "Swan Mountain Flyer",
+   "Wildernest Loop",
+   "X Flyer"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "Swan Mountain Flyer",
+   "X Flyer"
+  ],
+  "notRunningRoutes": [
+   "Blue River Commuter",
+   "Lake County Commuter",
+   "Park County Commuter"
+  ],
+  "someTripsOnlyRoutes": [
+   "Blue River Commuter",
+   "Lake County Commuter",
+   "Park County Commuter"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=summit-stage&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-04-17",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 17, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-whistler

```diff
- {
-  "agency": "BC Transit (Whistler)",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 11,
-  "pass": 1,
-  "fail": 10,
-  "routesOnDay": 13,
-  "notRunningInSpan": 2,
-  "totalsNote": "1 pass and 10 fail, 11 routes running in these periods; 2 of the 13 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (10) are listed with their figures a page at a time (1–10 of 10); passing routes (1) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "4",
-    "name": "4 — Marketplace Shuttle Free Service",
-    "why": [
-     "Evening: every 111 min (Irregular), not every 15 min or better"
-    ],
-    "first": "6:28 AM",
-    "last": "9:06 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "6",
-    "name": "6 — Tapley's/Blueberry",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:56 AM",
-    "last": "1:38 AM (after midnight)"
-   },
-   {
-    "route": "7",
-    "name": "7 — Staff Housing",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:45 AM",
-    "last": "2:18 AM (after midnight)"
-   },
-   {
-    "route": "10",
-    "name": "10 — Valley Express",
-    "why": [
-     "Midday: every 25 min (every 25 min), not every 15 min or better",
-     "Evening: every 29 min (every 29 min), not every 15 min or better"
-    ],
-    "first": "5:33 AM",
-    "last": "10:39 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "20",
-    "name": "20 — Cheakamus",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "5:13 AM",
-    "last": "3:15 AM (after midnight)"
-   },
-   {
-    "route": "20X",
-    "name": "20X — Cheakamus Express",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7:32 AM",
-    "last": "6:04 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "21",
-    "name": "21 — Spring Creek",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "7:05 AM",
-    "last": "1:05 AM (after midnight)"
-   },
-   {
-    "route": "30",
-    "name": "30 — Emerald",
-    "why": [
-     "Midday: no regular frequency (no service), so it does not meet every 15 min",
-     "Evening: every 97 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:16 AM",
-    "last": "3:10 AM (after midnight)"
-   },
-   {
-    "route": "31",
-    "name": "31 — Alpine",
-    "why": [
-     "Midday: every 41 min (every 41 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:24 AM",
-    "last": "7:56 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "33",
-    "name": "33 — Alpine/Village",
-    "why": [
-     "Midday: every 126 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "10:42 AM",
-    "last": "7:46 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–10 of 10",
-  "passing": [
-   "5"
-  ],
-  "failing": [
-   "4",
-   "6",
-   "7",
-   "10",
-   "20",
-   "20X",
-   "21",
-   "30",
-   "31",
-   "33"
-  ],
-  "startsAfterSpanOpens": [
-   "33"
-  ],
-  "endsBeforeSpanCloses": [
-   "4",
-   "10",
-   "20X",
-   "31",
-   "33"
-  ],
-  "notRunningRoutes": [
-   "25",
-   "32"
-  ],
-  "someTripsOnlyRoutes": [
-   "32"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=whistler&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-04-17",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 17, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "Schedules provided by BC Transit (Whistler) under the [BC Transit Open Data Terms of Use](https://www.bctransit.com/open-data/terms-of-use).",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "BC Transit (Whistler)",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 11,
+  "pass": 1,
+  "fail": 10,
+  "routesOnDay": 13,
+  "notRunningInSpan": 2,
+  "totalsNote": "1 pass and 10 fail, 11 routes running in these periods; 2 of the 13 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (10) are listed with their figures a page at a time (1–10 of 10); passing routes (1) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "4",
+    "name": "4 — Marketplace Shuttle Free Service",
+    "why": [
+     "Evening: every 111 min (Irregular), not every 15 min or better"
+    ],
+    "first": "6:28 AM",
+    "last": "9:06 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "6",
+    "name": "6 — Tapley's/Blueberry",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:56 AM",
+    "last": "1:38 AM (after midnight)"
+   },
+   {
+    "route": "7",
+    "name": "7 — Staff Housing",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:45 AM",
+    "last": "2:18 AM (after midnight)"
+   },
+   {
+    "route": "10",
+    "name": "10 — Valley Express",
+    "why": [
+     "Midday: every 25 min (every 25 min), not every 15 min or better",
+     "Evening: every 29 min (every 29 min), not every 15 min or better"
+    ],
+    "first": "5:33 AM",
+    "last": "10:39 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "20",
+    "name": "20 — Cheakamus",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "5:13 AM",
+    "last": "3:15 AM (after midnight)"
+   },
+   {
+    "route": "20X",
+    "name": "20X — Cheakamus Express",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7:32 AM",
+    "last": "6:04 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "21",
+    "name": "21 — Spring Creek",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "7:05 AM",
+    "last": "1:05 AM (after midnight)"
+   },
+   {
+    "route": "30",
+    "name": "30 — Emerald",
+    "why": [
+     "Midday: no regular frequency (no service), so it does not meet every 15 min",
+     "Evening: every 97 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:16 AM",
+    "last": "3:10 AM (after midnight)"
+   },
+   {
+    "route": "31",
+    "name": "31 — Alpine",
+    "why": [
+     "Midday: every 41 min (every 41 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:24 AM",
+    "last": "7:56 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "33",
+    "name": "33 — Alpine/Village",
+    "why": [
+     "Midday: every 126 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "10:42 AM",
+    "last": "7:46 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–10 of 10",
+  "passing": [
+   "5"
+  ],
+  "failing": [
+   "4",
+   "6",
+   "7",
+   "10",
+   "20",
+   "20X",
+   "21",
+   "30",
+   "31",
+   "33"
+  ],
+  "startsAfterSpanOpens": [
+   "33"
+  ],
+  "endsBeforeSpanCloses": [
+   "4",
+   "10",
+   "20X",
+   "31",
+   "33"
+  ],
+  "notRunningRoutes": [
+   "25",
+   "32"
+  ],
+  "someTripsOnlyRoutes": [
+   "32"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=whistler&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-04-17",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 17, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "Schedules provided by BC Transit (Whistler) under the [BC Transit Open Data Terms of Use](https://www.bctransit.com/open-data/terms-of-use).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## standards-steamboat-springs

```diff
- {
-  "agency": "Steamboat Springs Transit (SST)",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 6,
-  "pass": 0,
-  "fail": 6,
-  "routesOnDay": 11,
-  "notRunningInSpan": 5,
-  "totalsNote": "0 pass and 6 fail, 6 routes running in these periods; 5 of the 11 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "3 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (6) are listed with their figures a page at a time (1–6 of 6); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "Blue Line",
-    "name": "Blue Line",
-    "why": [
-     "Evening: no regular frequency (some trips (9), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "7:38 AM",
-    "last": "8:33 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Green Line",
-    "name": "Green Line",
-    "why": [
-     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "7:50 AM",
-    "last": "8:05 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Night Line to Condominiums",
-    "name": "Night Line to Condominiums",
-    "why": [
-     "Midday: no regular frequency (no service), so it does not meet every 15 min",
-     "Evening: every 89 min (Irregular), not every 15 min or better"
-    ],
-    "first": "8:20 PM",
-    "last": "11:50 PM",
-    "startsAfterSpanOpens": true
-   },
-   {
-    "route": "Orange Line",
-    "name": "Orange Line",
-    "why": [
-     "Evening: no regular frequency (some trips (13), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "7:58 AM",
-    "last": "8:19 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Purple Line",
-    "name": "Purple Line",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7:22 AM",
-    "last": "6:40 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Red Line",
-    "name": "Red Line",
-    "why": [
-     "Evening: no regular frequency (some trips (13), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "7:30 AM",
-    "last": "8:28 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–6 of 6",
-  "passing": [],
-  "failing": [
-   "Blue Line",
-   "Green Line",
-   "Night Line to Condominiums",
-   "Orange Line",
-   "Purple Line",
-   "Red Line"
-  ],
-  "startsAfterSpanOpens": [
-   "Night Line to Condominiums"
-  ],
-  "endsBeforeSpanCloses": [
-   "Blue Line",
-   "Green Line",
-   "Orange Line",
-   "Purple Line",
-   "Red Line"
-  ],
-  "notRunningRoutes": [
-   "Main Line",
-   "Main Line to Condominiums",
-   "Night Line",
-   "Regional",
-   "Yellow Zone"
-  ],
-  "someTripsOnlyRoutes": [
-   "Night Line",
-   "Regional",
-   "Yellow Zone"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=steamboat-springs&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-04-11",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 11, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Steamboat Springs Transit (SST)",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 6,
+  "pass": 0,
+  "fail": 6,
+  "routesOnDay": 11,
+  "notRunningInSpan": 5,
+  "totalsNote": "0 pass and 6 fail, 6 routes running in these periods; 5 of the 11 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "3 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (6) are listed with their figures a page at a time (1–6 of 6); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "Blue Line",
+    "name": "Blue Line",
+    "why": [
+     "Evening: no regular frequency (some trips (9), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "7:38 AM",
+    "last": "8:33 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Green Line",
+    "name": "Green Line",
+    "why": [
+     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "7:50 AM",
+    "last": "8:05 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Night Line to Condominiums",
+    "name": "Night Line to Condominiums",
+    "why": [
+     "Midday: no regular frequency (no service), so it does not meet every 15 min",
+     "Evening: every 89 min (Irregular), not every 15 min or better"
+    ],
+    "first": "8:20 PM",
+    "last": "11:50 PM",
+    "startsAfterSpanOpens": true
+   },
+   {
+    "route": "Orange Line",
+    "name": "Orange Line",
+    "why": [
+     "Evening: no regular frequency (some trips (13), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "7:58 AM",
+    "last": "8:19 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Purple Line",
+    "name": "Purple Line",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7:22 AM",
+    "last": "6:40 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Red Line",
+    "name": "Red Line",
+    "why": [
+     "Evening: no regular frequency (some trips (13), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "7:30 AM",
+    "last": "8:28 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–6 of 6",
+  "passing": [],
+  "failing": [
+   "Blue Line",
+   "Green Line",
+   "Night Line to Condominiums",
+   "Orange Line",
+   "Purple Line",
+   "Red Line"
+  ],
+  "startsAfterSpanOpens": [
+   "Night Line to Condominiums"
+  ],
+  "endsBeforeSpanCloses": [
+   "Blue Line",
+   "Green Line",
+   "Orange Line",
+   "Purple Line",
+   "Red Line"
+  ],
+  "notRunningRoutes": [
+   "Main Line",
+   "Main Line to Condominiums",
+   "Night Line",
+   "Regional",
+   "Yellow Zone"
+  ],
+  "someTripsOnlyRoutes": [
+   "Night Line",
+   "Regional",
+   "Yellow Zone"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=steamboat-springs&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-04-11",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 11, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-breck-free-ride

```diff
- {
-  "agency": "Breckenridge Free Ride",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 6,
-  "pass": 0,
-  "fail": 6,
-  "routesOnDay": 6,
-  "notRunningInSpan": 0,
-  "totalsNote": "0 pass and 6 fail, 6 routes running in these periods; 0 of the 6 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "compactNote": "Totals first. Failing routes (6) are listed with their figures a page at a time (1–6 of 6); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "Hwy 9 and Vista Verde",
-    "name": "Hwy 9 and Vista Verde — Green Route",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "6:09 AM",
-    "last": "11:43 PM"
-   },
-   {
-    "route": "Loop",
-    "name": "Loop — Gray Route",
-    "why": [
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "6:10 AM",
-    "last": "11:24 PM"
-   },
-   {
-    "route": "Main Street",
-    "name": "Main Street — Trolley Route",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 69 min (Irregular), not every 15 min or better"
-    ],
-    "first": "8:15 AM",
-    "last": "9:54 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Purple A",
-    "name": "Purple A — Purple Route A",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "6:15 AM",
-    "last": "11:15 PM"
-   },
-   {
-    "route": "Purple B",
-    "name": "Purple B — Purple Route B",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "Ski Hill Road",
-    "name": "Ski Hill Road — Gold Route",
-    "why": [
-     "Midday: no regular frequency (no service), so it does not meet every 15 min",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "6:15 AM",
-    "last": "11:27 PM"
-   }
-  ],
-  "shown": "1–6 of 6",
-  "passing": [],
-  "failing": [
-   "Hwy 9 and Vista Verde",
-   "Loop",
-   "Main Street",
-   "Purple A",
-   "Purple B",
-   "Ski Hill Road"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "Main Street"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=breck-free-ride&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-04-04",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 4, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Breckenridge Free Ride",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 6,
+  "pass": 0,
+  "fail": 6,
+  "routesOnDay": 6,
+  "notRunningInSpan": 0,
+  "totalsNote": "0 pass and 6 fail, 6 routes running in these periods; 0 of the 6 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "compactNote": "Totals first. Failing routes (6) are listed with their figures a page at a time (1–6 of 6); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "Hwy 9 and Vista Verde",
+    "name": "Hwy 9 and Vista Verde — Green Route",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "6:09 AM",
+    "last": "11:43 PM"
+   },
+   {
+    "route": "Loop",
+    "name": "Loop — Gray Route",
+    "why": [
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "6:10 AM",
+    "last": "11:24 PM"
+   },
+   {
+    "route": "Main Street",
+    "name": "Main Street — Trolley Route",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 69 min (Irregular), not every 15 min or better"
+    ],
+    "first": "8:15 AM",
+    "last": "9:54 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Purple A",
+    "name": "Purple A — Purple Route A",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "6:15 AM",
+    "last": "11:15 PM"
+   },
+   {
+    "route": "Purple B",
+    "name": "Purple B — Purple Route B",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "11 PM"
+   },
+   {
+    "route": "Ski Hill Road",
+    "name": "Ski Hill Road — Gold Route",
+    "why": [
+     "Midday: no regular frequency (no service), so it does not meet every 15 min",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "6:15 AM",
+    "last": "11:27 PM"
+   }
+  ],
+  "shown": "1–6 of 6",
+  "passing": [],
+  "failing": [
+   "Hwy 9 and Vista Verde",
+   "Loop",
+   "Main Street",
+   "Purple A",
+   "Purple B",
+   "Ski Hill Road"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "Main Street"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=breck-free-ride&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-04-04",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 4, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-vail-transit

```diff
- {
-  "agency": "Vail Transit",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 8,
-  "pass": 1,
-  "fail": 7,
-  "routesOnDay": 8,
-  "notRunningInSpan": 0,
-  "totalsNote": "1 pass and 7 fail, 8 routes running in these periods; 0 of the 8 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "compactNote": "Totals first. Failing routes (7) are listed with their figures a page at a time (1–7 of 7); passing routes (1) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "EV",
-    "name": "EV — East Vail",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 60 min (every 20 min until 8:18 PM, then every 60 min), not every 15 min or better"
-    ],
-    "first": "6 AM",
-    "last": "2 AM (after midnight)"
-   },
-   {
-    "route": "GC",
-    "name": "GC — Golf Course",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: every 120 min (Irregular), not every 15 min or better"
-    ],
-    "first": "7:10 AM",
-    "last": "10:40 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "LRL",
-    "name": "LRL — Lionsridge Loop",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:15 AM",
-    "last": "7:45 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "SS",
-    "name": "SS — Sandstone",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 71 min (Irregular), not every 15 min or better"
-    ],
-    "first": "6:10 AM",
-    "last": "11:40 PM"
-   },
-   {
-    "route": "WVE",
-    "name": "WVE — West Vail Express",
-    "why": [
-     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:05 AM",
-    "last": "8:05 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "WVG",
-    "name": "WVG — West Vail Green",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 25 min (every 30 min until 9:11 PM, then every 40 min), not every 15 min or better"
-    ],
-    "first": "6:10 AM",
-    "last": "2 AM (after midnight)"
-   },
-   {
-    "route": "WVR",
-    "name": "WVR — West Vail Red",
-    "why": [
-     "Midday: every 20 min (every 20 min), not every 15 min or better",
-     "Evening: every 40 min (every 20 min until 8:14 PM, then every 40 min), not every 15 min or better"
-    ],
-    "first": "6 AM",
-    "last": "2 AM (after midnight)"
-   }
-  ],
-  "shown": "1–7 of 7",
-  "passing": [
-   "INT"
-  ],
-  "failing": [
-   "EV",
-   "GC",
-   "LRL",
-   "SS",
-   "WVE",
-   "WVG",
-   "WVR"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "GC",
-   "LRL",
-   "WVE"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=vail-transit&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-04-18",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 18, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Vail Transit",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 8,
+  "pass": 1,
+  "fail": 7,
+  "routesOnDay": 8,
+  "notRunningInSpan": 0,
+  "totalsNote": "1 pass and 7 fail, 8 routes running in these periods; 0 of the 8 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "compactNote": "Totals first. Failing routes (7) are listed with their figures a page at a time (1–7 of 7); passing routes (1) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "EV",
+    "name": "EV — East Vail",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 60 min (every 20 min until 8:18 PM, then every 60 min), not every 15 min or better"
+    ],
+    "first": "6 AM",
+    "last": "2 AM (after midnight)"
+   },
+   {
+    "route": "GC",
+    "name": "GC — Golf Course",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: every 120 min (Irregular), not every 15 min or better"
+    ],
+    "first": "7:10 AM",
+    "last": "10:40 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "LRL",
+    "name": "LRL — Lionsridge Loop",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:15 AM",
+    "last": "7:45 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "SS",
+    "name": "SS — Sandstone",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 71 min (Irregular), not every 15 min or better"
+    ],
+    "first": "6:10 AM",
+    "last": "11:40 PM"
+   },
+   {
+    "route": "WVE",
+    "name": "WVE — West Vail Express",
+    "why": [
+     "Evening: no regular frequency (some trips (5), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:05 AM",
+    "last": "8:05 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "WVG",
+    "name": "WVG — West Vail Green",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 25 min (every 30 min until 9:11 PM, then every 40 min), not every 15 min or better"
+    ],
+    "first": "6:10 AM",
+    "last": "2 AM (after midnight)"
+   },
+   {
+    "route": "WVR",
+    "name": "WVR — West Vail Red",
+    "why": [
+     "Midday: every 20 min (every 20 min), not every 15 min or better",
+     "Evening: every 40 min (every 20 min until 8:14 PM, then every 40 min), not every 15 min or better"
+    ],
+    "first": "6 AM",
+    "last": "2 AM (after midnight)"
+   }
+  ],
+  "shown": "1–7 of 7",
+  "passing": [
+   "INT"
+  ],
+  "failing": [
+   "EV",
+   "GC",
+   "LRL",
+   "SS",
+   "WVE",
+   "WVG",
+   "WVR"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "GC",
+   "LRL",
+   "WVE"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=vail-transit&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-04-18",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 18, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-bc-ferries

```diff
- {
-  "agency": "BC Ferries",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 18,
-  "pass": 0,
-  "fail": 18,
-  "routesOnDay": 23,
-  "notRunningInSpan": 5,
-  "totalsNote": "0 pass and 18 fail, 18 routes running in these periods; 5 of the 23 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "3 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (18) are listed with their figures a page at a time (1–18 of 18); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
-    "name": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
-    "why": [
-     "Midday: every 90 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "7 AM",
-    "last": "10:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
-    "name": "Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
-    "why": [
-     "Midday: every 85 min (every 80–85 min), not every 15 min or better",
-     "Evening: every 70 min (every 70 min), not every 15 min or better"
-    ],
-    "first": "5:15 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "Brentwood Bay - Mill Bay (Saanich Peninsula - Vancouver Island)",
-    "name": "Brentwood Bay - Mill Bay (Saanich Peninsula - Vancouver Island)",
-    "why": [
-     "Midday: every 135 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7:30 AM",
-    "last": "6:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Campbell River - Quadra Island (Quathiaski Cove)",
-    "name": "Campbell River - Quadra Island (Quathiaski Cove)",
-    "why": [
-     "Midday: every 70 min (Irregular), not every 15 min or better",
-     "Evening: every 90 min (Irregular), not every 15 min or better"
-    ],
-    "first": "6:05 AM",
-    "last": "10:40 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Denman Island - Hornby Island (Gravelly Bay-Shingle Spit)",
-    "name": "Denman Island - Hornby Island (Gravelly Bay-Shingle Spit)",
-    "why": [
-     "Midday: every 70 min (every 70 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7:30 AM",
-    "last": "6:35 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Langdale to Gambier Island & Keats Island",
-    "name": "Langdale to Gambier Island & Keats Island",
-    "why": [
-     "Midday: every 120 min (Irregular), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7:25 AM",
-    "last": "6:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Nanaimo Harbour - Gabriola Island (Vancouver Island - Descanso Bay)",
-    "name": "Nanaimo Harbour - Gabriola Island (Vancouver Island - Descanso Bay)",
-    "why": [
-     "Midday: every 80 min (Irregular), not every 15 min or better",
-     "Evening: every 105 min (every 100–105 min), not every 15 min or better"
-    ],
-    "first": "5:15 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "Port McNeill - Alert Bay - Sointula (Vancouver Island-Cormorant Island-Malcolm Island)",
-    "name": "Port McNeill - Alert Bay - Sointula (Vancouver Island-Cormorant Island-Malcolm Island)",
-    "why": [
-     "Midday: every 180 min (Irregular), not every 15 min or better",
-     "Evening: every 135 min (Irregular), not every 15 min or better"
-    ],
-    "first": "7:10 AM",
-    "last": "10:35 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Powell River - Texada Island (Westview-Blubber Bay)",
-    "name": "Powell River - Texada Island (Westview-Blubber Bay)",
-    "why": [
-     "Midday: every 150 min (every 145 min), not every 15 min or better",
-     "Evening: every 135 min (Irregular), not every 15 min or better"
-    ],
-    "first": "6 AM",
-    "last": "9:45 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Quadra Island - Cortes Island (Heriot Bay-Whaletown)",
-    "name": "Quadra Island - Cortes Island (Heriot Bay-Whaletown)",
-    "why": [
-     "Midday: every 125 min (every 125 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7:55 AM",
-    "last": "6:45 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Salt Spring Island - Victoria (Fulford Harbour - Swartz Bay)",
-    "name": "Salt Spring Island - Victoria (Fulford Harbour - Swartz Bay)",
-    "why": [
-     "Midday: every 120 min (every 120 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "6:15 AM",
-    "last": "9 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Salt Spring Island (Vesuvius Bay - Crofton)",
-    "name": "Salt Spring Island (Vesuvius Bay - Crofton)",
-    "why": [
-     "Midday: every 105 min (every 75–100 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "6 AM",
-    "last": "9 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Sechelt - Powell River (Earls Cove-Saltery Bay)",
-    "name": "Sechelt - Powell River (Earls Cove-Saltery Bay)",
-    "why": [
-     "Midday: every 145 min (every 140 min), not every 15 min or better",
-     "Evening: every 115 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:35 AM",
-    "last": "9:40 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Vancouver - Nanaimo (Tsawwassen-Duke Point)",
-    "name": "Vancouver - Nanaimo (Tsawwassen-Duke Point)",
-    "why": [
-     "Midday: every 150 min (every 150 min), not every 15 min or better",
-     "Evening: every 150 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:15 AM",
-    "last": "10:45 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Vancouver - Victoria (Tsawwassen-Swartz Bay)",
-    "name": "Vancouver - Victoria (Tsawwassen-Swartz Bay)",
-    "why": [
-     "Midday: every 120 min (Irregular), not every 15 min or better",
-     "Evening: every 120 min (Irregular), not every 15 min or better"
-    ],
-    "first": "7 AM",
-    "last": "9 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "Vancouver Island - Denman Island (Buckley Bay - Denman West)",
-    "name": "Vancouver Island - Denman Island (Buckley Bay - Denman West)",
-    "why": [
-     "Midday: every 70 min (every 70 min), not every 15 min or better",
-     "Evening: every 100 min (every 90 min), not every 15 min or better"
-    ],
-    "first": "6:40 AM",
-    "last": "9:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "West Van - Sunshine Coast (Horseshoe Bay-Langdale)",
-    "name": "West Van - Sunshine Coast (Horseshoe Bay-Langdale)",
-    "why": [
-     "Midday: every 140 min (every 140 min), not every 15 min or better",
-     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
-    ],
-    "first": "6:20 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "West Vancouver - Nanaimo (Horseshoe Bay-Departure Bay)",
-    "name": "West Vancouver - Nanaimo (Horseshoe Bay-Departure Bay)",
-    "why": [
-     "Midday: every 150 min (every 145 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "6:15 AM",
-    "last": "10:40 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–18 of 18",
-  "passing": [],
-  "failing": [
-   "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
-   "Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
-   "Brentwood Bay - Mill Bay (Saanich Peninsula - Vancouver Island)",
-   "Campbell River - Quadra Island (Quathiaski Cove)",
-   "Denman Island - Hornby Island (Gravelly Bay-Shingle Spit)",
-   "Langdale to Gambier Island & Keats Island",
-   "Nanaimo Harbour - Gabriola Island (Vancouver Island - Descanso Bay)",
-   "Port McNeill - Alert Bay - Sointula (Vancouver Island-Cormorant Island-Malcolm Island)",
-   "Powell River - Texada Island (Westview-Blubber Bay)",
-   "Quadra Island - Cortes Island (Heriot Bay-Whaletown)",
-   "Salt Spring Island - Victoria (Fulford Harbour - Swartz Bay)",
-   "Salt Spring Island (Vesuvius Bay - Crofton)",
-   "Sechelt - Powell River (Earls Cove-Saltery Bay)",
-   "Vancouver - Nanaimo (Tsawwassen-Duke Point)",
-   "Vancouver - Victoria (Tsawwassen-Swartz Bay)",
-   "Vancouver Island - Denman Island (Buckley Bay - Denman West)",
-   "West Van - Sunshine Coast (Horseshoe Bay-Langdale)",
-   "West Vancouver - Nanaimo (Horseshoe Bay-Departure Bay)"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
-   "Brentwood Bay - Mill Bay (Saanich Peninsula - Vancouver Island)",
-   "Campbell River - Quadra Island (Quathiaski Cove)",
-   "Denman Island - Hornby Island (Gravelly Bay-Shingle Spit)",
-   "Langdale to Gambier Island & Keats Island",
-   "Port McNeill - Alert Bay - Sointula (Vancouver Island-Cormorant Island-Malcolm Island)",
-   "Powell River - Texada Island (Westview-Blubber Bay)",
-   "Quadra Island - Cortes Island (Heriot Bay-Whaletown)",
-   "Salt Spring Island - Victoria (Fulford Harbour - Swartz Bay)",
-   "Salt Spring Island (Vesuvius Bay - Crofton)",
-   "Sechelt - Powell River (Earls Cove-Saltery Bay)",
-   "Vancouver - Nanaimo (Tsawwassen-Duke Point)",
-   "Vancouver - Victoria (Tsawwassen-Swartz Bay)",
-   "Vancouver Island - Denman Island (Buckley Bay - Denman West)",
-   "West Vancouver - Nanaimo (Horseshoe Bay-Departure Bay)"
-  ],
-  "notRunningRoutes": [
-   "Chemainus - Thetis Island - Penelakut Island",
-   "Comox - Powell River (Little River-Westview)",
-   "Haida Gwaii (Prince Rupert - Skidegate)",
-   "Inside Passage",
-   "Southern Gulf Islands"
-  ],
-  "someTripsOnlyRoutes": [
-   "Chemainus - Thetis Island - Penelakut Island",
-   "Comox - Powell River (Little River-Westview)",
-   "Southern Gulf Islands"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=bc-ferries&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-05-06",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 6, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "BC Ferries",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 18,
+  "pass": 0,
+  "fail": 18,
+  "routesOnDay": 23,
+  "notRunningInSpan": 5,
+  "totalsNote": "0 pass and 18 fail, 18 routes running in these periods; 5 of the 23 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "3 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (18) are listed with their figures a page at a time (1–18 of 18); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+    "name": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+    "why": [
+     "Midday: every 90 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "7 AM",
+    "last": "10:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
+    "name": "Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
+    "why": [
+     "Midday: every 85 min (every 80–85 min), not every 15 min or better",
+     "Evening: every 70 min (every 70 min), not every 15 min or better"
+    ],
+    "first": "5:15 AM",
+    "last": "11:30 PM"
+   },
+   {
+    "route": "Brentwood Bay - Mill Bay (Saanich Peninsula - Vancouver Island)",
+    "name": "Brentwood Bay - Mill Bay (Saanich Peninsula - Vancouver Island)",
+    "why": [
+     "Midday: every 135 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7:30 AM",
+    "last": "6:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Campbell River - Quadra Island (Quathiaski Cove)",
+    "name": "Campbell River - Quadra Island (Quathiaski Cove)",
+    "why": [
+     "Midday: every 70 min (Irregular), not every 15 min or better",
+     "Evening: every 90 min (Irregular), not every 15 min or better"
+    ],
+    "first": "6:05 AM",
+    "last": "10:40 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Denman Island - Hornby Island (Gravelly Bay-Shingle Spit)",
+    "name": "Denman Island - Hornby Island (Gravelly Bay-Shingle Spit)",
+    "why": [
+     "Midday: every 70 min (every 70 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7:30 AM",
+    "last": "6:35 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Langdale to Gambier Island & Keats Island",
+    "name": "Langdale to Gambier Island & Keats Island",
+    "why": [
+     "Midday: every 120 min (Irregular), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7:25 AM",
+    "last": "6:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Nanaimo Harbour - Gabriola Island (Vancouver Island - Descanso Bay)",
+    "name": "Nanaimo Harbour - Gabriola Island (Vancouver Island - Descanso Bay)",
+    "why": [
+     "Midday: every 80 min (Irregular), not every 15 min or better",
+     "Evening: every 105 min (every 100–105 min), not every 15 min or better"
+    ],
+    "first": "5:15 AM",
+    "last": "11:30 PM"
+   },
+   {
+    "route": "Port McNeill - Alert Bay - Sointula (Vancouver Island-Cormorant Island-Malcolm Island)",
+    "name": "Port McNeill - Alert Bay - Sointula (Vancouver Island-Cormorant Island-Malcolm Island)",
+    "why": [
+     "Midday: every 180 min (Irregular), not every 15 min or better",
+     "Evening: every 135 min (Irregular), not every 15 min or better"
+    ],
+    "first": "7:10 AM",
+    "last": "10:35 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Powell River - Texada Island (Westview-Blubber Bay)",
+    "name": "Powell River - Texada Island (Westview-Blubber Bay)",
+    "why": [
+     "Midday: every 150 min (every 145 min), not every 15 min or better",
+     "Evening: every 135 min (Irregular), not every 15 min or better"
+    ],
+    "first": "6 AM",
+    "last": "9:45 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Quadra Island - Cortes Island (Heriot Bay-Whaletown)",
+    "name": "Quadra Island - Cortes Island (Heriot Bay-Whaletown)",
+    "why": [
+     "Midday: every 125 min (every 125 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7:55 AM",
+    "last": "6:45 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Salt Spring Island - Victoria (Fulford Harbour - Swartz Bay)",
+    "name": "Salt Spring Island - Victoria (Fulford Harbour - Swartz Bay)",
+    "why": [
+     "Midday: every 120 min (every 120 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "6:15 AM",
+    "last": "9 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Salt Spring Island (Vesuvius Bay - Crofton)",
+    "name": "Salt Spring Island (Vesuvius Bay - Crofton)",
+    "why": [
+     "Midday: every 105 min (every 75–100 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "6 AM",
+    "last": "9 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Sechelt - Powell River (Earls Cove-Saltery Bay)",
+    "name": "Sechelt - Powell River (Earls Cove-Saltery Bay)",
+    "why": [
+     "Midday: every 145 min (every 140 min), not every 15 min or better",
+     "Evening: every 115 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:35 AM",
+    "last": "9:40 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Vancouver - Nanaimo (Tsawwassen-Duke Point)",
+    "name": "Vancouver - Nanaimo (Tsawwassen-Duke Point)",
+    "why": [
+     "Midday: every 150 min (every 150 min), not every 15 min or better",
+     "Evening: every 150 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:15 AM",
+    "last": "10:45 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Vancouver - Victoria (Tsawwassen-Swartz Bay)",
+    "name": "Vancouver - Victoria (Tsawwassen-Swartz Bay)",
+    "why": [
+     "Midday: every 120 min (Irregular), not every 15 min or better",
+     "Evening: every 120 min (Irregular), not every 15 min or better"
+    ],
+    "first": "7 AM",
+    "last": "9 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "Vancouver Island - Denman Island (Buckley Bay - Denman West)",
+    "name": "Vancouver Island - Denman Island (Buckley Bay - Denman West)",
+    "why": [
+     "Midday: every 70 min (every 70 min), not every 15 min or better",
+     "Evening: every 100 min (every 90 min), not every 15 min or better"
+    ],
+    "first": "6:40 AM",
+    "last": "9:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "West Van - Sunshine Coast (Horseshoe Bay-Langdale)",
+    "name": "West Van - Sunshine Coast (Horseshoe Bay-Langdale)",
+    "why": [
+     "Midday: every 140 min (every 140 min), not every 15 min or better",
+     "Evening: no regular frequency (Irregular), so it does not meet every 15 min"
+    ],
+    "first": "6:20 AM",
+    "last": "11:30 PM"
+   },
+   {
+    "route": "West Vancouver - Nanaimo (Horseshoe Bay-Departure Bay)",
+    "name": "West Vancouver - Nanaimo (Horseshoe Bay-Departure Bay)",
+    "why": [
+     "Midday: every 150 min (every 145 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "6:15 AM",
+    "last": "10:40 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–18 of 18",
+  "passing": [],
+  "failing": [
+   "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+   "Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
+   "Brentwood Bay - Mill Bay (Saanich Peninsula - Vancouver Island)",
+   "Campbell River - Quadra Island (Quathiaski Cove)",
+   "Denman Island - Hornby Island (Gravelly Bay-Shingle Spit)",
+   "Langdale to Gambier Island & Keats Island",
+   "Nanaimo Harbour - Gabriola Island (Vancouver Island - Descanso Bay)",
+   "Port McNeill - Alert Bay - Sointula (Vancouver Island-Cormorant Island-Malcolm Island)",
+   "Powell River - Texada Island (Westview-Blubber Bay)",
+   "Quadra Island - Cortes Island (Heriot Bay-Whaletown)",
+   "Salt Spring Island - Victoria (Fulford Harbour - Swartz Bay)",
+   "Salt Spring Island (Vesuvius Bay - Crofton)",
+   "Sechelt - Powell River (Earls Cove-Saltery Bay)",
+   "Vancouver - Nanaimo (Tsawwassen-Duke Point)",
+   "Vancouver - Victoria (Tsawwassen-Swartz Bay)",
+   "Vancouver Island - Denman Island (Buckley Bay - Denman West)",
+   "West Van - Sunshine Coast (Horseshoe Bay-Langdale)",
+   "West Vancouver - Nanaimo (Horseshoe Bay-Departure Bay)"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+   "Brentwood Bay - Mill Bay (Saanich Peninsula - Vancouver Island)",
+   "Campbell River - Quadra Island (Quathiaski Cove)",
+   "Denman Island - Hornby Island (Gravelly Bay-Shingle Spit)",
+   "Langdale to Gambier Island & Keats Island",
+   "Port McNeill - Alert Bay - Sointula (Vancouver Island-Cormorant Island-Malcolm Island)",
+   "Powell River - Texada Island (Westview-Blubber Bay)",
+   "Quadra Island - Cortes Island (Heriot Bay-Whaletown)",
+   "Salt Spring Island - Victoria (Fulford Harbour - Swartz Bay)",
+   "Salt Spring Island (Vesuvius Bay - Crofton)",
+   "Sechelt - Powell River (Earls Cove-Saltery Bay)",
+   "Vancouver - Nanaimo (Tsawwassen-Duke Point)",
+   "Vancouver - Victoria (Tsawwassen-Swartz Bay)",
+   "Vancouver Island - Denman Island (Buckley Bay - Denman West)",
+   "West Vancouver - Nanaimo (Horseshoe Bay-Departure Bay)"
+  ],
+  "notRunningRoutes": [
+   "Chemainus - Thetis Island - Penelakut Island",
+   "Comox - Powell River (Little River-Westview)",
+   "Haida Gwaii (Prince Rupert - Skidegate)",
+   "Inside Passage",
+   "Southern Gulf Islands"
+  ],
+  "someTripsOnlyRoutes": [
+   "Chemainus - Thetis Island - Penelakut Island",
+   "Comox - Powell River (Little River-Westview)",
+   "Southern Gulf Islands"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=bc-ferries&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-05-06",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 6, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-staten-island-ferry

```diff
- {
-  "agency": "Staten Island Ferry",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 1,
-  "pass": 0,
-  "fail": 1,
-  "routesOnDay": 1,
-  "notRunningInSpan": 0,
-  "totalsNote": "0 pass and 1 fail, 1 routes running in these periods; 0 of the 1 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "compactNote": "Totals first. Failing routes (1) are listed with their figures a page at a time (1–1 of 1); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "Staten Island Ferry",
-    "name": "Staten Island Ferry",
-    "why": [
-     "Midday: every 30 min (every 15 min until 9:55 AM, then every 30 min), not every 15 min or better",
-     "Evening: every 30 min (every 30 min), not every 15 min or better"
-    ],
-    "first": "12 AM",
-    "last": null
-   }
-  ],
-  "shown": "1–1 of 1",
-  "passing": [],
-  "failing": [
-   "Staten Island Ferry"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=staten-island-ferry&h=15&day=Weekday",
-  "scheduleValidThrough": "2028-01-30",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 30, 2028.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[This application may contain and/or utilize information which was originally compiled by the New York City Department of Transportation (NYC DOT) for governmental purposes; the information may subsequently been modified by entity/entities other than NYC DOT. NYC DOT and the City of New York make no representation as to the accuracy or usefulness of the information provided by this application or the information's suitability for any purpose and disclaim any liability for omissions or errors that may be contained therein. The public is advised to observe posted signage for compliance with applicable laws and regulations.](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Staten Island Ferry",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 1,
+  "pass": 0,
+  "fail": 1,
+  "routesOnDay": 1,
+  "notRunningInSpan": 0,
+  "totalsNote": "0 pass and 1 fail, 1 routes running in these periods; 0 of the 1 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "compactNote": "Totals first. Failing routes (1) are listed with their figures a page at a time (1–1 of 1); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "Staten Island Ferry",
+    "name": "Staten Island Ferry",
+    "why": [
+     "Midday: every 30 min (every 15 min until 9:55 AM, then every 30 min), not every 15 min or better",
+     "Evening: every 30 min (every 30 min), not every 15 min or better"
+    ],
+    "first": "12 AM",
+    "last": null
+   }
+  ],
+  "shown": "1–1 of 1",
+  "passing": [],
+  "failing": [
+   "Staten Island Ferry"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=staten-island-ferry&h=15&day=Weekday",
+  "scheduleValidThrough": "2028-01-30",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 30, 2028.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[This application may contain and/or utilize information which was originally compiled by the New York City Department of Transportation (NYC DOT) for governmental purposes; the information may subsequently been modified by entity/entities other than NYC DOT. NYC DOT and the City of New York make no representation as to the accuracy or usefulness of the information provided by this application or the information's suitability for any purpose and disclaim any liability for omissions or errors that may be contained therein. The public is advised to observe posted signage for compliance with applicable laws and regulations.](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## standards-petaluma

```diff
- {
-  "agency": "Petaluma Transit",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 6,
-  "pass": 0,
-  "fail": 6,
-  "routesOnDay": 11,
-  "notRunningInSpan": 5,
-  "totalsNote": "0 pass and 6 fail, 6 routes running in these periods; 5 of the 11 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "2 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (6) are listed with their figures a page at a time (1–6 of 6); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "2",
-    "name": "2 — N. Mcdowell",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:30 AM",
-    "last": "6:08 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "3",
-    "name": "3 — Eastside Clockwise",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:30 AM",
-    "last": "5:15 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "10",
-    "name": "10 — Petaluma Blvd",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7:35 AM",
-    "last": "6:24 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "11",
-    "name": "11 — Petaluma Crosstown",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:30 AM",
-    "last": "6:15 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "24",
-    "name": "24 — SMART - Lakeville -Kaiser Hospital",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "6:15 AM",
-    "last": "5:57 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "33",
-    "name": "33 — Eastside Counter-Clock",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (no service), so it does not meet every 15 min"
-    ],
-    "first": "7 AM",
-    "last": "6 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–6 of 6",
-  "passing": [],
-  "failing": [
-   "2",
-   "3",
-   "10",
-   "11",
-   "24",
-   "33"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "2",
-   "3",
-   "10",
-   "11",
-   "24",
-   "33"
-  ],
-  "notRunningRoutes": [
-   "301",
-   "302",
-   "303",
-   "311",
-   "501"
-  ],
-  "someTripsOnlyRoutes": [
-   "302",
-   "311"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=petaluma&h=15&day=Weekday",
-  "scheduleValidThrough": "2099-12-31",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2099.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Data provided by 511.org](https://511.org/)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Petaluma Transit",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 6,
+  "pass": 0,
+  "fail": 6,
+  "routesOnDay": 11,
+  "notRunningInSpan": 5,
+  "totalsNote": "0 pass and 6 fail, 6 routes running in these periods; 5 of the 11 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "2 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (6) are listed with their figures a page at a time (1–6 of 6); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "2",
+    "name": "2 — N. Mcdowell",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:30 AM",
+    "last": "6:08 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "3",
+    "name": "3 — Eastside Clockwise",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:30 AM",
+    "last": "5:15 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "10",
+    "name": "10 — Petaluma Blvd",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7:35 AM",
+    "last": "6:24 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "11",
+    "name": "11 — Petaluma Crosstown",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:30 AM",
+    "last": "6:15 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "24",
+    "name": "24 — SMART - Lakeville -Kaiser Hospital",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "6:15 AM",
+    "last": "5:57 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "33",
+    "name": "33 — Eastside Counter-Clock",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (no service), so it does not meet every 15 min"
+    ],
+    "first": "7 AM",
+    "last": "6 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–6 of 6",
+  "passing": [],
+  "failing": [
+   "2",
+   "3",
+   "10",
+   "11",
+   "24",
+   "33"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "2",
+   "3",
+   "10",
+   "11",
+   "24",
+   "33"
+  ],
+  "notRunningRoutes": [
+   "301",
+   "302",
+   "303",
+   "311",
+   "501"
+  ],
+  "someTripsOnlyRoutes": [
+   "302",
+   "311"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=petaluma&h=15&day=Weekday",
+  "scheduleValidThrough": "2099-12-31",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2099.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Data provided by 511.org](https://511.org/)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## standards-unioncity

```diff
- {
-  "agency": "Union City Transit",
-  "day": "Weekday",
-  "every": 15,
-  "span": "9 AM to 11 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 5,
-  "pass": 0,
-  "fail": 5,
-  "routesOnDay": 6,
-  "notRunningInSpan": 1,
-  "totalsNote": "0 pass and 5 fail, 5 routes running in these periods; 1 of the 6 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (5) are listed with their figures a page at a time (1–5 of 5); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "1",
-    "name": "1 — Delores",
-    "why": [
-     "Midday: every 40 min (every 40 min), not every 15 min or better",
-     "Evening: every 40 min (every 40 min), not every 15 min or better"
-    ],
-    "first": "5:02 AM",
-    "last": "10:20 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "2",
-    "name": "2 — Whipple",
-    "why": [
-     "Midday: every 40 min (every 40 min), not every 15 min or better",
-     "Evening: every 40 min (every 20–40 min), not every 15 min or better"
-    ],
-    "first": "5:01 AM",
-    "last": "10:10 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "3",
-    "name": "3 — Almaden",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "5:56 AM",
-    "last": "7:32 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "4",
-    "name": "4 — Tamarack",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 15 min or better",
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
-    ],
-    "first": "5:56 AM",
-    "last": "7:16 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "5",
-    "name": "5 — Dyer",
-    "why": [
-     "Midday: every 80 min (Irregular), not every 15 min or better",
-     "Evening: every 77 min (Irregular), not every 15 min or better"
-    ],
-    "first": "5:52 AM",
-    "last": "9:58 PM",
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–5 of 5",
-  "passing": [],
-  "failing": [
-   "1",
-   "2",
-   "3",
-   "4",
-   "5"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [
-   "1",
-   "2",
-   "3",
-   "4",
-   "5"
-  ],
-  "notRunningRoutes": [
-   "8"
-  ],
-  "someTripsOnlyRoutes": [
-   "8"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=unioncity&h=15&day=Weekday",
-  "scheduleValidThrough": "2027-08-16",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until August 16, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Union City Transit",
+  "day": "Weekday",
+  "every": 15,
+  "span": "9 AM to 11 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 5,
+  "pass": 0,
+  "fail": 5,
+  "routesOnDay": 6,
+  "notRunningInSpan": 1,
+  "totalsNote": "0 pass and 5 fail, 5 routes running in these periods; 1 of the 6 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (5) are listed with their figures a page at a time (1–5 of 5); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "1",
+    "name": "1 — Delores",
+    "why": [
+     "Midday: every 40 min (every 40 min), not every 15 min or better",
+     "Evening: every 40 min (every 40 min), not every 15 min or better"
+    ],
+    "first": "5:02 AM",
+    "last": "10:20 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "2",
+    "name": "2 — Whipple",
+    "why": [
+     "Midday: every 40 min (every 40 min), not every 15 min or better",
+     "Evening: every 40 min (every 20–40 min), not every 15 min or better"
+    ],
+    "first": "5:01 AM",
+    "last": "10:10 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "3",
+    "name": "3 — Almaden",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "5:56 AM",
+    "last": "7:32 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "4",
+    "name": "4 — Tamarack",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 15 min or better",
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 15 min"
+    ],
+    "first": "5:56 AM",
+    "last": "7:16 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "5",
+    "name": "5 — Dyer",
+    "why": [
+     "Midday: every 80 min (Irregular), not every 15 min or better",
+     "Evening: every 77 min (Irregular), not every 15 min or better"
+    ],
+    "first": "5:52 AM",
+    "last": "9:58 PM",
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–5 of 5",
+  "passing": [],
+  "failing": [
+   "1",
+   "2",
+   "3",
+   "4",
+   "5"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [
+   "1",
+   "2",
+   "3",
+   "4",
+   "5"
+  ],
+  "notRunningRoutes": [
+   "8"
+  ],
+  "someTripsOnlyRoutes": [
+   "8"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=unioncity&h=15&day=Weekday",
+  "scheduleValidThrough": "2027-08-16",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until August 16, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## standards-kingston-span-30

```diff
- {
-  "agency": "Kingston Transit",
-  "day": "Weekday",
-  "every": 30,
-  "span": "6 AM to 12 AM",
-  "periodsTested": [
-   "AM peak (6–9 AM)",
-   "Midday (9 AM–3 PM)",
-   "PM peak (3–7 PM)",
-   "Evening (7–11 PM)"
-  ],
-  "periodsPartlyInSpan": [
-   "Late (11 PM–2 AM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 25,
-  "pass": 4,
-  "fail": 21,
-  "routesOnDay": 26,
-  "notRunningInSpan": 1,
-  "totalsNote": "4 pass and 21 fail, 25 routes running in these periods; 1 of the 26 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 30 min or better in these Atlas periods, which stand for the clock span 6 AM–12 AM: AM peak (6–9 AM), Midday (9 AM–3 PM), PM peak (3–7 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. On top of that, each route's first and last waits count here (for a frequency the map doesn't grade, or at the span's own edges), so a route listed as \"Last wait\" or \"First wait\" fails here though routes_at_frequency lists it as meeting. The routes running are counted the same way in both.",
-  "partlyCoveredPeriodsNote": "Late (11 PM–2 AM) is only partly inside the span: its frequency there isn't graded, but the wait to the span's edge is checked.",
-  "edgeNote": "Atlas grades whole parts of the day, so Late (11 PM–2 AM) overlap the span only in part and their frequency there is not graded. Their part inside the span is checked for its first or last wait only (CIV-4813): a route fails when the wait from the span's opening to its first trip, or from its last trip to the span's close, breaks the standard under Atlas's first- and last-wait rule, read from the route's trip start times in both directions together. Each route's first and last trip are given too; startsAfterSpanOpens and endsBeforeSpanCloses name the routes whose first or last trip falls inside the span, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
-  "compactNote": "Totals first. Failing routes (21) are listed with their figures a page at a time (1–21 of 21); passing routes (4) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "1",
-    "name": "1 — Montreal St - St Lawrence College",
-    "why": [
-     "Last wait: 60 min from the last trip (11 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
-    ],
-    "first": "5:30 AM",
-    "last": "11 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "2",
-    "name": "2 — Division St - Train Station",
-    "why": [
-     "AM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min from 6:56 AM)",
-     "Midday: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min)",
-     "PM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min)",
-     "Evening: every 57 min (every 57 min), not every 30 min or better"
-    ],
-    "first": "4:42 AM",
-    "last": "11 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "4",
-    "name": "4 — Downtown - Cataraqui Centre",
-    "why": [
-     "Evening: every 64 min (Irregular), not every 30 min or better",
-     "Last wait: 105 min from the last trip (10:15 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
-    ],
-    "first": "6:15 AM",
-    "last": "10:15 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "6",
-    "name": "6 — Cataraqui Centre - St Lawrence College",
-    "why": [
-     "AM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min from 6:45 AM)",
-     "Evening: every 60 min (every 60 min), not every 30 min or better",
-     "Last wait: 60 min from the last trip (11 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
-    ],
-    "first": "6:10 AM",
-    "last": "11 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "7",
-    "name": "7 — Grant Timmins / Dalton - Cataraqui Centre",
-    "why": [
-     "AM peak: every 31 min (every 31 min), not every 30 min or better",
-     "Evening: every 59 min (every 30–45 min), not every 30 min or better"
-    ],
-    "first": "5 AM",
-    "last": "11:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "10",
-    "name": "10 — Amherstview - Cataraqui Centre",
-    "why": [
-     "Evening: every 60 min (every 60 min), not every 30 min or better",
-     "Last wait: 90 min from the last trip (10:30 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
-    ],
-    "first": "5:30 AM",
-    "last": "10:30 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "11",
-    "name": "11 — Cataraqui Centre - Train Station",
-    "why": [
-     "AM peak: every 70 min (every 62 min), not every 30 min or better",
-     "Midday: every 61 min (every 61 min), not every 30 min or better",
-     "PM peak: every 60 min (every 60 min), not every 30 min or better",
-     "Evening: every 110 min (Irregular), not every 30 min or better"
-    ],
-    "first": "6:45 AM",
-    "last": "9:05 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "12",
-    "name": "12 — St. Lawrence College - CFB Kingston",
-    "why": [
-     "AM peak: every 31 min (every 31 min), not every 30 min or better",
-     "PM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min)",
-     "Evening: no regular frequency (no service), so it does not meet every 30 min"
-    ],
-    "first": "6:25 AM",
-    "last": "5:57 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "13",
-    "name": "13 — Cataraqui North - Waterloo",
-    "why": [
-     "AM peak: every 56 min (every 30 min, with one 56 min gap), not every 30 min or better",
-     "Midday: every 60 min (every 60 min), not every 30 min or better",
-     "PM peak: every 60 min (every 30 min, with one 60 min gap), not every 30 min or better",
-     "Evening: every 59 min (every 59 min), not every 30 min or better"
-    ],
-    "first": "6:07 AM",
-    "last": "10:30 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "14",
-    "name": "14 — Cataraqui North - INVISTA Centre",
-    "why": [
-     "Evening: every 41 min (every 41 min), not every 30 min or better"
-    ],
-    "first": "5:10 AM",
-    "last": "10:02 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "15",
-    "name": "15 — Centre 70 Park & Ride - Cataraqui Centre",
-    "why": [
-     "AM peak: every 53 min (every 31 min), not every 30 min or better",
-     "Evening: every 60 min (every 30 min until 8:58 PM, then every 60 min), not every 30 min or better"
-    ],
-    "first": "6:25 AM",
-    "last": "10:21 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "16",
-    "name": "16 — First Canada - St Lawrence College",
-    "why": [
-     "AM peak: every 33 min (every 33 min), not every 30 min or better",
-     "Evening: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min until 10:04 PM)",
-     "Last wait: 105 min from the last trip (10:15 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
-    ],
-    "first": "5:47 AM",
-    "last": "9:43 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "19",
-    "name": "19 — Woodhaven - Cataraqui Centre",
-    "why": [
-     "AM peak: no regular frequency (some trips (1), but no regular frequency), so it does not meet every 30 min",
-     "PM peak: no regular frequency (Irregular), so it does not meet every 30 min",
-     "Evening: every 60 min (every 60 min), not every 30 min or better"
-    ],
-    "first": "8:20 AM",
-    "last": "11:20 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "19A",
-    "name": "19A — Westbrook - Cataraqui Centre",
-    "why": [
-     "AM peak: every 72 min (Irregular), not every 30 min or better",
-     "Midday: no regular frequency (no service), so it does not meet every 30 min",
-     "PM peak: every 71 min (Irregular), not every 30 min or better",
-     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 30 min",
-     "Last wait: 232 min from the last trip (8:08 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
-    ],
-    "first": "6 AM",
-    "last": "8:08 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "22",
-    "name": "22 — First Canada - Innovation/15",
-    "why": [
-     "AM peak: every 31 min (every 31 min), not every 30 min or better",
-     "Evening: every 103 min (Irregular), not every 30 min or better"
-    ],
-    "first": "5:52 AM",
-    "last": "11:38 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "31",
-    "name": "31 — Providence Care Hospital - St Lawrence College",
-    "why": [
-     "Evening: every 60 min (every 60 min), not every 30 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "11:25 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "32",
-    "name": "32 — St. Lawrence College - Providence Care Hospital",
-    "why": [
-     "AM peak: every 31 min (every 31 min), not every 30 min or better",
-     "Evening: every 60 min (every 60 min), not every 30 min or better"
-    ],
-    "first": "4:29 AM",
-    "last": "10:15 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "501",
-    "name": "501 — Express - Cataraqui Centre - Downtown",
-    "why": [
-     "AM peak: every 24 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 11–24 min)"
-    ],
-    "first": "5:30 AM",
-    "last": "11:22 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "702",
-    "name": "702 — Express - Cataraqui Centre - King's Crossing",
-    "why": [
-     "AM peak: every 31 min (every 16–31 min), not every 30 min or better"
-    ],
-    "first": "6:05 AM",
-    "last": "11:35 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "801",
-    "name": "801 — Express - Montreal St Park & Ride - Downtown",
-    "why": [
-     "PM peak: every 39 min (every 20–39 min), not every 30 min or better",
-     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 30 min",
-     "Last wait: 225 min from the last trip (8:15 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
-    ],
-    "first": "5:50 AM",
-    "last": "8:15 PM",
-    "endsBeforeSpanCloses": true
-   },
-   {
-    "route": "802",
-    "name": "802 — Express - Downtown - Montreal St Park & Ride",
-    "why": [
-     "Evening: every 89 min (Irregular), not every 30 min or better",
-     "Last wait: 155 min from the last trip (9:25 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
-    ],
-    "first": "6:05 AM",
-    "last": "9:25 PM",
-    "startsAfterSpanOpens": true,
-    "endsBeforeSpanCloses": true
-   }
-  ],
-  "shown": "1–21 of 21",
-  "passing": [
-   "502",
-   "601",
-   "602",
-   "701"
-  ],
-  "failing": [
-   "1",
-   "2",
-   "4",
-   "6",
-   "7",
-   "10",
-   "11",
-   "12",
-   "13",
-   "14",
-   "15",
-   "16",
-   "19",
-   "19A",
-   "22",
-   "31",
-   "32",
-   "501",
-   "702",
-   "801",
-   "802"
-  ],
-  "startsAfterSpanOpens": [
-   "4",
-   "6",
-   "11",
-   "12",
-   "13",
-   "15",
-   "19",
-   "31",
-   "601",
-   "602",
-   "702",
-   "802"
-  ],
-  "endsBeforeSpanCloses": [
-   "1",
-   "2",
-   "4",
-   "6",
-   "7",
-   "10",
-   "11",
-   "12",
-   "13",
-   "14",
-   "15",
-   "16",
-   "19",
-   "19A",
-   "22",
-   "31",
-   "32",
-   "501",
-   "502",
-   "601",
-   "602",
-   "702",
-   "801",
-   "802"
-  ],
-  "notRunningRoutes": [
-   "N1"
-  ],
-  "someTripsOnlyRoutes": [
-   "N1"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=kingston&h=30&day=Weekday",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "day": "Weekday",
+  "every": 30,
+  "span": "6 AM to 12 AM",
+  "periodsTested": [
+   "AM peak (6–9 AM)",
+   "Midday (9 AM–3 PM)",
+   "PM peak (3–7 PM)",
+   "Evening (7–11 PM)"
+  ],
+  "periodsPartlyInSpan": [
+   "Late (11 PM–2 AM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 25,
+  "pass": 4,
+  "fail": 21,
+  "routesOnDay": 26,
+  "notRunningInSpan": 1,
+  "totalsNote": "4 pass and 21 fail, 25 routes running in these periods; 1 of the 26 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 30 min or better in these Atlas periods, which stand for the clock span 6 AM–12 AM: AM peak (6–9 AM), Midday (9 AM–3 PM), PM peak (3–7 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. On top of that, each route's first and last waits count here (for a frequency the map doesn't grade, or at the span's own edges), so a route listed as \"Last wait\" or \"First wait\" fails here though routes_at_frequency lists it as meeting. The routes running are counted the same way in both.",
+  "partlyCoveredPeriodsNote": "Late (11 PM–2 AM) is only partly inside the span: its frequency there isn't graded, but the wait to the span's edge is checked.",
+  "edgeNote": "Atlas grades whole parts of the day, so Late (11 PM–2 AM) overlap the span only in part and their frequency there is not graded. Their part inside the span is checked for its first or last wait only (CIV-4813): a route fails when the wait from the span's opening to its first trip, or from its last trip to the span's close, breaks the standard under Atlas's first- and last-wait rule, read from the route's trip start times in both directions together. Each route's first and last trip are given too; startsAfterSpanOpens and endsBeforeSpanCloses name the routes whose first or last trip falls inside the span, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (21) are listed with their figures a page at a time (1–21 of 21); passing routes (4) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "1",
+    "name": "1 — Montreal St - St Lawrence College",
+    "why": [
+     "Last wait: 60 min from the last trip (11 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
+    ],
+    "first": "5:30 AM",
+    "last": "11 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "2",
+    "name": "2 — Division St - Train Station",
+    "why": [
+     "AM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min from 6:56 AM). This period fails by the map's rule, not by its typical wait",
+     "Midday: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min). This period fails by the map's rule, not by its typical wait",
+     "PM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min). This period fails by the map's rule, not by its typical wait",
+     "Evening: every 57 min (every 57 min), not every 30 min or better"
+    ],
+    "first": "4:42 AM",
+    "last": "11 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "4",
+    "name": "4 — Downtown - Cataraqui Centre",
+    "why": [
+     "Evening: every 64 min (Irregular), not every 30 min or better",
+     "Last wait: 105 min from the last trip (10:15 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
+    ],
+    "first": "6:15 AM",
+    "last": "10:15 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "6",
+    "name": "6 — Cataraqui Centre - St Lawrence College",
+    "why": [
+     "AM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min from 6:45 AM); the filter keeps it only at every 60 min or better. This period fails by the map's rule, not by its typical wait",
+     "Evening: every 60 min (every 60 min), not every 30 min or better",
+     "Last wait: 60 min from the last trip (11 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
+    ],
+    "first": "6:10 AM",
+    "last": "11 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "7",
+    "name": "7 — Grant Timmins / Dalton - Cataraqui Centre",
+    "why": [
+     "AM peak: every 31 min (every 31 min), not every 30 min or better",
+     "Evening: every 59 min (every 30–45 min), not every 30 min or better"
+    ],
+    "first": "5 AM",
+    "last": "11:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "10",
+    "name": "10 — Amherstview - Cataraqui Centre",
+    "why": [
+     "Evening: every 60 min (every 60 min), not every 30 min or better",
+     "Last wait: 90 min from the last trip (10:30 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
+    ],
+    "first": "5:30 AM",
+    "last": "10:30 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "11",
+    "name": "11 — Cataraqui Centre - Train Station",
+    "why": [
+     "AM peak: every 70 min (every 62 min), not every 30 min or better",
+     "Midday: every 61 min (every 61 min), not every 30 min or better",
+     "PM peak: every 60 min (every 60 min), not every 30 min or better",
+     "Evening: every 110 min (Irregular), not every 30 min or better"
+    ],
+    "first": "6:45 AM",
+    "last": "9:05 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "12",
+    "name": "12 — St. Lawrence College - CFB Kingston",
+    "why": [
+     "AM peak: every 31 min (every 31 min), not every 30 min or better",
+     "PM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min); the filter keeps it only at every 60 min or better. This period fails by the map's rule, not by its typical wait",
+     "Evening: no regular frequency (no service), so it does not meet every 30 min"
+    ],
+    "first": "6:25 AM",
+    "last": "5:57 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "13",
+    "name": "13 — Cataraqui North - Waterloo",
+    "why": [
+     "AM peak: every 56 min (every 30 min, with one 56 min gap), not every 30 min or better",
+     "Midday: every 60 min (every 60 min), not every 30 min or better",
+     "PM peak: every 60 min (every 30 min, with one 60 min gap), not every 30 min or better",
+     "Evening: every 59 min (every 59 min), not every 30 min or better"
+    ],
+    "first": "6:07 AM",
+    "last": "10:30 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "14",
+    "name": "14 — Cataraqui North - INVISTA Centre",
+    "why": [
+     "Evening: every 41 min (every 41 min), not every 30 min or better"
+    ],
+    "first": "5:10 AM",
+    "last": "10:02 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "15",
+    "name": "15 — Centre 70 Park & Ride - Cataraqui Centre",
+    "why": [
+     "AM peak: every 53 min (every 31 min), not every 30 min or better",
+     "Evening: every 60 min (every 30 min until 8:58 PM, then every 60 min), not every 30 min or better"
+    ],
+    "first": "6:25 AM",
+    "last": "10:21 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "16",
+    "name": "16 — First Canada - St Lawrence College",
+    "why": [
+     "AM peak: every 33 min (every 33 min), not every 30 min or better",
+     "Evening: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min until 10:04 PM); the filter keeps it only at every 60 min or better. This period fails by the map's rule, not by its typical wait",
+     "Last wait: 105 min from the last trip (10:15 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
+    ],
+    "first": "5:47 AM",
+    "last": "9:43 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "19",
+    "name": "19 — Woodhaven - Cataraqui Centre",
+    "why": [
+     "AM peak: no regular frequency (some trips (1), but no regular frequency), so it does not meet every 30 min",
+     "PM peak: no regular frequency (Irregular), so it does not meet every 30 min",
+     "Evening: every 60 min (every 60 min), not every 30 min or better"
+    ],
+    "first": "8:20 AM",
+    "last": "11:20 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "19A",
+    "name": "19A — Westbrook - Cataraqui Centre",
+    "why": [
+     "AM peak: every 72 min (Irregular), not every 30 min or better",
+     "Midday: no regular frequency (no service), so it does not meet every 30 min",
+     "PM peak: every 71 min (Irregular), not every 30 min or better",
+     "Evening: no regular frequency (some trips (2), but no regular frequency), so it does not meet every 30 min",
+     "Last wait: 232 min from the last trip (8:08 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
+    ],
+    "first": "6 AM",
+    "last": "8:08 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "22",
+    "name": "22 — First Canada - Innovation/15",
+    "why": [
+     "AM peak: every 31 min (every 31 min), not every 30 min or better",
+     "Evening: every 103 min (Irregular), not every 30 min or better"
+    ],
+    "first": "5:52 AM",
+    "last": "11:38 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "31",
+    "name": "31 — Providence Care Hospital - St Lawrence College",
+    "why": [
+     "Evening: every 60 min (every 60 min), not every 30 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "11:25 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "32",
+    "name": "32 — St. Lawrence College - Providence Care Hospital",
+    "why": [
+     "AM peak: every 31 min (every 31 min), not every 30 min or better",
+     "Evening: every 60 min (every 60 min), not every 30 min or better"
+    ],
+    "first": "4:29 AM",
+    "last": "10:15 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "501",
+    "name": "501 — Express - Cataraqui Centre - Downtown",
+    "why": [
+     "AM peak: every 24 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 11–24 min); the filter keeps it only at every 60 min or better. This period fails by the map's rule, not by its typical wait"
+    ],
+    "first": "5:30 AM",
+    "last": "11:22 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "702",
+    "name": "702 — Express - Cataraqui Centre - King's Crossing",
+    "why": [
+     "AM peak: every 31 min (every 16–31 min), not every 30 min or better"
+    ],
+    "first": "6:05 AM",
+    "last": "11:35 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "801",
+    "name": "801 — Express - Montreal St Park & Ride - Downtown",
+    "why": [
+     "PM peak: every 39 min (every 20–39 min), not every 30 min or better",
+     "Evening: no regular frequency (some trips (3), but no regular frequency), so it does not meet every 30 min",
+     "Last wait: 225 min from the last trip (8:15 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
+    ],
+    "first": "5:50 AM",
+    "last": "8:15 PM",
+    "endsBeforeSpanCloses": true
+   },
+   {
+    "route": "802",
+    "name": "802 — Express - Downtown - Montreal St Park & Ride",
+    "why": [
+     "Evening: every 89 min (Irregular), not every 30 min or better",
+     "Last wait: 155 min from the last trip (9:25 PM) to 12 AM, the end of the span, which breaks every 30 min or better under Atlas's first- and last-wait rule"
+    ],
+    "first": "6:05 AM",
+    "last": "9:25 PM",
+    "startsAfterSpanOpens": true,
+    "endsBeforeSpanCloses": true
+   }
+  ],
+  "shown": "1–21 of 21",
+  "passing": [
+   "502",
+   "601",
+   "602",
+   "701"
+  ],
+  "failing": [
+   "1",
+   "2",
+   "4",
+   "6",
+   "7",
+   "10",
+   "11",
+   "12",
+   "13",
+   "14",
+   "15",
+   "16",
+   "19",
+   "19A",
+   "22",
+   "31",
+   "32",
+   "501",
+   "702",
+   "801",
+   "802"
+  ],
+  "startsAfterSpanOpens": [
+   "4",
+   "6",
+   "11",
+   "12",
+   "13",
+   "15",
+   "19",
+   "31",
+   "601",
+   "602",
+   "702",
+   "802"
+  ],
+  "endsBeforeSpanCloses": [
+   "1",
+   "2",
+   "4",
+   "6",
+   "7",
+   "10",
+   "11",
+   "12",
+   "13",
+   "14",
+   "15",
+   "16",
+   "19",
+   "19A",
+   "22",
+   "31",
+   "32",
+   "501",
+   "502",
+   "601",
+   "602",
+   "702",
+   "801",
+   "802"
+  ],
+  "notRunningRoutes": [
+   "N1"
+  ],
+  "someTripsOnlyRoutes": [
+   "N1"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=kingston&h=30&day=Weekday",
+  "scheduleValidThrough": "2027-05-02",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## standards-kingston-12-midday

```diff
- {
-  "agency": "Kingston Transit",
-  "day": "Weekday",
-  "every": 12,
-  "span": "9 AM to 3 PM",
-  "periodsTested": [
-   "Midday (9 AM–3 PM)"
-  ],
-  "figure": "waitMinutes is the typical wait",
-  "tested": 24,
-  "pass": 0,
-  "fail": 24,
-  "routesOnDay": 26,
-  "notRunningInSpan": 2,
-  "totalsNote": "0 pass and 24 fail, 24 routes running in these periods; 2 of the 26 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
-  "periodsNote": "Tested against every 12 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. On top of that, each route's first and last waits count here (for a frequency the map doesn't grade, or at the span's own edges), so a route listed as \"Last wait\" or \"First wait\" fails here though routes_at_frequency lists it as meeting. The routes running are counted the same way in both.",
-  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
-  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
-  "compactNote": "Totals first. Failing routes (24) are listed with their figures a page at a time (1–24 of 24); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
-  "failingRoutes": [
-   {
-    "route": "1",
-    "name": "1 — Montreal St - St Lawrence College",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "5:30 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "2",
-    "name": "2 — Division St - Train Station",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "4:42 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "4",
-    "name": "4 — Downtown - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "6:15 AM",
-    "last": "10:15 PM"
-   },
-   {
-    "route": "6",
-    "name": "6 — Cataraqui Centre - St Lawrence College",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "6:10 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "7",
-    "name": "7 — Grant Timmins / Dalton - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "5 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "10",
-    "name": "10 — Amherstview - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "5:30 AM",
-    "last": "10:30 PM"
-   },
-   {
-    "route": "11",
-    "name": "11 — Cataraqui Centre - Train Station",
-    "why": [
-     "Midday: every 61 min (every 61 min), not every 12 min or better"
-    ],
-    "first": "6:45 AM",
-    "last": "9:05 PM"
-   },
-   {
-    "route": "12",
-    "name": "12 — St. Lawrence College - CFB Kingston",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "6:25 AM",
-    "last": "5:57 PM"
-   },
-   {
-    "route": "13",
-    "name": "13 — Cataraqui North - Waterloo",
-    "why": [
-     "Midday: every 60 min (every 60 min), not every 12 min or better"
-    ],
-    "first": "6:07 AM",
-    "last": "10:30 PM"
-   },
-   {
-    "route": "14",
-    "name": "14 — Cataraqui North - INVISTA Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "5:10 AM",
-    "last": "10:02 PM"
-   },
-   {
-    "route": "15",
-    "name": "15 — Centre 70 Park & Ride - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "6:25 AM",
-    "last": "10:21 PM"
-   },
-   {
-    "route": "16",
-    "name": "16 — First Canada - St Lawrence College",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "5:47 AM",
-    "last": "9:43 PM"
-   },
-   {
-    "route": "19",
-    "name": "19 — Woodhaven - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "8:20 AM",
-    "last": "11:20 PM"
-   },
-   {
-    "route": "22",
-    "name": "22 — First Canada - Innovation/15",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "5:52 AM",
-    "last": "11:38 PM"
-   },
-   {
-    "route": "31",
-    "name": "31 — Providence Care Hospital - St Lawrence College",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "6:30 AM",
-    "last": "11:25 PM"
-   },
-   {
-    "route": "32",
-    "name": "32 — St. Lawrence College - Providence Care Hospital",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "4:29 AM",
-    "last": "10:15 PM"
-   },
-   {
-    "route": "501",
-    "name": "501 — Express - Cataraqui Centre - Downtown",
-    "why": [
-     "Midday: every 30 min (every 15–30 min), not every 12 min or better"
-    ],
-    "first": "5:30 AM",
-    "last": "11:22 PM"
-   },
-   {
-    "route": "502",
-    "name": "502 — Express - Cataraqui Centre - Downtown",
-    "why": [
-     "Midday: every 30 min (every 15–30 min), not every 12 min or better"
-    ],
-    "first": "5:25 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "601",
-    "name": "601 — Express - Queen's / KGH - Innovation / 15",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "6:07 AM",
-    "last": "10:40 PM"
-   },
-   {
-    "route": "602",
-    "name": "602 — Express - Innovation / 15 - Queen's / KGH",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "6:06 AM",
-    "last": "11:11 PM"
-   },
-   {
-    "route": "701",
-    "name": "701 — Express - King's Crossing - Cataraqui Centre",
-    "why": [
-     "Midday: every 30 min (every 15–30 min), not every 12 min or better"
-    ],
-    "first": "5:45 AM",
-    "last": "12:05 AM (after midnight)"
-   },
-   {
-    "route": "702",
-    "name": "702 — Express - Cataraqui Centre - King's Crossing",
-    "why": [
-     "Midday: every 30 min (every 15–30 min), not every 12 min or better"
-    ],
-    "first": "6:05 AM",
-    "last": "11:35 PM"
-   },
-   {
-    "route": "801",
-    "name": "801 — Express - Montreal St Park & Ride - Downtown",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "5:50 AM",
-    "last": "8:15 PM"
-   },
-   {
-    "route": "802",
-    "name": "802 — Express - Downtown - Montreal St Park & Ride",
-    "why": [
-     "Midday: every 30 min (every 30 min), not every 12 min or better"
-    ],
-    "first": "6:05 AM",
-    "last": "9:25 PM"
-   }
-  ],
-  "shown": "1–24 of 24",
-  "passing": [],
-  "failing": [
-   "1",
-   "2",
-   "4",
-   "6",
-   "7",
-   "10",
-   "11",
-   "12",
-   "13",
-   "14",
-   "15",
-   "16",
-   "19",
-   "22",
-   "31",
-   "32",
-   "501",
-   "502",
-   "601",
-   "602",
-   "701",
-   "702",
-   "801",
-   "802"
-  ],
-  "startsAfterSpanOpens": [],
-  "endsBeforeSpanCloses": [],
-  "notRunningRoutes": [
-   "19A",
-   "N1"
-  ],
-  "mapLink": "https://www.transitatlas.fyi/?agencies=kingston&p=midday&day=Weekday",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "day": "Weekday",
+  "every": 12,
+  "span": "9 AM to 3 PM",
+  "periodsTested": [
+   "Midday (9 AM–3 PM)"
+  ],
+  "figure": "waitMinutes is the typical wait",
+  "tested": 24,
+  "pass": 0,
+  "fail": 24,
+  "routesOnDay": 26,
+  "notRunningInSpan": 2,
+  "totalsNote": "0 pass and 24 fail, 24 routes running in these periods; 2 of the 26 routes on this day have no service in them and are not counted. Pass plus fail is the routes running.",
+  "periodsNote": "Tested against every 12 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. On top of that, each route's first and last waits count here (for a frequency the map doesn't grade, or at the span's own edges), so a route listed as \"Last wait\" or \"First wait\" fails here though routes_at_frequency lists it as meeting. The routes running are counted the same way in both.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "compactNote": "Totals first. Failing routes (24) are listed with their figures a page at a time (1–24 of 24); passing routes (0) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "1",
+    "name": "1 — Montreal St - St Lawrence College",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "5:30 AM",
+    "last": "11 PM"
+   },
+   {
+    "route": "2",
+    "name": "2 — Division St - Train Station",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "4:42 AM",
+    "last": "11 PM"
+   },
+   {
+    "route": "4",
+    "name": "4 — Downtown - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "6:15 AM",
+    "last": "10:15 PM"
+   },
+   {
+    "route": "6",
+    "name": "6 — Cataraqui Centre - St Lawrence College",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "6:10 AM",
+    "last": "11 PM"
+   },
+   {
+    "route": "7",
+    "name": "7 — Grant Timmins / Dalton - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "5 AM",
+    "last": "11:30 PM"
+   },
+   {
+    "route": "10",
+    "name": "10 — Amherstview - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "5:30 AM",
+    "last": "10:30 PM"
+   },
+   {
+    "route": "11",
+    "name": "11 — Cataraqui Centre - Train Station",
+    "why": [
+     "Midday: every 61 min (every 61 min), not every 12 min or better"
+    ],
+    "first": "6:45 AM",
+    "last": "9:05 PM"
+   },
+   {
+    "route": "12",
+    "name": "12 — St. Lawrence College - CFB Kingston",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "6:25 AM",
+    "last": "5:57 PM"
+   },
+   {
+    "route": "13",
+    "name": "13 — Cataraqui North - Waterloo",
+    "why": [
+     "Midday: every 60 min (every 60 min), not every 12 min or better"
+    ],
+    "first": "6:07 AM",
+    "last": "10:30 PM"
+   },
+   {
+    "route": "14",
+    "name": "14 — Cataraqui North - INVISTA Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "5:10 AM",
+    "last": "10:02 PM"
+   },
+   {
+    "route": "15",
+    "name": "15 — Centre 70 Park & Ride - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "6:25 AM",
+    "last": "10:21 PM"
+   },
+   {
+    "route": "16",
+    "name": "16 — First Canada - St Lawrence College",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "5:47 AM",
+    "last": "9:43 PM"
+   },
+   {
+    "route": "19",
+    "name": "19 — Woodhaven - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "8:20 AM",
+    "last": "11:20 PM"
+   },
+   {
+    "route": "22",
+    "name": "22 — First Canada - Innovation/15",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "5:52 AM",
+    "last": "11:38 PM"
+   },
+   {
+    "route": "31",
+    "name": "31 — Providence Care Hospital - St Lawrence College",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "6:30 AM",
+    "last": "11:25 PM"
+   },
+   {
+    "route": "32",
+    "name": "32 — St. Lawrence College - Providence Care Hospital",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "4:29 AM",
+    "last": "10:15 PM"
+   },
+   {
+    "route": "501",
+    "name": "501 — Express - Cataraqui Centre - Downtown",
+    "why": [
+     "Midday: every 30 min (every 15–30 min), not every 12 min or better"
+    ],
+    "first": "5:30 AM",
+    "last": "11:22 PM"
+   },
+   {
+    "route": "502",
+    "name": "502 — Express - Cataraqui Centre - Downtown",
+    "why": [
+     "Midday: every 30 min (every 15–30 min), not every 12 min or better"
+    ],
+    "first": "5:25 AM",
+    "last": "11:30 PM"
+   },
+   {
+    "route": "601",
+    "name": "601 — Express - Queen's / KGH - Innovation / 15",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "6:07 AM",
+    "last": "10:40 PM"
+   },
+   {
+    "route": "602",
+    "name": "602 — Express - Innovation / 15 - Queen's / KGH",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "6:06 AM",
+    "last": "11:11 PM"
+   },
+   {
+    "route": "701",
+    "name": "701 — Express - King's Crossing - Cataraqui Centre",
+    "why": [
+     "Midday: every 30 min (every 15–30 min), not every 12 min or better"
+    ],
+    "first": "5:45 AM",
+    "last": "12:05 AM (after midnight)"
+   },
+   {
+    "route": "702",
+    "name": "702 — Express - Cataraqui Centre - King's Crossing",
+    "why": [
+     "Midday: every 30 min (every 15–30 min), not every 12 min or better"
+    ],
+    "first": "6:05 AM",
+    "last": "11:35 PM"
+   },
+   {
+    "route": "801",
+    "name": "801 — Express - Montreal St Park & Ride - Downtown",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "5:50 AM",
+    "last": "8:15 PM"
+   },
+   {
+    "route": "802",
+    "name": "802 — Express - Downtown - Montreal St Park & Ride",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "6:05 AM",
+    "last": "9:25 PM"
+   }
+  ],
+  "shown": "1–24 of 24",
+  "passing": [],
+  "failing": [
+   "1",
+   "2",
+   "4",
+   "6",
+   "7",
+   "10",
+   "11",
+   "12",
+   "13",
+   "14",
+   "15",
+   "16",
+   "19",
+   "22",
+   "31",
+   "32",
+   "501",
+   "502",
+   "601",
+   "602",
+   "701",
+   "702",
+   "801",
+   "802"
+  ],
+  "startsAfterSpanOpens": [],
+  "endsBeforeSpanCloses": [],
+  "notRunningRoutes": [
+   "19A",
+   "N1"
+  ],
+  "mapLink": "https://www.transitatlas.fyi/?agencies=kingston&p=midday&day=Weekday",
+  "scheduleValidThrough": "2027-05-02",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```
