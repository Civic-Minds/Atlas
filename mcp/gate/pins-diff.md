# MCP gate: answers changed by this update

Snapshot release-mxg3fst5. 12 changed, 0 new, 0 gone. Read each before merging (CIV-3199).

## route-go-lw

```diff
- {
-  "agency": "GO Transit",
-  "route": "18",
-  "name": "18 — Lakeshore West",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 102,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Union Station",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Hamilton GO",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 117,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 117,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Union Station",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Hamilton GO",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Union Station",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Hamilton GO",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": null,
-    "shown": "some trips (4), but no regular frequency",
-    "meaning": "Of these 4, 3 end the night, the last boarding at 2:30 AM (after midnight), and 1 start the morning, in the 5 AM hour",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
-  "directionSpans": [
-   {
-    "direction": null,
-    "first": "during the 5 AM hour",
-    "last": "11:10 PM",
-    "breaks": [
-     "5 AM–11:05 PM"
-    ],
-    "from": null
-   },
-   {
-    "direction": null,
-    "first": "5:24 AM",
-    "last": "2:30 AM (after midnight)",
-    "breaks": [
-     "5:24 AM–7:06 AM",
-     "8:58 AM–7:48 PM",
-     "7:57 PM–9:45 PM",
-     "9:54 PM–11:44 PM",
-     "11:52 PM–1:30 AM (after midnight)"
-    ],
-    "from": "Aldershot GO Bus",
-    "lastAtLineStop": {
-     "stop": "Main St. W. @ Pearl St. S.",
-     "time": "4:02 AM (after midnight)"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "during the 5 AM hour",
-   "last": "2:30 AM (after midnight)",
-   "breaks": [
-    "5:24 AM–7:06 AM",
-    "8:58 AM–7:48 PM",
-    "7:57 PM–9:45 PM",
-    "9:54 PM–11:05 PM"
-   ]
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Union Station 18E",
-    "trips": 2
-   },
-   {
-    "direction": "1",
-    "towards": "Hamilton GO 18",
-    "from": "Aldershot GO Bus",
-    "to": "Hamilton GO Centre Bus",
-    "stops": 10,
-    "trips": 8
-   },
-   {
-    "direction": "1",
-    "towards": "Hamilton GO 18C",
-    "trips": 2
-   },
-   {
-    "direction": "1",
-    "towards": "Oakville GO 18H",
-    "trips": 2
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "alsoNamed": [
-   {
-    "route": "LW",
-    "name": "LW — Lakeshore West",
-    "mode": "Commuter rail"
-   }
-  ],
-  "alsoNamedNote": "\"Lakeshore West\" also names LW (commuter rail). This answer is 18 (bus); say so, name the other, and offer it.",
-  "otherAgenciesAlong": [
-   "Hamilton Street Railway"
-  ],
-  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from GO Transit, with a stop within 400 m of one of this route's stops. When the question names a place rather than GO Transit, name them: they serve the same area.",
-  "sameNameRoutes": [
-   {
-    "route": "LW",
-    "mode": "Commuter rail",
-    "service": {
-     "first": "during the 5 AM hour",
-     "last": "11:47 PM",
-     "breaks": []
-    }
-   }
-  ],
-  "sameNameNote": "Other GO Transit routes with the same name, often a night or express version on the same street. They serve this street too; combined_frequency between two stops counts them together.",
-  "mapLink": "https://www.transitatlas.fyi/?route=go%3A%3A11260127-18&day=Weekday",
-  "scheduleValidThrough": "2027-01-01",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 1, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Data used in this product or service is provided with the permission of Metrolinx. Metrolinx makes no representations or warranties of any kind, express or implied, with respect to the Data and assumes no responsibility for the accuracy or currency of the data used in this product or service.](https://www.gotransit.com/en/partner-with-us/software-developers)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "GO Transit",
+  "route": "18",
+  "name": "18 — Lakeshore West",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": 102,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Union Station",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Hamilton GO",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 117,
+    "shown": "Irregular",
+    "filter": {
+     "wait": 117,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Union Station",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Hamilton GO",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Union Station",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Hamilton GO",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "some trips (4), but no regular frequency",
+    "meaning": "Of these 4, 3 end the night, the last boarding at 2:30 AM (after midnight), and 1 start the morning, in the 5 AM hour",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "directionSpans": [
+   {
+    "direction": "to Union Station",
+    "first": "during the 5 AM hour",
+    "last": "11:10 PM",
+    "breaks": [
+     "5 AM–11:05 PM"
+    ],
+    "from": null
+   },
+   {
+    "direction": null,
+    "first": "5:24 AM",
+    "last": "2:30 AM (after midnight)",
+    "breaks": [
+     "5:24 AM–7:06 AM",
+     "8:58 AM–7:48 PM",
+     "7:57 PM–9:45 PM",
+     "9:54 PM–11:44 PM",
+     "11:52 PM–1:30 AM (after midnight)"
+    ],
+    "from": "Aldershot GO Bus",
+    "lastAtLineStop": {
+     "stop": "Main St. W. @ Pearl St. S.",
+     "time": "4:02 AM (after midnight)"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "during the 5 AM hour",
+   "last": "2:30 AM (after midnight)",
+   "breaks": [
+    "5:24 AM–7:06 AM",
+    "8:58 AM–7:48 PM",
+    "7:57 PM–9:45 PM",
+    "9:54 PM–11:05 PM"
+   ]
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Union Station 18E",
+    "trips": 2
+   },
+   {
+    "direction": "1",
+    "towards": "Hamilton GO 18",
+    "from": "Aldershot GO Bus",
+    "to": "Hamilton GO Centre Bus",
+    "stops": 10,
+    "trips": 8
+   },
+   {
+    "direction": "1",
+    "towards": "Hamilton GO 18C",
+    "trips": 2
+   },
+   {
+    "direction": "1",
+    "towards": "Oakville GO 18H",
+    "trips": 2
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "alsoNamed": [
+   {
+    "route": "LW",
+    "name": "LW — Lakeshore West",
+    "mode": "Commuter rail"
+   }
+  ],
+  "alsoNamedNote": "\"Lakeshore West\" also names LW (commuter rail). This answer is 18 (bus); say so, name the other, and offer it.",
+  "otherAgenciesAlong": [
+   "Hamilton Street Railway"
+  ],
+  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from GO Transit, with a stop within 400 m of one of this route's stops. When the question names a place rather than GO Transit, name them: they serve the same area.",
+  "sameNameRoutes": [
+   {
+    "route": "LW",
+    "mode": "Commuter rail",
+    "service": {
+     "first": "during the 5 AM hour",
+     "last": "11:47 PM",
+     "breaks": []
+    }
+   }
+  ],
+  "sameNameNote": "Other GO Transit routes with the same name, often a night or express version on the same street. They serve this street too; combined_frequency between two stops counts them together.",
+  "mapLink": "https://www.transitatlas.fyi/?route=go%3A%3A11260127-18&day=Weekday",
+  "scheduleValidThrough": "2027-01-01",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 1, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Data used in this product or service is provided with the permission of Metrolinx. Metrolinx makes no representations or warranties of any kind, express or implied, with respect to the Data and assumes no responsibility for the accuracy or currency of the data used in this product or service.](https://www.gotransit.com/en/partner-with-us/software-developers)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## amounts-kingston

```diff
- {
-  "agency": "Kingston Transit",
-  "day": "Weekday",
-  "readOn": "Monday",
-  "figures": "Scheduled service on that date: trips (each departure once), trip-hours (each trip from its first departure to its last arrival, a train counting as one vehicle).",
-  "inServiceNote": "Trip-hours count each trip's scheduled time from its first stop to its last. An agency's own published hours also count time between trips, such as waiting at the end of the line, so they run higher; Atlas has no figure for that time.",
-  "agencyTotal": {
-   "routes": 26,
-   "trips": 1453,
-   "tripHours": 711.9,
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
-    "first": "5:30 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "2",
-    "name": "2 — Division St - Train Station",
-    "mode": "Bus",
-    "trips": 35,
-    "tripHours": 31.9,
-    "first": "4:42 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "4",
-    "name": "4 — Downtown - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 65,
-    "tripHours": 34,
-    "first": "6:15 AM",
-    "last": "10:15 PM"
-   },
-   {
-    "route": "6",
-    "name": "6 — Cataraqui Centre - St Lawrence College",
-    "mode": "Bus",
-    "trips": 60,
-    "tripHours": 27.3,
-    "first": "6:10 AM",
-    "last": "11 PM"
-   },
-   {
-    "route": "7",
-    "name": "7 — Grant Timmins / Dalton - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 77,
-    "tripHours": 37.7,
-    "first": "5 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "10",
-    "name": "10 — Amherstview - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 66,
-    "tripHours": 34.2,
-    "first": "5:30 AM",
-    "last": "10:30 PM"
-   },
-   {
-    "route": "11",
-    "name": "11 — Cataraqui Centre - Train Station",
-    "mode": "Bus",
-    "trips": 32,
-    "tripHours": 21.3,
-    "first": "6:45 AM",
-    "last": "9:05 PM"
-   },
-   {
-    "route": "12",
-    "name": "12 — St. Lawrence College - CFB Kingston",
-    "mode": "Bus",
-    "trips": 48,
-    "tripHours": 18.7,
-    "first": "6:25 AM",
-    "last": "5:57 PM"
-   },
-   {
-    "route": "13",
-    "name": "13 — Cataraqui North - Waterloo",
-    "mode": "Bus",
-    "trips": 24,
-    "tripHours": 11.3,
-    "first": "6:07 AM",
-    "last": "10:30 PM"
-   },
-   {
-    "route": "14",
-    "name": "14 — Cataraqui North - INVISTA Centre",
-    "mode": "Bus",
-    "trips": 32,
-    "tripHours": 14.6,
-    "first": "5:10 AM",
-    "last": "10:02 PM"
-   },
-   {
-    "route": "15",
-    "name": "15 — Centre 70 Park & Ride - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 64,
-    "tripHours": 59.9,
-    "first": "6:25 AM",
-    "last": "10:21 PM"
-   },
-   {
-    "route": "16",
-    "name": "16 — First Canada - St Lawrence College",
-    "mode": "Bus",
-    "trips": 66,
-    "tripHours": 32.7,
-    "first": "5:47 AM",
-    "last": "9:43 PM"
-   },
-   {
-    "route": "19",
-    "name": "19 — Woodhaven - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 22,
-    "tripHours": 8.1,
-    "first": "8:20 AM",
-    "last": "11:20 PM"
-   },
-   {
-    "route": "19A",
-    "name": "19A — Westbrook - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 22,
-    "tripHours": 5.9,
-    "first": "6 AM",
-    "last": "8:08 PM"
-   },
-   {
-    "route": "22",
-    "name": "22 — First Canada - Innovation/15",
-    "mode": "Bus",
-    "trips": 64,
-    "tripHours": 18,
-    "first": "5:52 AM",
-    "last": "11:38 PM"
-   },
-   {
-    "route": "31",
-    "name": "31 — Providence Care Hospital - St Lawrence College",
-    "mode": "Bus",
-    "trips": 37,
-    "tripHours": 23.6,
-    "first": "6:30 AM",
-    "last": "11:25 PM"
-   },
-   {
-    "route": "32",
-    "name": "32 — St. Lawrence College - Providence Care Hospital",
-    "mode": "Bus",
-    "trips": 38,
-    "tripHours": 23.4,
-    "first": "4:29 AM",
-    "last": "10:15 PM"
-   },
-   {
-    "route": "501",
-    "name": "501 — Express - Cataraqui Centre - Downtown",
-    "mode": "Bus",
-    "trips": 115,
-    "tripHours": 55.8,
-    "first": "5:30 AM",
-    "last": "11:22 PM"
-   },
-   {
-    "route": "502",
-    "name": "502 — Express - Cataraqui Centre - Downtown",
-    "mode": "Bus",
-    "trips": 114,
-    "tripHours": 57.2,
-    "first": "5:25 AM",
-    "last": "11:30 PM"
-   },
-   {
-    "route": "601",
-    "name": "601 — Express - Queen's / KGH - Innovation / 15",
-    "mode": "Bus",
-    "trips": 52,
-    "tripHours": 20.5,
-    "first": "6:07 AM",
-    "last": "10:40 PM"
-   },
-   {
-    "route": "602",
-    "name": "602 — Express - Innovation / 15 - Queen's / KGH",
-    "mode": "Bus",
-    "trips": 49,
-    "tripHours": 21.3,
-    "first": "6:06 AM",
-    "last": "11:11 PM"
-   },
-   {
-    "route": "701",
-    "name": "701 — Express - King's Crossing - Cataraqui Centre",
-    "mode": "Bus",
-    "trips": 110,
-    "tripHours": 39.9,
-    "first": "5:45 AM",
-    "last": "12:05 AM (after midnight)"
-   },
-   {
-    "route": "702",
-    "name": "702 — Express - Cataraqui Centre - King's Crossing",
-    "mode": "Bus",
-    "trips": 106,
-    "tripHours": 39.3,
-    "first": "6:05 AM",
-    "last": "11:35 PM"
-   },
-   {
-    "route": "801",
-    "name": "801 — Express - Montreal St Park & Ride - Downtown",
-    "mode": "Bus",
-    "trips": 35,
-    "tripHours": 8,
-    "first": "5:50 AM",
-    "last": "8:15 PM"
-   },
-   {
-    "route": "802",
-    "name": "802 — Express - Downtown - Montreal St Park & Ride",
-    "mode": "Bus",
-    "trips": 36,
-    "tripHours": 7.3,
-    "first": "6:05 AM",
-    "last": "9:25 PM"
-   },
-   {
-    "route": "N1",
-    "name": "N1 — Night",
-    "mode": "Bus",
-    "trips": 13,
-    "tripHours": 9.1,
-    "first": "4:28 AM",
-    "last": "2:10 AM (after midnight)"
-   }
-  ],
-  "kmNote": "Atlas has no km figure for Kingston Transit yet: its published timetable was built before Atlas measured km. Give trips and trip-hours only; never work out a km figure.",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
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
+    "last": "11:54 PM"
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
+    "last": "9:40 PM"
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
+    "last": "10:30 PM"
+   },
+   {
+    "route": "16",
+    "name": "16 — First Canada - St Lawrence College",
+    "mode": "Bus",
+    "trips": 66,
+    "tripHours": 32.7,
+    "first": "5:47 AM",
+    "last": "10:15 PM"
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
+    "last": "11:10 PM"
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
+    "last": "11:40 PM"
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
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## route-kingston-2

```diff
- {
-  "agency": "Kingston Transit",
-  "route": "2",
-  "name": "2 — Division St - Train Station",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 30,
-    "shown": "every 30 min from 6:56 AM",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 30 min from 6:56 AM"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 57,
-    "shown": "every 57 min",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 57 min"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
-  "directionSpans": [
-   {
-    "direction": null,
-    "first": "6:02 AM",
-    "last": "11 PM",
-    "breaks": [],
-    "from": "VIA Rail Station"
-   },
-   {
-    "direction": null,
-    "first": "7:30 PM",
-    "last": "10:57 PM",
-    "breaks": [
-     "7:42 PM–10:57 PM"
-    ],
-    "from": null
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "4:42 AM",
-   "last": "11 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Division Street",
-    "from": "VIA Rail Station",
-    "to": "Guthrie / Joyce",
-    "stops": 49,
-    "trips": 31
-   },
-   {
-    "direction": "1",
-    "towards": "Bus Terminal",
-    "trips": 2
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=kingston%3A%3A2&day=Weekday",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "route": "2",
+  "name": "2 — Division St - Train Station",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 30,
+    "shown": "every 30 min from 6:56 AM",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 30 min from 6:56 AM"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 57,
+    "shown": "every 57 min",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 57 min"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "directionSpans": [
+   {
+    "direction": "to Division Street",
+    "first": "6:02 AM",
+    "last": "11 PM",
+    "breaks": [],
+    "from": "VIA Rail Station"
+   },
+   {
+    "direction": "to Bus Terminal",
+    "first": "4:42 AM",
+    "last": "11:54 PM",
+    "breaks": [
+     "7:42 PM–10:57 PM"
+    ],
+    "from": null
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "4:42 AM",
+   "last": "11:54 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Division Street",
+    "from": "VIA Rail Station",
+    "to": "Guthrie / Joyce",
+    "stops": 49,
+    "trips": 31
+   },
+   {
+    "direction": "1",
+    "towards": "Bus Terminal",
+    "trips": 2
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=kingston%3A%3A2&day=Weekday",
+  "scheduleValidThrough": "2027-05-02",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## hours-kingston

```diff
- {
-  "agency": "Kingston Transit",
-  "day": "Weekday",
-  "endsBefore": "10 PM",
-  "routesOnDay": 26,
-  "count": 6,
-  "routes": [
-   {
-    "route": "11",
-    "name": "11 — Cataraqui Centre - Train Station",
-    "first": "6:45 AM",
-    "last": "9:05 PM"
-   },
-   {
-    "route": "12",
-    "name": "12 — St. Lawrence College - CFB Kingston",
-    "first": "6:25 AM",
-    "last": "5:57 PM"
-   },
-   {
-    "route": "16",
-    "name": "16 — First Canada - St Lawrence College",
-    "first": "5:47 AM",
-    "last": "9:43 PM"
-   },
-   {
-    "route": "19A",
-    "name": "19A — Westbrook - Cataraqui Centre",
-    "first": "6 AM",
-    "last": "8:08 PM"
-   },
-   {
-    "route": "801",
-    "name": "801 — Express - Montreal St Park & Ride - Downtown",
-    "first": "5:50 AM",
-    "last": "8:15 PM"
-   },
-   {
-    "route": "802",
-    "name": "802 — Express - Downtown - Montreal St Park & Ride",
-    "first": "6:05 AM",
-    "last": "9:25 PM"
-   }
-  ],
-  "note": "A last trip after midnight counts as that night, not as early.",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "day": "Weekday",
+  "endsBefore": "10 PM",
+  "routesOnDay": 26,
+  "count": 6,
+  "routes": [
+   {
+    "route": "11",
+    "name": "11 — Cataraqui Centre - Train Station",
+    "first": "6:45 AM",
+    "last": "9:40 PM"
+   },
+   {
+    "route": "12",
+    "name": "12 — St. Lawrence College - CFB Kingston",
+    "first": "6:25 AM",
+    "last": "5:57 PM"
+   },
+   {
+    "route": "16",
+    "name": "16 — First Canada - St Lawrence College",
+    "first": "5:47 AM",
+    "last": "10:15 PM"
+   },
+   {
+    "route": "19A",
+    "name": "19A — Westbrook - Cataraqui Centre",
+    "first": "6 AM",
+    "last": "8:08 PM"
+   },
+   {
+    "route": "801",
+    "name": "801 — Express - Montreal St Park & Ride - Downtown",
+    "first": "5:50 AM",
+    "last": "8:15 PM"
+   },
+   {
+    "route": "802",
+    "name": "802 — Express - Downtown - Montreal St Park & Ride",
+    "first": "6:05 AM",
+    "last": "9:25 PM"
+   }
+  ],
+  "note": "A last trip after midnight counts as that night, not as early.",
+  "scheduleValidThrough": "2027-05-02",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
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
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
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
+    "last": "11:54 PM"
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
+    "last": "9:40 PM",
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
+    "last": "10:30 PM",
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
+    "last": "10:15 PM",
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
+    "last": "11:10 PM"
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
+    "last": "11:40 PM"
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

## hours-tcat

```diff
- {
-  "agency": "Tompkins Consolidated Area Transit",
-  "day": "Weekday",
-  "endsBefore": "10 PM",
-  "routesOnDay": 24,
-  "count": 17,
-  "routes": [
-   {
-    "route": "10",
-    "name": "10",
-    "first": "7 AM",
-    "last": "7:12 PM"
-   },
-   {
-    "route": "13",
-    "name": "13",
-    "first": "7:10 AM",
-    "last": "7:27 PM"
-   },
-   {
-    "route": "14",
-    "name": "14",
-    "first": "6:05 AM",
-    "last": "8:34 PM"
-   },
-   {
-    "route": "15",
-    "name": "15",
-    "first": "7:01 AM",
-    "last": "7:41 PM"
-   },
-   {
-    "route": "20",
-    "name": "20",
-    "first": "6:21 AM",
-    "last": "7:35 PM"
-   },
-   {
-    "route": "21",
-    "name": "21",
-    "first": "6:06 AM",
-    "last": "8:04 PM"
-   },
-   {
-    "route": "31",
-    "name": "31",
-    "first": "6:58 AM",
-    "last": "8:32 PM"
-   },
-   {
-    "route": "36",
-    "name": "36",
-    "first": "6:05 AM",
-    "last": "8:47 PM"
-   },
-   {
-    "route": "37",
-    "name": "37",
-    "first": "6:18 AM",
-    "last": "8:10 PM"
-   },
-   {
-    "route": "40",
-    "name": "40",
-    "first": "6:40 AM",
-    "last": "4:34 PM"
-   },
-   {
-    "route": "43",
-    "name": "43",
-    "first": "6:36 AM",
-    "last": "8:55 PM"
-   },
-   {
-    "route": "52",
-    "name": "52",
-    "first": "6:39 AM",
-    "last": "7:15 PM"
-   },
-   {
-    "route": "65",
-    "name": "65",
-    "first": "6:37 AM",
-    "last": "6:24 PM"
-   },
-   {
-    "route": "67",
-    "name": "67",
-    "first": "6:15 AM",
-    "last": "7:42 PM"
-   },
-   {
-    "route": "81",
-    "name": "81",
-    "first": "4:40 AM",
-    "last": "7:24 PM"
-   },
-   {
-    "route": "82",
-    "name": "82",
-    "first": "7:21 AM",
-    "last": "8:40 PM"
-   },
-   {
-    "route": "145",
-    "name": "145 — 14S",
-    "first": "10:26 AM",
-    "last": "4:22 PM"
-   }
-  ],
-  "note": "A last trip after midnight counts as that night, not as early.",
-  "scheduleValidThrough": "2026-12-19",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 19, 2026.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Tompkins Consolidated Area Transit",
+  "day": "Weekday",
+  "endsBefore": "10 PM",
+  "routesOnDay": 24,
+  "count": 17,
+  "routes": [
+   {
+    "route": "10",
+    "name": "10",
+    "first": "7 AM",
+    "last": "7:12 PM"
+   },
+   {
+    "route": "13",
+    "name": "13",
+    "first": "7:10 AM",
+    "last": "7:27 PM"
+   },
+   {
+    "route": "14",
+    "name": "14",
+    "first": "6:05 AM",
+    "last": "8:34 PM"
+   },
+   {
+    "route": "15",
+    "name": "15",
+    "first": "7:01 AM",
+    "last": "7:41 PM"
+   },
+   {
+    "route": "20",
+    "name": "20",
+    "first": "6:21 AM",
+    "last": "7:35 PM"
+   },
+   {
+    "route": "21",
+    "name": "21",
+    "first": "6:06 AM",
+    "last": "8:04 PM"
+   },
+   {
+    "route": "31",
+    "name": "31",
+    "first": "6:58 AM",
+    "last": "8:32 PM"
+   },
+   {
+    "route": "36",
+    "name": "36",
+    "first": "6:05 AM",
+    "last": "8:47 PM"
+   },
+   {
+    "route": "37",
+    "name": "37",
+    "first": "6:18 AM",
+    "last": "8:10 PM"
+   },
+   {
+    "route": "40",
+    "name": "40",
+    "first": "6:40 AM",
+    "last": "7:58 PM"
+   },
+   {
+    "route": "43",
+    "name": "43",
+    "first": "6:36 AM",
+    "last": "8:55 PM"
+   },
+   {
+    "route": "52",
+    "name": "52",
+    "first": "6:39 AM",
+    "last": "7:15 PM"
+   },
+   {
+    "route": "65",
+    "name": "65",
+    "first": "6:37 AM",
+    "last": "6:24 PM"
+   },
+   {
+    "route": "67",
+    "name": "67",
+    "first": "6:15 AM",
+    "last": "7:42 PM"
+   },
+   {
+    "route": "81",
+    "name": "81",
+    "first": "4:40 AM",
+    "last": "7:24 PM"
+   },
+   {
+    "route": "82",
+    "name": "82",
+    "first": "7:21 AM",
+    "last": "8:40 PM"
+   },
+   {
+    "route": "145",
+    "name": "145 — 14S",
+    "first": "10:26 AM",
+    "last": "4:22 PM"
+   }
+  ],
+  "note": "A last trip after midnight counts as that night, not as early.",
+  "scheduleValidThrough": "2026-12-19",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 19, 2026.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-fresno-rural-1

```diff
- {
-  "agency": "Fresno County Rural Transit Agency (FCRTA)",
-  "route": "Coalinga Transit",
-  "name": "Coalinga Transit",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
-  "directionSpans": [
-   {
-    "direction": null,
-    "first": "8 AM",
-    "last": "8 AM",
-    "breaks": [],
-    "from": null
-   },
-   {
-    "direction": null,
-    "first": "2:50 PM",
-    "last": "2:50 PM",
-    "breaks": [],
-    "from": null
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "8 AM",
-   "last": "2:50 PM",
-   "breaks": []
-  },
-  "branches": [],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=fresno-rural%3A%3A1011&day=Weekday",
-  "scheduleValidThrough": "2026-12-31",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2026.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Fresno County Rural Transit Agency (FCRTA)",
+  "route": "Coalinga Transit",
+  "name": "Coalinga Transit",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "directionSpans": [
+   {
+    "direction": "to Fresno",
+    "first": "8 AM",
+    "last": "8 AM",
+    "breaks": [],
+    "from": null
+   },
+   {
+    "direction": "to Coalinga",
+    "first": "2:50 PM",
+    "last": "2:50 PM",
+    "breaks": [],
+    "from": null
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "8 AM",
+   "last": "2:50 PM",
+   "breaks": []
+  },
+  "branches": [],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=fresno-rural%3A%3A1011&day=Weekday",
+  "scheduleValidThrough": "2026-12-31",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2026.",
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
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. Each period passes or fails exactly as routes_at_frequency reads it, and the routes running are counted the same way.",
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
+    "last": "11:10 PM"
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
-  "periodsNote": "Tested against every 30 min or better in these Atlas periods, which stand for the clock span 6 AM–12 AM: AM peak (6–9 AM), Midday (9 AM–3 PM), PM peak (3–7 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. On top of that, each route's first and last waits count here (for a frequency the map doesn't grade, or at the span's own edges), so a route listed as \"Last wait\" or \"First wait\" fails here though routes_at_frequency lists it as meeting. The routes running are counted the same way in both.",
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
-     "AM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min from 6:56 AM). This period fails by the map's rule, not by its typical wait",
-     "Midday: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min). This period fails by the map's rule, not by its typical wait",
-     "PM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min). This period fails by the map's rule, not by its typical wait",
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
-     "AM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min from 6:45 AM); the filter keeps it only at every 60 min or better. This period fails by the map's rule, not by its typical wait",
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
-     "PM peak: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min); the filter keeps it only at every 60 min or better. This period fails by the map's rule, not by its typical wait",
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
-     "Evening: every 30 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 30 min until 10:04 PM); the filter keeps it only at every 60 min or better. This period fails by the map's rule, not by its typical wait",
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
-     "AM peak: every 24 min typical wait is within every 30 min, but the map's filter leaves it out because some waits in the period run longer (every 11–24 min); the filter keeps it only at every 60 min or better. This period fails by the map's rule, not by its typical wait"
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
+    "last": "11:54 PM",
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
+    "last": "9:40 PM",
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
+    "last": "10:30 PM",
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
+    "last": "10:15 PM",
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
+    "last": "11:10 PM",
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
+    "last": "11:40 PM",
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
-  "periodsNote": "Tested against every 12 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it. A period whose typical wait passes can still fail when its service runs less often for part of it (shown \"until\" a time): the map's filter leaves it out, and its why says so. On top of that, each route's first and last waits count here (for a frequency the map doesn't grade, or at the span's own edges), so a route listed as \"Last wait\" or \"First wait\" fails here though routes_at_frequency lists it as meeting. The routes running are counted the same way in both.",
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
+    "last": "11:54 PM"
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
+    "last": "9:40 PM"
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
+    "last": "10:30 PM"
+   },
+   {
+    "route": "16",
+    "name": "16 — First Canada - St Lawrence College",
+    "why": [
+     "Midday: every 30 min (every 30 min), not every 12 min or better"
+    ],
+    "first": "5:47 AM",
+    "last": "10:15 PM"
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
+    "last": "11:10 PM"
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
+    "last": "11:40 PM"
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

## edge-bad-day

```diff
- {
-  "agency": "Kingston Transit",
-  "route": "2",
-  "name": "2 — Division St - Train Station",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 30,
-    "shown": "every 30 min from 6:56 AM",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 30 min from 6:56 AM"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 57,
-    "shown": "every 57 min",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 57 min"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
-  "directionSpans": [
-   {
-    "direction": null,
-    "first": "6:02 AM",
-    "last": "11 PM",
-    "breaks": [],
-    "from": "VIA Rail Station"
-   },
-   {
-    "direction": null,
-    "first": "7:30 PM",
-    "last": "10:57 PM",
-    "breaks": [
-     "7:42 PM–10:57 PM"
-    ],
-    "from": null
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "4:42 AM",
-   "last": "11 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Division Street",
-    "from": "VIA Rail Station",
-    "to": "Guthrie / Joyce",
-    "stops": 49,
-    "trips": 31
-   },
-   {
-    "direction": "1",
-    "towards": "Bus Terminal",
-    "trips": 2
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=kingston%3A%3A2&day=Weekday",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "route": "2",
+  "name": "2 — Division St - Train Station",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 30,
+    "shown": "every 30 min from 6:56 AM",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 30 min from 6:56 AM"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 57,
+    "shown": "every 57 min",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 57 min"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "directionSpans": [
+   {
+    "direction": "to Division Street",
+    "first": "6:02 AM",
+    "last": "11 PM",
+    "breaks": [],
+    "from": "VIA Rail Station"
+   },
+   {
+    "direction": "to Bus Terminal",
+    "first": "4:42 AM",
+    "last": "11:54 PM",
+    "breaks": [
+     "7:42 PM–10:57 PM"
+    ],
+    "from": null
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "4:42 AM",
+   "last": "11:54 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Division Street",
+    "from": "VIA Rail Station",
+    "to": "Guthrie / Joyce",
+    "stops": 49,
+    "trips": 31
+   },
+   {
+    "direction": "1",
+    "towards": "Bus Terminal",
+    "trips": 2
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=kingston%3A%3A2&day=Weekday",
+  "scheduleValidThrough": "2027-05-02",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## edge-now-kingston

```diff
- {
-  "agency": "Kingston Transit",
-  "route": "2",
-  "name": "2 — Division St - Train Station",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 30,
-    "shown": "every 30 min from 6:56 AM",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 30 min from 6:56 AM"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 57,
-    "shown": "every 57 min",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "every 57 min"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Division Street",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Bus Terminal",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": null,
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
-  "directionSpans": [
-   {
-    "direction": null,
-    "first": "6:02 AM",
-    "last": "11 PM",
-    "breaks": [],
-    "from": "VIA Rail Station"
-   },
-   {
-    "direction": null,
-    "first": "7:30 PM",
-    "last": "10:57 PM",
-    "breaks": [
-     "7:42 PM–10:57 PM"
-    ],
-    "from": null
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "4:42 AM",
-   "last": "11 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Division Street",
-    "from": "VIA Rail Station",
-    "to": "Guthrie / Joyce",
-    "stops": 49,
-    "trips": 31
-   },
-   {
-    "direction": "1",
-    "towards": "Bus Terminal",
-    "trips": 2
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "now": {
-   "used": "Weekday, Midday (9 AM–3 PM): it's 12:30 PM Wed in America/Toronto",
-   "holidays": "Atlas reads the day of the week only, not holidays: on a public holiday the agency may run a Sunday or holiday schedule instead."
-  },
-  "window": "12:30–1:30 PM",
-  "hourly": [
-   {
-    "towards": "Division Street",
-    "timesAt": "Guthrie / Joyce",
-    "byHour": [
-     {
-      "hour": "12–1 PM",
-      "every": "every 30 min"
-     },
-     {
-      "hour": "1–2 PM",
-      "every": "every 30 min"
-     }
-    ]
-   },
-   {
-    "towards": "Bus Terminal",
-    "byHour": [
-     {
-      "hour": "12–1 PM",
-      "every": "no trips"
-     },
-     {
-      "hour": "1–2 PM",
-      "every": "no trips"
-     }
-    ]
-   }
-  ],
-  "windowNote": "The window 12:30–1:30 PM overlaps these Atlas periods: Midday (9 AM–3 PM). Hourly figures are the typical wait in trips leaving that hour.",
-  "hourlyNote": "Each column is one branch's own frequency by hour, measured at the same stop as the map (timesAt): the stop where the map and the route card's hour chart read that part of the route, or the branch's end stop where it has none. Where that stop is on a stretch several branches share, the column counts all their trips and its towards names each of them. On a long route those hours can run later than departures from the first stop. Such a column's sharedStretch names the stretch all those branches run, by its first and last stops, and each hour's eachBranch gives each branch's own frequency: the column's figure holds only on that stretch, so say where it applies and how often each branch runs on its own. Branches that end at the same stop share their trips, so the direction as a whole runs more often than any one column says. For departures at one stop, use stop_frequency.",
-  "mapLink": "https://www.transitatlas.fyi/?route=kingston%3A%3A2&day=Weekday",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "route": "2",
+  "name": "2 — Division St - Train Station",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 30,
+    "shown": "every 30 min from 6:56 AM",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 30 min from 6:56 AM"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 57,
+    "shown": "every 57 min",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "every 57 min"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Division Street",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Bus Terminal",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "directionSpans": [
+   {
+    "direction": "to Division Street",
+    "first": "6:02 AM",
+    "last": "11 PM",
+    "breaks": [],
+    "from": "VIA Rail Station"
+   },
+   {
+    "direction": "to Bus Terminal",
+    "first": "4:42 AM",
+    "last": "11:54 PM",
+    "breaks": [
+     "7:42 PM–10:57 PM"
+    ],
+    "from": null
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "4:42 AM",
+   "last": "11:54 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Division Street",
+    "from": "VIA Rail Station",
+    "to": "Guthrie / Joyce",
+    "stops": 49,
+    "trips": 31
+   },
+   {
+    "direction": "1",
+    "towards": "Bus Terminal",
+    "trips": 2
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "now": {
+   "used": "Weekday, Midday (9 AM–3 PM): it's 12:30 PM Wed in America/Toronto",
+   "holidays": "Atlas reads the day of the week only, not holidays: on a public holiday the agency may run a Sunday or holiday schedule instead."
+  },
+  "window": "12:30–1:30 PM",
+  "hourly": [
+   {
+    "towards": "Division Street",
+    "timesAt": "Guthrie / Joyce",
+    "byHour": [
+     {
+      "hour": "12–1 PM",
+      "every": "every 30 min"
+     },
+     {
+      "hour": "1–2 PM",
+      "every": "every 30 min"
+     }
+    ]
+   },
+   {
+    "towards": "Bus Terminal",
+    "byHour": [
+     {
+      "hour": "12–1 PM",
+      "every": "no trips"
+     },
+     {
+      "hour": "1–2 PM",
+      "every": "no trips"
+     }
+    ]
+   }
+  ],
+  "windowNote": "The window 12:30–1:30 PM overlaps these Atlas periods: Midday (9 AM–3 PM). Hourly figures are the typical wait in trips leaving that hour.",
+  "hourlyNote": "Each column is one branch's own frequency by hour, measured at the same stop as the map (timesAt): the stop where the map and the route card's hour chart read that part of the route, or the branch's end stop where it has none. Where that stop is on a stretch several branches share, the column counts all their trips and its towards names each of them. On a long route those hours can run later than departures from the first stop. Such a column's sharedStretch names the stretch all those branches run, by its first and last stops, and each hour's eachBranch gives each branch's own frequency: the column's figure holds only on that stretch, so say where it applies and how often each branch runs on its own. Branches that end at the same stop share their trips, so the direction as a whole runs more often than any one column says. For departures at one stop, use stop_frequency.",
+  "mapLink": "https://www.transitatlas.fyi/?route=kingston%3A%3A2&day=Weekday",
+  "scheduleValidThrough": "2027-05-02",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```
