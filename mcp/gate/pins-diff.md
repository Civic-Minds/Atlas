# MCP gate: answers changed by this update

Snapshot release-mxg3fst5. 12 changed, 0 new, 0 gone. Read each before merging (CIV-3199).

## route-mbta-1-sat

```diff
- {
-  "agency": "Massachusetts Bay Transportation Authority",
-  "route": "1",
-  "name": "1 — Harvard Square - Nubian Station",
-  "mode": "Bus",
-  "day": "Saturday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 14,
-    "shown": "every 14 min",
-    "filter": {
-     "wait": 14,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 13 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 14 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 10,
-    "shown": "every 10 min",
-    "filter": {
-     "wait": 10,
-     "keptAt": 10
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 10 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 10 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 9,
-    "shown": "every 9 min",
-    "filter": {
-     "wait": 9,
-     "keptAt": 10
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 9 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 9 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 13,
-    "shown": "every 13 min",
-    "filter": {
-     "wait": 13,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 13 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 13 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": 30,
-    "shown": "every 15–30 min",
-    "meaning": "every 15 min on the busiest part of the route, every 30 min on the quietest part",
-    "filter": {
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 15 min, with one 30 min gap"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 15 min until 1:38 AM"
-       }
-      ],
-      "readAt": "Massachusetts Ave opp Christian Science Ctr"
-     }
-    ]
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": null,
-    "shown": "some trips (11), but no regular frequency",
-    "meaning": "Of these 11, 4 end the night, the last boarding at 2:18 AM (after midnight), and 7 start the morning, in the 5 AM hour",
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
-    "direction": "Northbound",
-    "first": "during the 5 AM hour",
-    "last": "2:04 AM (after midnight)",
-    "breaks": [],
-    "from": "Nubian",
-    "lastAtLineStop": {
-     "stop": "Massachusetts Ave @ Newbury St",
-     "time": "2:17 AM (after midnight)"
-    }
-   },
-   {
-    "direction": "Southbound",
-    "first": "5:05 AM",
-    "last": "2:18 AM (after midnight)",
-    "breaks": [],
-    "from": "Massachusetts Ave opp Holyoke St",
-    "lastAtLineStop": {
-     "stop": "Massachusetts Ave opp Christian Science Ctr",
-     "time": "2:37 AM (after midnight)"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "during the 5 AM hour",
-   "last": "2:18 AM (after midnight)",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Harvard",
-    "from": "Nubian",
-    "to": "Massachusetts Ave opp Holyoke St",
-    "stops": 24,
-    "trips": 113
-   },
-   {
-    "direction": "1",
-    "towards": "Nubian",
-    "from": "Massachusetts Ave opp Holyoke St",
-    "to": "Nubian",
-    "stops": 24,
-    "trips": 110
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "liveNote": "Atlas Live doesn't record route 1, so Atlas has no figures for how it actually runs: these are the published schedule's figures only. Say so beside them.",
-  "sameNameRoutes": [
-   {
-    "route": "66",
-    "mode": "Bus",
-    "service": {
-     "first": "during the 5 AM hour",
-     "last": "2:09 AM (after midnight)",
-     "breaks": []
-    }
-   }
-  ],
-  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. They serve this street too; combined_frequency between two stops counts them together.",
-  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3A1&day=Saturday",
-  "scheduleValidThrough": "2026-12-12",
-  "source": "Atlas's published schedule data for this agency.",
-  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
-  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Massachusetts Bay Transportation Authority",
+  "route": "1",
+  "name": "1 — Harvard Square - Nubian Station",
+  "mode": "Bus",
+  "day": "Saturday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 14,
+    "shown": "every 14 min",
+    "filter": {
+     "wait": 14,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 13 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 14 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 10,
+    "shown": "every 10 min",
+    "filter": {
+     "wait": 10,
+     "keptAt": 10
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 10 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 10 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 9,
+    "shown": "every 9 min",
+    "filter": {
+     "wait": 9,
+     "keptAt": 10
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 9 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 9 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 13,
+    "shown": "every 13 min",
+    "filter": {
+     "wait": 13,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 13 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 13 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": 30,
+    "shown": "every 15–30 min",
+    "meaning": "every 15 min to every 30 min across the card's lines (cardLines gives each line's own figure)",
+    "filter": {
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 15 min, with one 30 min gap"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 15 min until 1:38 AM"
+       }
+      ],
+      "readAt": "Massachusetts Ave opp Christian Science Ctr"
+     }
+    ]
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "some trips (11), but no regular frequency",
+    "meaning": "Of these 11, 4 end the night, the last boarding at 2:18 AM (after midnight), and 7 start the morning, in the 5 AM hour",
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
+    "direction": "Northbound",
+    "first": "during the 5 AM hour",
+    "last": "2:04 AM (after midnight)",
+    "breaks": [],
+    "from": "Nubian",
+    "lastAtLineStop": {
+     "stop": "Massachusetts Ave @ Newbury St",
+     "time": "2:17 AM (after midnight)"
+    }
+   },
+   {
+    "direction": "Southbound",
+    "first": "5:05 AM",
+    "last": "2:18 AM (after midnight)",
+    "breaks": [],
+    "from": "Massachusetts Ave opp Holyoke St",
+    "lastAtLineStop": {
+     "stop": "Massachusetts Ave opp Christian Science Ctr",
+     "time": "2:37 AM (after midnight)"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "during the 5 AM hour",
+   "last": "2:18 AM (after midnight)",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Harvard",
+    "from": "Nubian",
+    "to": "Massachusetts Ave opp Holyoke St",
+    "stops": 24,
+    "trips": 113
+   },
+   {
+    "direction": "1",
+    "towards": "Nubian",
+    "from": "Massachusetts Ave opp Holyoke St",
+    "to": "Nubian",
+    "stops": 24,
+    "trips": 110
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "liveNote": "Atlas Live doesn't record route 1, so Atlas has no figures for how it actually runs: these are the published schedule's figures only. Say so beside them.",
+  "sameNameRoutes": [
+   {
+    "route": "66",
+    "mode": "Bus",
+    "service": {
+     "first": "during the 5 AM hour",
+     "last": "2:09 AM (after midnight)",
+     "breaks": []
+    }
+   }
+  ],
+  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. They serve this street too; combined_frequency between two stops counts them together.",
+  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3A1&day=Saturday",
+  "scheduleValidThrough": "2026-12-12",
+  "source": "Atlas's published schedule data for this agency.",
+  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
+  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## route-mbta-1-sat-window

```diff
- {
-  "agency": "Massachusetts Bay Transportation Authority",
-  "route": "1",
-  "name": "1 — Harvard Square - Nubian Station",
-  "mode": "Bus",
-  "day": "Saturday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 14,
-    "shown": "every 14 min",
-    "filter": {
-     "wait": 14,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 13 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 14 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 10,
-    "shown": "every 10 min",
-    "filter": {
-     "wait": 10,
-     "keptAt": 10
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 10 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 10 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 9,
-    "shown": "every 9 min",
-    "filter": {
-     "wait": 9,
-     "keptAt": 10
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 9 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 9 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 13,
-    "shown": "every 13 min",
-    "filter": {
-     "wait": 13,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 13 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 13 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": 30,
-    "shown": "every 15–30 min",
-    "meaning": "every 15 min on the busiest part of the route, every 30 min on the quietest part",
-    "filter": {
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 15 min, with one 30 min gap"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 15 min until 1:38 AM"
-       }
-      ],
-      "readAt": "Massachusetts Ave opp Christian Science Ctr"
-     }
-    ]
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": null,
-    "shown": "some trips (11), but no regular frequency",
-    "meaning": "Of these 11, 4 end the night, the last boarding at 2:18 AM (after midnight), and 7 start the morning, in the 5 AM hour",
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
-    "direction": "Northbound",
-    "first": "during the 5 AM hour",
-    "last": "2:04 AM (after midnight)",
-    "breaks": [],
-    "from": "Nubian",
-    "lastAtLineStop": {
-     "stop": "Massachusetts Ave @ Newbury St",
-     "time": "2:17 AM (after midnight)"
-    }
-   },
-   {
-    "direction": "Southbound",
-    "first": "5:05 AM",
-    "last": "2:18 AM (after midnight)",
-    "breaks": [],
-    "from": "Massachusetts Ave opp Holyoke St",
-    "lastAtLineStop": {
-     "stop": "Massachusetts Ave opp Christian Science Ctr",
-     "time": "2:37 AM (after midnight)"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "during the 5 AM hour",
-   "last": "2:18 AM (after midnight)",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Harvard",
-    "from": "Nubian",
-    "to": "Massachusetts Ave opp Holyoke St",
-    "stops": 24,
-    "trips": 113
-   },
-   {
-    "direction": "1",
-    "towards": "Nubian",
-    "from": "Massachusetts Ave opp Holyoke St",
-    "to": "Nubian",
-    "stops": 24,
-    "trips": 110
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "liveNote": "Atlas Live doesn't record route 1, so Atlas has no figures for how it actually runs: these are the published schedule's figures only. Say so beside them.",
-  "sameNameRoutes": [
-   {
-    "route": "66",
-    "mode": "Bus",
-    "service": {
-     "first": "during the 5 AM hour",
-     "last": "2:09 AM (after midnight)",
-     "breaks": []
-    }
-   }
-  ],
-  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. They serve this street too; combined_frequency between two stops counts them together.",
-  "window": "10 AM–6 PM",
-  "hourly": [
-   {
-    "towards": "Harvard",
-    "timesAt": "Massachusetts Ave @ Newbury St",
-    "byHour": [
-     {
-      "hour": "10–11 AM",
-      "every": "every 11 min"
-     },
-     {
-      "hour": "11 AM–12 PM",
-      "every": "every 10 min"
-     },
-     {
-      "hour": "12–1 PM",
-      "every": "every 9 min"
-     },
-     {
-      "hour": "1–2 PM",
-      "every": "every 9 min"
-     },
-     {
-      "hour": "2–3 PM",
-      "every": "every 9 min"
-     },
-     {
-      "hour": "3–4 PM",
-      "every": "every 9 min"
-     },
-     {
-      "hour": "4–5 PM",
-      "every": "every 9 min"
-     },
-     {
-      "hour": "5–6 PM",
-      "every": "every 9 min"
-     }
-    ]
-   },
-   {
-    "towards": "Nubian",
-    "timesAt": "Massachusetts Ave opp Christian Science Ctr",
-    "byHour": [
-     {
-      "hour": "10–11 AM",
-      "every": "every 12 min"
-     },
-     {
-      "hour": "11 AM–12 PM",
-      "every": "every 10 min"
-     },
-     {
-      "hour": "12–1 PM",
-      "every": "every 10 min"
-     },
-     {
-      "hour": "1–2 PM",
-      "every": "every 9 min"
-     },
-     {
-      "hour": "2–3 PM",
-      "every": "every 9 min"
-     },
-     {
-      "hour": "3–4 PM",
-      "every": "every 9 min"
-     },
-     {
-      "hour": "4–5 PM",
-      "every": "every 9 min"
-     },
-     {
-      "hour": "5–6 PM",
-      "every": "every 9 min"
-     }
-    ]
-   }
-  ],
-  "windowNote": "The window 10 AM–6 PM overlaps these Atlas periods: Midday (9 AM–3 PM), PM peak (3–7 PM). Hourly figures are the typical wait in trips leaving that hour.",
-  "hourlyNote": "Each column is one branch's own frequency by hour, measured at the same stop as the map (timesAt): the stop where the map and the route card's hour chart read that part of the route, or the branch's end stop where it has none. Where that stop is on a stretch several branches share, the column counts all their trips and its towards names each of them. On a long route those hours can run later than departures from the first stop. Such a column's sharedStretch names the stretch all those branches run, by its first and last stops, and each hour's eachBranch gives each branch's own frequency: the column's figure holds only on that stretch, so say where it applies and how often each branch runs on its own. Branches that end at the same stop share their trips, so the direction as a whole runs more often than any one column says. For departures at one stop, use stop_frequency.",
-  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3A1&day=Saturday",
-  "scheduleValidThrough": "2026-12-12",
-  "source": "Atlas's published schedule data for this agency.",
-  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
-  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Massachusetts Bay Transportation Authority",
+  "route": "1",
+  "name": "1 — Harvard Square - Nubian Station",
+  "mode": "Bus",
+  "day": "Saturday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 14,
+    "shown": "every 14 min",
+    "filter": {
+     "wait": 14,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 13 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 14 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 10,
+    "shown": "every 10 min",
+    "filter": {
+     "wait": 10,
+     "keptAt": 10
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 10 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 10 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 9,
+    "shown": "every 9 min",
+    "filter": {
+     "wait": 9,
+     "keptAt": 10
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 9 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 9 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 13,
+    "shown": "every 13 min",
+    "filter": {
+     "wait": 13,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 13 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 13 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": 30,
+    "shown": "every 15–30 min",
+    "meaning": "every 15 min to every 30 min across the card's lines (cardLines gives each line's own figure)",
+    "filter": {
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 15 min, with one 30 min gap"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 15 min until 1:38 AM"
+       }
+      ],
+      "readAt": "Massachusetts Ave opp Christian Science Ctr"
+     }
+    ]
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "some trips (11), but no regular frequency",
+    "meaning": "Of these 11, 4 end the night, the last boarding at 2:18 AM (after midnight), and 7 start the morning, in the 5 AM hour",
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
+    "direction": "Northbound",
+    "first": "during the 5 AM hour",
+    "last": "2:04 AM (after midnight)",
+    "breaks": [],
+    "from": "Nubian",
+    "lastAtLineStop": {
+     "stop": "Massachusetts Ave @ Newbury St",
+     "time": "2:17 AM (after midnight)"
+    }
+   },
+   {
+    "direction": "Southbound",
+    "first": "5:05 AM",
+    "last": "2:18 AM (after midnight)",
+    "breaks": [],
+    "from": "Massachusetts Ave opp Holyoke St",
+    "lastAtLineStop": {
+     "stop": "Massachusetts Ave opp Christian Science Ctr",
+     "time": "2:37 AM (after midnight)"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "during the 5 AM hour",
+   "last": "2:18 AM (after midnight)",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Harvard",
+    "from": "Nubian",
+    "to": "Massachusetts Ave opp Holyoke St",
+    "stops": 24,
+    "trips": 113
+   },
+   {
+    "direction": "1",
+    "towards": "Nubian",
+    "from": "Massachusetts Ave opp Holyoke St",
+    "to": "Nubian",
+    "stops": 24,
+    "trips": 110
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "liveNote": "Atlas Live doesn't record route 1, so Atlas has no figures for how it actually runs: these are the published schedule's figures only. Say so beside them.",
+  "sameNameRoutes": [
+   {
+    "route": "66",
+    "mode": "Bus",
+    "service": {
+     "first": "during the 5 AM hour",
+     "last": "2:09 AM (after midnight)",
+     "breaks": []
+    }
+   }
+  ],
+  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. They serve this street too; combined_frequency between two stops counts them together.",
+  "window": "10 AM–6 PM",
+  "hourly": [
+   {
+    "towards": "Harvard",
+    "timesAt": "Massachusetts Ave @ Newbury St",
+    "byHour": [
+     {
+      "hour": "10–11 AM",
+      "every": "every 11 min"
+     },
+     {
+      "hour": "11 AM–12 PM",
+      "every": "every 10 min"
+     },
+     {
+      "hour": "12–1 PM",
+      "every": "every 9 min"
+     },
+     {
+      "hour": "1–2 PM",
+      "every": "every 9 min"
+     },
+     {
+      "hour": "2–3 PM",
+      "every": "every 9 min"
+     },
+     {
+      "hour": "3–4 PM",
+      "every": "every 9 min"
+     },
+     {
+      "hour": "4–5 PM",
+      "every": "every 9 min"
+     },
+     {
+      "hour": "5–6 PM",
+      "every": "every 9 min"
+     }
+    ]
+   },
+   {
+    "towards": "Nubian",
+    "timesAt": "Massachusetts Ave opp Christian Science Ctr",
+    "byHour": [
+     {
+      "hour": "10–11 AM",
+      "every": "every 12 min"
+     },
+     {
+      "hour": "11 AM–12 PM",
+      "every": "every 10 min"
+     },
+     {
+      "hour": "12–1 PM",
+      "every": "every 10 min"
+     },
+     {
+      "hour": "1–2 PM",
+      "every": "every 9 min"
+     },
+     {
+      "hour": "2–3 PM",
+      "every": "every 9 min"
+     },
+     {
+      "hour": "3–4 PM",
+      "every": "every 9 min"
+     },
+     {
+      "hour": "4–5 PM",
+      "every": "every 9 min"
+     },
+     {
+      "hour": "5–6 PM",
+      "every": "every 9 min"
+     }
+    ]
+   }
+  ],
+  "windowNote": "The window 10 AM–6 PM overlaps these Atlas periods: Midday (9 AM–3 PM), PM peak (3–7 PM). Hourly figures are the typical wait in trips leaving that hour.",
+  "hourlyNote": "Each column is one branch's own frequency by hour, measured at the same stop as the map (timesAt): the stop where the map and the route card's hour chart read that part of the route, or the branch's end stop where it has none. Where that stop is on a stretch several branches share, the column counts all their trips and its towards names each of them. On a long route those hours can run later than departures from the first stop. Such a column's sharedStretch names the stretch all those branches run, by its first and last stops, and each hour's eachBranch gives each branch's own frequency: the column's figure holds only on that stretch, so say where it applies and how often each branch runs on its own. Branches that end at the same stop share their trips, so the direction as a whole runs more often than any one column says. For departures at one stop, use stop_frequency.",
+  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3A1&day=Saturday",
+  "scheduleValidThrough": "2026-12-12",
+  "source": "Atlas's published schedule data for this agency.",
+  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
+  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## route-mbta-red

```diff
- {
-  "agency": "Massachusetts Bay Transportation Authority",
-  "route": "Red Line",
-  "name": "Red Line",
-  "mode": "Subway/Metro",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 9,
-    "shown": "every 9 min",
-    "filter": {
-     "wait": 9,
-     "keptAt": 10
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 4 min"
-       },
-       {
-        "label": "to Ashmont",
-        "value": "every 9 min"
-       },
-       {
-        "label": "to Braintree",
-        "value": "every 9 min"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 4 min"
-       },
-       {
-        "label": "to Alewife",
-        "value": "every 9 min"
-       },
-       {
-        "label": "from Braintree",
-        "value": "every 9 min"
-       }
-      ]
-     }
-    ],
-    "branchShared": [
-     {
-      "from": "Alewife",
-      "to": "JFK/UMass",
-      "combined": {
-       "every": "every 4 min"
-      },
-      "eachBranch": [
-       {
-        "branch": "to Ashmont",
-        "every": "every 9 min"
-       },
-       {
-        "branch": "to Braintree",
-        "every": "every 9 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 10,
-    "shown": "every 5–10 min",
-    "meaning": "every 5 min on the busiest part of the route, every 10 min on the quietest part",
-    "filter": {
-     "wait": 10,
-     "keptAt": 10
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 5 min"
-       },
-       {
-        "label": "to Ashmont",
-        "value": "every 10 min"
-       },
-       {
-        "label": "to Braintree",
-        "value": "every 10 min"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 5 min"
-       },
-       {
-        "label": "to Alewife",
-        "value": "every 5–10 min"
-       },
-       {
-        "label": "from Braintree",
-        "value": "every 10 min"
-       }
-      ]
-     }
-    ],
-    "branchShared": [
-     {
-      "from": "Alewife",
-      "to": "JFK/UMass",
-      "combined": {
-       "every": "every 5 min"
-      },
-      "eachBranch": [
-       {
-        "branch": "to Ashmont",
-        "every": "every 10 min"
-       },
-       {
-        "branch": "to Braintree",
-        "every": "every 10 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 9,
-    "shown": "every 9 min",
-    "filter": {
-     "wait": 9,
-     "keptAt": 10
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 5 min"
-       },
-       {
-        "label": "to Ashmont",
-        "value": "every 9 min"
-       },
-       {
-        "label": "to Braintree",
-        "value": "every 9 min"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 5 min"
-       },
-       {
-        "label": "to Alewife",
-        "value": "every 9 min"
-       },
-       {
-        "label": "from Braintree",
-        "value": "every 9 min"
-       }
-      ]
-     }
-    ],
-    "branchShared": [
-     {
-      "from": "Alewife",
-      "to": "JFK/UMass",
-      "combined": {
-       "every": "every 5 min"
-      },
-      "eachBranch": [
-       {
-        "branch": "to Ashmont",
-        "every": "every 9 min"
-       },
-       {
-        "branch": "to Braintree",
-        "every": "every 9 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 10,
-    "shown": "every 5–10 min",
-    "meaning": "every 5 min on the busiest part of the route, every 10 min on the quietest part",
-    "filter": {
-     "wait": 10,
-     "keptAt": 10
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 5 min"
-       },
-       {
-        "label": "to Ashmont",
-        "value": "every 10 min"
-       },
-       {
-        "label": "to Braintree",
-        "value": "every 10 min"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 5 min"
-       },
-       {
-        "label": "to Alewife",
-        "value": "every 5–10 min"
-       },
-       {
-        "label": "from Braintree",
-        "value": "every 10 min"
-       }
-      ]
-     }
-    ],
-    "branchShared": [
-     {
-      "from": "Alewife",
-      "to": "JFK/UMass",
-      "combined": {
-       "every": "every 5 min"
-      },
-      "eachBranch": [
-       {
-        "branch": "to Ashmont",
-        "every": "every 10 min"
-       },
-       {
-        "branch": "to Braintree",
-        "every": "every 10 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": 76,
-    "shown": "Irregular",
-    "meaning": "Atlas grades this part of the day as every 76 min, not by the trips that run: service starts or stops partway through it (the card: every 6 min until 12:51 AM; every 13 min until 12:33 AM; every 13 min until 12:18 AM; every 6 min until 12:44 AM; every 13 min until 1:01 AM; every 13 min until 1 AM), and Atlas counts the wait to the edge of the period (11 PM–2 AM). This is Atlas's rule, not a data error.",
-    "filter": {
-     "wait": 76,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 6 min until 12:51 AM"
-       },
-       {
-        "label": "to Alewife",
-        "value": "every 13 min until 12:33 AM"
-       },
-       {
-        "label": "from Braintree",
-        "value": "every 13 min until 12:18 AM"
-       }
-      ],
-      "readAt": "Kendall/MIT"
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 6 min until 12:44 AM"
-       },
-       {
-        "label": "to Ashmont",
-        "value": "every 13 min until 1:01 AM"
-       },
-       {
-        "label": "to Braintree",
-        "value": "every 13 min until 1 AM"
-       }
-      ],
-      "readAt": "Charles/MGH"
-     }
-    ],
-    "branchShared": [
-     {
-      "from": "Alewife",
-      "to": "JFK/UMass",
-      "combined": {
-       "every": "every 6 min until 12:44 AM"
-      },
-      "eachBranch": [
-       {
-        "branch": "to Ashmont",
-        "every": "every 13 min until 1:01 AM"
-       },
-       {
-        "branch": "to Braintree",
-        "every": "every 13 min until 1 AM"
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
-    "meaning": "All 4 start the morning, in the 5 AM hour; the night's last boarding is at 12:30 AM (after midnight), so none run in the night",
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
-    "direction": "Southbound",
-    "first": "5:15 AM",
-    "last": "12:30 AM (after midnight)",
-    "breaks": [],
-    "from": "Alewife",
-    "lastAtLineStop": {
-     "stop": "Charles/MGH",
-     "time": "12:44 AM (after midnight)"
-    }
-   },
-   {
-    "direction": "Northbound",
-    "first": "5:10 AM",
-    "last": "12:30 AM (after midnight)",
-    "breaks": [],
-    "from": "Ashmont",
-    "lastAtLineStop": {
-     "stop": "Kendall/MIT",
-     "time": "12:51 AM (after midnight)"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:10 AM",
-   "last": "12:30 AM (after midnight)",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Ashmont",
-    "from": "Alewife",
-    "to": "Ashmont",
-    "stops": 17,
-    "trips": 119
-   },
-   {
-    "direction": "0",
-    "towards": "Braintree",
-    "from": "Alewife",
-    "to": "Braintree",
-    "stops": 18,
-    "trips": 118
-   },
-   {
-    "direction": "1",
-    "towards": "Alewife",
-    "from": "Ashmont",
-    "to": "Alewife",
-    "stops": 18,
-    "trips": 237
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "liveNote": "Atlas Live doesn't record route Red Line, so Atlas has no figures for how it actually runs: these are the published schedule's figures only. Say so beside them.",
-  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3ARed&day=Weekday",
-  "scheduleValidThrough": "2026-12-12",
-  "source": "Atlas's published schedule data for this agency.",
-  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
-  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Massachusetts Bay Transportation Authority",
+  "route": "Red Line",
+  "name": "Red Line",
+  "mode": "Subway/Metro",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 9,
+    "shown": "every 9 min",
+    "filter": {
+     "wait": 9,
+     "keptAt": 10
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 4 min"
+       },
+       {
+        "label": "to Ashmont",
+        "value": "every 9 min"
+       },
+       {
+        "label": "to Braintree",
+        "value": "every 9 min"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 4 min"
+       },
+       {
+        "label": "to Alewife",
+        "value": "every 9 min"
+       },
+       {
+        "label": "from Braintree",
+        "value": "every 9 min"
+       }
+      ]
+     }
+    ],
+    "branchShared": [
+     {
+      "from": "Alewife",
+      "to": "JFK/UMass",
+      "combined": {
+       "every": "every 4 min"
+      },
+      "eachBranch": [
+       {
+        "branch": "to Ashmont",
+        "every": "every 9 min"
+       },
+       {
+        "branch": "to Braintree",
+        "every": "every 9 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 10,
+    "shown": "every 5–10 min",
+    "meaning": "every 5 min to every 10 min across the card's lines (cardLines gives each line's own figure)",
+    "filter": {
+     "wait": 10,
+     "keptAt": 10
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 5 min"
+       },
+       {
+        "label": "to Ashmont",
+        "value": "every 10 min"
+       },
+       {
+        "label": "to Braintree",
+        "value": "every 10 min"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 5 min"
+       },
+       {
+        "label": "to Alewife",
+        "value": "every 5–10 min"
+       },
+       {
+        "label": "from Braintree",
+        "value": "every 10 min"
+       }
+      ]
+     }
+    ],
+    "branchShared": [
+     {
+      "from": "Alewife",
+      "to": "JFK/UMass",
+      "combined": {
+       "every": "every 5 min"
+      },
+      "eachBranch": [
+       {
+        "branch": "to Ashmont",
+        "every": "every 10 min"
+       },
+       {
+        "branch": "to Braintree",
+        "every": "every 10 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 9,
+    "shown": "every 9 min",
+    "filter": {
+     "wait": 9,
+     "keptAt": 10
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 5 min"
+       },
+       {
+        "label": "to Ashmont",
+        "value": "every 9 min"
+       },
+       {
+        "label": "to Braintree",
+        "value": "every 9 min"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 5 min"
+       },
+       {
+        "label": "to Alewife",
+        "value": "every 9 min"
+       },
+       {
+        "label": "from Braintree",
+        "value": "every 9 min"
+       }
+      ]
+     }
+    ],
+    "branchShared": [
+     {
+      "from": "Alewife",
+      "to": "JFK/UMass",
+      "combined": {
+       "every": "every 5 min"
+      },
+      "eachBranch": [
+       {
+        "branch": "to Ashmont",
+        "every": "every 9 min"
+       },
+       {
+        "branch": "to Braintree",
+        "every": "every 9 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 10,
+    "shown": "every 5–10 min",
+    "meaning": "every 5 min to every 10 min across the card's lines (cardLines gives each line's own figure)",
+    "filter": {
+     "wait": 10,
+     "keptAt": 10
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 5 min"
+       },
+       {
+        "label": "to Ashmont",
+        "value": "every 10 min"
+       },
+       {
+        "label": "to Braintree",
+        "value": "every 10 min"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 5 min"
+       },
+       {
+        "label": "to Alewife",
+        "value": "every 5–10 min"
+       },
+       {
+        "label": "from Braintree",
+        "value": "every 10 min"
+       }
+      ]
+     }
+    ],
+    "branchShared": [
+     {
+      "from": "Alewife",
+      "to": "JFK/UMass",
+      "combined": {
+       "every": "every 5 min"
+      },
+      "eachBranch": [
+       {
+        "branch": "to Ashmont",
+        "every": "every 10 min"
+       },
+       {
+        "branch": "to Braintree",
+        "every": "every 10 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": 76,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 76 min, not by the trips that run: service starts or stops partway through it (the card: every 6 min until 12:51 AM; every 13 min until 12:33 AM; every 13 min until 12:18 AM; every 6 min until 12:44 AM; every 13 min until 1:01 AM; every 13 min until 1 AM), and Atlas counts the wait to the edge of the period (11 PM–2 AM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 76,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 6 min until 12:51 AM"
+       },
+       {
+        "label": "to Alewife",
+        "value": "every 13 min until 12:33 AM"
+       },
+       {
+        "label": "from Braintree",
+        "value": "every 13 min until 12:18 AM"
+       }
+      ],
+      "readAt": "Kendall/MIT"
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 6 min until 12:44 AM"
+       },
+       {
+        "label": "to Ashmont",
+        "value": "every 13 min until 1:01 AM"
+       },
+       {
+        "label": "to Braintree",
+        "value": "every 13 min until 1 AM"
+       }
+      ],
+      "readAt": "Charles/MGH"
+     }
+    ],
+    "branchShared": [
+     {
+      "from": "Alewife",
+      "to": "JFK/UMass",
+      "combined": {
+       "every": "every 6 min until 12:44 AM"
+      },
+      "eachBranch": [
+       {
+        "branch": "to Ashmont",
+        "every": "every 13 min until 1:01 AM"
+       },
+       {
+        "branch": "to Braintree",
+        "every": "every 13 min until 1 AM"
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
+    "meaning": "All 4 start the morning, in the 5 AM hour; the night's last boarding is at 12:30 AM (after midnight), so none run in the night",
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
+    "direction": "Southbound",
+    "first": "5:15 AM",
+    "last": "12:30 AM (after midnight)",
+    "breaks": [],
+    "from": "Alewife",
+    "lastAtLineStop": {
+     "stop": "Charles/MGH",
+     "time": "12:44 AM (after midnight)"
+    }
+   },
+   {
+    "direction": "Northbound",
+    "first": "5:10 AM",
+    "last": "12:30 AM (after midnight)",
+    "breaks": [],
+    "from": "Ashmont",
+    "lastAtLineStop": {
+     "stop": "Kendall/MIT",
+     "time": "12:51 AM (after midnight)"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:10 AM",
+   "last": "12:30 AM (after midnight)",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Ashmont",
+    "from": "Alewife",
+    "to": "Ashmont",
+    "stops": 17,
+    "trips": 119
+   },
+   {
+    "direction": "0",
+    "towards": "Braintree",
+    "from": "Alewife",
+    "to": "Braintree",
+    "stops": 18,
+    "trips": 118
+   },
+   {
+    "direction": "1",
+    "towards": "Alewife",
+    "from": "Ashmont",
+    "to": "Alewife",
+    "stops": 18,
+    "trips": 237
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "liveNote": "Atlas Live doesn't record route Red Line, so Atlas has no figures for how it actually runs: these are the published schedule's figures only. Say so beside them.",
+  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3ARed&day=Weekday",
+  "scheduleValidThrough": "2026-12-12",
+  "source": "Atlas's published schedule data for this agency.",
+  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
+  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## route-hamilton-1

```diff
- {
-  "agency": "Hamilton Street Railway",
-  "route": "01",
-  "name": "1 — King",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 16,
-    "shown": "every 8–17 min",
-    "meaning": "every 8 min on the busiest part of the route, every 17 min on the quietest part",
-    "filter": {
-     "wait": 16,
-     "keptAt": 20
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 8 min"
-       },
-       {
-        "label": "to Eastgate Square",
-        "value": "every 8–15 min"
-       },
-       {
-        "label": "from West Hamilton Loop",
-        "value": "every 15 min from 6:52 AM"
-       }
-      ],
-      "readAt": "MAIN at GRAHAM"
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 8 min"
-       },
-       {
-        "label": "to West Hamilton Loop via McMaster University",
-        "value": "every 17 min from 6:40 AM"
-       },
-       {
-        "label": "to Hamilton GO Centre",
-        "value": "every 15 min"
-       }
-      ],
-      "readAt": "MAIN at PARK ROW"
-     }
-    ],
-    "branchShared": [
-     {
-      "from": "Eastgate Terminal",
-      "to": "King at Hughson",
-      "combined": {
-       "every": "every 8 min"
-      },
-      "eachBranch": [
-       {
-        "branch": "to West Hamilton Loop via McMaster University",
-        "every": "every 17 min from 6:40 AM"
-       },
-       {
-        "branch": "to Hamilton GO Centre",
-        "every": "every 15 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 12,
-    "shown": "every 6–12 min",
-    "meaning": "every 6 min on the busiest part of the route, every 12 min on the quietest part",
-    "filter": {
-     "wait": 12,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 6 min"
-       },
-       {
-        "label": "to Eastgate Square",
-        "value": "every 6–12 min"
-       },
-       {
-        "label": "from West Hamilton Loop",
-        "value": "every 12 min"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 6 min"
-       },
-       {
-        "label": "to West Hamilton Loop via McMaster University",
-        "value": "every 12 min"
-       },
-       {
-        "label": "to Hamilton GO Centre",
-        "value": "every 12 min"
-       }
-      ]
-     }
-    ],
-    "branchShared": [
-     {
-      "from": "Eastgate Terminal",
-      "to": "King at Hughson",
-      "combined": {
-       "every": "every 6 min"
-      },
-      "eachBranch": [
-       {
-        "branch": "to West Hamilton Loop via McMaster University",
-        "every": "every 12 min"
-       },
-       {
-        "branch": "to Hamilton GO Centre",
-        "every": "every 12 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 12,
-    "shown": "every 6–12 min",
-    "meaning": "every 6 min on the busiest part of the route, every 12 min on the quietest part",
-    "filter": {
-     "wait": 12,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 6 min"
-       },
-       {
-        "label": "to Eastgate Square",
-        "value": "every 6–12 min"
-       },
-       {
-        "label": "from West Hamilton Loop",
-        "value": "every 12 min"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 6 min"
-       },
-       {
-        "label": "to West Hamilton Loop via McMaster University",
-        "value": "every 12 min until 6:21 PM"
-       },
-       {
-        "label": "to Hamilton GO Centre",
-        "value": "every 12 min"
-       }
-      ],
-      "readAt": "MAIN at PARK ROW"
-     }
-    ],
-    "branchShared": [
-     {
-      "from": "Eastgate Terminal",
-      "to": "King at Hughson",
-      "combined": {
-       "every": "every 6 min"
-      },
-      "eachBranch": [
-       {
-        "branch": "to West Hamilton Loop via McMaster University",
-        "every": "every 12 min until 6:21 PM"
-       },
-       {
-        "branch": "to Hamilton GO Centre",
-        "every": "every 12 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 15,
-    "shown": "every 15 min",
-    "filter": {
-     "wait": 15,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 15 min"
-       },
-       {
-        "label": "to Eastgate Square",
-        "value": "every 15 min"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 15 min"
-       },
-       {
-        "label": "to Hamilton GO Centre",
-        "value": "every 15 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": 36,
-    "shown": "every 20 min until 12:53 AM, then every 36 min",
-    "filter": {
-     "wait": 36,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 20 min"
-       },
-       {
-        "label": "to Eastgate Square",
-        "value": "every 20 min until 1:21 AM"
-       }
-      ],
-      "readAt": "MAIN at GRAHAM"
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 20 min until 12:53 AM, then every 36 min"
-       },
-       {
-        "label": "to Hamilton GO Centre",
-        "value": "every 20 min"
-       }
-      ],
-      "readAt": "MAIN at PARK ROW"
-     }
-    ]
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": null,
-    "shown": "some trips (6), but no regular frequency",
-    "meaning": "All 6 start the morning, in the 5 AM hour; the night's last boarding is at 1:42 AM (after midnight), so none run in the night",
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
-    "direction": "Eastbound",
-    "first": "during the 5 AM hour",
-    "last": "1:20 AM (after midnight)",
-    "breaks": [],
-    "from": "HAMILTON GO CENTRE PLATFORM 18",
-    "lastAtLineStop": {
-     "stop": "MAIN at GRAHAM",
-     "time": "1:35 AM (after midnight)"
-    }
-   },
-   {
-    "direction": "Westbound",
-    "first": "during the 5 AM hour",
-    "last": "1:42 AM (after midnight)",
-    "breaks": [],
-    "from": "Eastgate Terminal",
-    "lastAtLineStop": {
-     "stop": "MAIN at PARK ROW",
-     "time": "1:52 AM (after midnight)"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "during the 5 AM hour",
-   "last": "1:42 AM (after midnight)",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Eastgate Square",
-    "from": "Hamilton GO Centre Platform 18",
-    "to": "Eastgate Terminal Platform 4",
-    "stops": 39,
-    "trips": 151
-   },
-   {
-    "direction": "1",
-    "towards": "Hamilton GO Centre",
-    "from": "Eastgate Terminal",
-    "to": "Hamilton GO Centre Platform 18",
-    "stops": 43,
-    "trips": 95
-   },
-   {
-    "direction": "1",
-    "towards": "West Hamilton Loop via McMaster University",
-    "from": "Eastgate Terminal",
-    "to": "West Hamilton Loop",
-    "stops": 73,
-    "trips": 56
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "otherAgenciesAlong": [
-   "GO Transit"
-  ],
-  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from Hamilton Street Railway, with a stop within 400 m of one of this route's stops. When the question names a place rather than Hamilton Street Railway, name them: they serve the same area.",
-  "mapLink": "https://www.transitatlas.fyi/?route=hamilton%3A%3A5828&day=Weekday",
-  "scheduleValidThrough": "2026-12-26",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 26, 2026.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains public sector Data made available under the City of Hamilton’s Open Data Licence](https://www.hamilton.ca/city-initiatives/strategies-actions/open-data-licence-terms-and-conditions)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Hamilton Street Railway",
+  "route": "01",
+  "name": "1 — King",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 16,
+    "shown": "every 8–17 min",
+    "meaning": "every 8 min to every 17 min across the card's lines: 17 is the card's \"to West Hamilton Loop via McMaster University\" line, only where it reads \"every 17 min from 6:40 AM\"",
+    "filter": {
+     "wait": 16,
+     "keptAt": 20
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 8 min"
+       },
+       {
+        "label": "to Eastgate Square",
+        "value": "every 8–15 min"
+       },
+       {
+        "label": "from West Hamilton Loop",
+        "value": "every 15 min from 6:52 AM"
+       }
+      ],
+      "readAt": "MAIN at GRAHAM"
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 8 min"
+       },
+       {
+        "label": "to West Hamilton Loop via McMaster University",
+        "value": "every 17 min from 6:40 AM"
+       },
+       {
+        "label": "to Hamilton GO Centre",
+        "value": "every 15 min"
+       }
+      ],
+      "readAt": "MAIN at PARK ROW"
+     }
+    ],
+    "branchShared": [
+     {
+      "from": "Eastgate Terminal",
+      "to": "King at Hughson",
+      "combined": {
+       "every": "every 8 min"
+      },
+      "eachBranch": [
+       {
+        "branch": "to West Hamilton Loop via McMaster University",
+        "every": "every 17 min from 6:40 AM"
+       },
+       {
+        "branch": "to Hamilton GO Centre",
+        "every": "every 15 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 12,
+    "shown": "every 6–12 min",
+    "meaning": "every 6 min to every 12 min across the card's lines (cardLines gives each line's own figure)",
+    "filter": {
+     "wait": 12,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 6 min"
+       },
+       {
+        "label": "to Eastgate Square",
+        "value": "every 6–12 min"
+       },
+       {
+        "label": "from West Hamilton Loop",
+        "value": "every 12 min"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 6 min"
+       },
+       {
+        "label": "to West Hamilton Loop via McMaster University",
+        "value": "every 12 min"
+       },
+       {
+        "label": "to Hamilton GO Centre",
+        "value": "every 12 min"
+       }
+      ]
+     }
+    ],
+    "branchShared": [
+     {
+      "from": "Eastgate Terminal",
+      "to": "King at Hughson",
+      "combined": {
+       "every": "every 6 min"
+      },
+      "eachBranch": [
+       {
+        "branch": "to West Hamilton Loop via McMaster University",
+        "every": "every 12 min"
+       },
+       {
+        "branch": "to Hamilton GO Centre",
+        "every": "every 12 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 12,
+    "shown": "every 6–12 min",
+    "meaning": "every 6 min to every 12 min across the card's lines (cardLines gives each line's own figure)",
+    "filter": {
+     "wait": 12,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 6 min"
+       },
+       {
+        "label": "to Eastgate Square",
+        "value": "every 6–12 min"
+       },
+       {
+        "label": "from West Hamilton Loop",
+        "value": "every 12 min"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 6 min"
+       },
+       {
+        "label": "to West Hamilton Loop via McMaster University",
+        "value": "every 12 min until 6:21 PM"
+       },
+       {
+        "label": "to Hamilton GO Centre",
+        "value": "every 12 min"
+       }
+      ],
+      "readAt": "MAIN at PARK ROW"
+     }
+    ],
+    "branchShared": [
+     {
+      "from": "Eastgate Terminal",
+      "to": "King at Hughson",
+      "combined": {
+       "every": "every 6 min"
+      },
+      "eachBranch": [
+       {
+        "branch": "to West Hamilton Loop via McMaster University",
+        "every": "every 12 min until 6:21 PM"
+       },
+       {
+        "branch": "to Hamilton GO Centre",
+        "every": "every 12 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 15,
+    "shown": "every 15 min",
+    "filter": {
+     "wait": 15,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 15 min"
+       },
+       {
+        "label": "to Eastgate Square",
+        "value": "every 15 min"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 15 min"
+       },
+       {
+        "label": "to Hamilton GO Centre",
+        "value": "every 15 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": 36,
+    "shown": "every 20 min until 12:53 AM, then every 36 min",
+    "filter": {
+     "wait": 36,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 20 min"
+       },
+       {
+        "label": "to Eastgate Square",
+        "value": "every 20 min until 1:21 AM"
+       }
+      ],
+      "readAt": "MAIN at GRAHAM"
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 20 min until 12:53 AM, then every 36 min"
+       },
+       {
+        "label": "to Hamilton GO Centre",
+        "value": "every 20 min"
+       }
+      ],
+      "readAt": "MAIN at PARK ROW"
+     }
+    ]
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "some trips (6), but no regular frequency",
+    "meaning": "All 6 start the morning, in the 5 AM hour; the night's last boarding is at 1:42 AM (after midnight), so none run in the night",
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
+    "direction": "Eastbound",
+    "first": "during the 5 AM hour",
+    "last": "1:20 AM (after midnight)",
+    "breaks": [],
+    "from": "HAMILTON GO CENTRE PLATFORM 18",
+    "lastAtLineStop": {
+     "stop": "MAIN at GRAHAM",
+     "time": "1:35 AM (after midnight)"
+    }
+   },
+   {
+    "direction": "Westbound",
+    "first": "during the 5 AM hour",
+    "last": "1:42 AM (after midnight)",
+    "breaks": [],
+    "from": "Eastgate Terminal",
+    "lastAtLineStop": {
+     "stop": "MAIN at PARK ROW",
+     "time": "1:52 AM (after midnight)"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "during the 5 AM hour",
+   "last": "1:42 AM (after midnight)",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Eastgate Square",
+    "from": "Hamilton GO Centre Platform 18",
+    "to": "Eastgate Terminal Platform 4",
+    "stops": 39,
+    "trips": 151
+   },
+   {
+    "direction": "1",
+    "towards": "Hamilton GO Centre",
+    "from": "Eastgate Terminal",
+    "to": "Hamilton GO Centre Platform 18",
+    "stops": 43,
+    "trips": 95
+   },
+   {
+    "direction": "1",
+    "towards": "West Hamilton Loop via McMaster University",
+    "from": "Eastgate Terminal",
+    "to": "West Hamilton Loop",
+    "stops": 73,
+    "trips": 56
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "otherAgenciesAlong": [
+   "GO Transit"
+  ],
+  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from Hamilton Street Railway, with a stop within 400 m of one of this route's stops. When the question names a place rather than Hamilton Street Railway, name them: they serve the same area.",
+  "mapLink": "https://www.transitatlas.fyi/?route=hamilton%3A%3A5828&day=Weekday",
+  "scheduleValidThrough": "2026-12-26",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 26, 2026.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains public sector Data made available under the City of Hamilton’s Open Data Licence](https://www.hamilton.ca/city-initiatives/strategies-actions/open-data-licence-terms-and-conditions)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## route-go-2

```diff
- {
-  "agency": "GO Transit",
-  "route": "12",
-  "name": "12 — Niagara Falls / Burlington",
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
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 78 min"
-       },
-       {
-        "label": "to Burlington Carpool",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Niagara Falls",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 67,
-    "shown": "every 35–63 min",
-    "meaning": "Atlas grades this part of the day as every 67 min, not by the trips that run: service starts or stops partway through it (every 67 min, then every 35 from 10:17 AM), and Atlas counts the wait to the edge of the period (9 AM–3 PM). This is Atlas's rule, not a data error.",
-    "filter": {
-     "wait": 67,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 67 min, then every 35 from 10:17 AM"
-       },
-       {
-        "label": "12B · to Niagara Falls",
-        "value": "every 67 min, then every 35 from 10:17 AM"
-       },
-       {
-        "label": "12 · to Niagara Falls",
-        "value": "Irregular"
-       },
-       {
-        "label": "from Dundas St. @ Hwy. 407 Park & Ride",
-        "value": "every 60 min"
-       }
-      ],
-      "readAt": "Stanley Ave. @ Hwy. 420 Park & Ride"
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "12B · to Burlington GO",
-        "value": "every 63 min"
-       },
-       {
-        "label": "12 · to Burlington Carpool",
-        "value": "every 60 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 66,
-    "shown": "every 30–66 min",
-    "meaning": "every 30 min on the busiest part of the route, every 66 min on the trips that start partway along it (the card's \"from Dundas St. @ Hwy. 407 Park & Ride\" row)",
-    "filter": {
-     "wait": 66,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 32 min"
-       },
-       {
-        "label": "12B · to Niagara Falls",
-        "value": "every 60 min"
-       },
-       {
-        "label": "12 · to Niagara Falls",
-        "value": "every 30 min"
-       },
-       {
-        "label": "from Dundas St. @ Hwy. 407 Park & Ride",
-        "value": "every 66 min"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "12B · to Burlington GO",
-        "value": "every 44 min"
-       },
-       {
-        "label": "12 · to Burlington Carpool",
-        "value": "every 61 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 64,
-    "shown": "Irregular",
-    "meaning": "Atlas grades this part of the day as every 64 min, not by the trips that run: service starts or stops partway through it (the card: every 32 min until 8:21 PM, then every 60 min; every 29 min until 8:31 PM, then every 60 min), and Atlas counts the wait to the edge of the period (7–11 PM). This is Atlas's rule, not a data error.",
-    "filter": {
-     "wait": 64,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 58 min"
-       },
-       {
-        "label": "12B · to Burlington GO",
-        "value": "every 60 min"
-       },
-       {
-        "label": "12 · to Burlington Carpool",
-        "value": "every 60 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 32 min until 8:21 PM, then every 60 min"
-       },
-       {
-        "label": "12B · to Niagara Falls",
-        "value": "every 32 min until 8:21 PM, then every 60 min"
-       },
-       {
-        "label": "12 · to Niagara Falls",
-        "value": "every 29 min until 8:31 PM, then every 60 min"
-       },
-       {
-        "label": "from Dundas St. @ Hwy. 407 Park & Ride",
-        "value": "every 60 min"
-       }
-      ],
-      "readAt": "Stanley Ave. @ Hwy. 420 Park & Ride"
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
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "12B · to Niagara Falls",
-        "value": "every 62 min"
-       },
-       {
-        "label": "12 · to Niagara Falls",
-        "value": "Irregular"
-       },
-       {
-        "label": "from Dundas St. @ Hwy. 407 Park & Ride",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "12B · to Burlington GO",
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
-    "shown": "some trips (2), but no regular frequency",
-    "meaning": "All 2 start the morning, in the 5 AM hour; the night's last boarding is at 11:46 PM, so none run in the night",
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
-    "direction": "Westbound",
-    "first": "during the 5 AM hour",
-    "last": "10:27 PM",
-    "breaks": [],
-    "from": "Niagara Falls Bus Terminal",
-    "lastAtLineStop": {
-     "stop": "Fairview St. @ Maple Ave.",
-     "time": "11:13 PM"
-    }
-   },
-   {
-    "direction": "Eastbound",
-    "first": "6:37 AM",
-    "last": "11:46 PM",
-    "breaks": [],
-    "from": "Burlington GO Bus",
-    "lastAtLineStop": {
-     "stop": "Stanley Ave. @ Hwy. 420 Park & Ride",
-     "time": "1:16 AM (after midnight)"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "during the 5 AM hour",
-   "last": "11:46 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Burlington Carpool 12",
-    "from": "Niagara Falls Bus Terminal",
-    "to": "Dundas St. @ Hwy. 407 Park & Ride",
-    "stops": 10,
-    "trips": 19
-   },
-   {
-    "direction": "0",
-    "towards": "Burlington GO 12B",
-    "from": "Niagara Falls Bus Terminal",
-    "to": "Burlington GO Bus",
-    "stops": 4,
-    "trips": 11
-   },
-   {
-    "direction": "1",
-    "towards": "Niagara Falls",
-    "from": "Burlington GO Bus or Dundas St. @ Hwy. 407 Park & Ride",
-    "to": "Niagara Falls Bus Terminal",
-    "stops": 4,
-    "trips": 28,
-    "startsAt": [
-     "Burlington GO Bus",
-     "Dundas St. @ Hwy. 407 Park & Ride"
-    ]
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "otherAgenciesAlong": [
-   "Hamilton Street Railway"
-  ],
-  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from GO Transit, with a stop within 400 m of one of this route's stops. When the question names a place rather than GO Transit, name them: they serve the same area.",
-  "mapLink": "https://www.transitatlas.fyi/?route=go%3A%3A11260127-12&day=Weekday",
-  "scheduleValidThrough": "2027-01-01",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 1, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Data used in this product or service is provided with the permission of Metrolinx. Metrolinx makes no representations or warranties of any kind, express or implied, with respect to the Data and assumes no responsibility for the accuracy or currency of the data used in this product or service.](https://www.gotransit.com/en/partner-with-us/software-developers)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "GO Transit",
+  "route": "12",
+  "name": "12 — Niagara Falls / Burlington",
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
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 78 min"
+       },
+       {
+        "label": "to Burlington Carpool",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Niagara Falls",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 67,
+    "shown": "every 35–63 min",
+    "meaning": "Atlas grades this part of the day as every 67 min, not by the trips that run: its first trip in it comes well after it starts, or its last well before it ends (every 67 min, then every 35 from 10:17 AM), and Atlas counts the wait to the edge of the period (9 AM–3 PM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 67,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 67 min, then every 35 from 10:17 AM"
+       },
+       {
+        "label": "12B · to Niagara Falls",
+        "value": "every 67 min, then every 35 from 10:17 AM"
+       },
+       {
+        "label": "12 · to Niagara Falls",
+        "value": "Irregular"
+       },
+       {
+        "label": "from Dundas St. @ Hwy. 407 Park & Ride",
+        "value": "every 60 min"
+       }
+      ],
+      "readAt": "Stanley Ave. @ Hwy. 420 Park & Ride"
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "12B · to Burlington GO",
+        "value": "every 63 min"
+       },
+       {
+        "label": "12 · to Burlington Carpool",
+        "value": "every 60 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 66,
+    "shown": "every 30–66 min",
+    "meaning": "every 30 min on the busiest part of the route, every 66 min on the trips that start partway along it (the card's \"from Dundas St. @ Hwy. 407 Park & Ride\" row)",
+    "filter": {
+     "wait": 66,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 32 min"
+       },
+       {
+        "label": "12B · to Niagara Falls",
+        "value": "every 60 min"
+       },
+       {
+        "label": "12 · to Niagara Falls",
+        "value": "every 30 min"
+       },
+       {
+        "label": "from Dundas St. @ Hwy. 407 Park & Ride",
+        "value": "every 66 min"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "12B · to Burlington GO",
+        "value": "every 44 min"
+       },
+       {
+        "label": "12 · to Burlington Carpool",
+        "value": "every 61 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 64,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 64 min, not by the trips that run: its first trip in it comes well after it starts, or its last well before it ends (the card: every 32 min until 8:21 PM, then every 60 min; every 29 min until 8:31 PM, then every 60 min), and Atlas counts the wait to the edge of the period (7–11 PM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 64,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 58 min"
+       },
+       {
+        "label": "12B · to Burlington GO",
+        "value": "every 60 min"
+       },
+       {
+        "label": "12 · to Burlington Carpool",
+        "value": "every 60 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 32 min until 8:21 PM, then every 60 min"
+       },
+       {
+        "label": "12B · to Niagara Falls",
+        "value": "every 32 min until 8:21 PM, then every 60 min"
+       },
+       {
+        "label": "12 · to Niagara Falls",
+        "value": "every 29 min until 8:31 PM, then every 60 min"
+       },
+       {
+        "label": "from Dundas St. @ Hwy. 407 Park & Ride",
+        "value": "every 60 min"
+       }
+      ],
+      "readAt": "Stanley Ave. @ Hwy. 420 Park & Ride"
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
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "12B · to Niagara Falls",
+        "value": "every 62 min"
+       },
+       {
+        "label": "12 · to Niagara Falls",
+        "value": "Irregular"
+       },
+       {
+        "label": "from Dundas St. @ Hwy. 407 Park & Ride",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "12B · to Burlington GO",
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
+    "shown": "some trips (2), but no regular frequency",
+    "meaning": "All 2 start the morning, in the 5 AM hour; the night's last boarding is at 11:46 PM, so none run in the night",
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
+    "direction": "Westbound",
+    "first": "during the 5 AM hour",
+    "last": "10:27 PM",
+    "breaks": [],
+    "from": "Niagara Falls Bus Terminal",
+    "lastAtLineStop": {
+     "stop": "Fairview St. @ Maple Ave.",
+     "time": "11:13 PM"
+    }
+   },
+   {
+    "direction": "Eastbound",
+    "first": "6:37 AM",
+    "last": "11:46 PM",
+    "breaks": [],
+    "from": "Burlington GO Bus",
+    "lastAtLineStop": {
+     "stop": "Stanley Ave. @ Hwy. 420 Park & Ride",
+     "time": "1:16 AM (after midnight)"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "during the 5 AM hour",
+   "last": "11:46 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Burlington Carpool 12",
+    "from": "Niagara Falls Bus Terminal",
+    "to": "Dundas St. @ Hwy. 407 Park & Ride",
+    "stops": 10,
+    "trips": 19
+   },
+   {
+    "direction": "0",
+    "towards": "Burlington GO 12B",
+    "from": "Niagara Falls Bus Terminal",
+    "to": "Burlington GO Bus",
+    "stops": 4,
+    "trips": 11
+   },
+   {
+    "direction": "1",
+    "towards": "Niagara Falls",
+    "from": "Burlington GO Bus or Dundas St. @ Hwy. 407 Park & Ride",
+    "to": "Niagara Falls Bus Terminal",
+    "stops": 4,
+    "trips": 28,
+    "startsAt": [
+     "Burlington GO Bus",
+     "Dundas St. @ Hwy. 407 Park & Ride"
+    ]
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "otherAgenciesAlong": [
+   "Hamilton Street Railway"
+  ],
+  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from GO Transit, with a stop within 400 m of one of this route's stops. When the question names a place rather than GO Transit, name them: they serve the same area.",
+  "mapLink": "https://www.transitatlas.fyi/?route=go%3A%3A11260127-12&day=Weekday",
+  "scheduleValidThrough": "2027-01-01",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 1, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Data used in this product or service is provided with the permission of Metrolinx. Metrolinx makes no representations or warranties of any kind, express or implied, with respect to the Data and assumes no responsibility for the accuracy or currency of the data used in this product or service.](https://www.gotransit.com/en/partner-with-us/software-developers)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## route-decatur-1

```diff
- {
-  "agency": "Decatur Public Transit System",
-  "route": "11",
-  "name": "11 — Martin Luther King Drive - Meadowlark",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 57,
-    "shown": "every 30–57 min",
-    "meaning": "every 30 min on the busiest part of the route, every 57 min on the quietest part",
-    "filter": {
-     "wait": 57,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Transit Center Bay 3",
-        "value": "every 30 min, with one 57 min gap"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Tanager Dr & Il 48",
-        "value": "every 30 min from 6:31 AM"
-       }
-      ],
-      "readAt": "E PERSHING RD AT REGIONS BANK"
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Transit Center Bay 3",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Tanager Dr & Il 48",
-        "value": "every 30 min"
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
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Transit Center Bay 3",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Tanager Dr & Il 48",
-        "value": "every 30 min"
-       }
-      ]
-     }
-    ]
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
-    "shown": "some trips (1), but no regular frequency",
-    "meaning": "All 1 start the morning, in the 5 AM hour; the night's last boarding is at 6:42 PM, so none run in the night",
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
-    "direction": "Southbound",
-    "first": "5:51 AM",
-    "last": "6:42 PM",
-    "breaks": [],
-    "from": "TANAGER DR & IL 48",
-    "lastAtLineStop": {
-     "stop": "N MARTIN LUTHER KING DR & E MCKINLEY AVE",
-     "time": "7:02 PM"
-    }
-   },
-   {
-    "direction": "Northbound",
-    "first": "5:26 AM",
-    "last": "6:15 PM",
-    "breaks": [],
-    "from": "TRANSIT CENTER BAY 3",
-    "lastAtLineStop": {
-     "stop": "E PERSHING RD AT REGIONS BANK",
-     "time": "6:31 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:26 AM",
-   "last": "6:42 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Transit Center Bay 3",
-    "from": "Tanager Dr & Il 48",
-    "to": "Transit Center Bay 3",
-    "stops": 54,
-    "trips": 26
-   },
-   {
-    "direction": "1",
-    "towards": "Tanager Dr & Il 48",
-    "from": "Transit Center Bay 3",
-    "to": "Tanager Dr & Il 48",
-    "stops": 62,
-    "trips": 26
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=decatur%3A%3A1&day=Weekday",
-  "scheduleValidThrough": "2026-12-31",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2026.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Decatur Public Transit System",
+  "route": "11",
+  "name": "11 — Martin Luther King Drive - Meadowlark",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 57,
+    "shown": "every 30–57 min",
+    "meaning": "every 30 min to every 57 min across the card's lines (cardLines gives each line's own figure)",
+    "filter": {
+     "wait": 57,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Transit Center Bay 3",
+        "value": "every 30 min, with one 57 min gap"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Tanager Dr & Il 48",
+        "value": "every 30 min from 6:31 AM"
+       }
+      ],
+      "readAt": "E PERSHING RD AT REGIONS BANK"
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Transit Center Bay 3",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Tanager Dr & Il 48",
+        "value": "every 30 min"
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
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Transit Center Bay 3",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Tanager Dr & Il 48",
+        "value": "every 30 min"
+       }
+      ]
+     }
+    ]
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
+    "shown": "some trips (1), but no regular frequency",
+    "meaning": "All 1 start the morning, in the 5 AM hour; the night's last boarding is at 6:42 PM, so none run in the night",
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
+    "direction": "Southbound",
+    "first": "5:51 AM",
+    "last": "6:42 PM",
+    "breaks": [],
+    "from": "TANAGER DR & IL 48",
+    "lastAtLineStop": {
+     "stop": "N MARTIN LUTHER KING DR & E MCKINLEY AVE",
+     "time": "7:02 PM"
+    }
+   },
+   {
+    "direction": "Northbound",
+    "first": "5:26 AM",
+    "last": "6:15 PM",
+    "breaks": [],
+    "from": "TRANSIT CENTER BAY 3",
+    "lastAtLineStop": {
+     "stop": "E PERSHING RD AT REGIONS BANK",
+     "time": "6:31 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:26 AM",
+   "last": "6:42 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Transit Center Bay 3",
+    "from": "Tanager Dr & Il 48",
+    "to": "Transit Center Bay 3",
+    "stops": 54,
+    "trips": 26
+   },
+   {
+    "direction": "1",
+    "towards": "Tanager Dr & Il 48",
+    "from": "Transit Center Bay 3",
+    "to": "Tanager Dr & Il 48",
+    "stops": 62,
+    "trips": 26
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=decatur%3A%3A1&day=Weekday",
+  "scheduleValidThrough": "2026-12-31",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until December 31, 2026.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-bc-ferries-1

```diff
- {
-  "agency": "BC Ferries",
-  "route": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
-  "name": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
-  "mode": "Ferry",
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
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Skidegate (Graham Island)",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Alliford Bay (Moresby Island)",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 90,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 90,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Skidegate (Graham Island)",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Alliford Bay (Moresby Island)",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 90,
-    "shown": "every 70–90 min",
-    "meaning": "every 70 min on the busiest part of the route, every 90 min on the quietest part",
-    "filter": {
-     "wait": 90,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Skidegate (Graham Island)",
-        "value": "every 70 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Alliford Bay (Moresby Island)",
-        "value": "every 90 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 180,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Skidegate (Graham Island)",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Alliford Bay (Moresby Island)",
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
-    "direction": "Northbound",
-    "first": "7 AM",
-    "last": "10 PM",
-    "breaks": [
-     "1:50 PM–3:50 PM",
-     "5:50 PM–7:20 PM",
-     "10 PM–10:20 PM"
-    ],
-    "from": "Alliford Bay (Moresby Island)",
-    "lastAtLineStop": {
-     "stop": "Skidegate (Graham Island)",
-     "time": "10:20 PM"
-    }
-   },
-   {
-    "direction": "Southbound",
-    "first": "7:30 AM",
-    "last": "10:30 PM",
-    "breaks": [
-     "9:50 AM–11:20 AM",
-     "2:20 PM–4:20 PM",
-     "10:30 PM–10:50 PM"
-    ],
-    "from": "Skidegate (Graham Island) Ferry Terminal",
-    "lastAtLineStop": {
-     "stop": "Alliford Bay (Moresby Island)",
-     "time": "10:50 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "7 AM",
-   "last": "10:30 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Skidegate (Graham Island)",
-    "from": "Alliford Bay (Moresby Island)",
-    "to": "Skidegate (Graham Island)",
-    "stops": 2,
-    "trips": 12
-   },
-   {
-    "direction": "1",
-    "towards": "Alliford Bay (Moresby Island)",
-    "from": "Skidegate (Graham Island) Ferry Terminal",
-    "to": "Alliford Bay (Moresby Island)",
-    "stops": 2,
-    "trips": 12
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=bc-ferries%3A%3A12442&day=Weekday",
-  "scheduleValidThrough": "2027-05-06",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 6, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "BC Ferries",
+  "route": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+  "name": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+  "mode": "Ferry",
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
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Skidegate (Graham Island)",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Alliford Bay (Moresby Island)",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 90,
+    "shown": "Irregular",
+    "filter": {
+     "wait": 90,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Skidegate (Graham Island)",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Alliford Bay (Moresby Island)",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 90,
+    "shown": "every 70–90 min",
+    "meaning": "every 70 min one way (the card's \"to Skidegate (Graham Island)\" line), every 90 min the other way (the card's \"to Alliford Bay (Moresby Island)\" line): the range is between the two directions, not parts of the route",
+    "filter": {
+     "wait": 90,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Skidegate (Graham Island)",
+        "value": "every 70 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Alliford Bay (Moresby Island)",
+        "value": "every 90 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": 180,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Skidegate (Graham Island)",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Alliford Bay (Moresby Island)",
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
+    "direction": "Northbound",
+    "first": "7 AM",
+    "last": "10 PM",
+    "breaks": [
+     "1:50 PM–3:50 PM",
+     "5:50 PM–7:20 PM",
+     "10 PM–10:20 PM"
+    ],
+    "from": "Alliford Bay (Moresby Island)",
+    "lastAtLineStop": {
+     "stop": "Skidegate (Graham Island)",
+     "time": "10:20 PM"
+    }
+   },
+   {
+    "direction": "Southbound",
+    "first": "7:30 AM",
+    "last": "10:30 PM",
+    "breaks": [
+     "9:50 AM–11:20 AM",
+     "2:20 PM–4:20 PM",
+     "10:30 PM–10:50 PM"
+    ],
+    "from": "Skidegate (Graham Island) Ferry Terminal",
+    "lastAtLineStop": {
+     "stop": "Alliford Bay (Moresby Island)",
+     "time": "10:50 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "7 AM",
+   "last": "10:30 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Skidegate (Graham Island)",
+    "from": "Alliford Bay (Moresby Island)",
+    "to": "Skidegate (Graham Island)",
+    "stops": 2,
+    "trips": 12
+   },
+   {
+    "direction": "1",
+    "towards": "Alliford Bay (Moresby Island)",
+    "from": "Skidegate (Graham Island) Ferry Terminal",
+    "to": "Alliford Bay (Moresby Island)",
+    "stops": 2,
+    "trips": 12
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=bc-ferries%3A%3A12442&day=Weekday",
+  "scheduleValidThrough": "2027-05-06",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 6, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-bc-ferries-2

```diff
- {
-  "agency": "BC Ferries",
-  "route": "Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
-  "name": "Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
-  "mode": "Ferry",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 75,
-    "shown": "every 75 min",
-    "filter": {
-     "wait": 75,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Bowen Island (Snug Cove)",
-        "value": "every 75 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Horseshoe Bay (Vancouver)",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 85,
-    "shown": "every 80–85 min",
-    "meaning": "every 80 min on the busiest part of the route, every 85 min on the quietest part",
-    "filter": {
-     "wait": 85,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Horseshoe Bay (Vancouver)",
-        "value": "every 80 min"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Bowen Island (Snug Cove)",
-        "value": "every 85 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 85,
-    "shown": "every 85 min",
-    "filter": {
-     "wait": 85,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Bowen Island (Snug Cove)",
-        "value": "every 85 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Horseshoe Bay (Vancouver)",
-        "value": "every 85 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 70,
-    "shown": "every 70 min",
-    "filter": {
-     "wait": 70,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Horseshoe Bay (Vancouver)",
-        "value": "every 70 min"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Bowen Island (Snug Cove)",
-        "value": "every 70 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": null,
-    "shown": "some trips (2), but no regular frequency",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": null,
-    "shown": "some trips (1), but no regular frequency",
-    "meaning": "All 1 start the morning, in the 5 AM hour; the night's last boarding is at 11:30 PM, so none run in the night",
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
-    "direction": "Eastbound",
-    "first": "5:15 AM",
-    "last": "11:30 PM",
-    "breaks": [
-     "7:50 AM–9:05 AM",
-     "12:55 PM–2:15 PM",
-     "3:35 PM–5 PM"
-    ],
-    "from": "Bowen Island (Snug Cove) Ferry Terminal",
-    "lastAtLineStop": {
-     "stop": "Horseshoe Bay (Vancouver)",
-     "time": "11:50 PM"
-    }
-   },
-   {
-    "direction": "Westbound",
-    "first": "5:45 AM",
-    "last": "11 PM",
-    "breaks": [
-     "10:55 AM–12:15 PM",
-     "2:55 PM–4:15 PM",
-     "6:55 PM–8:10 PM"
-    ],
-    "from": "Horseshoe Bay (Vancouver) Ferry Terminal",
-    "lastAtLineStop": {
-     "stop": "Bowen Island (Snug Cove)",
-     "time": "11:20 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:15 AM",
-   "last": "11:30 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Horseshoe Bay (Vancouver)",
-    "from": "Bowen Island (Snug Cove) Ferry Terminal",
-    "to": "Horseshoe Bay (Vancouver)",
-    "stops": 2,
-    "trips": 16
-   },
-   {
-    "direction": "1",
-    "towards": "Bowen Island (Snug Cove)",
-    "from": "Horseshoe Bay (Vancouver) Ferry Terminal",
-    "to": "Bowen Island (Snug Cove) Ferry Terminal",
-    "stops": 2,
-    "trips": 15
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=bc-ferries%3A%3A12400&day=Weekday",
-  "scheduleValidThrough": "2027-05-06",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 6, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "BC Ferries",
+  "route": "Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
+  "name": "Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
+  "mode": "Ferry",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 75,
+    "shown": "every 75 min",
+    "filter": {
+     "wait": 75,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Bowen Island (Snug Cove)",
+        "value": "every 75 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Horseshoe Bay (Vancouver)",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 85,
+    "shown": "every 80–85 min",
+    "meaning": "every 80 min one way (the card's \"to Horseshoe Bay (Vancouver)\" line), every 85 min the other way (the card's \"to Bowen Island (Snug Cove)\" line): the range is between the two directions, not parts of the route",
+    "filter": {
+     "wait": 85,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Horseshoe Bay (Vancouver)",
+        "value": "every 80 min"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Bowen Island (Snug Cove)",
+        "value": "every 85 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 85,
+    "shown": "every 85 min",
+    "filter": {
+     "wait": 85,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Bowen Island (Snug Cove)",
+        "value": "every 85 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Horseshoe Bay (Vancouver)",
+        "value": "every 85 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 70,
+    "shown": "every 70 min",
+    "filter": {
+     "wait": 70,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Horseshoe Bay (Vancouver)",
+        "value": "every 70 min"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Bowen Island (Snug Cove)",
+        "value": "every 70 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": null,
+    "shown": "some trips (2), but no regular frequency",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "some trips (1), but no regular frequency",
+    "meaning": "All 1 start the morning, in the 5 AM hour; the night's last boarding is at 11:30 PM, so none run in the night",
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
+    "direction": "Eastbound",
+    "first": "5:15 AM",
+    "last": "11:30 PM",
+    "breaks": [
+     "7:50 AM–9:05 AM",
+     "12:55 PM–2:15 PM",
+     "3:35 PM–5 PM"
+    ],
+    "from": "Bowen Island (Snug Cove) Ferry Terminal",
+    "lastAtLineStop": {
+     "stop": "Horseshoe Bay (Vancouver)",
+     "time": "11:50 PM"
+    }
+   },
+   {
+    "direction": "Westbound",
+    "first": "5:45 AM",
+    "last": "11 PM",
+    "breaks": [
+     "10:55 AM–12:15 PM",
+     "2:55 PM–4:15 PM",
+     "6:55 PM–8:10 PM"
+    ],
+    "from": "Horseshoe Bay (Vancouver) Ferry Terminal",
+    "lastAtLineStop": {
+     "stop": "Bowen Island (Snug Cove)",
+     "time": "11:20 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:15 AM",
+   "last": "11:30 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Horseshoe Bay (Vancouver)",
+    "from": "Bowen Island (Snug Cove) Ferry Terminal",
+    "to": "Horseshoe Bay (Vancouver)",
+    "stops": 2,
+    "trips": 16
+   },
+   {
+    "direction": "1",
+    "towards": "Bowen Island (Snug Cove)",
+    "from": "Horseshoe Bay (Vancouver) Ferry Terminal",
+    "to": "Bowen Island (Snug Cove) Ferry Terminal",
+    "stops": 2,
+    "trips": 15
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=bc-ferries%3A%3A12400&day=Weekday",
+  "scheduleValidThrough": "2027-05-06",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 6, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-bc-ferries-1-sun

```diff
- {
-  "agency": "BC Ferries",
-  "route": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
-  "name": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
-  "mode": "Ferry",
-  "day": "Sunday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Skidegate (Graham Island)",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Alliford Bay (Moresby Island)",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 90,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 90,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Skidegate (Graham Island)",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Alliford Bay (Moresby Island)",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 90,
-    "shown": "every 70–90 min",
-    "meaning": "every 70 min on the busiest part of the route, every 90 min on the quietest part",
-    "filter": {
-     "wait": 90,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Skidegate (Graham Island)",
-        "value": "every 70 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Alliford Bay (Moresby Island)",
-        "value": "every 90 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 180,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Skidegate (Graham Island)",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Alliford Bay (Moresby Island)",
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
-    "direction": "Northbound",
-    "first": "7 AM",
-    "last": "10 PM",
-    "breaks": [
-     "1:50 PM–3:50 PM",
-     "5:50 PM–7:20 PM",
-     "10 PM–10:20 PM"
-    ],
-    "from": "Alliford Bay (Moresby Island)",
-    "lastAtLineStop": {
-     "stop": "Skidegate (Graham Island)",
-     "time": "10:20 PM"
-    }
-   },
-   {
-    "direction": "Southbound",
-    "first": "7:30 AM",
-    "last": "10:30 PM",
-    "breaks": [
-     "9:50 AM–11:20 AM",
-     "2:20 PM–4:20 PM",
-     "10:30 PM–10:50 PM"
-    ],
-    "from": "Skidegate (Graham Island) Ferry Terminal",
-    "lastAtLineStop": {
-     "stop": "Alliford Bay (Moresby Island)",
-     "time": "10:50 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "7 AM",
-   "last": "10:30 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Skidegate (Graham Island)",
-    "from": "Alliford Bay (Moresby Island)",
-    "to": "Skidegate (Graham Island)",
-    "stops": 2,
-    "trips": 12
-   },
-   {
-    "direction": "1",
-    "towards": "Alliford Bay (Moresby Island)",
-    "from": "Skidegate (Graham Island) Ferry Terminal",
-    "to": "Alliford Bay (Moresby Island)",
-    "stops": 2,
-    "trips": 12
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=bc-ferries%3A%3A12442&day=Sunday",
-  "scheduleValidThrough": "2027-05-06",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 6, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "BC Ferries",
+  "route": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+  "name": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+  "mode": "Ferry",
+  "day": "Sunday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Skidegate (Graham Island)",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Alliford Bay (Moresby Island)",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 90,
+    "shown": "Irregular",
+    "filter": {
+     "wait": 90,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Skidegate (Graham Island)",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Alliford Bay (Moresby Island)",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 90,
+    "shown": "every 70–90 min",
+    "meaning": "every 70 min one way (the card's \"to Skidegate (Graham Island)\" line), every 90 min the other way (the card's \"to Alliford Bay (Moresby Island)\" line): the range is between the two directions, not parts of the route",
+    "filter": {
+     "wait": 90,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Skidegate (Graham Island)",
+        "value": "every 70 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Alliford Bay (Moresby Island)",
+        "value": "every 90 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": 180,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Skidegate (Graham Island)",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Alliford Bay (Moresby Island)",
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
+    "direction": "Northbound",
+    "first": "7 AM",
+    "last": "10 PM",
+    "breaks": [
+     "1:50 PM–3:50 PM",
+     "5:50 PM–7:20 PM",
+     "10 PM–10:20 PM"
+    ],
+    "from": "Alliford Bay (Moresby Island)",
+    "lastAtLineStop": {
+     "stop": "Skidegate (Graham Island)",
+     "time": "10:20 PM"
+    }
+   },
+   {
+    "direction": "Southbound",
+    "first": "7:30 AM",
+    "last": "10:30 PM",
+    "breaks": [
+     "9:50 AM–11:20 AM",
+     "2:20 PM–4:20 PM",
+     "10:30 PM–10:50 PM"
+    ],
+    "from": "Skidegate (Graham Island) Ferry Terminal",
+    "lastAtLineStop": {
+     "stop": "Alliford Bay (Moresby Island)",
+     "time": "10:50 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "7 AM",
+   "last": "10:30 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Skidegate (Graham Island)",
+    "from": "Alliford Bay (Moresby Island)",
+    "to": "Skidegate (Graham Island)",
+    "stops": 2,
+    "trips": 12
+   },
+   {
+    "direction": "1",
+    "towards": "Alliford Bay (Moresby Island)",
+    "from": "Skidegate (Graham Island) Ferry Terminal",
+    "to": "Alliford Bay (Moresby Island)",
+    "stops": 2,
+    "trips": 12
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=bc-ferries%3A%3A12442&day=Sunday",
+  "scheduleValidThrough": "2027-05-06",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 6, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-staten-island-ferry-1

```diff
- {
-  "agency": "Staten Island Ferry",
-  "route": "Staten Island Ferry",
-  "name": "Staten Island Ferry",
-  "mode": "Ferry",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 18,
-    "shown": "every 18 min",
-    "filter": {
-     "wait": 18,
-     "keptAt": 20
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Whitehall Ferry Terminal",
-        "value": "every 15 min"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to St. George Ferry Terminal",
-        "value": "every 18 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 30,
-    "shown": "every 15 min until 9:55 AM, then every 30 min",
-    "filter": {
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to St. George Ferry Terminal",
-        "value": "every 15 min until 9:55 AM, then every 30 min"
-       }
-      ],
-      "readAt": "St. George Ferry Terminal"
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Whitehall Ferry Terminal",
-        "value": "every 30 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 30,
-    "shown": "every 20–30 min",
-    "meaning": "every 20 min on the busiest part of the route, every 30 min on the quietest part",
-    "filter": {
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to St. George Ferry Terminal",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Whitehall Ferry Terminal",
-        "value": "every 20 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to St. George Ferry Terminal",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Whitehall Ferry Terminal",
-        "value": "every 30 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to St. George Ferry Terminal",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Whitehall Ferry Terminal",
-        "value": "every 30 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to St. George Ferry Terminal",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Whitehall Ferry Terminal",
-        "value": "every 30 min"
-       }
-      ]
-     }
-    ]
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
-  "runsAllNight": true,
-  "service": {
-   "first": null,
-   "last": null,
-   "runsAllNight": "Runs all night: every 30 min overnight (2–6 AM)",
-   "runs24Hours": "Runs 24 hours, 7 days a week",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "St. George Ferry Terminal",
-    "from": "Whitehall Ferry Terminal",
-    "to": "St. George Ferry Terminal",
-    "stops": 2,
-    "trips": 59
-   },
-   {
-    "direction": "1",
-    "towards": "Whitehall Ferry Terminal",
-    "from": "St. George Ferry Terminal",
-    "to": "Whitehall Ferry Terminal",
-    "stops": 2,
-    "trips": 58
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=staten-island-ferry%3A%3ASIF&day=Weekday",
-  "scheduleValidThrough": "2028-01-30",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 30, 2028.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[This application may contain and/or utilize information which was originally compiled by the New York City Department of Transportation (NYC DOT) for governmental purposes; the information may subsequently been modified by entity/entities other than NYC DOT. NYC DOT and the City of New York make no representation as to the accuracy or usefulness of the information provided by this application or the information's suitability for any purpose and disclaim any liability for omissions or errors that may be contained therein. The public is advised to observe posted signage for compliance with applicable laws and regulations.](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Staten Island Ferry",
+  "route": "Staten Island Ferry",
+  "name": "Staten Island Ferry",
+  "mode": "Ferry",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 18,
+    "shown": "every 18 min",
+    "filter": {
+     "wait": 18,
+     "keptAt": 20
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Whitehall Ferry Terminal",
+        "value": "every 15 min"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to St. George Ferry Terminal",
+        "value": "every 18 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 30,
+    "shown": "every 15 min until 9:55 AM, then every 30 min",
+    "filter": {
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to St. George Ferry Terminal",
+        "value": "every 15 min until 9:55 AM, then every 30 min"
+       }
+      ],
+      "readAt": "St. George Ferry Terminal"
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Whitehall Ferry Terminal",
+        "value": "every 30 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 30,
+    "shown": "every 20–30 min",
+    "meaning": "every 20 min one way (the card's \"to Whitehall Ferry Terminal\" line), every 30 min the other way (the card's \"to St. George Ferry Terminal\" line): the range is between the two directions, not parts of the route",
+    "filter": {
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to St. George Ferry Terminal",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Whitehall Ferry Terminal",
+        "value": "every 20 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to St. George Ferry Terminal",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Whitehall Ferry Terminal",
+        "value": "every 30 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to St. George Ferry Terminal",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Whitehall Ferry Terminal",
+        "value": "every 30 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to St. George Ferry Terminal",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Whitehall Ferry Terminal",
+        "value": "every 30 min"
+       }
+      ]
+     }
+    ]
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (trips in the same minute count as one): say it is read at that stop. A combined figure holds only between the named stops, and for departures from those stops. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "runsAllNight": true,
+  "service": {
+   "first": null,
+   "last": null,
+   "runsAllNight": "Runs all night: every 30 min overnight (2–6 AM)",
+   "runs24Hours": "Runs 24 hours, 7 days a week",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "St. George Ferry Terminal",
+    "from": "Whitehall Ferry Terminal",
+    "to": "St. George Ferry Terminal",
+    "stops": 2,
+    "trips": 59
+   },
+   {
+    "direction": "1",
+    "towards": "Whitehall Ferry Terminal",
+    "from": "St. George Ferry Terminal",
+    "to": "Whitehall Ferry Terminal",
+    "stops": 2,
+    "trips": 58
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=staten-island-ferry%3A%3ASIF&day=Weekday",
+  "scheduleValidThrough": "2028-01-30",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 30, 2028.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[This application may contain and/or utilize information which was originally compiled by the New York City Department of Transportation (NYC DOT) for governmental purposes; the information may subsequently been modified by entity/entities other than NYC DOT. NYC DOT and the City of New York make no representation as to the accuracy or usefulness of the information provided by this application or the information's suitability for any purpose and disclaim any liability for omissions or errors that may be contained therein. The public is advised to observe posted signage for compliance with applicable laws and regulations.](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## route-unioncity-1

```diff
- {
-  "agency": "Union City Transit",
-  "route": "1",
-  "name": "1 — Delores",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 37,
-    "shown": "every 20–37 min",
-    "meaning": "every 20 min on the busiest part of the route, every 37 min on the quietest part",
-    "filter": {
-     "wait": 37,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Dyer St & Union City Bl",
-        "value": "every 20 min, with one 37 min gap"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Union City BART Stop 1",
-        "value": "every 20 min from 6:41 AM"
-       }
-      ],
-      "readAt": "Alvarado-Niles & Almaden Bl"
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 40,
-    "shown": "every 40 min",
-    "filter": {
-     "wait": 40,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Dyer St & Union City Bl",
-        "value": "every 40 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Union City BART Stop 1",
-        "value": "every 40 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 20,
-    "shown": "every 20 min from 3:31 PM",
-    "filter": {
-     "wait": 20,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Dyer St & Union City Bl",
-        "value": "every 20 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Union City BART Stop 1",
-        "value": "every 20 min from 3:31 PM"
-       }
-      ],
-      "readAt": "Alvarado-Niles & Almaden Bl"
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 40,
-    "shown": "every 40 min",
-    "filter": {
-     "wait": 40,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Dyer St & Union City Bl",
-        "value": "every 40 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Union City BART Stop 1",
-        "value": "every 40 min"
-       }
-      ]
-     }
-    ]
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
-    "shown": "some trips (2), but no regular frequency",
-    "meaning": "All 2 start the morning, in the 5 AM hour; the night's last boarding is at 10:20 PM, so none run in the night",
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
-    "direction": "Westbound",
-    "first": "5:02 AM",
-    "last": "9:52 PM",
-    "breaks": [],
-    "from": "Union City BART Stop 1",
-    "lastAtLineStop": {
-     "stop": "Dyer St & Cabello St",
-     "time": "10:08 PM"
-    }
-   },
-   {
-    "direction": "Eastbound",
-    "first": "5:30 AM",
-    "last": "10:20 PM",
-    "breaks": [],
-    "from": "Dyer St & Union City Bl",
-    "lastAtLineStop": {
-     "stop": "Alvarado-Niles & Almaden Bl",
-     "time": "10:31 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:02 AM",
-   "last": "10:20 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Dyer St & Union City Bl",
-    "from": "Union City BART Stop 1",
-    "to": "Dyer St & Union City Bl",
-    "stops": 36,
-    "trips": 35
-   },
-   {
-    "direction": "1",
-    "towards": "Union City BART Stop 1",
-    "from": "Dyer St & Union City Bl",
-    "to": "Union City BART Stop 1",
-    "stops": 23,
-    "trips": 35
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=unioncity%3A%3A9ad5cf44-8841-4d38-89f3-5a8c8ffbae4b&day=Weekday",
-  "scheduleValidThrough": "2027-08-16",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until August 16, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Union City Transit",
+  "route": "1",
+  "name": "1 — Delores",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 37,
+    "shown": "every 20–37 min",
+    "meaning": "every 20 min to every 37 min across the card's lines (cardLines gives each line's own figure)",
+    "filter": {
+     "wait": 37,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Dyer St & Union City Bl",
+        "value": "every 20 min, with one 37 min gap"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Union City BART Stop 1",
+        "value": "every 20 min from 6:41 AM"
+       }
+      ],
+      "readAt": "Alvarado-Niles & Almaden Bl"
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 40,
+    "shown": "every 40 min",
+    "filter": {
+     "wait": 40,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Dyer St & Union City Bl",
+        "value": "every 40 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Union City BART Stop 1",
+        "value": "every 40 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 20,
+    "shown": "every 20 min from 3:31 PM",
+    "filter": {
+     "wait": 20,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Dyer St & Union City Bl",
+        "value": "every 20 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Union City BART Stop 1",
+        "value": "every 20 min from 3:31 PM"
+       }
+      ],
+      "readAt": "Alvarado-Niles & Almaden Bl"
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 40,
+    "shown": "every 40 min",
+    "filter": {
+     "wait": 40,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Dyer St & Union City Bl",
+        "value": "every 40 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Union City BART Stop 1",
+        "value": "every 40 min"
+       }
+      ]
+     }
+    ]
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
+    "shown": "some trips (2), but no regular frequency",
+    "meaning": "All 2 start the morning, in the 5 AM hour; the night's last boarding is at 10:20 PM, so none run in the night",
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
+    "direction": "Westbound",
+    "first": "5:02 AM",
+    "last": "9:52 PM",
+    "breaks": [],
+    "from": "Union City BART Stop 1",
+    "lastAtLineStop": {
+     "stop": "Dyer St & Cabello St",
+     "time": "10:08 PM"
+    }
+   },
+   {
+    "direction": "Eastbound",
+    "first": "5:30 AM",
+    "last": "10:20 PM",
+    "breaks": [],
+    "from": "Dyer St & Union City Bl",
+    "lastAtLineStop": {
+     "stop": "Alvarado-Niles & Almaden Bl",
+     "time": "10:31 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:02 AM",
+   "last": "10:20 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Dyer St & Union City Bl",
+    "from": "Union City BART Stop 1",
+    "to": "Dyer St & Union City Bl",
+    "stops": 36,
+    "trips": 35
+   },
+   {
+    "direction": "1",
+    "towards": "Union City BART Stop 1",
+    "from": "Dyer St & Union City Bl",
+    "to": "Union City BART Stop 1",
+    "stops": 23,
+    "trips": 35
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=unioncity%3A%3A9ad5cf44-8841-4d38-89f3-5a8c8ffbae4b&day=Weekday",
+  "scheduleValidThrough": "2027-08-16",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until August 16, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-unioncity-2

```diff
- {
-  "agency": "Union City Transit",
-  "route": "2",
-  "name": "2 — Whipple",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 20,
-    "shown": "every 20 min",
-    "filter": {
-     "wait": 20,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 20 min"
-       },
-       {
-        "label": "to Calaveras Landing Shopping Center",
-        "value": "every 20 min, with one 34 min gap"
-       },
-       {
-        "label": "to Union City Bl & Whipple Rd",
-        "value": "every 20 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 21 min from 6:42 AM"
-       },
-       {
-        "label": "to Union City BART Stop 2",
-        "value": "every 20 min"
-       }
-      ],
-      "readAt": "Whipple Rd & Railroad Ave"
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 40,
-    "shown": "every 40 min",
-    "filter": {
-     "wait": 40,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Calaveras Landing Shopping Center",
-        "value": "every 40 min"
-       },
-       {
-        "label": "to Union City Bl & Whipple Rd",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Union City BART Stop 2",
-        "value": "every 40 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 20,
-    "shown": "every 20 min",
-    "filter": {
-     "wait": 20,
-     "keptAt": 20
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Calaveras Landing Shopping Center",
-        "value": "every 20 min"
-       },
-       {
-        "label": "to Union City Bl & Whipple Rd",
-        "value": "every 20 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 20 min"
-       },
-       {
-        "label": "to Union City BART Stop 2",
-        "value": "every 20 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 40,
-    "shown": "every 20–40 min",
-    "meaning": "every 20 min on the busiest part of the route, every 40 min on the quietest part",
-    "filter": {
-     "wait": 40,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Shared stretch",
-        "value": "every 33 min"
-       },
-       {
-        "label": "to Union City BART Stop 2",
-        "value": "every 20 min until 7:40 PM"
-       }
-      ],
-      "readAt": "Whipple Rd & Railroad Ave"
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Calaveras Landing Shopping Center",
-        "value": "every 40 min"
-       },
-       {
-        "label": "to Union City Bl & Whipple Rd",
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
-    "shown": "some trips (2), but no regular frequency",
-    "meaning": "All 2 start the morning, in the 5 AM hour; the night's last boarding is at 10:10 PM, so none run in the night",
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
-    "direction": "Westbound",
-    "first": "5:01 AM",
-    "last": "9:52 PM",
-    "breaks": [],
-    "from": "Union City BART Stop 2",
-    "lastAtLineStop": {
-     "stop": "Whipple Rd & Barnard White",
-     "time": "10 PM"
-    }
-   },
-   {
-    "direction": "Eastbound",
-    "first": "5:26 AM",
-    "last": "10:10 PM",
-    "breaks": [],
-    "from": "Union City Bl & Whipple Rd",
-    "lastAtLineStop": {
-     "stop": "Whipple Rd & Railroad Ave",
-     "time": "10:19 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:01 AM",
-   "last": "10:10 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Union City Bl & Whipple Rd",
-    "from": "Union City BART Stop 2",
-    "to": "Union City Bl & Whipple Rd",
-    "stops": 22,
-    "trips": 23
-   },
-   {
-    "direction": "0",
-    "towards": "Calaveras Landing Shopping Center",
-    "from": "Union City BART Stop 2",
-    "to": "Calaveras Landing Shopping Center",
-    "stops": 17,
-    "trips": 13
-   },
-   {
-    "direction": "1",
-    "towards": "Union City BART Stop 2",
-    "from": "Union City Bl & Whipple Rd",
-    "to": "Union City BART Stop 2",
-    "stops": 24,
-    "trips": 36
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=unioncity%3A%3Af674637a-c4ef-43d3-a881-d11adf6b157d&day=Weekday",
-  "scheduleValidThrough": "2027-08-16",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until August 16, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Union City Transit",
+  "route": "2",
+  "name": "2 — Whipple",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 20,
+    "shown": "every 20 min",
+    "filter": {
+     "wait": 20,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 20 min"
+       },
+       {
+        "label": "to Calaveras Landing Shopping Center",
+        "value": "every 20 min, with one 34 min gap"
+       },
+       {
+        "label": "to Union City Bl & Whipple Rd",
+        "value": "every 20 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 21 min from 6:42 AM"
+       },
+       {
+        "label": "to Union City BART Stop 2",
+        "value": "every 20 min"
+       }
+      ],
+      "readAt": "Whipple Rd & Railroad Ave"
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 40,
+    "shown": "every 40 min",
+    "filter": {
+     "wait": 40,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Calaveras Landing Shopping Center",
+        "value": "every 40 min"
+       },
+       {
+        "label": "to Union City Bl & Whipple Rd",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Union City BART Stop 2",
+        "value": "every 40 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 20,
+    "shown": "every 20 min",
+    "filter": {
+     "wait": 20,
+     "keptAt": 20
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Calaveras Landing Shopping Center",
+        "value": "every 20 min"
+       },
+       {
+        "label": "to Union City Bl & Whipple Rd",
+        "value": "every 20 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 20 min"
+       },
+       {
+        "label": "to Union City BART Stop 2",
+        "value": "every 20 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 40,
+    "shown": "every 20–40 min",
+    "meaning": "every 20 min one way (the card's \"to Union City BART Stop 2\" line), every 40 min the other way (the card's \"to Calaveras Landing Shopping Center\" line): the range is between the two directions, not parts of the route",
+    "filter": {
+     "wait": 40,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Shared stretch",
+        "value": "every 33 min"
+       },
+       {
+        "label": "to Union City BART Stop 2",
+        "value": "every 20 min until 7:40 PM"
+       }
+      ],
+      "readAt": "Whipple Rd & Railroad Ave"
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Calaveras Landing Shopping Center",
+        "value": "every 40 min"
+       },
+       {
+        "label": "to Union City Bl & Whipple Rd",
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
+    "shown": "some trips (2), but no regular frequency",
+    "meaning": "All 2 start the morning, in the 5 AM hour; the night's last boarding is at 10:10 PM, so none run in the night",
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
+    "direction": "Westbound",
+    "first": "5:01 AM",
+    "last": "9:52 PM",
+    "breaks": [],
+    "from": "Union City BART Stop 2",
+    "lastAtLineStop": {
+     "stop": "Whipple Rd & Barnard White",
+     "time": "10 PM"
+    }
+   },
+   {
+    "direction": "Eastbound",
+    "first": "5:26 AM",
+    "last": "10:10 PM",
+    "breaks": [],
+    "from": "Union City Bl & Whipple Rd",
+    "lastAtLineStop": {
+     "stop": "Whipple Rd & Railroad Ave",
+     "time": "10:19 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for the last trip from one stop, use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:01 AM",
+   "last": "10:10 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Union City Bl & Whipple Rd",
+    "from": "Union City BART Stop 2",
+    "to": "Union City Bl & Whipple Rd",
+    "stops": 22,
+    "trips": 23
+   },
+   {
+    "direction": "0",
+    "towards": "Calaveras Landing Shopping Center",
+    "from": "Union City BART Stop 2",
+    "to": "Calaveras Landing Shopping Center",
+    "stops": 17,
+    "trips": 13
+   },
+   {
+    "direction": "1",
+    "towards": "Union City BART Stop 2",
+    "from": "Union City Bl & Whipple Rd",
+    "to": "Union City BART Stop 2",
+    "stops": 24,
+    "trips": 36
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=unioncity%3A%3Af674637a-c4ef-43d3-a881-d11adf6b157d&day=Weekday",
+  "scheduleValidThrough": "2027-08-16",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until August 16, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```
