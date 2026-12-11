# MCP gate: answers changed by this update

Snapshot release-mxg3fst5. 6 changed, 0 new, 0 gone. Read each before merging (CIV-3199).

## route-mbta-1-sat

```diff
- {
-  "agency": "Massachusetts Bay Transportation Authority",
-  "route": "1",
-  "name": "1 — Harvard Square - Nubian Station",
-  "mode": "Bus",
-  "day": "Saturday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-      ]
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
-  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. A rider on this street can use them too; combined_frequency between two stops counts them together.",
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
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+    "meaning": "every 15 min on the busiest part of the route, every 30 min on the quietest part",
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
+      ]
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. A rider on this street can use them too; combined_frequency between two stops counts them together.",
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
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-      ]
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
-  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. A rider on this street can use them too; combined_frequency between two stops counts them together.",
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
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+    "meaning": "every 15 min on the busiest part of the route, every 30 min on the quietest part",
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
+      ]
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. A rider on this street can use them too; combined_frequency between two stops counts them together.",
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
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-      ]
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
-      ]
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+    "meaning": "every 5 min on the busiest part of the route, every 10 min on the quietest part",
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
+    "meaning": "every 5 min on the busiest part of the route, every 10 min on the quietest part",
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
+      ]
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
+      ]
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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

## route-mbta-1

```diff
- {
-  "agency": "Massachusetts Bay Transportation Authority",
-  "route": "1",
-  "name": "1 — Harvard Square - Nubian Station",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 12,
-    "shown": "every 12 min",
-    "filter": {
-     "wait": 12,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 12 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 12 min"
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
-    "waitMinutes": 15,
-    "shown": "every 15 min",
-    "filter": {
-     "wait": 15,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 14 min"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 15 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": 14,
-    "shown": "every 14 min",
-    "filter": {
-     "wait": 14,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 14 min until 1:23 AM"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 14 min until 1:34 AM"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Overnight",
-    "hours": "2–6 AM",
-    "waitMinutes": null,
-    "shown": "some trips (6), but no regular frequency",
-    "meaning": "All 6 start the morning, in the 5 AM hour; the night's last boarding is at 1:20 AM (after midnight), so none run in the night",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
-  "directionSpans": [
-   {
-    "direction": "Northbound",
-    "first": "during the 5 AM hour",
-    "last": "1:11 AM (after midnight)",
-    "breaks": [],
-    "from": "Nubian",
-    "lastAtLineStop": {
-     "stop": "Massachusetts Ave @ Newbury St",
-     "time": "1:23 AM (after midnight)"
-    }
-   },
-   {
-    "direction": "Southbound",
-    "first": "5:06 AM",
-    "last": "1:20 AM (after midnight)",
-    "breaks": [],
-    "from": "Massachusetts Ave opp Holyoke St",
-    "lastAtLineStop": {
-     "stop": "Massachusetts Ave opp Christian Science Ctr",
-     "time": "1:34 AM (after midnight)"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "during the 5 AM hour",
-   "last": "1:20 AM (after midnight)",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Harvard",
-    "from": "Nubian",
-    "to": "Massachusetts Ave opp Holyoke St",
-    "stops": 24,
-    "trips": 110
-   },
-   {
-    "direction": "1",
-    "towards": "Nubian",
-    "from": "Massachusetts Ave opp Holyoke St",
-    "to": "Nubian",
-    "stops": 24,
-    "trips": 105
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "sameNameRoutes": [
-   {
-    "route": "66",
-    "mode": "Bus",
-    "service": {
-     "first": "during the 5 AM hour",
-     "last": "1:02 AM (after midnight)",
-     "breaks": []
-    }
-   }
-  ],
-  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. A rider on this street can use them too; combined_frequency between two stops counts them together.",
-  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3A1&day=Weekday",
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
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 12,
+    "shown": "every 12 min",
+    "filter": {
+     "wait": 12,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 12 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 12 min"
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
+    "waitMinutes": 15,
+    "shown": "every 15 min",
+    "filter": {
+     "wait": 15,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 14 min"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 15 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": 14,
+    "shown": "every 14 min",
+    "filter": {
+     "wait": 14,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 14 min until 1:23 AM"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 14 min until 1:34 AM"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "some trips (6), but no regular frequency",
+    "meaning": "All 6 start the morning, in the 5 AM hour; the night's last boarding is at 1:20 AM (after midnight), so none run in the night",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
+  "directionSpans": [
+   {
+    "direction": "Northbound",
+    "first": "during the 5 AM hour",
+    "last": "1:11 AM (after midnight)",
+    "breaks": [],
+    "from": "Nubian",
+    "lastAtLineStop": {
+     "stop": "Massachusetts Ave @ Newbury St",
+     "time": "1:23 AM (after midnight)"
+    }
+   },
+   {
+    "direction": "Southbound",
+    "first": "5:06 AM",
+    "last": "1:20 AM (after midnight)",
+    "breaks": [],
+    "from": "Massachusetts Ave opp Holyoke St",
+    "lastAtLineStop": {
+     "stop": "Massachusetts Ave opp Christian Science Ctr",
+     "time": "1:34 AM (after midnight)"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "during the 5 AM hour",
+   "last": "1:20 AM (after midnight)",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Harvard",
+    "from": "Nubian",
+    "to": "Massachusetts Ave opp Holyoke St",
+    "stops": 24,
+    "trips": 110
+   },
+   {
+    "direction": "1",
+    "towards": "Nubian",
+    "from": "Massachusetts Ave opp Holyoke St",
+    "to": "Nubian",
+    "stops": 24,
+    "trips": 105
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
+     "last": "1:02 AM (after midnight)",
+     "breaks": []
+    }
+   }
+  ],
+  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. A rider on this street can use them too; combined_frequency between two stops counts them together.",
+  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3A1&day=Weekday",
+  "scheduleValidThrough": "2026-12-12",
+  "source": "Atlas's published schedule data for this agency.",
+  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
+  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## route-mbta-2

```diff
- {
-  "agency": "Massachusetts Bay Transportation Authority",
-  "route": "4",
-  "name": "4 — North Station - Design Center",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 21,
-    "shown": "every 21 min from 6:53 AM",
-    "filter": {
-     "wait": 21,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to North Station via South Station",
-        "value": "every 20 min"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Design Center",
-        "value": "every 21 min from 6:53 AM"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": null,
-    "shown": "some trips (4), but no regular frequency",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": null,
-    "shown": "some trips (14), but no regular frequency",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Design Center via South Station",
-        "value": "every 29 min from 4:18 PM"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": null,
-    "shown": "some trips (2), but no regular frequency",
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
-  "directionSpans": [
-   {
-    "direction": "Westbound",
-    "first": "6:21 AM",
-    "last": "6:25 PM",
-    "breaks": [
-     "9:11 AM–3:19 PM"
-    ],
-    "from": "Drydock Ave @ Design Center Place",
-    "lastAtLineStop": {
-     "stop": "Atlantic Ave @ Seaport Blvd.",
-     "time": "8:56 AM"
-    }
-   },
-   {
-    "direction": "Eastbound",
-    "first": "6:40 AM",
-    "last": "7 PM",
-    "breaks": [
-     "9:46 AM–3:57 PM"
-    ],
-    "from": "Portland St @ Causeway St",
-    "lastAtLineStop": {
-     "stop": "Seaport Blvd @ Sleeper St",
-     "time": "9:32 AM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "6:21 AM",
-   "last": "7 PM",
-   "breaks": [
-    "9:46 AM–3:19 PM"
-   ]
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "North Station via South Station",
-    "from": "Summer St @ Drydock Ave",
-    "to": "Causeway St @ North Station",
-    "stops": 14,
-    "trips": 9
-   },
-   {
-    "direction": "0",
-    "towards": "North Station",
-    "from": "Drydock Ave @ Design Center Place",
-    "to": "Portland St @ Causeway St",
-    "stops": 12,
-    "trips": 8
-   },
-   {
-    "direction": "1",
-    "towards": "Design Center",
-    "from": "Causeway St @ North Station",
-    "to": "Summer St @ Drydock Ave",
-    "stops": 12,
-    "trips": 9
-   },
-   {
-    "direction": "1",
-    "towards": "Design Center via South Station",
-    "from": "Portland St @ Causeway St",
-    "to": "Drydock Ave @ Design Center Place",
-    "stops": 12,
-    "trips": 8
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3A4&day=Weekday",
-  "scheduleValidThrough": "2026-12-12",
-  "source": "Atlas's published schedule data for this agency.",
-  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
-  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Massachusetts Bay Transportation Authority",
+  "route": "4",
+  "name": "4 — North Station - Design Center",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 21,
+    "shown": "every 21 min from 6:53 AM",
+    "filter": {
+     "wait": 21,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to North Station via South Station",
+        "value": "every 20 min"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Design Center",
+        "value": "every 21 min from 6:53 AM"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": null,
+    "shown": "some trips (4), but no regular frequency",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": null,
+    "shown": "some trips (14), but no regular frequency",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Design Center via South Station",
+        "value": "every 29 min from 4:18 PM"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": null,
+    "shown": "some trips (2), but no regular frequency",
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
+  "directionSpans": [
+   {
+    "direction": "Westbound",
+    "first": "6:21 AM",
+    "last": "6:25 PM",
+    "breaks": [
+     "9:11 AM–3:19 PM"
+    ],
+    "from": "Drydock Ave @ Design Center Place",
+    "lastAtLineStop": {
+     "stop": "Atlantic Ave @ Seaport Blvd.",
+     "time": "8:56 AM"
+    }
+   },
+   {
+    "direction": "Eastbound",
+    "first": "6:40 AM",
+    "last": "7 PM",
+    "breaks": [
+     "9:46 AM–3:57 PM"
+    ],
+    "from": "Portland St @ Causeway St",
+    "lastAtLineStop": {
+     "stop": "Seaport Blvd @ Sleeper St",
+     "time": "9:32 AM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "6:21 AM",
+   "last": "7 PM",
+   "breaks": [
+    "9:46 AM–3:19 PM"
+   ]
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "North Station via South Station",
+    "from": "Summer St @ Drydock Ave",
+    "to": "Causeway St @ North Station",
+    "stops": 14,
+    "trips": 9
+   },
+   {
+    "direction": "0",
+    "towards": "North Station",
+    "from": "Drydock Ave @ Design Center Place",
+    "to": "Portland St @ Causeway St",
+    "stops": 12,
+    "trips": 8
+   },
+   {
+    "direction": "1",
+    "towards": "Design Center",
+    "from": "Causeway St @ North Station",
+    "to": "Summer St @ Drydock Ave",
+    "stops": 12,
+    "trips": 9
+   },
+   {
+    "direction": "1",
+    "towards": "Design Center via South Station",
+    "from": "Portland St @ Causeway St",
+    "to": "Drydock Ave @ Design Center Place",
+    "stops": 12,
+    "trips": 8
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "liveNote": "Atlas Live doesn't record route 4, so Atlas has no figures for how it actually runs: these are the published schedule's figures only. Say so beside them.",
+  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3A4&day=Weekday",
+  "scheduleValidThrough": "2026-12-12",
+  "source": "Atlas's published schedule data for this agency.",
+  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
+  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## route-mbta-1-sun

```diff
- {
-  "agency": "Massachusetts Bay Transportation Authority",
-  "route": "1",
-  "name": "1 — Harvard Square - Nubian Station",
-  "mode": "Bus",
-  "day": "Sunday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 15,
-    "shown": "every 15 min",
-    "filter": {
-     "wait": 15,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 14 min"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 15 min"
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
-    "waitMinutes": 10,
-    "shown": "every 10 min",
-    "filter": {
-     "wait": 10,
-     "keptAt": 10
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 9 min"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 10 min"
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
-    "waitMinutes": 15,
-    "shown": "every 15 min",
-    "filter": {
-     "wait": 15,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Harvard",
-        "value": "every 15 min until 1:17 AM"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 15 min until 1:27 AM"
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
-  "directionSpans": [
-   {
-    "direction": "Northbound",
-    "first": "5:55 AM",
-    "last": "1:04 AM (after midnight)",
-    "breaks": [],
-    "from": "Nubian",
-    "lastAtLineStop": {
-     "stop": "Massachusetts Ave @ Newbury St",
-     "time": "1:17 AM (after midnight)"
-    }
-   },
-   {
-    "direction": "Southbound",
-    "first": "6:05 AM",
-    "last": "1:11 AM (after midnight)",
-    "breaks": [],
-    "from": "Massachusetts Ave opp Holyoke St",
-    "lastAtLineStop": {
-     "stop": "Massachusetts Ave opp Christian Science Ctr",
-     "time": "1:27 AM (after midnight)"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:55 AM",
-   "last": "1:11 AM (after midnight)",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Harvard",
-    "from": "Nubian",
-    "to": "Massachusetts Ave opp Holyoke St",
-    "stops": 24,
-    "trips": 100
-   },
-   {
-    "direction": "1",
-    "towards": "Nubian",
-    "from": "Massachusetts Ave opp Holyoke St",
-    "to": "Nubian",
-    "stops": 24,
-    "trips": 101
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "sameNameRoutes": [
-   {
-    "route": "66",
-    "mode": "Bus",
-    "service": {
-     "first": "5:51 AM",
-     "last": "1 AM (after midnight)",
-     "breaks": []
-    }
-   }
-  ],
-  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. A rider on this street can use them too; combined_frequency between two stops counts them together.",
-  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3A1&day=Sunday",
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
+  "day": "Sunday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 15,
+    "shown": "every 15 min",
+    "filter": {
+     "wait": 15,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 14 min"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 15 min"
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
+    "waitMinutes": 10,
+    "shown": "every 10 min",
+    "filter": {
+     "wait": 10,
+     "keptAt": 10
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 9 min"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 10 min"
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
+    "waitMinutes": 15,
+    "shown": "every 15 min",
+    "filter": {
+     "wait": 15,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Harvard",
+        "value": "every 15 min until 1:17 AM"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 15 min until 1:27 AM"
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
+  "directionSpans": [
+   {
+    "direction": "Northbound",
+    "first": "5:55 AM",
+    "last": "1:04 AM (after midnight)",
+    "breaks": [],
+    "from": "Nubian",
+    "lastAtLineStop": {
+     "stop": "Massachusetts Ave @ Newbury St",
+     "time": "1:17 AM (after midnight)"
+    }
+   },
+   {
+    "direction": "Southbound",
+    "first": "6:05 AM",
+    "last": "1:11 AM (after midnight)",
+    "breaks": [],
+    "from": "Massachusetts Ave opp Holyoke St",
+    "lastAtLineStop": {
+     "stop": "Massachusetts Ave opp Christian Science Ctr",
+     "time": "1:27 AM (after midnight)"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:55 AM",
+   "last": "1:11 AM (after midnight)",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Harvard",
+    "from": "Nubian",
+    "to": "Massachusetts Ave opp Holyoke St",
+    "stops": 24,
+    "trips": 100
+   },
+   {
+    "direction": "1",
+    "towards": "Nubian",
+    "from": "Massachusetts Ave opp Holyoke St",
+    "to": "Nubian",
+    "stops": 24,
+    "trips": 101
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
+     "first": "5:51 AM",
+     "last": "1 AM (after midnight)",
+     "breaks": []
+    }
+   }
+  ],
+  "sameNameNote": "Other Massachusetts Bay Transportation Authority routes with the same name, often a night or express version on the same street. A rider on this street can use them too; combined_frequency between two stops counts them together.",
+  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3A1&day=Sunday",
+  "scheduleValidThrough": "2026-12-12",
+  "source": "Atlas's published schedule data for this agency.",
+  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
+  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```
