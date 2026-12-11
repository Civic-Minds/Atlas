# MCP gate: answers changed by this update

Snapshot release-mxg3fst5. 6 changed, 0 new, 0 gone. Read each before merging (CIV-3199).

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
+  "mapLink": "https://www.transitatlas.fyi/?route=mbta%3A%3ARed&day=Weekday",
+  "scheduleValidThrough": "2026-12-12",
+  "source": "Atlas's published schedule data for this agency.",
+  "scheduleEndsSoon": "This schedule ends tomorrow (2026-12-12). Atlas has no figures past that date until the agency publishes its next schedule; say so beside the figures.",
+  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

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
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it, so the two never disagree.",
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
-     "Midday: every 68 min (every 41–88 min), not every 15 min or better",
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
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it, so the two never disagree.",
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

## route-hamilton-1

```diff
- {
-  "agency": "Hamilton Street Railway",
-  "route": "01",
-  "name": "1 — King",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-       }
-      ]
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
-      ]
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
-      ]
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
-      ]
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 16,
+    "shown": "every 8–17 min",
+    "meaning": "every 8 min on the busiest part of the route, every 17 min on the quietest part",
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
+      ]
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
+      ]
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
+    "meaning": "every 6 min on the busiest part of the route, every 12 min on the quietest part",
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
+    "meaning": "every 6 min on the busiest part of the route, every 12 min on the quietest part",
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
+      ]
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
+      ]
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains public sector Data made available under the City of Hamilton’s Open Data Licence](https://www.hamilton.ca/city-initiatives/strategies-actions/open-data-licence-terms-and-conditions)",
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
-  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it, so the two never disagree.",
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
-     "Evening: every 37 min (every 10–32 min), not every 15 min or better"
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
-     "Evening: every 30 min (every 16–30 min), not every 15 min or better"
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
+  "periodsNote": "Tested against every 15 min or better in these Atlas periods, which stand for the span of the periods asked for: Midday (9 AM–3 PM), Evening (7–11 PM). A route passes only if every one of them passes, by the same figure the map grades (the typical wait on the route's slower direction, with the wait to the period's edge counted where service starts or stops partway), as routes_at_frequency reads it, so the two never disagree.",
+  "edgeNote": "The span is the hours of the periods asked for. Each period counts its first and last waits under Atlas's rule (a service edge gets one allowance), as in routes_at_frequency. A route whose first trip is after the span opens or whose last is before it closes is named under startsAfterSpanOpens or endsBeforeSpanCloses, for information.",
+  "afterMidnightNote": "A last trip after midnight counts as that night, not as early.",
+  "someTripsOnlyNote": "1 of the not-running routes have some trips in these periods but too few for a frequency figure, so Atlas does not count them as running, as routes_at_frequency and the map do not. They are named in someTripsOnlyRoutes; do not call them passing or failing.",
+  "compactNote": "Totals first. Failing routes (28) are listed with their figures a page at a time (1–28 of 28); passing routes (1) are names only: call route_frequency for one's figures, first and last trips. Every route is counted in the totals.",
+  "failingRoutes": [
+   {
+    "route": "02",
+    "name": "2 — Barton",
+    "why": [
+     "Evening: every 15 min typical wait is within every 15 min, but the map's filter leaves it out because some waits in the period run longer (every 10 min until 7:55 PM, then every 15 min)"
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
+     "Evening: every 15 min typical wait is within every 15 min, but the map's filter leaves it out because some waits in the period run longer (every 15 min until 10:33 PM)"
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
-       }
-      ]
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
-    "shown": "every 30–61 min",
-    "meaning": "every 30 min on the busiest part of the route, every 61 min on the quietest part. Atlas colours and filters this route by every 66 min, the typical wait on its least frequent part or direction, which is slower than anything \"shown\" gives (every 30–61 min). Give both figures, and say the map grades the route by the slower one.",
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
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "12B · to Niagara Falls",
-        "value": "every 62 min"
-       },
-       {
-        "label": "12 · to Niagara Falls",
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
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+    "meaning": "Atlas grades this part of the day as every 67 min, not by the trips that run: service starts or stops partway through it (every 67 min, then every 35 from 10:17 AM), and Atlas counts the wait to the edge of the period (9 AM–3 PM). This is Atlas's rule, not a data error.",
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
+      ]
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
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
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
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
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
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Data used in this product or service is provided with the permission of Metrolinx. Metrolinx makes no representations or warranties of any kind, express or implied, with respect to the Data and assumes no responsibility for the accuracy or currency of the data used in this product or service.](https://www.gotransit.com/en/partner-with-us/software-developers)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## list-country-us

```diff
- {
-  "matches": 15,
-  "totals": {
-   "agencies": 545,
-   "routes": 12132,
-   "byRegion": [
-    {
-     "name": "Alabama",
-     "agencies": 5,
-     "routes": 56
-    },
-    {
-     "name": "Alaska",
-     "agencies": 2,
-     "routes": 21
-    },
-    {
-     "name": "Arizona",
-     "agencies": 5,
-     "routes": 177
-    },
-    {
-     "name": "Arkansas",
-     "agencies": 3,
-     "routes": 36
-    },
-    {
-     "name": "California",
-     "agencies": 109,
-     "routes": 2064
-    },
-    {
-     "name": "Colorado",
-     "agencies": 25,
-     "routes": 327
-    },
-    {
-     "name": "Connecticut",
-     "agencies": 4,
-     "routes": 232
-    },
-    {
-     "name": "Delaware",
-     "agencies": 1,
-     "routes": 42
-    },
-    {
-     "name": "Florida",
-     "agencies": 27,
-     "routes": 626
-    },
-    {
-     "name": "Georgia",
-     "agencies": 10,
-     "routes": 203
-    },
-    {
-     "name": "Hawaii",
-     "agencies": 3,
-     "routes": 141
-    },
-    {
-     "name": "Idaho",
-     "agencies": 4,
-     "routes": 38
-    },
-    {
-     "name": "Illinois",
-     "agencies": 12,
-     "routes": 441
-    },
-    {
-     "name": "Indiana",
-     "agencies": 9,
-     "routes": 139
-    },
-    {
-     "name": "Iowa",
-     "agencies": 14,
-     "routes": 134
-    },
-    {
-     "name": "Kansas",
-     "agencies": 5,
-     "routes": 72
-    },
-    {
-     "name": "Kentucky",
-     "agencies": 4,
-     "routes": 70
-    },
-    {
-     "name": "Louisiana",
-     "agencies": 6,
-     "routes": 106
-    },
-    {
-     "name": "Maine",
-     "agencies": 2,
-     "routes": 26
-    },
-    {
-     "name": "Maryland",
-     "agencies": 7,
-     "routes": 221
-    },
-    {
-     "name": "Massachusetts",
-     "agencies": 15,
-     "routes": 456
-    },
-    {
-     "name": "Michigan",
-     "agencies": 14,
-     "routes": 269
-    },
-    {
-     "name": "Minnesota",
-     "agencies": 7,
-     "routes": 217
-    },
-    {
-     "name": "Mississippi",
-     "agencies": 3,
-     "routes": 28
-    },
-    {
-     "name": "Missouri",
-     "agencies": 5,
-     "routes": 112
-    },
-    {
-     "name": "Montana",
-     "agencies": 3,
-     "routes": 31
-    },
-    {
-     "name": "Nebraska",
-     "agencies": 2,
-     "routes": 44
-    },
-    {
-     "name": "Nevada",
-     "agencies": 4,
-     "routes": 68
-    },
-    {
-     "name": "New Hampshire",
-     "agencies": 3,
-     "routes": 39
-    },
-    {
-     "name": "New Jersey",
-     "agencies": 3,
-     "routes": 285
-    },
-    {
-     "name": "New Mexico",
-     "agencies": 6,
-     "routes": 56
-    },
-    {
-     "name": "New York",
-     "agencies": 24,
-     "routes": 999
-    },
-    {
-     "name": "North Carolina",
-     "agencies": 19,
-     "routes": 318
-    },
-    {
-     "name": "North Dakota",
-     "agencies": 3,
-     "routes": 35
-    },
-    {
-     "name": "Ohio",
-     "agencies": 14,
-     "routes": 299
-    },
-    {
-     "name": "Oklahoma",
-     "agencies": 3,
-     "routes": 68
-    },
-    {
-     "name": "Oregon",
-     "agencies": 18,
-     "routes": 248
-    },
-    {
-     "name": "Pennsylvania",
-     "agencies": 23,
-     "routes": 650
-    },
-    {
-     "name": "Rhode Island",
-     "agencies": 1,
-     "routes": 59
-    },
-    {
-     "name": "South Carolina",
-     "agencies": 7,
-     "routes": 154
-    },
-    {
-     "name": "South Dakota",
-     "agencies": 2,
-     "routes": 21
-    },
-    {
-     "name": "Tennessee",
-     "agencies": 8,
-     "routes": 127
-    },
-    {
-     "name": "Texas",
-     "agencies": 21,
-     "routes": 648
-    },
-    {
-     "name": "Utah",
-     "agencies": 4,
-     "routes": 118
-    },
-    {
-     "name": "Vermont",
-     "agencies": 3,
-     "routes": 62
-    },
-    {
-     "name": "Virginia",
-     "agencies": 24,
-     "routes": 483
-    },
-    {
-     "name": "Washington",
-     "agencies": 30,
-     "routes": 672
-    },
-    {
-     "name": "Washington DC",
-     "agencies": 1,
-     "routes": 132
-    },
-    {
-     "name": "West Virginia",
-     "agencies": 2,
-     "routes": 37
-    },
-    {
-     "name": "Wisconsin",
-     "agencies": 13,
-     "routes": 208
-    },
-    {
-     "name": "Wyoming",
-     "agencies": 3,
-     "routes": 17
-    }
-   ],
-   "routeMeans": "A route is one that runs on a weekday, as the agency lists its routes on its page; a parent agency (such as MTA New York) is one agency and a route in two of its feeds counts once.",
-   "answeredHere": {
-    "agencies": 15,
-    "routes": 309
-   },
-   "notAnsweredHere": {
-    "agencies": 530,
-    "routes": 11823
-   },
-   "schedulesValidThrough": {
-    "earliest": "2026-12-12",
-    "latest": "2099-12-31"
-   },
-   "note": "These totals are the site's own: the Agencies page's agency count and each agency page's route count, a parent agency once and each route once. answeredHere is the part Atlas has figures for on this server; notAnsweredHere is left out by its data terms (the map still shows it) or has no schedules here; schedulesEnded is counted in the total but has no figures. Give the totals as Atlas's; never add agencies or routes up yourself."
-  },
-  "agencies": [
-   "Tompkins Consolidated Area Transit | New York | 2026-12-19",
-   "Massachusetts Bay Transportation Authority | Massachusetts | 2026-12-12",
-   "Emery Go-Round | California | 2027-11-27",
-   "Union City Transit | California | 2027-08-16",
-   "Petaluma Transit | California | 2099-12-31",
-   "Decatur Public Transit System | Illinois | 2026-12-31",
-   "RoadRUNNER Transit (Las Cruces) | New Mexico | 2027-12-31",
-   "CAMBUS (University of Iowa) | Iowa | 2027-03-01",
-   "Staten Island Ferry | New York | 2028-01-30",
-   "Breckenridge Free Ride | Colorado | 2027-04-04",
-   "Summit Stage | Colorado | 2027-04-17",
-   "Vail Transit | Colorado | 2027-04-18",
-   "Steamboat Springs Transit (SST) | Colorado | 2027-04-11",
-   "Nantucket Regional Transit Authority (The WAVE) | Massachusetts | 2027-03-01",
-   "Fresno County Rural Transit Agency (FCRTA) | California | 2026-12-31"
-  ],
-  "columns": "name | region | schedule valid through",
-  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).; [Data provided by 511.org](https://511.org/); [This application may contain and/or utilize information which was originally compiled by the New York City Department of Transportation (NYC DOT) for governmental purposes; the information may subsequently been modified by entity/entities other than NYC DOT. NYC DOT and the City of New York make no representation as to the accuracy or usefulness of the information provided by this application or the information's suitability for any purpose and disclaim any liability for omissions or errors that may be contained therein. The public is advised to observe posted signage for compliance with applicable laws and regulations.](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "matches": 15,
+  "totals": {
+   "agencies": 545,
+   "routes": 12151,
+   "byRegion": [
+    {
+     "name": "Alabama",
+     "agencies": 5,
+     "routes": 56
+    },
+    {
+     "name": "Alaska",
+     "agencies": 2,
+     "routes": 21
+    },
+    {
+     "name": "Arizona",
+     "agencies": 5,
+     "routes": 177
+    },
+    {
+     "name": "Arkansas",
+     "agencies": 3,
+     "routes": 36
+    },
+    {
+     "name": "California",
+     "agencies": 109,
+     "routes": 2064
+    },
+    {
+     "name": "Colorado",
+     "agencies": 25,
+     "routes": 327
+    },
+    {
+     "name": "Connecticut",
+     "agencies": 4,
+     "routes": 232
+    },
+    {
+     "name": "Delaware",
+     "agencies": 1,
+     "routes": 42
+    },
+    {
+     "name": "Florida",
+     "agencies": 27,
+     "routes": 626
+    },
+    {
+     "name": "Georgia",
+     "agencies": 10,
+     "routes": 203
+    },
+    {
+     "name": "Hawaii",
+     "agencies": 3,
+     "routes": 141
+    },
+    {
+     "name": "Idaho",
+     "agencies": 4,
+     "routes": 38
+    },
+    {
+     "name": "Illinois",
+     "agencies": 12,
+     "routes": 441
+    },
+    {
+     "name": "Indiana",
+     "agencies": 9,
+     "routes": 151
+    },
+    {
+     "name": "Iowa",
+     "agencies": 14,
+     "routes": 134
+    },
+    {
+     "name": "Kansas",
+     "agencies": 5,
+     "routes": 72
+    },
+    {
+     "name": "Kentucky",
+     "agencies": 4,
+     "routes": 70
+    },
+    {
+     "name": "Louisiana",
+     "agencies": 6,
+     "routes": 106
+    },
+    {
+     "name": "Maine",
+     "agencies": 2,
+     "routes": 26
+    },
+    {
+     "name": "Maryland",
+     "agencies": 7,
+     "routes": 221
+    },
+    {
+     "name": "Massachusetts",
+     "agencies": 15,
+     "routes": 456
+    },
+    {
+     "name": "Michigan",
+     "agencies": 14,
+     "routes": 269
+    },
+    {
+     "name": "Minnesota",
+     "agencies": 7,
+     "routes": 217
+    },
+    {
+     "name": "Mississippi",
+     "agencies": 3,
+     "routes": 28
+    },
+    {
+     "name": "Missouri",
+     "agencies": 5,
+     "routes": 112
+    },
+    {
+     "name": "Montana",
+     "agencies": 3,
+     "routes": 31
+    },
+    {
+     "name": "Nebraska",
+     "agencies": 2,
+     "routes": 44
+    },
+    {
+     "name": "Nevada",
+     "agencies": 4,
+     "routes": 68
+    },
+    {
+     "name": "New Hampshire",
+     "agencies": 3,
+     "routes": 39
+    },
+    {
+     "name": "New Jersey",
+     "agencies": 3,
+     "routes": 285
+    },
+    {
+     "name": "New Mexico",
+     "agencies": 6,
+     "routes": 56
+    },
+    {
+     "name": "New York",
+     "agencies": 24,
+     "routes": 999
+    },
+    {
+     "name": "North Carolina",
+     "agencies": 19,
+     "routes": 318
+    },
+    {
+     "name": "North Dakota",
+     "agencies": 3,
+     "routes": 35
+    },
+    {
+     "name": "Ohio",
+     "agencies": 14,
+     "routes": 299
+    },
+    {
+     "name": "Oklahoma",
+     "agencies": 3,
+     "routes": 68
+    },
+    {
+     "name": "Oregon",
+     "agencies": 18,
+     "routes": 248
+    },
+    {
+     "name": "Pennsylvania",
+     "agencies": 23,
+     "routes": 650
+    },
+    {
+     "name": "Rhode Island",
+     "agencies": 1,
+     "routes": 59
+    },
+    {
+     "name": "South Carolina",
+     "agencies": 7,
+     "routes": 154
+    },
+    {
+     "name": "South Dakota",
+     "agencies": 2,
+     "routes": 21
+    },
+    {
+     "name": "Tennessee",
+     "agencies": 8,
+     "routes": 127
+    },
+    {
+     "name": "Texas",
+     "agencies": 21,
+     "routes": 648
+    },
+    {
+     "name": "Utah",
+     "agencies": 4,
+     "routes": 125
+    },
+    {
+     "name": "Vermont",
+     "agencies": 3,
+     "routes": 62
+    },
+    {
+     "name": "Virginia",
+     "agencies": 24,
+     "routes": 483
+    },
+    {
+     "name": "Washington",
+     "agencies": 30,
+     "routes": 672
+    },
+    {
+     "name": "Washington DC",
+     "agencies": 1,
+     "routes": 132
+    },
+    {
+     "name": "West Virginia",
+     "agencies": 2,
+     "routes": 37
+    },
+    {
+     "name": "Wisconsin",
+     "agencies": 13,
+     "routes": 208
+    },
+    {
+     "name": "Wyoming",
+     "agencies": 3,
+     "routes": 17
+    }
+   ],
+   "routeMeans": "A route is one that runs on a weekday, as the agency lists its routes on its page; a parent agency (such as MTA New York) is one agency and a route in two of its feeds counts once.",
+   "answeredHere": {
+    "agencies": 15,
+    "routes": 309
+   },
+   "notAnsweredHere": {
+    "agencies": 530,
+    "routes": 11842
+   },
+   "schedulesValidThrough": {
+    "earliest": "2026-12-12",
+    "latest": "2099-12-31"
+   },
+   "note": "These totals are the site's own: the Agencies page's agency count and each agency page's route count, a parent agency once and each route once. answeredHere is the part Atlas has figures for on this server; notAnsweredHere is left out by its data terms (the map still shows it) or has no schedules here; schedulesEnded is counted in the total but has no figures. Give the totals as Atlas's; never add agencies or routes up yourself."
+  },
+  "agencies": [
+   "Tompkins Consolidated Area Transit | New York | 2026-12-19",
+   "Massachusetts Bay Transportation Authority | Massachusetts | 2026-12-12",
+   "Emery Go-Round | California | 2027-11-27",
+   "Union City Transit | California | 2027-08-16",
+   "Petaluma Transit | California | 2099-12-31",
+   "Decatur Public Transit System | Illinois | 2026-12-31",
+   "RoadRUNNER Transit (Las Cruces) | New Mexico | 2027-12-31",
+   "CAMBUS (University of Iowa) | Iowa | 2027-03-01",
+   "Staten Island Ferry | New York | 2028-01-30",
+   "Breckenridge Free Ride | Colorado | 2027-04-04",
+   "Summit Stage | Colorado | 2027-04-17",
+   "Vail Transit | Colorado | 2027-04-18",
+   "Steamboat Springs Transit (SST) | Colorado | 2027-04-11",
+   "Nantucket Regional Transit Authority (The WAVE) | Massachusetts | 2027-03-01",
+   "Fresno County Rural Transit Agency (FCRTA) | California | 2026-12-31"
+  ],
+  "columns": "name | region | schedule valid through",
+  "credit": "Schedules provided by Massachusetts Bay Transportation Authority under the [MassDOT Developers License Agreement](https://www.mass.gov/files/documents/2017/10/27/develop_license_agree_0.pdf).; [Data provided by 511.org](https://511.org/); [This application may contain and/or utilize information which was originally compiled by the New York City Department of Transportation (NYC DOT) for governmental purposes; the information may subsequently been modified by entity/entities other than NYC DOT. NYC DOT and the City of New York make no representation as to the accuracy or usefulness of the information provided by this application or the information's suitability for any purpose and disclaim any liability for omissions or errors that may be contained therein. The public is advised to observe posted signage for compliance with applicable laws and regulations.](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```
