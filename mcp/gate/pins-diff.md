# MCP gate: answers changed by this update

Snapshot release-mxg3fst5. 6 changed, 0 new, 0 gone. Read each before merging (CIV-3199).

## route-mbta-1-sun

```diff
- {
-  "agency": "Massachusetts Bay Transportation Authority",
-  "route": "1",
-  "name": "1 — Harvard Square - Nubian Station",
-  "mode": "Bus",
-  "day": "Sunday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-      ],
-      "readAt": "Massachusetts Ave @ Newbury St"
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Nubian",
-        "value": "every 15 min until 1:27 AM"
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
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
-  "liveNote": "Atlas Live doesn't record route 1, so Atlas has no figures for how it actually runs: these are the published schedule's figures only. Say so beside them.",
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
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+      ],
+      "readAt": "Massachusetts Ave @ Newbury St"
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Nubian",
+        "value": "every 15 min until 1:27 AM"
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
+    "shown": "some trips, from the timetable, but no regular frequency",
+    "meaning": "The route's figures count no trip in this part of the day, but its first trip of the morning, from the published timetable, leaves at 5:55 AM; Atlas has no frequency for it.",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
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
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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

## route-kingston-1

```diff
- {
-  "agency": "Kingston Transit",
-  "route": "1",
-  "name": "1 — Montreal St - St Lawrence College",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 30,
-    "shown": "every 30 min",
-    "filter": {
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Montreal Street",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to St. Lawrence College",
-        "value": "every 30 min"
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
-     "wait": 30,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Montreal Street",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to St. Lawrence College",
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
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Montreal Street",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to St. Lawrence College",
-        "value": "every 30 min"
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
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Montreal Street",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to St. Lawrence College",
-        "value": "every 30 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Late",
-    "hours": "11 PM–2 AM",
-    "waitMinutes": null,
-    "shown": "some trips (4), but no regular frequency",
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
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
-  "directionSpans": [
-   {
-    "direction": "Northbound",
-    "first": "5:30 AM",
-    "last": "11 PM",
-    "breaks": [],
-    "from": "St. Lawrence College",
-    "lastAtLineStop": {
-     "stop": "Montreal / Joseph",
-     "time": "11:22 PM"
-    }
-   },
-   {
-    "direction": "Southbound",
-    "first": "5:49 AM",
-    "last": "10:45 PM",
-    "breaks": [],
-    "from": "Montreal Street Park & Ride",
-    "lastAtLineStop": {
-     "stop": "Montreal / Stephen",
-     "time": "11:03 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:30 AM",
-   "last": "11 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Montreal Street",
-    "from": "St. Lawrence College",
-    "to": "Montreal Street Park & Ride",
-    "stops": 48,
-    "trips": 36
-   },
-   {
-    "direction": "1",
-    "towards": "St. Lawrence College",
-    "from": "Montreal Street Park & Ride",
-    "to": "St. Lawrence College",
-    "stops": 52,
-    "trips": 35
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=kingston%3A%3A1&day=Weekday",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "route": "1",
+  "name": "1 — Montreal St - St Lawrence College",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 30,
+    "shown": "every 30 min",
+    "filter": {
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Montreal Street",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to St. Lawrence College",
+        "value": "every 30 min"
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
+     "wait": 30,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Montreal Street",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to St. Lawrence College",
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
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Montreal Street",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to St. Lawrence College",
+        "value": "every 30 min"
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
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Montreal Street",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to St. Lawrence College",
+        "value": "every 30 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Late",
+    "hours": "11 PM–2 AM",
+    "waitMinutes": null,
+    "shown": "some trips (4), but no regular frequency",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   },
+   {
+    "period": "Overnight",
+    "hours": "2–6 AM",
+    "waitMinutes": null,
+    "shown": "some trips, from the timetable, but no regular frequency",
+    "meaning": "The route's figures count no trip in this part of the day, but its first trip of the morning, from the published timetable, leaves at 5:30 AM; Atlas has no frequency for it.",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "directionSpans": [
+   {
+    "direction": "Northbound",
+    "first": "5:30 AM",
+    "last": "11 PM",
+    "breaks": [],
+    "from": "St. Lawrence College",
+    "lastAtLineStop": {
+     "stop": "Montreal / Joseph",
+     "time": "11:22 PM"
+    }
+   },
+   {
+    "direction": "Southbound",
+    "first": "5:49 AM",
+    "last": "10:45 PM",
+    "breaks": [],
+    "from": "Montreal Street Park & Ride",
+    "lastAtLineStop": {
+     "stop": "Montreal / Stephen",
+     "time": "11:03 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:30 AM",
+   "last": "11 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Montreal Street",
+    "from": "St. Lawrence College",
+    "to": "Montreal Street Park & Ride",
+    "stops": 48,
+    "trips": 36
+   },
+   {
+    "direction": "1",
+    "towards": "St. Lawrence College",
+    "from": "Montreal Street Park & Ride",
+    "to": "St. Lawrence College",
+    "stops": 52,
+    "trips": 35
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=kingston%3A%3A1&day=Weekday",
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+    "shown": "some trips, from the timetable, but no regular frequency",
+    "meaning": "The route's figures count no trip in this part of the day, but its first trip of the morning, from the published timetable, leaves at 4:42 AM; Atlas has no frequency for it.",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "directionSpans": [
+   {
+    "direction": null,
+    "first": "6:02 AM",
+    "last": "11 PM",
+    "breaks": [],
+    "from": "VIA Rail Station"
+   },
+   {
+    "direction": null,
+    "first": "7:30 PM",
+    "last": "10:57 PM",
+    "breaks": [
+     "7:42 PM–10:57 PM"
+    ],
+    "from": null
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "4:42 AM",
+   "last": "11 PM",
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

## route-kingston-1-sun

```diff
- {
-  "agency": "Kingston Transit",
-  "route": "1",
-  "name": "1 — Montreal St - St Lawrence College",
-  "mode": "Bus",
-  "day": "Sunday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 61,
-    "shown": "every 61 min",
-    "filter": {
-     "wait": 61,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to St. Lawrence College",
-        "value": "every 59 min"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Montreal Street",
-        "value": "every 61 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 61,
-    "shown": "every 61 min",
-    "filter": {
-     "wait": 61,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Montreal Street",
-        "value": "every 60 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to St. Lawrence College",
-        "value": "every 61 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 60,
-    "shown": "every 60 min",
-    "filter": {
-     "wait": 60,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Montreal Street",
-        "value": "every 60 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to St. Lawrence College",
-        "value": "every 60 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 63,
-    "shown": "every 63 min",
-    "filter": {
-     "wait": 63,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Montreal Street",
-        "value": "every 63 min"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to St. Lawrence College",
-        "value": "every 60 min"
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
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
-  "directionSpans": [
-   {
-    "direction": "Northbound",
-    "first": "6 AM",
-    "last": "11 PM",
-    "breaks": [],
-    "from": "St. Lawrence College",
-    "lastAtLineStop": {
-     "stop": "Montreal / Joseph",
-     "time": "11:20 PM"
-    }
-   },
-   {
-    "direction": "Southbound",
-    "first": "5:52 AM",
-    "last": "10:50 PM",
-    "breaks": [],
-    "from": "Montreal Street Park & Ride",
-    "lastAtLineStop": {
-     "stop": "Montreal / Stephen",
-     "time": "11:06 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:52 AM",
-   "last": "11 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Montreal Street",
-    "from": "St. Lawrence College",
-    "to": "Montreal Street Park & Ride",
-    "stops": 48,
-    "trips": 18
-   },
-   {
-    "direction": "1",
-    "towards": "St. Lawrence College",
-    "from": "Montreal Street Park & Ride",
-    "to": "St. Lawrence College",
-    "stops": 52,
-    "trips": 18
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=kingston%3A%3A1&day=Sunday",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "route": "1",
+  "name": "1 — Montreal St - St Lawrence College",
+  "mode": "Bus",
+  "day": "Sunday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its consistent branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 61,
+    "shown": "every 61 min",
+    "filter": {
+     "wait": 61,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to St. Lawrence College",
+        "value": "every 59 min"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Montreal Street",
+        "value": "every 61 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 61,
+    "shown": "every 61 min",
+    "filter": {
+     "wait": 61,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Montreal Street",
+        "value": "every 60 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to St. Lawrence College",
+        "value": "every 61 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 60,
+    "shown": "every 60 min",
+    "filter": {
+     "wait": 60,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Montreal Street",
+        "value": "every 60 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to St. Lawrence College",
+        "value": "every 60 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 63,
+    "shown": "every 63 min",
+    "filter": {
+     "wait": 63,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Montreal Street",
+        "value": "every 63 min"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to St. Lawrence College",
+        "value": "every 60 min"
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
+    "shown": "some trips, from the timetable, but no regular frequency",
+    "meaning": "The route's figures count no trip in this part of the day, but its first trip of the morning, from the published timetable, leaves at 5:52 AM; Atlas has no frequency for it.",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "directionSpans": [
+   {
+    "direction": "Northbound",
+    "first": "6 AM",
+    "last": "11 PM",
+    "breaks": [],
+    "from": "St. Lawrence College",
+    "lastAtLineStop": {
+     "stop": "Montreal / Joseph",
+     "time": "11:20 PM"
+    }
+   },
+   {
+    "direction": "Southbound",
+    "first": "5:52 AM",
+    "last": "10:50 PM",
+    "breaks": [],
+    "from": "Montreal Street Park & Ride",
+    "lastAtLineStop": {
+     "stop": "Montreal / Stephen",
+     "time": "11:06 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:52 AM",
+   "last": "11 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Montreal Street",
+    "from": "St. Lawrence College",
+    "to": "Montreal Street Park & Ride",
+    "stops": 48,
+    "trips": 18
+   },
+   {
+    "direction": "1",
+    "towards": "St. Lawrence College",
+    "from": "Montreal Street Park & Ride",
+    "to": "St. Lawrence College",
+    "stops": 52,
+    "trips": 18
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=kingston%3A%3A1&day=Sunday",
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+    "shown": "some trips, from the timetable, but no regular frequency",
+    "meaning": "The route's figures count no trip in this part of the day, but its first trip of the morning, from the published timetable, leaves at 4:42 AM; Atlas has no frequency for it.",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "directionSpans": [
+   {
+    "direction": null,
+    "first": "6:02 AM",
+    "last": "11 PM",
+    "breaks": [],
+    "from": "VIA Rail Station"
+   },
+   {
+    "direction": null,
+    "first": "7:30 PM",
+    "last": "10:57 PM",
+    "breaks": [
+     "7:42 PM–10:57 PM"
+    ],
+    "from": null
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "4:42 AM",
+   "last": "11 PM",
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+    "shown": "some trips, from the timetable, but no regular frequency",
+    "meaning": "The route's figures count no trip in this part of the day, but its first trip of the morning, from the published timetable, leaves at 4:42 AM; Atlas has no frequency for it.",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so. A direction's readAt names the stop its lines are read at: a time in a line (\"every 35 min from 4:19 PM\") is that stop's, so it can be later than the first trip's start from its first stop (directionSpans gives that).",
+  "directionSpans": [
+   {
+    "direction": null,
+    "first": "6:02 AM",
+    "last": "11 PM",
+    "breaks": [],
+    "from": "VIA Rail Station"
+   },
+   {
+    "direction": null,
+    "first": "7:30 PM",
+    "last": "10:57 PM",
+    "breaks": [
+     "7:42 PM–10:57 PM"
+    ],
+    "from": null
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start. An exact first, here and in the whole line's service.first, comes from the timetable, so a trip before 5 AM shows with its own time; where a direction's first is still said by the hour, the timetable could not tell which direction the line's first trip runs, and service.first is the line's own. lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "4:42 AM",
+   "last": "11 PM",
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
