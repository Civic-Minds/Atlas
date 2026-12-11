# MCP gate: answers changed by this update

Snapshot release-mxg3fst5. 7 changed, 0 new, 0 gone. Read each before merging (CIV-3199).

## route-go-1

```diff
- {
-  "agency": "GO Transit",
-  "route": "11",
-  "name": "11 — Brock University",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 79,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 79,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Brock University",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 120,
-    "shown": "every 120 min",
-    "filter": {
-     "wait": 120,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Aldershot GO",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Brock University",
-        "value": "every 120 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 126,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Brock University",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Aldershot GO",
-        "value": "Irregular"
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
-     "wait": 123,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Aldershot GO",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "Brock University",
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
-  "directionSpans": [
-   {
-    "direction": "Westbound",
-    "first": "9:01 AM",
-    "last": "8:05 PM",
-    "breaks": [
-     "11:51 AM–1:32 PM",
-     "1:51 PM–3:33 PM",
-     "3:52 PM–5:28 PM"
-    ],
-    "from": "Brock University",
-    "lastAtLineStop": {
-     "stop": "King St. E. @ Hughson St. N.",
-     "time": "9:34 PM"
-    }
-   },
-   {
-    "direction": "Eastbound",
-    "first": "6:12 AM",
-    "last": "5:38 PM",
-    "breaks": [
-     "7:57 AM–9:16 AM",
-     "9:49 AM–11:24 AM",
-     "11:49 AM–1:24 PM"
-    ],
-    "from": "Aldershot GO Bus",
-    "lastAtLineStop": {
-     "stop": "Main St. W. @ Summers Ln. (Hamilton City Hall)",
-     "time": "5:55 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "6:12 AM",
-   "last": "8:05 PM",
-   "breaks": [
-    "7:57 AM–9:01 AM",
-    "11:51 AM–1:24 PM"
-   ]
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Aldershot GO 11",
-    "from": "Brock University",
-    "to": "Aldershot GO Bus",
-    "stops": 14,
-    "trips": 8
-   },
-   {
-    "direction": "1",
-    "towards": "11",
-    "from": "Aldershot GO Bus",
-    "to": "Brock University",
-    "stops": 16,
-    "trips": 8
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "otherAgenciesAlong": [
-   "Hamilton Street Railway"
-  ],
-  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from GO Transit, with a stop within 400 m of one of this route's stops. When the question names a place rather than GO Transit, name them: they serve the same area.",
-  "mapLink": "https://www.transitatlas.fyi/?route=go%3A%3A11260127-11&day=Weekday",
-  "scheduleValidThrough": "2027-01-01",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Data used in this product or service is provided with the permission of Metrolinx. Metrolinx makes no representations or warranties of any kind, express or implied, with respect to the Data and assumes no responsibility for the accuracy or currency of the data used in this product or service.](https://www.gotransit.com/en/partner-with-us/software-developers)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "GO Transit",
+  "route": "11",
+  "name": "11 — Brock University",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 79,
+    "shown": "Irregular",
+    "filter": {
+     "wait": 79,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Brock University",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 120,
+    "shown": "every 120 min",
+    "filter": {
+     "wait": 120,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Aldershot GO",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Brock University",
+        "value": "every 120 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": 126,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Brock University",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Aldershot GO",
+        "value": "Irregular"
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
+     "wait": 123,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Aldershot GO",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "Brock University",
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
+  "directionSpans": [
+   {
+    "direction": "Westbound",
+    "first": "9:01 AM",
+    "last": "8:05 PM",
+    "breaks": [
+     "11:51 AM–1:32 PM",
+     "1:51 PM–3:33 PM",
+     "3:52 PM–5:28 PM"
+    ],
+    "from": "Brock University",
+    "lastAtLineStop": {
+     "stop": "King St. E. @ Hughson St. N.",
+     "time": "9:34 PM"
+    }
+   },
+   {
+    "direction": "Eastbound",
+    "first": "6:12 AM",
+    "last": "5:38 PM",
+    "breaks": [
+     "7:57 AM–9:16 AM",
+     "9:49 AM–11:24 AM",
+     "11:49 AM–1:24 PM"
+    ],
+    "from": "Aldershot GO Bus",
+    "lastAtLineStop": {
+     "stop": "Main St. W. @ Summers Ln. (Hamilton City Hall)",
+     "time": "5:55 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "6:12 AM",
+   "last": "8:05 PM",
+   "breaks": [
+    "11:51 AM–1:24 PM"
+   ]
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Aldershot GO 11",
+    "from": "Brock University",
+    "to": "Aldershot GO Bus",
+    "stops": 14,
+    "trips": 8
+   },
+   {
+    "direction": "1",
+    "towards": "11",
+    "from": "Aldershot GO Bus",
+    "to": "Brock University",
+    "stops": 16,
+    "trips": 8
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "otherAgenciesAlong": [
+   "Hamilton Street Railway"
+  ],
+  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from GO Transit, with a stop within 400 m of one of this route's stops. When the question names a place rather than GO Transit, name them: they serve the same area.",
+  "mapLink": "https://www.transitatlas.fyi/?route=go%3A%3A11260127-11&day=Weekday",
+  "scheduleValidThrough": "2027-01-01",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Data used in this product or service is provided with the permission of Metrolinx. Metrolinx makes no representations or warranties of any kind, express or implied, with respect to the Data and assumes no responsibility for the accuracy or currency of the data used in this product or service.](https://www.gotransit.com/en/partner-with-us/software-developers)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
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
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "8 AM",
-   "last": "2:50 PM",
-   "breaks": [
-    "9:55 AM–2:50 PM"
-   ]
-  },
-  "branches": [],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=fresno-rural%3A%3A1011&day=Weekday",
-  "scheduleValidThrough": "2026-12-31",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Fresno County Rural Transit Agency (FCRTA)",
+  "route": "Coalinga Transit",
+  "name": "Coalinga Transit",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
+  "directionSpans": [
+   {
+    "direction": null,
+    "first": "8 AM",
+    "last": "8 AM",
+    "breaks": [],
+    "from": null
+   },
+   {
+    "direction": null,
+    "first": "2:50 PM",
+    "last": "2:50 PM",
+    "breaks": [],
+    "from": null
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-fresno-rural-2

```diff
- {
-  "agency": "Fresno County Rural Transit Agency (FCRTA)",
-  "route": "Huron Transit",
-  "name": "Huron Transit",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-    "waitMinutes": 210,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 210,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Huron",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Coalinga",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": null,
-    "shown": "some trips (2), but no regular frequency",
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
-  "directionSpans": [
-   {
-    "direction": "Eastbound",
-    "first": "11 AM",
-    "last": "4:18 PM",
-    "breaks": [
-     "11:37 AM–2:49 PM"
-    ],
-    "from": "Coalinga (Tractor Supply Co.)",
-    "lastAtLineStop": {
-     "stop": "Coalinga (I-5/HWY 198 Starbucks)",
-     "time": "4:37 PM"
-    }
-   },
-   {
-    "direction": "Westbound",
-    "first": "9 AM",
-    "last": "3:30 PM",
-    "breaks": [
-     "9:42 AM–12:52 PM",
-     "3:30 PM–3:52 PM"
-    ],
-    "from": "Huron (West American Bank)",
-    "lastAtLineStop": {
-     "stop": "Coalinga Regional Medical Center",
-     "time": "3:52 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "9 AM",
-   "last": "4:18 PM",
-   "breaks": [
-    "9:42 AM–11 AM"
-   ]
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Huron",
-    "from": "Coalinga (Tractor Supply Co.)",
-    "to": "Huron (Rhino Liquor Market)",
-    "stops": 8,
-    "trips": 3
-   },
-   {
-    "direction": "1",
-    "towards": "Coalinga",
-    "from": "Huron (West American Bank)",
-    "to": "Coalinga (Tractor Supply Co.)",
-    "stops": 8,
-    "trips": 3
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=fresno-rural%3A%3A1010&day=Weekday",
-  "scheduleValidThrough": "2026-12-31",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Fresno County Rural Transit Agency (FCRTA)",
+  "route": "Huron Transit",
+  "name": "Huron Transit",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+    "waitMinutes": 210,
+    "shown": "Irregular",
+    "filter": {
+     "wait": 210,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Huron",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Coalinga",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": null,
+    "shown": "some trips (2), but no regular frequency",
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
+  "directionSpans": [
+   {
+    "direction": "Eastbound",
+    "first": "11 AM",
+    "last": "4:18 PM",
+    "breaks": [
+     "11:37 AM–2:49 PM"
+    ],
+    "from": "Coalinga (Tractor Supply Co.)",
+    "lastAtLineStop": {
+     "stop": "Coalinga (I-5/HWY 198 Starbucks)",
+     "time": "4:37 PM"
+    }
+   },
+   {
+    "direction": "Westbound",
+    "first": "9 AM",
+    "last": "3:30 PM",
+    "breaks": [
+     "9:42 AM–12:52 PM",
+     "3:30 PM–3:52 PM"
+    ],
+    "from": "Huron (West American Bank)",
+    "lastAtLineStop": {
+     "stop": "Coalinga Regional Medical Center",
+     "time": "3:52 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "9 AM",
+   "last": "4:18 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Huron",
+    "from": "Coalinga (Tractor Supply Co.)",
+    "to": "Huron (Rhino Liquor Market)",
+    "stops": 8,
+    "trips": 3
+   },
+   {
+    "direction": "1",
+    "towards": "Coalinga",
+    "from": "Huron (West American Bank)",
+    "to": "Coalinga (Tractor Supply Co.)",
+    "stops": 8,
+    "trips": 3
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=fresno-rural%3A%3A1010&day=Weekday",
+  "scheduleValidThrough": "2026-12-31",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-summit-stage-1

```diff
- {
-  "agency": "Summit Stage",
-  "route": "Blue River Commuter",
-  "name": "Blue River Commuter",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-        "label": "to Breckenridge",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Quandary",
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
-    "shown": "Irregular",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Quandary",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Breckenridge",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Quandary",
-        "value": "every 53 min from 4:33 PM"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Breckenridge",
-        "value": "every 115 min"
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
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Quandary",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Breckenridge",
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
-    "shown": "some trips (1), but no regular frequency",
-    "meaning": "All 1 start the morning, in the 5 AM hour; the night's last boarding is at 11:52 PM, so none run in the night",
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
-    "first": "5:47 AM",
-    "last": "10:45 PM",
-    "breaks": [
-     "6:55 AM–11:48 AM",
-     "11:55 AM–1:48 PM",
-     "1:55 PM–4:33 PM",
-     "6:25 PM–8:48 PM",
-     "10:45 PM–10:48 PM"
-    ],
-    "from": "Breckenridge Station",
-    "lastAtLineStop": {
-     "stop": "Main & Broken Lance",
-     "time": "10:48 PM"
-    }
-   },
-   {
-    "direction": "Northbound",
-    "first": "7 AM",
-    "last": "11:52 PM",
-    "breaks": [
-     "8:20 AM–1:13 PM",
-     "1:20 PM–3:13 PM",
-     "4:55 PM–6:43 PM",
-     "7:50 PM–10:13 PM"
-    ],
-    "from": "Blue River Quandary Road",
-    "lastAtLineStop": {
-     "stop": "Blue River Rd. NB",
-     "time": "11:55 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:47 AM",
-   "last": "11:52 PM",
-   "breaks": [
-    "8:20 AM–11:48 AM",
-    "11:55 AM–1:13 PM",
-    "1:55 PM–3:13 PM",
-    "8:55 PM–10:13 PM"
-   ]
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Quandary",
-    "from": "Breckenridge Station",
-    "to": "Blue River Quandary Road",
-    "stops": 5,
-    "trips": 10
-   },
-   {
-    "direction": "1",
-    "towards": "Breckenridge",
-    "from": "Blue River Quandary Road",
-    "to": "Breckenridge Station",
-    "stops": 9,
-    "trips": 10
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "otherAgenciesAlong": [
-   "Breckenridge Free Ride"
-  ],
-  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from Summit Stage, with a stop within 400 m of one of this route's stops. When the question names a place rather than Summit Stage, name them: they serve the same area.",
-  "mapLink": "https://www.transitatlas.fyi/?route=summit-stage%3A%3A15693&day=Weekday",
-  "scheduleValidThrough": "2027-04-17",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Summit Stage",
+  "route": "Blue River Commuter",
+  "name": "Blue River Commuter",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+        "label": "to Breckenridge",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Quandary",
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
+    "shown": "Irregular",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Quandary",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Breckenridge",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Quandary",
+        "value": "every 53 min from 4:33 PM"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Breckenridge",
+        "value": "every 115 min"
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
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Quandary",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Breckenridge",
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
+    "shown": "some trips (1), but no regular frequency",
+    "meaning": "All 1 start the morning, in the 5 AM hour; the night's last boarding is at 11:52 PM, so none run in the night",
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
+    "first": "5:47 AM",
+    "last": "10:45 PM",
+    "breaks": [
+     "6:55 AM–11:48 AM",
+     "11:55 AM–1:48 PM",
+     "1:55 PM–4:33 PM",
+     "6:25 PM–8:48 PM",
+     "10:45 PM–10:48 PM"
+    ],
+    "from": "Breckenridge Station",
+    "lastAtLineStop": {
+     "stop": "Main & Broken Lance",
+     "time": "10:48 PM"
+    }
+   },
+   {
+    "direction": "Northbound",
+    "first": "7 AM",
+    "last": "11:52 PM",
+    "breaks": [
+     "8:20 AM–1:13 PM",
+     "1:20 PM–3:13 PM",
+     "4:55 PM–6:43 PM",
+     "7:50 PM–10:13 PM"
+    ],
+    "from": "Blue River Quandary Road",
+    "lastAtLineStop": {
+     "stop": "Blue River Rd. NB",
+     "time": "11:55 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:47 AM",
+   "last": "11:52 PM",
+   "breaks": [
+    "8:20 AM–11:48 AM",
+    "11:55 AM–1:13 PM",
+    "1:55 PM–3:13 PM"
+   ]
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Quandary",
+    "from": "Breckenridge Station",
+    "to": "Blue River Quandary Road",
+    "stops": 5,
+    "trips": 10
+   },
+   {
+    "direction": "1",
+    "towards": "Breckenridge",
+    "from": "Blue River Quandary Road",
+    "to": "Breckenridge Station",
+    "stops": 9,
+    "trips": 10
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "otherAgenciesAlong": [
+   "Breckenridge Free Ride"
+  ],
+  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from Summit Stage, with a stop within 400 m of one of this route's stops. When the question names a place rather than Summit Stage, name them: they serve the same area.",
+  "mapLink": "https://www.transitatlas.fyi/?route=summit-stage%3A%3A15693&day=Weekday",
+  "scheduleValidThrough": "2027-04-17",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-summit-stage-1-sun

```diff
- {
-  "agency": "Summit Stage",
-  "route": "Blue River Commuter",
-  "name": "Blue River Commuter",
-  "mode": "Bus",
-  "day": "Sunday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-        "label": "to Breckenridge",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Quandary",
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
-    "shown": "Irregular",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Quandary",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Breckenridge",
-        "value": "Irregular"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": null,
-    "shown": "Irregular",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Quandary",
-        "value": "every 53 min from 4:33 PM"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Breckenridge",
-        "value": "every 115 min"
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
-     "wait": null,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Southbound",
-      "lines": [
-       {
-        "label": "to Quandary",
-        "value": "Irregular"
-       }
-      ]
-     },
-     {
-      "direction": "Northbound",
-      "lines": [
-       {
-        "label": "to Breckenridge",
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
-    "shown": "some trips (1), but no regular frequency",
-    "meaning": "All 1 start the morning, in the 5 AM hour; the night's last boarding is at 11:52 PM, so none run in the night",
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
-    "first": "5:47 AM",
-    "last": "10:45 PM",
-    "breaks": [
-     "6:55 AM–11:48 AM",
-     "11:55 AM–1:48 PM",
-     "1:55 PM–4:33 PM",
-     "6:25 PM–8:48 PM",
-     "10:45 PM–10:48 PM"
-    ],
-    "from": "Breckenridge Station",
-    "lastAtLineStop": {
-     "stop": "Main & Broken Lance",
-     "time": "10:48 PM"
-    }
-   },
-   {
-    "direction": "Northbound",
-    "first": "7 AM",
-    "last": "11:52 PM",
-    "breaks": [
-     "8:20 AM–1:13 PM",
-     "1:20 PM–3:13 PM",
-     "4:55 PM–6:43 PM",
-     "7:50 PM–10:13 PM"
-    ],
-    "from": "Blue River Quandary Road",
-    "lastAtLineStop": {
-     "stop": "Blue River Rd. NB",
-     "time": "11:55 PM"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:47 AM",
-   "last": "11:52 PM",
-   "breaks": [
-    "8:20 AM–11:48 AM",
-    "11:55 AM–1:13 PM",
-    "1:55 PM–3:13 PM",
-    "8:55 PM–10:13 PM"
-   ]
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Quandary",
-    "from": "Breckenridge Station",
-    "to": "Blue River Quandary Road",
-    "stops": 5,
-    "trips": 10
-   },
-   {
-    "direction": "1",
-    "towards": "Breckenridge",
-    "from": "Blue River Quandary Road",
-    "to": "Breckenridge Station",
-    "stops": 9,
-    "trips": 10
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "otherAgenciesAlong": [
-   "Breckenridge Free Ride"
-  ],
-  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from Summit Stage, with a stop within 400 m of one of this route's stops. When the question names a place rather than Summit Stage, name them: they serve the same area.",
-  "mapLink": "https://www.transitatlas.fyi/?route=summit-stage%3A%3A15693&day=Sunday",
-  "scheduleValidThrough": "2027-04-17",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Summit Stage",
+  "route": "Blue River Commuter",
+  "name": "Blue River Commuter",
+  "mode": "Bus",
+  "day": "Sunday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+        "label": "to Breckenridge",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Quandary",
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
+    "shown": "Irregular",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Quandary",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Breckenridge",
+        "value": "Irregular"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": null,
+    "shown": "Irregular",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Quandary",
+        "value": "every 53 min from 4:33 PM"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Breckenridge",
+        "value": "every 115 min"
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
+     "wait": null,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Southbound",
+      "lines": [
+       {
+        "label": "to Quandary",
+        "value": "Irregular"
+       }
+      ]
+     },
+     {
+      "direction": "Northbound",
+      "lines": [
+       {
+        "label": "to Breckenridge",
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
+    "shown": "some trips (1), but no regular frequency",
+    "meaning": "All 1 start the morning, in the 5 AM hour; the night's last boarding is at 11:52 PM, so none run in the night",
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
+    "first": "5:47 AM",
+    "last": "10:45 PM",
+    "breaks": [
+     "6:55 AM–11:48 AM",
+     "11:55 AM–1:48 PM",
+     "1:55 PM–4:33 PM",
+     "6:25 PM–8:48 PM",
+     "10:45 PM–10:48 PM"
+    ],
+    "from": "Breckenridge Station",
+    "lastAtLineStop": {
+     "stop": "Main & Broken Lance",
+     "time": "10:48 PM"
+    }
+   },
+   {
+    "direction": "Northbound",
+    "first": "7 AM",
+    "last": "11:52 PM",
+    "breaks": [
+     "8:20 AM–1:13 PM",
+     "1:20 PM–3:13 PM",
+     "4:55 PM–6:43 PM",
+     "7:50 PM–10:13 PM"
+    ],
+    "from": "Blue River Quandary Road",
+    "lastAtLineStop": {
+     "stop": "Blue River Rd. NB",
+     "time": "11:55 PM"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:47 AM",
+   "last": "11:52 PM",
+   "breaks": [
+    "8:20 AM–11:48 AM",
+    "11:55 AM–1:13 PM",
+    "1:55 PM–3:13 PM"
+   ]
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Quandary",
+    "from": "Breckenridge Station",
+    "to": "Blue River Quandary Road",
+    "stops": 5,
+    "trips": 10
+   },
+   {
+    "direction": "1",
+    "towards": "Breckenridge",
+    "from": "Blue River Quandary Road",
+    "to": "Breckenridge Station",
+    "stops": 9,
+    "trips": 10
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "otherAgenciesAlong": [
+   "Breckenridge Free Ride"
+  ],
+  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from Summit Stage, with a stop within 400 m of one of this route's stops. When the question names a place rather than Summit Stage, name them: they serve the same area.",
+  "mapLink": "https://www.transitatlas.fyi/?route=summit-stage%3A%3A15693&day=Sunday",
+  "scheduleValidThrough": "2027-04-17",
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
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "7 AM",
-   "last": "10:30 PM",
-   "breaks": [
-    "10 PM–10:20 PM"
-   ]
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
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "BC Ferries",
+  "route": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+  "name": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+  "mode": "Ferry",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+    "meaning": "every 70 min on the busiest part of the route, every 90 min on the quietest part",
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "7 AM",
-   "last": "10:30 PM",
-   "breaks": [
-    "10 PM–10:20 PM"
-   ]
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
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "BC Ferries",
+  "route": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+  "name": "Alliford Bay - Skidegate (Moresby Island-Graham Island)",
+  "mode": "Ferry",
+  "day": "Sunday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+    "meaning": "every 70 min on the busiest part of the route, every 90 min on the quietest part",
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+  "source": "Atlas's published schedule data for this agency."
+ }
```
