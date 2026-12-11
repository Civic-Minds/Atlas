# MCP gate: answers changed by this update

Snapshot release-mxg3fst5. 2 changed, 0 new, 0 gone. Read each before merging (CIV-3199).

## amounts-kingston

```diff
- {
-  "agency": "Kingston Transit",
-  "day": "Weekday",
-  "readOn": "Monday",
-  "figures": "Scheduled service on that date: trips (each departure once), trip-hours (each trip from its first departure to its last arrival, a train counting as one vehicle) and km along each trip's shape.",
-  "inServiceNote": "Trip-hours count each trip's scheduled time from its first stop to its last. An agency's own published hours also count time between trips, such as waiting at the end of the line, so they run higher; Atlas has no figure for that time.",
-  "agencyTotal": {
-   "routes": 26,
-   "trips": 1453,
-   "tripHours": 711.9,
-   "km": 0,
-   "span": {
-    "first": "4:28 AM",
-    "last": "2:10 AM (after midnight)"
-   }
-  },
-  "totalNote": "The agency total is the sum of the routes listed here; its span runs from the earliest first trip to the latest last trip.",
-  "routes": [
-   {
-    "route": "1",
-    "name": "1 — Montreal St - St Lawrence College",
-    "mode": "Bus",
-    "trips": 71,
-    "tripHours": 51.4,
-    "km": 0,
-    "tripsWithoutKm": 71,
-    "first": "5:30 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "2",
-    "name": "2 — Division St - Train Station",
-    "mode": "Bus",
-    "trips": 35,
-    "tripHours": 31.9,
-    "km": 0,
-    "tripsWithoutKm": 35,
-    "first": "4:42 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "4",
-    "name": "4 — Downtown - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 65,
-    "tripHours": 34,
-    "km": 0,
-    "tripsWithoutKm": 65,
-    "first": "6:15 AM",
-    "last": "10:15 PM"
-   },
-   {
-    "route": "6",
-    "name": "6 — Cataraqui Centre - St Lawrence College",
-    "mode": "Bus",
-    "trips": 60,
-    "tripHours": 27.3,
-    "km": 0,
-    "tripsWithoutKm": 60,
-    "first": "6:10 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "7",
-    "name": "7 — Grant Timmins / Dalton - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 77,
-    "tripHours": 37.7,
-    "km": 0,
-    "tripsWithoutKm": 77,
-    "first": "5 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "10",
-    "name": "10 — Amherstview - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 66,
-    "tripHours": 34.2,
-    "km": 0,
-    "tripsWithoutKm": 66,
-    "first": "5:30 AM",
-    "last": "10:30 PM"
-   },
-   {
-    "route": "11",
-    "name": "11 — Cataraqui Centre - Train Station",
-    "mode": "Bus",
-    "trips": 32,
-    "tripHours": 21.3,
-    "km": 0,
-    "tripsWithoutKm": 32,
-    "first": "6:45 AM",
-    "last": "9:05 PM"
-   },
-   {
-    "route": "12",
-    "name": "12 — St. Lawrence College - CFB Kingston",
-    "mode": "Bus",
-    "trips": 48,
-    "tripHours": 18.7,
-    "km": 0,
-    "tripsWithoutKm": 48,
-    "first": "6:25 AM",
-    "last": "5:57 PM"
-   },
-   {
-    "route": "13",
-    "name": "13 — Cataraqui North - Waterloo",
-    "mode": "Bus",
-    "trips": 24,
-    "tripHours": 11.3,
-    "km": 0,
-    "tripsWithoutKm": 24,
-    "first": "6:07 AM",
-    "last": "10:30 PM"
-   },
-   {
-    "route": "14",
-    "name": "14 — Cataraqui North - INVISTA Centre",
-    "mode": "Bus",
-    "trips": 32,
-    "tripHours": 14.6,
-    "km": 0,
-    "tripsWithoutKm": 32,
-    "first": "5:10 AM",
-    "last": "10:02 PM"
-   },
-   {
-    "route": "15",
-    "name": "15 — Centre 70 Park & Ride - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 64,
-    "tripHours": 59.9,
-    "km": 0,
-    "tripsWithoutKm": 64,
-    "first": "6:25 AM",
-    "last": "10:21 PM"
-   },
-   {
-    "route": "16",
-    "name": "16 — First Canada - St Lawrence College",
-    "mode": "Bus",
-    "trips": 66,
-    "tripHours": 32.7,
-    "km": 0,
-    "tripsWithoutKm": 66,
-    "first": "5:47 AM",
-    "last": "9:43 PM"
-   },
-   {
-    "route": "19",
-    "name": "19 — Woodhaven - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 22,
-    "tripHours": 8.1,
-    "km": 0,
-    "tripsWithoutKm": 22,
-    "first": "8:20 AM",
-    "last": "11:20 PM"
-   },
-   {
-    "route": "19A",
-    "name": "19A — Westbrook - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 22,
-    "tripHours": 5.9,
-    "km": 0,
-    "tripsWithoutKm": 22,
-    "first": "6 AM",
-    "last": "8:08 PM"
-   },
-   {
-    "route": "22",
-    "name": "22 — First Canada - Innovation/15",
-    "mode": "Bus",
-    "trips": 64,
-    "tripHours": 18,
-    "km": 0,
-    "tripsWithoutKm": 64,
-    "first": "5:52 AM",
-    "last": "11:38 PM"
-   },
-   {
-    "route": "31",
-    "name": "31 — Providence Care Hospital - St Lawrence College",
-    "mode": "Bus",
-    "trips": 37,
-    "tripHours": 23.6,
-    "km": 0,
-    "tripsWithoutKm": 37,
-    "first": "6:30 AM",
-    "last": "11:25 PM"
-   },
-   {
-    "route": "32",
-    "name": "32 — St. Lawrence College - Providence Care Hospital",
-    "mode": "Bus",
-    "trips": 38,
-    "tripHours": 23.4,
-    "km": 0,
-    "tripsWithoutKm": 38,
-    "first": "4:29 AM",
-    "last": "10:15 PM"
-   },
-   {
-    "route": "501",
-    "name": "501 — Express - Cataraqui Centre - Downtown",
-    "mode": "Bus",
-    "trips": 115,
-    "tripHours": 55.8,
-    "km": 0,
-    "tripsWithoutKm": 115,
-    "first": "5:30 AM",
-    "last": "11:22 PM"
-   },
-   {
-    "route": "502",
-    "name": "502 — Express - Cataraqui Centre - Downtown",
-    "mode": "Bus",
-    "trips": 114,
-    "tripHours": 57.2,
-    "km": 0,
-    "tripsWithoutKm": 114,
-    "first": "5:25 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "601",
-    "name": "601 — Express - Queen's / KGH - Innovation / 15",
-    "mode": "Bus",
-    "trips": 52,
-    "tripHours": 20.5,
-    "km": 0,
-    "tripsWithoutKm": 52,
-    "first": "6:07 AM",
-    "last": "10:40 PM"
-   },
-   {
-    "route": "602",
-    "name": "602 — Express - Innovation / 15 - Queen's / KGH",
-    "mode": "Bus",
-    "trips": 49,
-    "tripHours": 21.3,
-    "km": 0,
-    "tripsWithoutKm": 49,
-    "first": "6:06 AM",
-    "last": "11:11 PM"
-   },
-   {
-    "route": "701",
-    "name": "701 — Express - King's Crossing - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 110,
-    "tripHours": 39.9,
-    "km": 0,
-    "tripsWithoutKm": 110,
-    "first": "5:45 AM",
-    "last": "12:05 AM (after midnight)"
-   },
-   {
-    "route": "702",
-    "name": "702 — Express - Cataraqui Centre - King's Crossing",
-    "mode": "Bus",
-    "trips": 106,
-    "tripHours": 39.3,
-    "km": 0,
-    "tripsWithoutKm": 106,
-    "first": "6:05 AM",
-    "last": "11:35 PM"
-   },
-   {
-    "route": "801",
-    "name": "801 — Express - Montreal St Park & Ride - Downtown",
-    "mode": "Bus",
-    "trips": 35,
-    "tripHours": 8,
-    "km": 0,
-    "tripsWithoutKm": 35,
-    "first": "5:50 AM",
-    "last": "8:15 PM"
-   },
-   {
-    "route": "802",
-    "name": "802 — Express - Downtown - Montreal St Park & Ride",
-    "mode": "Bus",
-    "trips": 36,
-    "tripHours": 7.3,
-    "km": 0,
-    "tripsWithoutKm": 36,
-    "first": "6:05 AM",
-    "last": "9:25 PM"
-   },
-   {
-    "route": "N1",
-    "name": "N1 — Night",
-    "mode": "Bus",
-    "trips": 13,
-    "tripHours": 9.1,
-    "km": 0,
-    "tripsWithoutKm": 13,
-    "first": "4:28 AM",
-    "last": "2:10 AM (after midnight)"
-   }
-  ],
-  "kmNote": "tripsWithoutKm are trips with no shape to measure; their km is not in the figure.",
-  "scheduleValidThrough": "2027-05-02",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "day": "Weekday",
+  "readOn": "Monday",
+  "figures": "Scheduled service on that date: trips (each departure once), trip-hours (each trip from its first departure to its last arrival, a train counting as one vehicle).",
+  "inServiceNote": "Trip-hours count each trip's scheduled time from its first stop to its last. An agency's own published hours also count time between trips, such as waiting at the end of the line, so they run higher; Atlas has no figure for that time.",
+  "agencyTotal": {
+   "routes": 26,
+   "trips": 1453,
+   "tripHours": 711.9,
+   "span": {
+    "first": "4:28 AM",
+    "last": "2:10 AM (after midnight)"
+   }
+  },
+  "totalNote": "The agency total is the sum of the routes listed here; its span runs from the earliest first trip to the latest last trip.",
+  "routes": [
+   {
+    "route": "1",
+    "name": "1 — Montreal St - St Lawrence College",
+    "mode": "Bus",
+    "trips": 71,
+    "tripHours": 51.4,
+    "first": "5:30 AM",
+    "last": "11 PM"
+   },
+   {
+    "route": "2",
+    "name": "2 — Division St - Train Station",
+    "mode": "Bus",
+    "trips": 35,
+    "tripHours": 31.9,
+    "first": "4:42 AM",
+    "last": "11 PM"
+   },
+   {
+    "route": "4",
+    "name": "4 — Downtown - Cataraqui Centre",
+    "mode": "Bus",
+    "trips": 65,
+    "tripHours": 34,
+    "first": "6:15 AM",
+    "last": "10:15 PM"
+   },
+   {
+    "route": "6",
+    "name": "6 — Cataraqui Centre - St Lawrence College",
+    "mode": "Bus",
+    "trips": 60,
+    "tripHours": 27.3,
+    "first": "6:10 AM",
+    "last": "11 PM"
+   },
+   {
+    "route": "7",
+    "name": "7 — Grant Timmins / Dalton - Cataraqui Centre",
+    "mode": "Bus",
+    "trips": 77,
+    "tripHours": 37.7,
+    "first": "5 AM",
+    "last": "11:30 PM"
+   },
+   {
+    "route": "10",
+    "name": "10 — Amherstview - Cataraqui Centre",
+    "mode": "Bus",
+    "trips": 66,
+    "tripHours": 34.2,
+    "first": "5:30 AM",
+    "last": "10:30 PM"
+   },
+   {
+    "route": "11",
+    "name": "11 — Cataraqui Centre - Train Station",
+    "mode": "Bus",
+    "trips": 32,
+    "tripHours": 21.3,
+    "first": "6:45 AM",
+    "last": "9:05 PM"
+   },
+   {
+    "route": "12",
+    "name": "12 — St. Lawrence College - CFB Kingston",
+    "mode": "Bus",
+    "trips": 48,
+    "tripHours": 18.7,
+    "first": "6:25 AM",
+    "last": "5:57 PM"
+   },
+   {
+    "route": "13",
+    "name": "13 — Cataraqui North - Waterloo",
+    "mode": "Bus",
+    "trips": 24,
+    "tripHours": 11.3,
+    "first": "6:07 AM",
+    "last": "10:30 PM"
+   },
+   {
+    "route": "14",
+    "name": "14 — Cataraqui North - INVISTA Centre",
+    "mode": "Bus",
+    "trips": 32,
+    "tripHours": 14.6,
+    "first": "5:10 AM",
+    "last": "10:02 PM"
+   },
+   {
+    "route": "15",
+    "name": "15 — Centre 70 Park & Ride - Cataraqui Centre",
+    "mode": "Bus",
+    "trips": 64,
+    "tripHours": 59.9,
+    "first": "6:25 AM",
+    "last": "10:21 PM"
+   },
+   {
+    "route": "16",
+    "name": "16 — First Canada - St Lawrence College",
+    "mode": "Bus",
+    "trips": 66,
+    "tripHours": 32.7,
+    "first": "5:47 AM",
+    "last": "9:43 PM"
+   },
+   {
+    "route": "19",
+    "name": "19 — Woodhaven - Cataraqui Centre",
+    "mode": "Bus",
+    "trips": 22,
+    "tripHours": 8.1,
+    "first": "8:20 AM",
+    "last": "11:20 PM"
+   },
+   {
+    "route": "19A",
+    "name": "19A — Westbrook - Cataraqui Centre",
+    "mode": "Bus",
+    "trips": 22,
+    "tripHours": 5.9,
+    "first": "6 AM",
+    "last": "8:08 PM"
+   },
+   {
+    "route": "22",
+    "name": "22 — First Canada - Innovation/15",
+    "mode": "Bus",
+    "trips": 64,
+    "tripHours": 18,
+    "first": "5:52 AM",
+    "last": "11:38 PM"
+   },
+   {
+    "route": "31",
+    "name": "31 — Providence Care Hospital - St Lawrence College",
+    "mode": "Bus",
+    "trips": 37,
+    "tripHours": 23.6,
+    "first": "6:30 AM",
+    "last": "11:25 PM"
+   },
+   {
+    "route": "32",
+    "name": "32 — St. Lawrence College - Providence Care Hospital",
+    "mode": "Bus",
+    "trips": 38,
+    "tripHours": 23.4,
+    "first": "4:29 AM",
+    "last": "10:15 PM"
+   },
+   {
+    "route": "501",
+    "name": "501 — Express - Cataraqui Centre - Downtown",
+    "mode": "Bus",
+    "trips": 115,
+    "tripHours": 55.8,
+    "first": "5:30 AM",
+    "last": "11:22 PM"
+   },
+   {
+    "route": "502",
+    "name": "502 — Express - Cataraqui Centre - Downtown",
+    "mode": "Bus",
+    "trips": 114,
+    "tripHours": 57.2,
+    "first": "5:25 AM",
+    "last": "11:30 PM"
+   },
+   {
+    "route": "601",
+    "name": "601 — Express - Queen's / KGH - Innovation / 15",
+    "mode": "Bus",
+    "trips": 52,
+    "tripHours": 20.5,
+    "first": "6:07 AM",
+    "last": "10:40 PM"
+   },
+   {
+    "route": "602",
+    "name": "602 — Express - Innovation / 15 - Queen's / KGH",
+    "mode": "Bus",
+    "trips": 49,
+    "tripHours": 21.3,
+    "first": "6:06 AM",
+    "last": "11:11 PM"
+   },
+   {
+    "route": "701",
+    "name": "701 — Express - King's Crossing - Cataraqui Centre",
+    "mode": "Bus",
+    "trips": 110,
+    "tripHours": 39.9,
+    "first": "5:45 AM",
+    "last": "12:05 AM (after midnight)"
+   },
+   {
+    "route": "702",
+    "name": "702 — Express - Cataraqui Centre - King's Crossing",
+    "mode": "Bus",
+    "trips": 106,
+    "tripHours": 39.3,
+    "first": "6:05 AM",
+    "last": "11:35 PM"
+   },
+   {
+    "route": "801",
+    "name": "801 — Express - Montreal St Park & Ride - Downtown",
+    "mode": "Bus",
+    "trips": 35,
+    "tripHours": 8,
+    "first": "5:50 AM",
+    "last": "8:15 PM"
+   },
+   {
+    "route": "802",
+    "name": "802 — Express - Downtown - Montreal St Park & Ride",
+    "mode": "Bus",
+    "trips": 36,
+    "tripHours": 7.3,
+    "first": "6:05 AM",
+    "last": "9:25 PM"
+   },
+   {
+    "route": "N1",
+    "name": "N1 — Night",
+    "mode": "Bus",
+    "trips": 13,
+    "tripHours": 9.1,
+    "first": "4:28 AM",
+    "last": "2:10 AM (after midnight)"
+   }
+  ],
+  "kmNote": "Atlas has no km figure for Kingston Transit yet: its published timetable was built before Atlas measured km. Give trips and trip-hours only; never work out a km figure.",
+  "scheduleValidThrough": "2027-05-02",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## amounts-summit-stage

```diff
- {
-  "agency": "Summit Stage",
-  "day": "Weekday",
-  "readOn": "Monday",
-  "figures": "Scheduled service on that date: trips (each departure once), trip-hours (each trip from its first departure to its last arrival, a train counting as one vehicle) and km along each trip's shape.",
-  "inServiceNote": "Trip-hours count each trip's scheduled time from its first stop to its last. An agency's own published hours also count time between trips, such as waiting at the end of the line, so they run higher; Atlas has no figure for that time.",
-  "agencyTotal": {
-   "routes": 13,
-   "trips": 643,
-   "tripHours": 251.7,
-   "km": 0,
-   "span": {
-    "first": "5:20 AM",
-    "last": "1 AM (after midnight)"
-   }
-  },
-  "totalNote": "The agency total is the sum of the routes listed here; its span runs from the earliest first trip to the latest last trip.",
-  "routes": [
-   {
-    "route": "Blue River Commuter",
-    "name": "Blue River Commuter",
-    "mode": "Bus",
-    "trips": 20,
-    "tripHours": 3.3,
-    "km": 0,
-    "tripsWithoutKm": 20,
-    "first": "5:47 AM",
-    "last": "11:52 PM"
-   },
-   {
-    "route": "Boreas Pass Loop",
-    "name": "Boreas Pass Loop",
-    "mode": "Bus",
-    "trips": 58,
-    "tripHours": 19.2,
-    "km": 0,
-    "tripsWithoutKm": 58,
-    "first": "7:05 AM",
-    "last": "12:17 AM (after midnight)"
-   },
-   {
-    "route": "Copper Mountain",
-    "name": "Copper Mountain",
-    "mode": "Bus",
-    "trips": 61,
-    "tripHours": 30.4,
-    "km": 0,
-    "tripsWithoutKm": 61,
-    "first": "6:30 AM",
-    "last": "12:30 AM (after midnight)"
-   },
-   {
-    "route": "Frisco - Breckenridge",
-    "name": "Frisco - Breckenridge",
-    "mode": "Bus",
-    "trips": 60,
-    "tripHours": 40,
-    "km": 0,
-    "tripsWithoutKm": 60,
-    "first": "6:30 AM",
-    "last": "12:35 AM (after midnight)"
-   },
-   {
-    "route": "Frisco - Silverthorne",
-    "name": "Frisco - Silverthorne",
-    "mode": "Bus",
-    "trips": 76,
-    "tripHours": 18.9,
-    "km": 0,
-    "tripsWithoutKm": 76,
-    "first": "6:15 AM",
-    "last": "1 AM (after midnight)"
-   },
-   {
-    "route": "Lake County Commuter",
-    "name": "Lake County Commuter",
-    "mode": "Bus",
-    "trips": 8,
-    "tripHours": 8.6,
-    "km": 0,
-    "tripsWithoutKm": 8,
-    "first": "5:20 AM",
-    "last": "10:30 PM"
-   },
-   {
-    "route": "Park County Commuter",
-    "name": "Park County Commuter",
-    "mode": "Bus",
-    "trips": 16,
-    "tripHours": 9.4,
-    "km": 0,
-    "tripsWithoutKm": 16,
-    "first": "5:47 AM",
-    "last": "11:24 PM"
-   },
-   {
-    "route": "Silverthorne - Dillon - Keystone",
-    "name": "Silverthorne - Dillon - Keystone",
-    "mode": "Bus",
-    "trips": 64,
-    "tripHours": 38.8,
-    "km": 0,
-    "tripsWithoutKm": 64,
-    "first": "5:32 AM",
-    "last": "12:15 AM (after midnight)"
-   },
-   {
-    "route": "Silverthorne Loop",
-    "name": "Silverthorne Loop",
-    "mode": "Bus",
-    "trips": 64,
-    "tripHours": 15.5,
-    "km": 0,
-    "tripsWithoutKm": 64,
-    "first": "5:58 AM",
-    "last": "12:53 AM (after midnight)"
-   },
-   {
-    "route": "Swan Meadow",
-    "name": "Swan Meadow",
-    "mode": "Bus",
-    "trips": 122,
-    "tripHours": 12.5,
-    "km": 0,
-    "tripsWithoutKm": 122,
-    "first": "6:36 AM",
-    "last": "12:36 AM (after midnight)"
-   },
-   {
-    "route": "Swan Mountain Flyer",
-    "name": "Swan Mountain Flyer",
-    "mode": "Bus",
-    "trips": 12,
-    "tripHours": 9.5,
-    "km": 0,
-    "tripsWithoutKm": 12,
-    "first": "6:39 AM",
-    "last": "5:20 PM"
-   },
-   {
-    "route": "Wildernest Loop",
-    "name": "Wildernest Loop",
-    "mode": "Bus",
-    "trips": 62,
-    "tripHours": 15.3,
-    "km": 0,
-    "tripsWithoutKm": 62,
-    "first": "6:15 AM",
-    "last": "12:22 AM (after midnight)"
-   },
-   {
-    "route": "X Flyer",
-    "name": "X Flyer",
-    "mode": "Bus",
-    "trips": 20,
-    "tripHours": 30.4,
-    "km": 0,
-    "tripsWithoutKm": 20,
-    "first": "6:15 AM",
-    "last": "4:50 PM"
-   }
-  ],
-  "kmNote": "tripsWithoutKm are trips with no shape to measure; their km is not in the figure.",
-  "scheduleValidThrough": "2027-04-17",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Summit Stage",
+  "day": "Weekday",
+  "readOn": "Monday",
+  "figures": "Scheduled service on that date: trips (each departure once), trip-hours (each trip from its first departure to its last arrival, a train counting as one vehicle).",
+  "inServiceNote": "Trip-hours count each trip's scheduled time from its first stop to its last. An agency's own published hours also count time between trips, such as waiting at the end of the line, so they run higher; Atlas has no figure for that time.",
+  "agencyTotal": {
+   "routes": 13,
+   "trips": 643,
+   "tripHours": 251.7,
+   "span": {
+    "first": "5:20 AM",
+    "last": "1 AM (after midnight)"
+   }
+  },
+  "totalNote": "The agency total is the sum of the routes listed here; its span runs from the earliest first trip to the latest last trip.",
+  "routes": [
+   {
+    "route": "Blue River Commuter",
+    "name": "Blue River Commuter",
+    "mode": "Bus",
+    "trips": 20,
+    "tripHours": 3.3,
+    "first": "5:47 AM",
+    "last": "11:52 PM"
+   },
+   {
+    "route": "Boreas Pass Loop",
+    "name": "Boreas Pass Loop",
+    "mode": "Bus",
+    "trips": 58,
+    "tripHours": 19.2,
+    "first": "7:05 AM",
+    "last": "12:17 AM (after midnight)"
+   },
+   {
+    "route": "Copper Mountain",
+    "name": "Copper Mountain",
+    "mode": "Bus",
+    "trips": 61,
+    "tripHours": 30.4,
+    "first": "6:30 AM",
+    "last": "12:30 AM (after midnight)"
+   },
+   {
+    "route": "Frisco - Breckenridge",
+    "name": "Frisco - Breckenridge",
+    "mode": "Bus",
+    "trips": 60,
+    "tripHours": 40,
+    "first": "6:30 AM",
+    "last": "12:35 AM (after midnight)"
+   },
+   {
+    "route": "Frisco - Silverthorne",
+    "name": "Frisco - Silverthorne",
+    "mode": "Bus",
+    "trips": 76,
+    "tripHours": 18.9,
+    "first": "6:15 AM",
+    "last": "1 AM (after midnight)"
+   },
+   {
+    "route": "Lake County Commuter",
+    "name": "Lake County Commuter",
+    "mode": "Bus",
+    "trips": 8,
+    "tripHours": 8.6,
+    "first": "5:20 AM",
+    "last": "10:30 PM"
+   },
+   {
+    "route": "Park County Commuter",
+    "name": "Park County Commuter",
+    "mode": "Bus",
+    "trips": 16,
+    "tripHours": 9.4,
+    "first": "5:47 AM",
+    "last": "11:24 PM"
+   },
+   {
+    "route": "Silverthorne - Dillon - Keystone",
+    "name": "Silverthorne - Dillon - Keystone",
+    "mode": "Bus",
+    "trips": 64,
+    "tripHours": 38.8,
+    "first": "5:32 AM",
+    "last": "12:15 AM (after midnight)"
+   },
+   {
+    "route": "Silverthorne Loop",
+    "name": "Silverthorne Loop",
+    "mode": "Bus",
+    "trips": 64,
+    "tripHours": 15.5,
+    "first": "5:58 AM",
+    "last": "12:53 AM (after midnight)"
+   },
+   {
+    "route": "Swan Meadow",
+    "name": "Swan Meadow",
+    "mode": "Bus",
+    "trips": 122,
+    "tripHours": 12.5,
+    "first": "6:36 AM",
+    "last": "12:36 AM (after midnight)"
+   },
+   {
+    "route": "Swan Mountain Flyer",
+    "name": "Swan Mountain Flyer",
+    "mode": "Bus",
+    "trips": 12,
+    "tripHours": 9.5,
+    "first": "6:39 AM",
+    "last": "5:20 PM"
+   },
+   {
+    "route": "Wildernest Loop",
+    "name": "Wildernest Loop",
+    "mode": "Bus",
+    "trips": 62,
+    "tripHours": 15.3,
+    "first": "6:15 AM",
+    "last": "12:22 AM (after midnight)"
+   },
+   {
+    "route": "X Flyer",
+    "name": "X Flyer",
+    "mode": "Bus",
+    "trips": 20,
+    "tripHours": 30.4,
+    "first": "6:15 AM",
+    "last": "4:50 PM"
+   }
+  ],
+  "kmNote": "Atlas has no km figure for Summit Stage yet: its published timetable was built before Atlas measured km. Give trips and trip-hours only; never work out a km figure.",
+  "scheduleValidThrough": "2027-04-17",
+  "source": "Atlas's published schedule data for this agency."
+ }
```
