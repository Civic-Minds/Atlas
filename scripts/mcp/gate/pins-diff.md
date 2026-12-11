# MCP gate: answers changed by this update

Snapshot release-mxg3fst5. 10 changed, 0 new, 0 gone. Read each before merging (CIV-3199).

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
-       },
-       {
-        "label": "from Dundas St. @ Hwy. 407 Park & Ride",
-        "value": "every 60 min"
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
+    "meaning": "Atlas grades this part of the day as every 64 min, not by the trips that run: service starts or stops partway through it (the card: every 32 min until 8:21 PM, then every 60 min; every 29 min until 8:31 PM, then every 60 min), and Atlas counts the wait to the edge of the period (7–11 PM). This is Atlas's rule, not a data error.",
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

## route-tcat-1

```diff
- {
-  "agency": "Tompkins Consolidated Area Transit",
-  "route": "10",
-  "name": "10",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 66,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 66,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Loop via Stewart",
-        "value": "every 12 min from 7:06 AM"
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
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Last Loop",
-        "value": "every 24 min until 11:58 AM"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 26,
-    "shown": "every 12–26 min",
-    "filter": {
-     "wait": 26,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Loop via Stewart",
-        "value": "every 12–26 min"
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
-  "runsAllNight": false,
-  "service": {
-   "first": "7 AM",
-   "last": "7:12 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "1",
-    "towards": "Loop via Stewart",
-    "from": "Ithaca Commons - Tioga Street (10)",
-    "to": "State/MLK @ Stewart",
-    "stops": 12,
-    "trips": 63
-   },
-   {
-    "direction": "1",
-    "towards": "Last Loop",
-    "from": "Ithaca Commons - Tioga Street (10)",
-    "to": "Ithaca Commons - Seneca St",
-    "stops": 13,
-    "trips": 5
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=tcat%3A%3A10&day=Weekday",
-  "scheduleValidThrough": "2026-12-19",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Tompkins Consolidated Area Transit",
+  "route": "10",
+  "name": "10",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 66,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 66 min, not by the trips that run: service starts or stops partway through it (the card: every 12 min from 7:06 AM), and Atlas counts the wait to the edge of the period (6–9 AM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 66,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Loop via Stewart",
+        "value": "every 12 min from 7:06 AM"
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
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Last Loop",
+        "value": "every 24 min until 11:58 AM"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 26,
+    "shown": "every 12–26 min",
+    "filter": {
+     "wait": 26,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Loop via Stewart",
+        "value": "every 12–26 min"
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
+  "runsAllNight": false,
+  "service": {
+   "first": "7 AM",
+   "last": "7:12 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "1",
+    "towards": "Loop via Stewart",
+    "from": "Ithaca Commons - Tioga Street (10)",
+    "to": "State/MLK @ Stewart",
+    "stops": 12,
+    "trips": 63
+   },
+   {
+    "direction": "1",
+    "towards": "Last Loop",
+    "from": "Ithaca Commons - Tioga Street (10)",
+    "to": "Ithaca Commons - Seneca St",
+    "stops": 13,
+    "trips": 5
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=tcat%3A%3A10&day=Weekday",
+  "scheduleValidThrough": "2026-12-19",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-emerygoround-1

```diff
- {
-  "agency": "Emery Go-Round",
-  "route": "Hollis",
-  "name": "Hollis",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-      "direction": null,
-      "lines": [
-       {
-        "label": "to MacArthur BART Station (Timepoint)",
-        "value": "every 15 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 15,
-    "shown": "every 15 min",
-    "filter": {
-     "wait": 15,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to MacArthur BART Station (Timepoint)",
-        "value": "every 15 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 15,
-    "shown": "every 15 min",
-    "filter": {
-     "wait": 15,
-     "keptAt": 15
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to MacArthur BART Station (Timepoint)",
-        "value": "every 15 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 87,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 87,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to MacArthur BART Station (Timepoint)",
-        "value": "every 15 min until 9:33 PM"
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
-    "meaning": "All 2 start the morning, in the 5 AM hour; the night's last boarding is at 9:20 PM, so none run in the night",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
-  "runsAllNight": false,
-  "service": {
-   "first": "5:30 AM",
-   "last": "9:20 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "MacArthur BART Station (Timepoint)",
-    "from": "Park Ave @ San Pablo (IHOP) WB",
-    "to": "MacArthur BART Station (Timepoint)",
-    "stops": 18,
-    "trips": 65
-   },
-   {
-    "direction": "0",
-    "towards": "Berkeley Bowl SB (Timepoint)",
-    "from": "MacArthur BART Station (Timepoint)",
-    "to": "Berkeley Bowl SB (Timepoint)",
-    "stops": 11,
-    "trips": 3
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=emerygoround%3A%3A748a8203-930f-4615-a62b-46ee99aa7e01&day=Weekday",
-  "scheduleValidThrough": "2027-11-27",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Emery Go-Round",
+  "route": "Hollis",
+  "name": "Hollis",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
+      "direction": null,
+      "lines": [
+       {
+        "label": "to MacArthur BART Station (Timepoint)",
+        "value": "every 15 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 15,
+    "shown": "every 15 min",
+    "filter": {
+     "wait": 15,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to MacArthur BART Station (Timepoint)",
+        "value": "every 15 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 15,
+    "shown": "every 15 min",
+    "filter": {
+     "wait": 15,
+     "keptAt": 15
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to MacArthur BART Station (Timepoint)",
+        "value": "every 15 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 87,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 87 min, not by the trips that run: service starts or stops partway through it (the card: every 15 min until 9:33 PM), and Atlas counts the wait to the edge of the period (7–11 PM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 87,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to MacArthur BART Station (Timepoint)",
+        "value": "every 15 min until 9:33 PM"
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
+    "meaning": "All 2 start the morning, in the 5 AM hour; the night's last boarding is at 9:20 PM, so none run in the night",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
+  "runsAllNight": false,
+  "service": {
+   "first": "5:30 AM",
+   "last": "9:20 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "MacArthur BART Station (Timepoint)",
+    "from": "Park Ave @ San Pablo (IHOP) WB",
+    "to": "MacArthur BART Station (Timepoint)",
+    "stops": 18,
+    "trips": 65
+   },
+   {
+    "direction": "0",
+    "towards": "Berkeley Bowl SB (Timepoint)",
+    "from": "MacArthur BART Station (Timepoint)",
+    "to": "Berkeley Bowl SB (Timepoint)",
+    "stops": 11,
+    "trips": 3
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=emerygoround%3A%3A748a8203-930f-4615-a62b-46ee99aa7e01&day=Weekday",
+  "scheduleValidThrough": "2027-11-27",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-las-cruces-1

```diff
- {
-  "agency": "RoadRUNNER Transit (Las Cruces)",
-  "route": "Blue Aggie Shuttle",
-  "name": "Blue Aggie Shuttle",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 74,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 74,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Research/Standley",
-        "value": "every 20 min from 7:14 AM"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 20,
-    "shown": "every 20 min",
-    "filter": {
-     "wait": 20,
-     "keptAt": 20
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Research/Standley",
-        "value": "every 20 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 66,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 66,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Research/Standley",
-        "value": "every 20 min until 5:54 PM"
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
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
-  "runsAllNight": false,
-  "service": {
-   "first": "7:10 AM",
-   "last": "5:50 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Research/Standley",
-    "from": "Center & Sam Steel Way",
-    "to": "Research/Standley",
-    "stops": 13,
-    "trips": 33
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=las-cruces%3A%3A5582&day=Weekday",
-  "scheduleValidThrough": "2027-12-31",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "RoadRUNNER Transit (Las Cruces)",
+  "route": "Blue Aggie Shuttle",
+  "name": "Blue Aggie Shuttle",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 74,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 74 min, not by the trips that run: service starts or stops partway through it (the card: every 20 min from 7:14 AM), and Atlas counts the wait to the edge of the period (6–9 AM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 74,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Research/Standley",
+        "value": "every 20 min from 7:14 AM"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 20,
+    "shown": "every 20 min",
+    "filter": {
+     "wait": 20,
+     "keptAt": 20
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Research/Standley",
+        "value": "every 20 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 66,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 66 min, not by the trips that run: service starts or stops partway through it (the card: every 20 min until 5:54 PM), and Atlas counts the wait to the edge of the period (3–7 PM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 66,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Research/Standley",
+        "value": "every 20 min until 5:54 PM"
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
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
+  "runsAllNight": false,
+  "service": {
+   "first": "7:10 AM",
+   "last": "5:50 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Research/Standley",
+    "from": "Center & Sam Steel Way",
+    "to": "Research/Standley",
+    "stops": 13,
+    "trips": 33
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=las-cruces%3A%3A5582&day=Weekday",
+  "scheduleValidThrough": "2027-12-31",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-las-cruces-2

```diff
- {
-  "agency": "RoadRUNNER Transit (Las Cruces)",
-  "route": "Green Aggie Shuttle",
-  "name": "Green Aggie Shuttle",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 70,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 70,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Pan Am",
-        "value": "every 10 min from 7:10 AM"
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
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Pan Am",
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
-    "shown": "every 10 min until 6 PM",
-    "filter": {
-     "wait": 10,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Pan Am",
-        "value": "every 10 min until 6 PM"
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
-    "shown": "no service",
-    "filter": {
-     "wait": null,
-     "keptAt": null
-    }
-   }
-  ],
-  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
-  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
-  "runsAllNight": false,
-  "service": {
-   "first": "7 AM",
-   "last": "5:50 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Pan Am",
-    "from": "Pan Am",
-    "to": "Stewart/Williams OB",
-    "stops": 4,
-    "trips": 65
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=las-cruces%3A%3A5583&day=Weekday",
-  "scheduleValidThrough": "2027-12-31",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "RoadRUNNER Transit (Las Cruces)",
+  "route": "Green Aggie Shuttle",
+  "name": "Green Aggie Shuttle",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 70,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 70 min, not by the trips that run: service starts or stops partway through it (the card: every 10 min from 7:10 AM), and Atlas counts the wait to the edge of the period (6–9 AM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 70,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Pan Am",
+        "value": "every 10 min from 7:10 AM"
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
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Pan Am",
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
+    "shown": "every 10 min until 6 PM",
+    "filter": {
+     "wait": 10,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Pan Am",
+        "value": "every 10 min until 6 PM"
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
+    "shown": "no service",
+    "filter": {
+     "wait": null,
+     "keptAt": null
+    }
+   }
+  ],
+  "branchSharedNote": "A part of the day's branchShared names each stretch several branches run together, from its first stop to its last, with no stop asked for: combined is the route card's own Shared stretch line for it, and eachBranch is each branch's own frequency, the same card lines. Give the combined figure for the shared stretch and each branch's figure for its own, naming both; the two differ by design, so never give one for the other. Where the card shows no Shared stretch line, combinedAtStop is every trip of the route at the stop named in at, counted the way combined_frequency counts them (two trips a minute or less apart count as one): say it is read at that stop. A combined figure holds only between the named stops, and for riders boarding there. waitMinutes and shown are still the whole route's grade.",
+  "cardLinesNote": "A part of the day's cardLines are the route card's own lines, one per direction or branch: the shared stretch, each branch and each short turn, with the card's own words. Give them beside the grade, never in place of it: waitMinutes and shown are the whole route's grade (its slower direction's typical wait, counting the wait from the start of the part of the day to the first trip), so a branch line can be steadier than the grade (a route graded Irregular whose branches each run every 26 or 34). A figure in hourly is one hour's gap at that column's stop, so the two can differ for one route (TransLink 321 late night: an hour of 36 min beside a period of every 20–35): name which measure each figure is, never give two figures for one question without saying so.",
+  "runsAllNight": false,
+  "service": {
+   "first": "7 AM",
+   "last": "5:50 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Pan Am",
+    "from": "Pan Am",
+    "to": "Stewart/Williams OB",
+    "stops": 4,
+    "trips": 65
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=las-cruces%3A%3A5583&day=Weekday",
+  "scheduleValidThrough": "2027-12-31",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-nantucket-2

```diff
- {
-  "agency": "Nantucket Regional Transit Authority (The WAVE)",
-  "route": "Miacomet Loop",
-  "name": "Miacomet Loop",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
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
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Downtown (Washington Street Greenhound Stop)",
-        "value": "every 45 min from 7:19 AM"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Midday",
-    "hours": "9 AM–3 PM",
-    "waitMinutes": 45,
-    "shown": "every 45 min",
-    "filter": {
-     "wait": 45,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Downtown (Washington Street Greenhound Stop)",
-        "value": "every 45 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "PM peak",
-    "hours": "3–7 PM",
-    "waitMinutes": 45,
-    "shown": "every 45 min",
-    "filter": {
-     "wait": 45,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Downtown (Washington Street Greenhound Stop)",
-        "value": "every 45 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 86,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 86,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Downtown (Washington Street Greenhound Stop)",
-        "value": "every 45 min until 9:34 PM"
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
-  "runsAllNight": false,
-  "service": {
-   "first": "7 AM",
-   "last": "9:15 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Downtown (Washington Street Greenhound Stop)",
-    "from": "Downtown (Washington Street, Greenhound Stop)",
-    "to": "Francis Street/Washington Street (Inbound)",
-    "stops": 32,
-    "trips": 20
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=nantucket%3A%3A2885&day=Weekday",
-  "scheduleValidThrough": "2027-03-01",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Nantucket Regional Transit Authority (The WAVE)",
+  "route": "Miacomet Loop",
+  "name": "Miacomet Loop",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 79,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 79 min, not by the trips that run: service starts or stops partway through it (the card: every 45 min from 7:19 AM), and Atlas counts the wait to the edge of the period (6–9 AM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 79,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Downtown (Washington Street Greenhound Stop)",
+        "value": "every 45 min from 7:19 AM"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Midday",
+    "hours": "9 AM–3 PM",
+    "waitMinutes": 45,
+    "shown": "every 45 min",
+    "filter": {
+     "wait": 45,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Downtown (Washington Street Greenhound Stop)",
+        "value": "every 45 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "PM peak",
+    "hours": "3–7 PM",
+    "waitMinutes": 45,
+    "shown": "every 45 min",
+    "filter": {
+     "wait": 45,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Downtown (Washington Street Greenhound Stop)",
+        "value": "every 45 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 86,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 86 min, not by the trips that run: service starts or stops partway through it (the card: every 45 min until 9:34 PM), and Atlas counts the wait to the edge of the period (7–11 PM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 86,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Downtown (Washington Street Greenhound Stop)",
+        "value": "every 45 min until 9:34 PM"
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
+  "runsAllNight": false,
+  "service": {
+   "first": "7 AM",
+   "last": "9:15 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Downtown (Washington Street Greenhound Stop)",
+    "from": "Downtown (Washington Street, Greenhound Stop)",
+    "to": "Francis Street/Washington Street (Inbound)",
+    "stops": 32,
+    "trips": 20
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=nantucket%3A%3A2885&day=Weekday",
+  "scheduleValidThrough": "2027-03-01",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-summit-stage-2

```diff
- {
-  "agency": "Summit Stage",
-  "route": "Boreas Pass Loop",
-  "name": "Boreas Pass Loop",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 83,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 83,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Loop",
-        "value": "every 30 min from 7:11 AM"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Loop",
-        "value": "every 30 min from 7:23 AM"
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
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Loop",
-        "value": "every 30 min"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Loop",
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
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Loop",
-        "value": "every 30 min until 6:11 PM"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Loop",
-        "value": "every 30 min until 6:23 PM"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 60,
-    "shown": "every 60 min",
-    "filter": {
-     "wait": 60,
-     "keptAt": 60
-    },
-    "cardLines": [
-     {
-      "direction": "Eastbound",
-      "lines": [
-       {
-        "label": "to Loop",
-        "value": "every 60 min"
-       }
-      ]
-     },
-     {
-      "direction": "Westbound",
-      "lines": [
-       {
-        "label": "to Loop",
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
-    "shown": "some trips (4), but no regular frequency",
-    "meaning": "Of these 4, 2 end the night, the last boarding at 12:17 AM (after midnight), and 2 start the morning, in the 11 PM hour",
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
-    "first": "7:05 AM",
-    "last": "12:05 AM (after midnight)",
-    "breaks": [],
-    "from": "Breckenridge Station",
-    "lastAtLineStop": {
-     "stop": "Illinois Gulch",
-     "time": "12:11 AM (after midnight)"
-    }
-   },
-   {
-    "direction": "Westbound",
-    "first": "7:17 AM",
-    "last": "12:17 AM (after midnight)",
-    "breaks": [],
-    "from": "Club House Road",
-    "lastAtLineStop": {
-     "stop": "Lucky",
-     "time": "12:23 AM (after midnight)"
-    }
-   }
-  ],
-  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
-  "runsAllNight": false,
-  "service": {
-   "first": "7:05 AM",
-   "last": "12:17 AM (after midnight)",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "0",
-    "towards": "Loop",
-    "from": "Breckenridge Station",
-    "to": "Club House Road",
-    "stops": 6,
-    "trips": 29
-   },
-   {
-    "direction": "1",
-    "towards": "Loop",
-    "from": "Club House Road",
-    "to": "Breckenridge Station",
-    "stops": 12,
-    "trips": 29
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "otherAgenciesAlong": [
-   "Breckenridge Free Ride"
-  ],
-  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from Summit Stage, with a stop within 400 m of one of this route's stops. When the question names a place rather than Summit Stage, name them: they serve the same area.",
-  "mapLink": "https://www.transitatlas.fyi/?route=summit-stage%3A%3A15695&day=Weekday",
-  "scheduleValidThrough": "2027-04-17",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Summit Stage",
+  "route": "Boreas Pass Loop",
+  "name": "Boreas Pass Loop",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop: its slower direction's main stretch plus its steady branches. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 83,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 83 min, not by the trips that run: service starts or stops partway through it (the card: every 30 min from 7:11 AM; every 30 min from 7:23 AM), and Atlas counts the wait to the edge of the period (6–9 AM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 83,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Loop",
+        "value": "every 30 min from 7:11 AM"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Loop",
+        "value": "every 30 min from 7:23 AM"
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
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Loop",
+        "value": "every 30 min"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Loop",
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
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Loop",
+        "value": "every 30 min until 6:11 PM"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Loop",
+        "value": "every 30 min until 6:23 PM"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 60,
+    "shown": "every 60 min",
+    "filter": {
+     "wait": 60,
+     "keptAt": 60
+    },
+    "cardLines": [
+     {
+      "direction": "Eastbound",
+      "lines": [
+       {
+        "label": "to Loop",
+        "value": "every 60 min"
+       }
+      ]
+     },
+     {
+      "direction": "Westbound",
+      "lines": [
+       {
+        "label": "to Loop",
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
+    "shown": "some trips (4), but no regular frequency",
+    "meaning": "Of these 4, 2 end the night, the last boarding at 12:17 AM (after midnight), and 2 start the morning, in the 11 PM hour",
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
+    "first": "7:05 AM",
+    "last": "12:05 AM (after midnight)",
+    "breaks": [],
+    "from": "Breckenridge Station",
+    "lastAtLineStop": {
+     "stop": "Illinois Gulch",
+     "time": "12:11 AM (after midnight)"
+    }
+   },
+   {
+    "direction": "Westbound",
+    "first": "7:17 AM",
+    "last": "12:17 AM (after midnight)",
+    "breaks": [],
+    "from": "Club House Road",
+    "lastAtLineStop": {
+     "stop": "Lucky",
+     "time": "12:23 AM (after midnight)"
+    }
+   }
+  ],
+  "directionSpansNote": "directionSpans gives each direction's first and last trip of the day, as the route card's directions read: first and last are when trips of that direction leave their first stop (from), times after midnight read as the service day, and a first said as \"during the 5 AM hour\" is all Atlas has for that direction's start (the whole line's service.first may be exact: its exact first, such as TTC 504's 4:03 AM, comes from the timetable, which has no per-direction version). lastAtLineStop is the same last trip's departure at the stop the part-of-the-day figures are read at: a card's \"every 30 min until 12:23 AM\" is that, later than the last trip's start from its first stop (11:47 PM), so the two are one trip, not a conflict. Give each direction's first and last with its name; for a rider's last train from a stop use stop_frequency.",
+  "runsAllNight": false,
+  "service": {
+   "first": "7:05 AM",
+   "last": "12:17 AM (after midnight)",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "0",
+    "towards": "Loop",
+    "from": "Breckenridge Station",
+    "to": "Club House Road",
+    "stops": 6,
+    "trips": 29
+   },
+   {
+    "direction": "1",
+    "towards": "Loop",
+    "from": "Club House Road",
+    "to": "Breckenridge Station",
+    "stops": 12,
+    "trips": 29
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "otherAgenciesAlong": [
+   "Breckenridge Free Ride"
+  ],
+  "otherAgenciesAlongNote": "Other agencies Atlas lists apart from Summit Stage, with a stop within 400 m of one of this route's stops. When the question names a place rather than Summit Stage, name them: they serve the same area.",
+  "mapLink": "https://www.transitatlas.fyi/?route=summit-stage%3A%3A15695&day=Weekday",
+  "scheduleValidThrough": "2027-04-17",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## route-whistler-1

```diff
- {
-  "agency": "BC Transit (Whistler)",
-  "route": "4",
-  "name": "4 — Marketplace Shuttle Free Service",
-  "mode": "Bus",
-  "day": "Weekday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 8,
-    "shown": "every 8 min from 6:31 AM",
-    "filter": {
-     "wait": 8,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Marketplace - Free Shuttle",
-        "value": "every 8 min from 6:31 AM"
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
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Marketplace - Free Shuttle",
-        "value": "every 12 min"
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
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Marketplace - Free Shuttle",
-        "value": "every 10 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 111,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 111,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Marketplace - Free Shuttle",
-        "value": "every 15 min until 9:09 PM"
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
-  "runsAllNight": false,
-  "service": {
-   "first": "6:28 AM",
-   "last": "9:06 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "1",
-    "towards": "Marketplace - Free Shuttle",
-    "from": "Gondola Transit Exch Bay 4",
-    "to": "Blackcomb Way at Olympic Plaza",
-    "stops": 6,
-    "trips": 78
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=whistler%3A%3A4-WHI&day=Weekday",
-  "scheduleValidThrough": "2027-04-17",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "Schedules provided by BC Transit (Whistler) under the [BC Transit Open Data Terms of Use](https://www.bctransit.com/open-data/terms-of-use).",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "BC Transit (Whistler)",
+  "route": "4",
+  "name": "4 — Marketplace Shuttle Free Service",
+  "mode": "Bus",
+  "day": "Weekday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 8,
+    "shown": "every 8 min from 6:31 AM",
+    "filter": {
+     "wait": 8,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Marketplace - Free Shuttle",
+        "value": "every 8 min from 6:31 AM"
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
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Marketplace - Free Shuttle",
+        "value": "every 12 min"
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
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Marketplace - Free Shuttle",
+        "value": "every 10 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 111,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 111 min, not by the trips that run: service starts or stops partway through it (the card: every 15 min until 9:09 PM), and Atlas counts the wait to the edge of the period (7–11 PM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 111,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Marketplace - Free Shuttle",
+        "value": "every 15 min until 9:09 PM"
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
+  "runsAllNight": false,
+  "service": {
+   "first": "6:28 AM",
+   "last": "9:06 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "1",
+    "towards": "Marketplace - Free Shuttle",
+    "from": "Gondola Transit Exch Bay 4",
+    "to": "Blackcomb Way at Olympic Plaza",
+    "stops": 6,
+    "trips": 78
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=whistler%3A%3A4-WHI&day=Weekday",
+  "scheduleValidThrough": "2027-04-17",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "Schedules provided by BC Transit (Whistler) under the [BC Transit Open Data Terms of Use](https://www.bctransit.com/open-data/terms-of-use).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## route-whistler-1-sun

```diff
- {
-  "agency": "BC Transit (Whistler)",
-  "route": "4",
-  "name": "4 — Marketplace Shuttle Free Service",
-  "mode": "Bus",
-  "day": "Sunday",
-  "figure": "waitMinutes is the typical wait",
-  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
-  "periods": [
-   {
-    "period": "AM peak",
-    "hours": "6–9 AM",
-    "waitMinutes": 8,
-    "shown": "every 8 min from 6:31 AM",
-    "filter": {
-     "wait": 8,
-     "keptAt": 30
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Marketplace - Free Shuttle",
-        "value": "every 8 min from 6:31 AM"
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
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Marketplace - Free Shuttle",
-        "value": "every 12 min"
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
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Marketplace - Free Shuttle",
-        "value": "every 10 min"
-       }
-      ]
-     }
-    ]
-   },
-   {
-    "period": "Evening",
-    "hours": "7–11 PM",
-    "waitMinutes": 111,
-    "shown": "Irregular",
-    "filter": {
-     "wait": 111,
-     "keptAt": null
-    },
-    "cardLines": [
-     {
-      "direction": null,
-      "lines": [
-       {
-        "label": "to Marketplace - Free Shuttle",
-        "value": "every 15 min until 9:09 PM"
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
-  "runsAllNight": false,
-  "service": {
-   "first": "6:28 AM",
-   "last": "9:06 PM",
-   "breaks": []
-  },
-  "branches": [
-   {
-    "direction": "1",
-    "towards": "Marketplace - Free Shuttle",
-    "from": "Gondola Transit Exch Bay 4",
-    "to": "Blackcomb Way at Olympic Plaza",
-    "stops": 6,
-    "trips": 78
-   }
-  ],
-  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
-  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
-  "mapLink": "https://www.transitatlas.fyi/?route=whistler%3A%3A4-WHI&day=Sunday",
-  "scheduleValidThrough": "2027-04-17",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "Schedules provided by BC Transit (Whistler) under the [BC Transit Open Data Terms of Use](https://www.bctransit.com/open-data/terms-of-use).",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "BC Transit (Whistler)",
+  "route": "4",
+  "name": "4 — Marketplace Shuttle Free Service",
+  "mode": "Bus",
+  "day": "Sunday",
+  "figure": "waitMinutes is the typical wait",
+  "periodsRead": "The whole route, not one stop. Its schedule gives every trip the same direction, so there is no slower direction to pick: the figures read its main stretch plus its steady branches, and the branches may run opposite ways. Don't call this the slower direction. stop_frequency gives one stop's departures, so the two can differ (#2025).",
+  "periods": [
+   {
+    "period": "AM peak",
+    "hours": "6–9 AM",
+    "waitMinutes": 8,
+    "shown": "every 8 min from 6:31 AM",
+    "filter": {
+     "wait": 8,
+     "keptAt": 30
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Marketplace - Free Shuttle",
+        "value": "every 8 min from 6:31 AM"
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
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Marketplace - Free Shuttle",
+        "value": "every 12 min"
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
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Marketplace - Free Shuttle",
+        "value": "every 10 min"
+       }
+      ]
+     }
+    ]
+   },
+   {
+    "period": "Evening",
+    "hours": "7–11 PM",
+    "waitMinutes": 111,
+    "shown": "Irregular",
+    "meaning": "Atlas grades this part of the day as every 111 min, not by the trips that run: service starts or stops partway through it (the card: every 15 min until 9:09 PM), and Atlas counts the wait to the edge of the period (7–11 PM). This is Atlas's rule, not a data error.",
+    "filter": {
+     "wait": 111,
+     "keptAt": null
+    },
+    "cardLines": [
+     {
+      "direction": null,
+      "lines": [
+       {
+        "label": "to Marketplace - Free Shuttle",
+        "value": "every 15 min until 9:09 PM"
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
+  "runsAllNight": false,
+  "service": {
+   "first": "6:28 AM",
+   "last": "9:06 PM",
+   "breaks": []
+  },
+  "branches": [
+   {
+    "direction": "1",
+    "towards": "Marketplace - Free Shuttle",
+    "from": "Gondola Transit Exch Bay 4",
+    "to": "Blackcomb Way at Olympic Plaza",
+    "stops": 6,
+    "trips": 78
+   }
+  ],
+  "branchesNote": "Branches that end at the same stop and run the same each hour are one row, with their trips counted once; a \"via\" pattern that runs differently is its own row, as in hourly. startsAt names where its trips begin. The trips in a row also count trips that end short of its end stop, so one trip can count in several rows: the rows do not add up to the route's trips. For how many trips run between two stops, use trip_time.",
+  "ownFiguresNote": "Atlas gives each route's own minutes between trips, not how many times as often one route comes as another. Any sum, ratio, share or time you work out from these is yours: say so in the same sentence (\"by my count\", \"my estimate\"), never as Atlas's figure.",
+  "mapLink": "https://www.transitatlas.fyi/?route=whistler%3A%3A4-WHI&day=Sunday",
+  "scheduleValidThrough": "2027-04-17",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "Schedules provided by BC Transit (Whistler) under the [BC Transit Open Data Terms of Use](https://www.bctransit.com/open-data/terms-of-use).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```
