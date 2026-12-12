# MCP gate: answers changed by this update

Snapshot release-mxg3fst5. 12 changed, 0 new, 0 gone. Read each before merging (CIV-3199).

## stop-kingston-busiest

```diff
- {
-  "agency": "Kingston Transit",
-  "day": "Weekday",
-  "matched": "Downtown",
-  "stopsRead": 6,
-  "reads": "Departures at Downtown, toward each destination, as the map's stop card shows them.",
-  "loopsBackHereNote": "A row with loopsBackHere has trips headed back to Downtown itself (a loop), so it names no other destination.",
-  "eachStop": [
-   {
-    "stopId": "S02037",
-    "routes": [
-     "4",
-     "502",
-     "701",
-     "N1"
-    ]
-   },
-   {
-    "stopId": "S02036",
-    "routes": [
-     "701",
-     "702",
-     "801"
-    ]
-   },
-   {
-    "stopId": "S02039",
-    "routes": [
-     "1",
-     "2",
-     "4",
-     "12",
-     "501",
-     "601",
-     "701",
-     "801",
-     "N1"
-    ]
-   },
-   {
-    "stopId": "S02040",
-    "routes": [
-     "1",
-     "702",
-     "802"
-    ]
-   },
-   {
-    "stopId": "S02035",
-    "routes": [
-     "2",
-     "702"
-    ]
-   },
-   {
-    "stopId": "S02038",
-    "routes": [
-     "12",
-     "602"
-    ]
-   }
-  ],
-  "eachStopNote": "6 stops share this name (often each side of the street or each platform); the figures read them together, as the map's stop card does. To ask about one of them alone, call again with its stop_id.",
-  "routes": [
-   {
-    "route": "1",
-    "name": "1 — Montreal St - St Lawrence College",
-    "destinations": [
-     {
-      "towards": "Montreal Street",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 31 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "St. Lawrence College",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 31 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ],
-    "allDestinations": {
-     "AM peak (6–9 AM)": "every 30 min"
-    }
-   },
-   {
-    "route": "2",
-    "name": "2 — Division St - Train Station",
-    "destinations": [
-     {
-      "towards": "Division Street",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 30 min from 6:56 AM",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min",
-       "Evening (7–11 PM)": "every 59 min",
-       "Late (11 PM–2 AM)": "1 trip from 11 PM⁠–⁠12 AM"
-      }
-     }
-    ]
-   },
-   {
-    "route": "4",
-    "name": "4 — Downtown - Cataraqui Centre",
-    "destinations": [
-     {
-      "towards": "Cataraqui Centre via Princess St",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 31 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 31 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Downtown via Princess St",
-      "direction": 1,
-      "periods": {
-       "PM peak (3–7 PM)": "every 27 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ],
-    "allDestinations": {
-     "AM peak (6–9 AM)": "every 30 min"
-    }
-   },
-   {
-    "route": "12",
-    "name": "12 — St. Lawrence College - CFB Kingston",
-    "destinations": [
-     {
-      "towards": "St. Lawrence College",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 31 min",
-       "Midday (9 AM–3 PM)": "12 trips from 9 AM⁠–⁠3 PM",
-       "PM peak (3–7 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "CFB Kingston",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 31 min",
-       "PM peak (3–7 PM)": "every 30 min; every 30 min until 6:02 PM"
-      }
-     },
-     {
-      "towards": null,
-      "loopsBackHere": true,
-      "direction": 1,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min; every 30 min until 6:02 PM"
-      }
-     }
-    ],
-    "allDestinations": {
-     "AM peak (6–9 AM)": "every 30 min"
-    }
-   },
-   {
-    "route": "501",
-    "name": "501 — Express - Cataraqui Centre - Downtown",
-    "destinations": [
-     {
-      "towards": "Express - Cataraqui Centre via Front/Bayridge",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 12 min",
-       "Midday (9 AM–3 PM)": "every 15 min",
-       "PM peak (3–7 PM)": "every 12 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Express - Downtown via Princess St",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 25 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 23 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "502",
-    "name": "502 — Express - Cataraqui Centre - Downtown",
-    "destinations": [
-     {
-      "towards": "Express - Downtown via Bayridge/Front",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 12 min",
-       "Midday (9 AM–3 PM)": "every 15 min",
-       "PM peak (3–7 PM)": "every 12 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Express - Cataraqui Centre via Princess",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 24 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 23 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "601",
-    "name": "601 — Express - Queen's / KGH - Innovation / 15",
-    "destinations": [
-     {
-      "towards": "Express - Queen's/KGH via Highway 15",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 15 min",
-       "Midday (9 AM–3 PM)": "1 trip from 2⁠–⁠3 PM",
-       "PM peak (3–7 PM)": "every 15 min"
-      }
-     },
-     {
-      "towards": "Express - Downtown",
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Express - Queen's/KGH via CFB Kingston",
-      "direction": 0,
-      "periods": {
-       "PM peak (3–7 PM)": "1 trip from 6⁠–⁠7 PM",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "602",
-    "name": "602 — Express - Innovation / 15 - Queen's / KGH",
-    "destinations": [
-     {
-      "towards": "Express - Innovation / Highway 15",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 15 min",
-       "PM peak (3–7 PM)": "every 15 min"
-      }
-     },
-     {
-      "towards": "Express - Innovation / Highway 15 via CFB",
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "701",
-    "name": "701 — Express - King's Crossing - Cataraqui Centre",
-    "destinations": [
-     {
-      "towards": "Express - Cataraqui Centre via Brock/Bath",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 15 min; every 15 min from 6:27 AM",
-       "Midday (9 AM–3 PM)": "every 15 min",
-       "PM peak (3–7 PM)": "every 15 min",
-       "Evening (7–11 PM)": "every 15 min; every 15 min until 8:45 PM, then every 30 min",
-       "Late (11 PM–2 AM)": "every 25 min; every 25 min until 12:05 AM"
-      }
-     },
-     {
-      "towards": "Express - Cataraqui Centre via Downtown",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 18 min; every 15 min from 6:27 AM",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 20 min",
-       "Evening (7–11 PM)": "every 30 min; every 15 min until 8:45 PM, then every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "702",
-    "name": "702 — Express - Cataraqui Centre - King's Crossing",
-    "destinations": [
-     {
-      "towards": "Express - King's Crossing via Division",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 22 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 20 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Express - King's Crossing via Downtown",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 17 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 21 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Express - Downtown",
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 41 min",
-       "Evening (7–11 PM)": "every 30 min until 9:24 PM"
-      }
-     }
-    ]
-   },
-   {
-    "route": "801",
-    "name": "801 — Express - Montreal St Park & Ride - Downtown",
-    "destinations": [
-     {
-      "towards": "Express - Downtown",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 23 min",
-       "PM peak (3–7 PM)": "every 50 min",
-       "Evening (7–11 PM)": "every 30 min until 8:22 PM"
-      }
-     },
-     {
-      "towards": "Express - Cataraqui Centre via Brock/Bath",
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 39 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "802",
-    "name": "802 — Express - Downtown - Montreal St Park & Ride",
-    "destinations": [
-     {
-      "towards": "Express - Montreal Street Park & Ride",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 30 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 20 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "N1",
-    "name": "N1 — Night",
-    "destinations": [
-     {
-      "towards": "Princess / Midland",
-      "direction": 0,
-      "periods": {
-       "Late (11 PM–2 AM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Bus Terminal",
-      "direction": 1,
-      "periods": {
-       "Late (11 PM–2 AM)": "every 30 min"
-      }
-     }
-    ]
-   }
-  ],
-  "allRoutes": {
-   "stops": [
-    {
-     "towards": [
-      "Express - Cataraqui Centre via Princess",
-      "Cataraqui Centre via Princess St",
-      "Bus Terminal"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 15,
-       "departures": 15,
-       "every": "every 12 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 24,
-       "departures": 24,
-       "every": "every 15 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 20,
-       "departures": 20,
-       "every": "every 12 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 15,
-       "departures": 15,
-       "every": "every 16–30 min"
-      },
-      "Late (11 PM–2 AM)": {
-       "trips": 6,
-       "departures": 6,
-       "every": "every 35 min"
-      },
-      "Overnight (2–6 AM)": {
-       "trips": 1,
-       "departures": 1,
-       "every": "too few trips for a regular frequency"
-      }
-     }
-    },
-    {
-     "towards": [
-      "Express - Cataraqui Centre via Brock/Bath"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 10,
-       "departures": 10,
-       "every": "every 15 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 24,
-       "departures": 24,
-       "every": "every 15 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 16,
-       "departures": 16,
-       "every": "every 15 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 12,
-       "departures": 12,
-       "every": "every 20 min"
-      },
-      "Late (11 PM–2 AM)": {
-       "trips": 3,
-       "departures": 3,
-       "every": "every 25 min"
-      }
-     }
-    },
-    {
-     "towards": [
-      "Express - Cataraqui Centre via Front/Bayridge",
-      "St. Lawrence College",
-      "Express - Queen's/KGH via Highway 15",
-      "Express - Cataraqui Centre via Brock/Bath"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 36,
-       "departures": 33,
-       "every": "every 5 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 64,
-       "departures": 62,
-       "every": "every 6 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 56,
-       "departures": 53,
-       "every": "uneven: waits up to 12 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 30,
-       "departures": 24,
-       "every": "every 12 min"
-      },
-      "Late (11 PM–2 AM)": {
-       "trips": 8,
-       "departures": 8,
-       "every": "every 30 min"
-      },
-      "Overnight (2–6 AM)": {
-       "trips": 1,
-       "departures": 1,
-       "every": "every 67–138 min"
-      }
-     }
-    },
-    {
-     "towards": [
-      "Montreal Street",
-      "Express - Montreal Street Park & Ride"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 12,
-       "departures": 11,
-       "every": "uneven: waits up to 30 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 24,
-       "departures": 24,
-       "every": "every 26 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 20,
-       "departures": 20,
-       "every": "every 14 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 14,
-       "departures": 14,
-       "every": "every 18–30 min"
-      },
-      "Late (11 PM–2 AM)": {
-       "trips": 1,
-       "departures": 1,
-       "every": "too few trips for a regular frequency"
-      }
-     }
-    },
-    {
-     "towards": [
-      "Express - King's Crossing via Division",
-      "Division Street",
-      "Bus Terminal"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 13,
-       "departures": 13,
-       "every": "every 12–23 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 24,
-       "departures": 24,
-       "every": "uneven: waits up to 26 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 19,
-       "departures": 19,
-       "every": "every 15–22 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 13,
-       "departures": 13,
-       "every": "every 18–30 min"
-      },
-      "Late (11 PM–2 AM)": {
-       "trips": 3,
-       "departures": 3,
-       "every": "every 13–22 min"
-      }
-     }
-    },
-    {
-     "towards": [
-      "Express - Innovation / Highway 15 via CFB",
-      "Express - Innovation / Highway 15",
-      "CFB Kingston"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 16,
-       "departures": 16,
-       "every": "every 15–30 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 14,
-       "departures": 14,
-       "every": "every 30 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 22,
-       "departures": 22,
-       "every": "every 11 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 9,
-       "departures": 9,
-       "every": "every 30 min"
-      },
-      "Late (11 PM–2 AM)": {
-       "trips": 1,
-       "departures": 1,
-       "every": "too few trips for a regular frequency"
-      }
-     }
-    }
-   ],
-   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
-  },
-  "mapLink": "https://www.transitatlas.fyi/?agencies=kingston&day=Weekday",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "day": "Weekday",
+  "matched": "Downtown",
+  "stopsRead": 6,
+  "reads": "Departures at Downtown, toward each destination, as the map's stop card shows them.",
+  "loopsBackHereNote": "A row with loopsBackHere has trips headed back to Downtown itself (a loop), so it names no other destination.",
+  "eachStop": [
+   {
+    "stopId": "S02037",
+    "routes": [
+     "4",
+     "502",
+     "701",
+     "N1"
+    ]
+   },
+   {
+    "stopId": "S02036",
+    "routes": [
+     "701",
+     "702",
+     "801"
+    ]
+   },
+   {
+    "stopId": "S02039",
+    "routes": [
+     "1",
+     "2",
+     "4",
+     "12",
+     "501",
+     "601",
+     "701",
+     "801",
+     "N1"
+    ]
+   },
+   {
+    "stopId": "S02040",
+    "routes": [
+     "1",
+     "702",
+     "802"
+    ]
+   },
+   {
+    "stopId": "S02035",
+    "routes": [
+     "2",
+     "702"
+    ]
+   },
+   {
+    "stopId": "S02038",
+    "routes": [
+     "12",
+     "602"
+    ]
+   }
+  ],
+  "eachStopNote": "6 stops share this name (often each side of the street or each platform); the figures read them together, as the map's stop card does. To ask about one of them alone, call again with its stop_id.",
+  "routes": [
+   {
+    "route": "1",
+    "name": "1 — Montreal St - St Lawrence College",
+    "destinations": [
+     {
+      "towards": "Montreal Street",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 31 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "St. Lawrence College",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 31 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ],
+    "allDestinations": {
+     "AM peak (6–9 AM)": "every 30 min"
+    }
+   },
+   {
+    "route": "2",
+    "name": "2 — Division St - Train Station",
+    "destinations": [
+     {
+      "towards": "Division Street",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 30 min from 6:56 AM",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min",
+       "Evening (7–11 PM)": "every 59 min",
+       "Late (11 PM–2 AM)": "1 trip from 11 PM⁠–⁠12 AM"
+      }
+     }
+    ]
+   },
+   {
+    "route": "4",
+    "name": "4 — Downtown - Cataraqui Centre",
+    "destinations": [
+     {
+      "towards": "Cataraqui Centre via Princess St",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 31 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 31 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Downtown via Princess St",
+      "direction": 1,
+      "periods": {
+       "PM peak (3–7 PM)": "every 27 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ],
+    "allDestinations": {
+     "AM peak (6–9 AM)": "every 30 min"
+    }
+   },
+   {
+    "route": "12",
+    "name": "12 — St. Lawrence College - CFB Kingston",
+    "destinations": [
+     {
+      "towards": "St. Lawrence College",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 31 min",
+       "Midday (9 AM–3 PM)": "12 trips from 9 AM⁠–⁠3 PM",
+       "PM peak (3–7 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "CFB Kingston",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 31 min",
+       "PM peak (3–7 PM)": "every 30 min; every 30 min until 6:02 PM"
+      }
+     },
+     {
+      "towards": null,
+      "loopsBackHere": true,
+      "direction": 1,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min; every 30 min until 6:02 PM"
+      }
+     }
+    ],
+    "allDestinations": {
+     "AM peak (6–9 AM)": "every 30 min"
+    }
+   },
+   {
+    "route": "501",
+    "name": "501 — Express - Cataraqui Centre - Downtown",
+    "destinations": [
+     {
+      "towards": "Express - Cataraqui Centre via Front/Bayridge",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 12 min",
+       "Midday (9 AM–3 PM)": "every 15 min",
+       "PM peak (3–7 PM)": "every 12 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Express - Downtown via Princess St",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 25 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 23 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "502",
+    "name": "502 — Express - Cataraqui Centre - Downtown",
+    "destinations": [
+     {
+      "towards": "Express - Downtown via Bayridge/Front",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 12 min",
+       "Midday (9 AM–3 PM)": "every 15 min",
+       "PM peak (3–7 PM)": "every 12 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Express - Cataraqui Centre via Princess",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 24 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 23 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "601",
+    "name": "601 — Express - Queen's / KGH - Innovation / 15",
+    "destinations": [
+     {
+      "towards": "Express - Queen's/KGH via Highway 15",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 15 min",
+       "Midday (9 AM–3 PM)": "1 trip from 2⁠–⁠3 PM",
+       "PM peak (3–7 PM)": "every 15 min"
+      }
+     },
+     {
+      "towards": "Express - Downtown",
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Express - Queen's/KGH via CFB Kingston",
+      "direction": 0,
+      "periods": {
+       "PM peak (3–7 PM)": "1 trip from 6⁠–⁠7 PM",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "602",
+    "name": "602 — Express - Innovation / 15 - Queen's / KGH",
+    "destinations": [
+     {
+      "towards": "Express - Innovation / Highway 15",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 15 min",
+       "PM peak (3–7 PM)": "every 15 min"
+      }
+     },
+     {
+      "towards": "Express - Innovation / Highway 15 via CFB",
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "701",
+    "name": "701 — Express - King's Crossing - Cataraqui Centre",
+    "destinations": [
+     {
+      "towards": "Express - Cataraqui Centre via Brock/Bath",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 15 min; every 15 min from 6:27 AM",
+       "Midday (9 AM–3 PM)": "every 15 min",
+       "PM peak (3–7 PM)": "every 15 min",
+       "Evening (7–11 PM)": "every 15 min; every 15 min until 8:45 PM, then every 30 min",
+       "Late (11 PM–2 AM)": "every 25 min; every 25 min until 12:05 AM"
+      }
+     },
+     {
+      "towards": "Express - Cataraqui Centre via Downtown",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 18 min; every 15 min from 6:27 AM",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 20 min",
+       "Evening (7–11 PM)": "every 30 min; every 15 min until 8:45 PM, then every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "702",
+    "name": "702 — Express - Cataraqui Centre - King's Crossing",
+    "destinations": [
+     {
+      "towards": "Express - King's Crossing via Division",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 22 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 20 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Express - King's Crossing via Downtown",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 17 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 21 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Express - Downtown",
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 41 min",
+       "Evening (7–11 PM)": "every 30 min until 9:24 PM"
+      }
+     }
+    ]
+   },
+   {
+    "route": "801",
+    "name": "801 — Express - Montreal St Park & Ride - Downtown",
+    "destinations": [
+     {
+      "towards": "Express - Downtown",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 23 min",
+       "PM peak (3–7 PM)": "every 50 min",
+       "Evening (7–11 PM)": "every 30 min until 8:22 PM"
+      }
+     },
+     {
+      "towards": "Express - Cataraqui Centre via Brock/Bath",
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 39 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "802",
+    "name": "802 — Express - Downtown - Montreal St Park & Ride",
+    "destinations": [
+     {
+      "towards": "Express - Montreal Street Park & Ride",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 30 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 20 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "N1",
+    "name": "N1 — Night",
+    "destinations": [
+     {
+      "towards": "Princess / Midland",
+      "direction": 0,
+      "periods": {
+       "Late (11 PM–2 AM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Bus Terminal",
+      "direction": 1,
+      "periods": {
+       "Late (11 PM–2 AM)": "every 30 min"
+      }
+     }
+    ]
+   }
+  ],
+  "allRoutes": {
+   "stops": [
+    {
+     "towards": [
+      "Express - Cataraqui Centre via Princess",
+      "Cataraqui Centre via Princess St",
+      "Bus Terminal"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 15,
+       "departures": 15,
+       "every": "every 12 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 24,
+       "departures": 24,
+       "every": "every 15 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 20,
+       "departures": 20,
+       "every": "every 12 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 15,
+       "departures": 15,
+       "every": "every 16–30 min"
+      },
+      "Late (11 PM–2 AM)": {
+       "trips": 6,
+       "departures": 6,
+       "every": "every 35 min"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 1,
+       "departures": 1,
+       "every": "too few trips for a regular frequency"
+      }
+     }
+    },
+    {
+     "towards": [
+      "Express - Cataraqui Centre via Brock/Bath"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 10,
+       "departures": 10,
+       "every": "every 15 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 24,
+       "departures": 24,
+       "every": "every 15 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 16,
+       "departures": 16,
+       "every": "every 15 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 12,
+       "departures": 12,
+       "every": "every 20 min"
+      },
+      "Late (11 PM–2 AM)": {
+       "trips": 3,
+       "departures": 3,
+       "every": "every 25 min"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 1,
+       "departures": 1,
+       "every": "too few trips for a regular frequency"
+      }
+     }
+    },
+    {
+     "towards": [
+      "Express - Cataraqui Centre via Front/Bayridge",
+      "St. Lawrence College",
+      "Express - Queen's/KGH via Highway 15",
+      "Express - Cataraqui Centre via Brock/Bath"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 36,
+       "departures": 33,
+       "every": "every 5 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 64,
+       "departures": 62,
+       "every": "every 6 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 56,
+       "departures": 53,
+       "every": "uneven: waits up to 12 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 30,
+       "departures": 24,
+       "every": "every 12 min"
+      },
+      "Late (11 PM–2 AM)": {
+       "trips": 8,
+       "departures": 8,
+       "every": "every 30 min"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 4,
+       "departures": 4,
+       "every": "every 67–138 min"
+      }
+     }
+    },
+    {
+     "towards": [
+      "Montreal Street",
+      "Express - Montreal Street Park & Ride"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 12,
+       "departures": 11,
+       "every": "uneven: waits up to 30 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 24,
+       "departures": 24,
+       "every": "every 26 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 20,
+       "departures": 20,
+       "every": "every 14 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 14,
+       "departures": 14,
+       "every": "every 18–30 min"
+      },
+      "Late (11 PM–2 AM)": {
+       "trips": 1,
+       "departures": 1,
+       "every": "too few trips for a regular frequency"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 1,
+       "departures": 1,
+       "every": "too few trips for a regular frequency"
+      }
+     }
+    },
+    {
+     "towards": [
+      "Express - King's Crossing via Division",
+      "Division Street",
+      "Bus Terminal"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 13,
+       "departures": 13,
+       "every": "every 12–23 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 24,
+       "departures": 24,
+       "every": "uneven: waits up to 26 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 19,
+       "departures": 19,
+       "every": "every 15–22 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 13,
+       "departures": 13,
+       "every": "every 18–30 min"
+      },
+      "Late (11 PM–2 AM)": {
+       "trips": 3,
+       "departures": 3,
+       "every": "every 13–22 min"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 1,
+       "departures": 1,
+       "every": "too few trips for a regular frequency"
+      }
+     }
+    },
+    {
+     "towards": [
+      "Express - Innovation / Highway 15 via CFB",
+      "Express - Innovation / Highway 15",
+      "CFB Kingston"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 16,
+       "departures": 16,
+       "every": "every 15–30 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 14,
+       "departures": 14,
+       "every": "every 30 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 22,
+       "departures": 22,
+       "every": "every 11 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 9,
+       "departures": 9,
+       "every": "every 30 min"
+      },
+      "Late (11 PM–2 AM)": {
+       "trips": 1,
+       "departures": 1,
+       "every": "too few trips for a regular frequency"
+      }
+     }
+    }
+   ],
+   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
+  },
+  "mapLink": "https://www.transitatlas.fyi/?agencies=kingston&day=Weekday",
+  "scheduleValidThrough": "2027-05-02",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## trip-kingston

```diff
- {
-  "agency": "Kingston Transit",
-  "from": [
-   "Downtown"
-  ],
-  "to": [
-   "St. Lawrence College"
-  ],
-  "day": "Weekday",
-  "scheduleRead": "Monday",
-  "scheduleValidThrough": "2027-05-02",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
-  "routes": [
-   {
-    "route": "N1 — Night",
-    "trips": 8,
-    "typicalMinutes": 14,
-    "shortest": 14,
-    "longest": 14,
-    "byHour": [
-     {
-      "leaving": "12–1 AM",
-      "minutes": 14
-     },
-     {
-      "leaving": "1–2 AM",
-      "minutes": 14
-     }
-    ],
-    "outsidePeriods": "Includes 2 trips leaving outside Atlas's periods (6 AM to 6 AM the next morning), at 4:39 AM and 5:41 AM; stop and route figures read the periods only, so they count 2 fewer."
-   },
-   {
-    "route": "1 — Montreal St - St Lawrence College",
-    "trips": 35,
-    "typicalMinutes": 16,
-    "shortest": 13,
-    "longest": 18,
-    "byHour": [
-     {
-      "leaving": "6–7 AM",
-      "minutes": 13
-     },
-     {
-      "leaving": "7–8 AM",
-      "minutes": 15
-     },
-     {
-      "leaving": "8–9 AM",
-      "minutes": 16
-     },
-     {
-      "leaving": "9–10 AM",
-      "minutes": 16
-     },
-     {
-      "leaving": "10–11 AM",
-      "minutes": 16
-     },
-     {
-      "leaving": "11 AM–12 PM",
-      "minutes": 16
-     },
-     {
-      "leaving": "12–1 PM",
-      "minutes": 16
-     },
-     {
-      "leaving": "1–2 PM",
-      "minutes": 16
-     },
-     {
-      "leaving": "2–3 PM",
-      "minutes": 18
-     },
-     {
-      "leaving": "3–4 PM",
-      "minutes": 18
-     },
-     {
-      "leaving": "4–5 PM",
-      "minutes": 18
-     },
-     {
-      "leaving": "5–6 PM",
-      "minutes": 17
-     },
-     {
-      "leaving": "6–7 PM",
-      "minutes": 16
-     },
-     {
-      "leaving": "7–8 PM",
-      "minutes": 16
-     },
-     {
-      "leaving": "8–9 PM",
-      "minutes": 15
-     },
-     {
-      "leaving": "9–10 PM",
-      "minutes": 15
-     },
-     {
-      "leaving": "10–11 PM",
-      "minutes": 15
-     }
-    ]
-   },
-   {
-    "route": "12 — St. Lawrence College - CFB Kingston",
-    "trips": 24,
-    "typicalMinutes": 16,
-    "shortest": 13,
-    "longest": 18,
-    "byHour": [
-     {
-      "leaving": "7–8 AM",
-      "minutes": 15
-     },
-     {
-      "leaving": "8–9 AM",
-      "minutes": 15
-     },
-     {
-      "leaving": "9–10 AM",
-      "minutes": 16
-     },
-     {
-      "leaving": "10–11 AM",
-      "minutes": 16
-     },
-     {
-      "leaving": "11 AM–12 PM",
-      "minutes": 16
-     },
-     {
-      "leaving": "12–1 PM",
-      "minutes": 16
-     },
-     {
-      "leaving": "1–2 PM",
-      "minutes": 16
-     },
-     {
-      "leaving": "2–3 PM",
-      "minutes": 17
-     },
-     {
-      "leaving": "3–4 PM",
-      "minutes": 18
-     },
-     {
-      "leaving": "4–5 PM",
-      "minutes": 18
-     },
-     {
-      "leaving": "5–6 PM",
-      "minutes": 17
-     }
-    ]
-   }
-  ],
-  "note": "Scheduled minutes from leaving the first stop to arriving at the second; an hour with fewer than two trips has no figure and is left out of byHour, so a missing hour can still have a trip. One direction only: trips that leave from_stop and later reach to_stop. For the other way, call trip_time again with the stops swapped.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Kingston Transit",
+  "from": [
+   "Downtown"
+  ],
+  "to": [
+   "St. Lawrence College"
+  ],
+  "day": "Weekday",
+  "scheduleRead": "Monday",
+  "scheduleValidThrough": "2027-05-02",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 2, 2027.",
+  "routes": [
+   {
+    "route": "N1 — Night",
+    "trips": 8,
+    "typicalMinutes": 14,
+    "shortest": 14,
+    "longest": 14,
+    "byHour": [
+     {
+      "leaving": "12–1 AM",
+      "minutes": 14
+     },
+     {
+      "leaving": "1–2 AM",
+      "minutes": 14
+     }
+    ]
+   },
+   {
+    "route": "1 — Montreal St - St Lawrence College",
+    "trips": 35,
+    "typicalMinutes": 16,
+    "shortest": 13,
+    "longest": 18,
+    "byHour": [
+     {
+      "leaving": "6–7 AM",
+      "minutes": 13
+     },
+     {
+      "leaving": "7–8 AM",
+      "minutes": 15
+     },
+     {
+      "leaving": "8–9 AM",
+      "minutes": 16
+     },
+     {
+      "leaving": "9–10 AM",
+      "minutes": 16
+     },
+     {
+      "leaving": "10–11 AM",
+      "minutes": 16
+     },
+     {
+      "leaving": "11 AM–12 PM",
+      "minutes": 16
+     },
+     {
+      "leaving": "12–1 PM",
+      "minutes": 16
+     },
+     {
+      "leaving": "1–2 PM",
+      "minutes": 16
+     },
+     {
+      "leaving": "2–3 PM",
+      "minutes": 18
+     },
+     {
+      "leaving": "3–4 PM",
+      "minutes": 18
+     },
+     {
+      "leaving": "4–5 PM",
+      "minutes": 18
+     },
+     {
+      "leaving": "5–6 PM",
+      "minutes": 17
+     },
+     {
+      "leaving": "6–7 PM",
+      "minutes": 16
+     },
+     {
+      "leaving": "7–8 PM",
+      "minutes": 16
+     },
+     {
+      "leaving": "8–9 PM",
+      "minutes": 15
+     },
+     {
+      "leaving": "9–10 PM",
+      "minutes": 15
+     },
+     {
+      "leaving": "10–11 PM",
+      "minutes": 15
+     }
+    ]
+   },
+   {
+    "route": "12 — St. Lawrence College - CFB Kingston",
+    "trips": 24,
+    "typicalMinutes": 16,
+    "shortest": 13,
+    "longest": 18,
+    "byHour": [
+     {
+      "leaving": "7–8 AM",
+      "minutes": 15
+     },
+     {
+      "leaving": "8–9 AM",
+      "minutes": 15
+     },
+     {
+      "leaving": "9–10 AM",
+      "minutes": 16
+     },
+     {
+      "leaving": "10–11 AM",
+      "minutes": 16
+     },
+     {
+      "leaving": "11 AM–12 PM",
+      "minutes": 16
+     },
+     {
+      "leaving": "12–1 PM",
+      "minutes": 16
+     },
+     {
+      "leaving": "1–2 PM",
+      "minutes": 16
+     },
+     {
+      "leaving": "2–3 PM",
+      "minutes": 17
+     },
+     {
+      "leaving": "3–4 PM",
+      "minutes": 18
+     },
+     {
+      "leaving": "4–5 PM",
+      "minutes": 18
+     },
+     {
+      "leaving": "5–6 PM",
+      "minutes": 17
+     }
+    ]
+   }
+  ],
+  "note": "Scheduled minutes from leaving the first stop to arriving at the second; an hour with fewer than two trips has no figure and is left out of byHour, so a missing hour can still have a trip. One direction only: trips that leave from_stop and later reach to_stop. For the other way, call trip_time again with the stops swapped.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[Contains information licensed under the Open Data Licence – City of Kingston.](https://cityofkingston.ca/media/wtpgpkb0/gis_license_opendata.pdf)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## stop-cambus-busiest

```diff
- {
-  "agency": "CAMBUS (University of Iowa)",
-  "day": "Weekday",
-  "matched": "Dental College",
-  "stopsRead": 1,
-  "reads": "Departures at Dental College, toward each destination, as the map's stop card shows them.",
-  "routes": [
-   {
-    "route": "31",
-    "name": "31 — Red Route",
-    "destinations": [
-     {
-      "towards": "Loop",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 15 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 15 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "34",
-    "name": "34 — Research Park",
-    "destinations": [
-     {
-      "towards": "Health Science East",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 25 min",
-       "Midday (9 AM–3 PM)": "every 50 min",
-       "PM peak (3–7 PM)": "every 32 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "42",
-    "name": "42 — Hawkeye-Pentacrest",
-    "destinations": [
-     {
-      "towards": "Loop",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 20 min",
-       "Midday (9 AM–3 PM)": "every 40 min",
-       "PM peak (3–7 PM)": "every 20 min",
-       "Evening (7–11 PM)": "every 40 min until 8:39 PM"
-      }
-     }
-    ]
-   },
-   {
-    "route": "52",
-    "name": "52 — Finkbine-Pentacrest",
-    "destinations": [
-     {
-      "towards": "Loop",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 15 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 15 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ]
-   }
-  ],
-  "allRoutes": {
-   "stops": [
-    {
-     "towards": [
-      "Loop",
-      "Health Science East"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 37,
-       "departures": 37,
-       "every": "every 5–15 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 41,
-       "departures": 41,
-       "every": "every 14–28 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 42,
-       "departures": 41,
-       "every": "every 10–17 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 12,
-       "departures": 12,
-       "every": "every 17–25 min"
-      }
-     }
-    }
-   ],
-   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
-  },
-  "mapLink": "https://www.transitatlas.fyi/?agencies=cambus&day=Weekday",
-  "scheduleValidThrough": "2027-03-01",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until March 1, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "CAMBUS (University of Iowa)",
+  "day": "Weekday",
+  "matched": "Dental College",
+  "stopsRead": 1,
+  "reads": "Departures at Dental College, toward each destination, as the map's stop card shows them.",
+  "routes": [
+   {
+    "route": "31",
+    "name": "31 — Red Route",
+    "destinations": [
+     {
+      "towards": "Loop",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 15 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 15 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "34",
+    "name": "34 — Research Park",
+    "destinations": [
+     {
+      "towards": "Health Science East",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 25 min",
+       "Midday (9 AM–3 PM)": "every 50 min",
+       "PM peak (3–7 PM)": "every 32 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "42",
+    "name": "42 — Hawkeye-Pentacrest",
+    "destinations": [
+     {
+      "towards": "Loop",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 20 min",
+       "Midday (9 AM–3 PM)": "every 40 min",
+       "PM peak (3–7 PM)": "every 20 min",
+       "Evening (7–11 PM)": "every 40 min until 8:39 PM"
+      }
+     }
+    ]
+   },
+   {
+    "route": "52",
+    "name": "52 — Finkbine-Pentacrest",
+    "destinations": [
+     {
+      "towards": "Loop",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 15 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 15 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ]
+   }
+  ],
+  "allRoutes": {
+   "stops": [
+    {
+     "towards": [
+      "Loop",
+      "Health Science East"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 37,
+       "departures": 37,
+       "every": "every 5–15 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 41,
+       "departures": 41,
+       "every": "every 14–28 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 42,
+       "departures": 41,
+       "every": "every 10–17 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 12,
+       "departures": 12,
+       "every": "every 17–25 min"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 1,
+       "departures": 1,
+       "every": "too few trips for a regular frequency"
+      }
+     }
+    }
+   ],
+   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
+  },
+  "mapLink": "https://www.transitatlas.fyi/?agencies=cambus&day=Weekday",
+  "scheduleValidThrough": "2027-03-01",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until March 1, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## trip-cambus

```diff
- {
-  "agency": "CAMBUS",
-  "from": [
-   "Dental College"
-  ],
-  "to": [
-   "Newton Rd - MERF"
-  ],
-  "day": "Weekday",
-  "scheduleRead": "Monday",
-  "scheduleValidThrough": "2027-03-01",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until March 1, 2027.",
-  "routes": [
-   {
-    "route": "42 — Hawkeye-Pentacrest",
-    "trips": 30,
-    "typicalMinutes": 2,
-    "shortest": 2,
-    "longest": 2,
-    "byHour": [
-     {
-      "leaving": "6–7 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "7–8 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "8–9 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "10–11 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "12–1 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "2–3 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "3–4 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "4–5 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "5–6 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "6–7 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "7–8 PM",
-      "minutes": 2
-     }
-    ]
-   },
-   {
-    "route": "31 — Red Route",
-    "trips": 40,
-    "typicalMinutes": 2,
-    "shortest": 2,
-    "longest": 2,
-    "byHour": [
-     {
-      "leaving": "6–7 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "7–8 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "8–9 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "9–10 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "10–11 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "11 AM–12 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "12–1 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "1–2 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "2–3 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "3–4 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "4–5 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "5–6 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "6–7 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "7–8 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "8–9 PM",
-      "minutes": 2
-     }
-    ]
-   },
-   {
-    "route": "52 — Finkbine-Pentacrest",
-    "trips": 41,
-    "typicalMinutes": 3,
-    "shortest": 2,
-    "longest": 3,
-    "byHour": [
-     {
-      "leaving": "6–7 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "7–8 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "8–9 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "9–10 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "10–11 AM",
-      "minutes": 2
-     },
-     {
-      "leaving": "11 AM–12 PM",
-      "minutes": 2
-     },
-     {
-      "leaving": "12–1 PM",
-      "minutes": 3
-     },
-     {
-      "leaving": "1–2 PM",
-      "minutes": 3
-     },
-     {
-      "leaving": "2–3 PM",
-      "minutes": 3
-     },
-     {
-      "leaving": "3–4 PM",
-      "minutes": 3
-     },
-     {
-      "leaving": "4–5 PM",
-      "minutes": 3
-     },
-     {
-      "leaving": "5–6 PM",
-      "minutes": 3
-     },
-     {
-      "leaving": "6–7 PM",
-      "minutes": 3
-     },
-     {
-      "leaving": "7–8 PM",
-      "minutes": 3
-     },
-     {
-      "leaving": "8–9 PM",
-      "minutes": 3
-     }
-    ],
-    "outsidePeriods": "Includes 1 trip leaving outside Atlas's periods (6 AM to 6 AM the next morning), at 5:45 AM; stop and route figures read the periods only, so they count 1 fewer."
-   }
-  ],
-  "note": "Scheduled minutes from leaving the first stop to arriving at the second; an hour with fewer than two trips has no figure and is left out of byHour, so a missing hour can still have a trip. One direction only: trips that leave from_stop and later reach to_stop. For the other way, call trip_time again with the stops swapped.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "CAMBUS",
+  "from": [
+   "Dental College"
+  ],
+  "to": [
+   "Newton Rd - MERF"
+  ],
+  "day": "Weekday",
+  "scheduleRead": "Monday",
+  "scheduleValidThrough": "2027-03-01",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until March 1, 2027.",
+  "routes": [
+   {
+    "route": "42 — Hawkeye-Pentacrest",
+    "trips": 30,
+    "typicalMinutes": 2,
+    "shortest": 2,
+    "longest": 2,
+    "byHour": [
+     {
+      "leaving": "6–7 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "7–8 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "8–9 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "10–11 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "12–1 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "2–3 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "3–4 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "4–5 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "5–6 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "6–7 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "7–8 PM",
+      "minutes": 2
+     }
+    ]
+   },
+   {
+    "route": "31 — Red Route",
+    "trips": 40,
+    "typicalMinutes": 2,
+    "shortest": 2,
+    "longest": 2,
+    "byHour": [
+     {
+      "leaving": "6–7 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "7–8 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "8–9 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "9–10 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "10–11 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "11 AM–12 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "12–1 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "1–2 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "2–3 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "3–4 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "4–5 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "5–6 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "6–7 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "7–8 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "8–9 PM",
+      "minutes": 2
+     }
+    ]
+   },
+   {
+    "route": "52 — Finkbine-Pentacrest",
+    "trips": 41,
+    "typicalMinutes": 3,
+    "shortest": 2,
+    "longest": 3,
+    "byHour": [
+     {
+      "leaving": "6–7 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "7–8 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "8–9 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "9–10 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "10–11 AM",
+      "minutes": 2
+     },
+     {
+      "leaving": "11 AM–12 PM",
+      "minutes": 2
+     },
+     {
+      "leaving": "12–1 PM",
+      "minutes": 3
+     },
+     {
+      "leaving": "1–2 PM",
+      "minutes": 3
+     },
+     {
+      "leaving": "2–3 PM",
+      "minutes": 3
+     },
+     {
+      "leaving": "3–4 PM",
+      "minutes": 3
+     },
+     {
+      "leaving": "4–5 PM",
+      "minutes": 3
+     },
+     {
+      "leaving": "5–6 PM",
+      "minutes": 3
+     },
+     {
+      "leaving": "6–7 PM",
+      "minutes": 3
+     },
+     {
+      "leaving": "7–8 PM",
+      "minutes": 3
+     },
+     {
+      "leaving": "8–9 PM",
+      "minutes": 3
+     }
+    ]
+   }
+  ],
+  "note": "Scheduled minutes from leaving the first stop to arriving at the second; an hour with fewer than two trips has no figure and is left out of byHour, so a missing hour can still have a trip. One direction only: trips that leave from_stop and later reach to_stop. For the other way, call trip_time again with the stops swapped.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## stop-emerygoround-busiest

```diff
- {
-  "agency": "Emery Go-Round",
-  "day": "Weekday",
-  "matched": "MacArthur BART Station (Timepoint)",
-  "stopsRead": 1,
-  "reads": "Departures at MacArthur BART Station (Timepoint), toward each destination, as the map's stop card shows them.",
-  "loopsBackHereNote": "A row with loopsBackHere has trips headed back to MacArthur BART Station (Timepoint) itself (a loop), so it names no other destination.",
-  "routes": [
-   {
-    "route": "Hollis",
-    "name": "Hollis",
-    "destinations": [
-     {
-      "towards": null,
-      "loopsBackHere": true,
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 15 min",
-       "Midday (9 AM–3 PM)": "every 15 min",
-       "PM peak (3–7 PM)": "every 15 min",
-       "Evening (7–11 PM)": "every 15 min"
-      }
-     },
-     {
-      "towards": "Berkeley Bowl SB (Timepoint)",
-      "direction": 0,
-      "periods": {
-       "Evening (7–11 PM)": "every 18 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "Shell/Pow",
-    "name": "Shell/Pow — Shellmound/Powell WD",
-    "destinations": [
-     {
-      "towards": "Holi",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 15 min",
-       "Midday (9 AM–3 PM)": "every 15 min",
-       "PM peak (3–7 PM)": "every 15 min",
-       "Evening (7–11 PM)": "every 15 min"
-      }
-     }
-    ]
-   }
-  ],
-  "servedWithoutDepartures": [
-   "Hollis/Holi",
-   "Shell/Pow Sat",
-   "Shell/Pow Sun"
-  ],
-  "servedWithoutDeparturesNote": "Routes Hollis/Holi, Shell/Pow Sat, Shell/Pow Sun stop here, but no trip leaves from this stop on this day (often because the trips end here), so Atlas gives no figure for them at this stop.",
-  "allRoutes": {
-   "stops": [
-    {
-     "towards": [
-      "Holi",
-      "MacArthur BART Station (Timepoint)",
-      "Berkeley Bowl SB (Timepoint)"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 24,
-       "departures": 12,
-       "every": "every 15 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 50,
-       "departures": 26,
-       "every": "every 15 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 34,
-       "departures": 18,
-       "every": "every 15 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 23,
-       "departures": 14,
-       "every": "every 15 min"
-      }
-     }
-    }
-   ],
-   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
-  },
-  "mapLink": "https://www.transitatlas.fyi/?agencies=emerygoround&day=Weekday",
-  "scheduleValidThrough": "2027-11-27",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until November 27, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Emery Go-Round",
+  "day": "Weekday",
+  "matched": "MacArthur BART Station (Timepoint)",
+  "stopsRead": 1,
+  "reads": "Departures at MacArthur BART Station (Timepoint), toward each destination, as the map's stop card shows them.",
+  "loopsBackHereNote": "A row with loopsBackHere has trips headed back to MacArthur BART Station (Timepoint) itself (a loop), so it names no other destination.",
+  "routes": [
+   {
+    "route": "Hollis",
+    "name": "Hollis",
+    "destinations": [
+     {
+      "towards": null,
+      "loopsBackHere": true,
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 15 min",
+       "Midday (9 AM–3 PM)": "every 15 min",
+       "PM peak (3–7 PM)": "every 15 min",
+       "Evening (7–11 PM)": "every 15 min"
+      }
+     },
+     {
+      "towards": "Berkeley Bowl SB (Timepoint)",
+      "direction": 0,
+      "periods": {
+       "Evening (7–11 PM)": "every 18 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "Shell/Pow",
+    "name": "Shell/Pow — Shellmound/Powell WD",
+    "destinations": [
+     {
+      "towards": "Holi",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 15 min",
+       "Midday (9 AM–3 PM)": "every 15 min",
+       "PM peak (3–7 PM)": "every 15 min",
+       "Evening (7–11 PM)": "every 15 min"
+      }
+     }
+    ]
+   }
+  ],
+  "servedWithoutDepartures": [
+   "Hollis/Holi",
+   "Shell/Pow Sat",
+   "Shell/Pow Sun"
+  ],
+  "servedWithoutDeparturesNote": "Routes Hollis/Holi, Shell/Pow Sat, Shell/Pow Sun stop here, but no trip leaves from this stop on this day (often because the trips end here), so Atlas gives no figure for them at this stop.",
+  "allRoutes": {
+   "stops": [
+    {
+     "towards": [
+      "Holi",
+      "MacArthur BART Station (Timepoint)",
+      "Berkeley Bowl SB (Timepoint)"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 24,
+       "departures": 12,
+       "every": "every 15 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 50,
+       "departures": 26,
+       "every": "every 15 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 34,
+       "departures": 18,
+       "every": "every 15 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 23,
+       "departures": 14,
+       "every": "every 15 min"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 1,
+       "departures": 1,
+       "every": "too few trips for a regular frequency"
+      }
+     }
+    }
+   ],
+   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
+  },
+  "mapLink": "https://www.transitatlas.fyi/?agencies=emerygoround&day=Weekday",
+  "scheduleValidThrough": "2027-11-27",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until November 27, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## stop-whistler-busiest

```diff
- {
-  "agency": "BC Transit (Whistler)",
-  "day": "Weekday",
-  "matched": "Village Gate Blvd at Northlands Blvd",
-  "stopsRead": 3,
-  "reads": "Departures at Village Gate Blvd at Northlands Blvd, toward each destination, as the map's stop card shows them.",
-  "eachStop": [
-   {
-    "stopId": "102456",
-    "routes": [
-     "4",
-     "6",
-     "20",
-     "20X",
-     "21",
-     "25",
-     "30",
-     "31",
-     "32",
-     "33"
-    ]
-   },
-   {
-    "stopId": "102455",
-    "routes": [
-     "6",
-     "20",
-     "20X",
-     "21",
-     "25",
-     "30",
-     "31"
-    ]
-   },
-   {
-    "stopId": "130007",
-    "routes": [
-     "10"
-    ]
-   }
-  ],
-  "eachStopNote": "3 stops share this name (often each side of the street or each platform); the figures read them together, as the map's stop card does. To ask about one of them alone, call again with its stop_id.",
-  "routes": [
-   {
-    "route": "4",
-    "name": "4 — Marketplace Shuttle Free Service",
-    "destinations": [
-     {
-      "towards": "Marketplace - Free Shuttle",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 8 min",
-       "Midday (9 AM–3 PM)": "every 12 min",
-       "PM peak (3–7 PM)": "every 10 min",
-       "Evening (7–11 PM)": "every 15 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "6",
-    "name": "6 — Tapley's/Blueberry",
-    "destinations": [
-     {
-      "towards": "Gondola Transit Exch Bay 6",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 30 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min",
-       "Evening (7–11 PM)": "every 30 min",
-       "Late (11 PM–2 AM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "10",
-    "name": "10 — Valley Express",
-    "destinations": [
-     {
-      "towards": "Cheakamus via Millar Creek - Valley Exp",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 25 min",
-       "Midday (9 AM–3 PM)": "every 25 min"
-      }
-     },
-     {
-      "towards": "Cheakamus - Valley Exp",
-      "direction": 1,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 25 min",
-       "PM peak (3–7 PM)": "every 21 min",
-       "Evening (7–11 PM)": "every 27 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "20",
-    "name": "20 — Cheakamus",
-    "destinations": [
-     {
-      "towards": "Village",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 30 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "Late (11 PM–2 AM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Village - via Function Jct",
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Cheakamus - via Function Jct",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 30 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "Late (11 PM–2 AM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Cheakamus Crossing at Bayly Park",
-      "direction": 1,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min",
-       "Evening (7–11 PM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "20X",
-    "name": "20X — Cheakamus Express",
-    "destinations": [
-     {
-      "towards": "Village Exp",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 30 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Village Exp- via Function Jct",
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Cheakamus Exp - via Function Jct",
-      "direction": 1,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Cheakamus Exp",
-      "direction": 1,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "21",
-    "name": "21 — Spring Creek",
-    "destinations": [
-     {
-      "towards": "Village",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 31 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min",
-       "Evening (7–11 PM)": "every 30 min",
-       "Late (11 PM–2 AM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Spring Creek Dr at Khyber Lane",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 31 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min",
-       "Evening (7–11 PM)": "every 30 min",
-       "Late (11 PM–2 AM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "30",
-    "name": "30 — Emerald",
-    "destinations": [
-     {
-      "towards": "Alpine/Emerald - via Nesters",
-      "direction": 0,
-      "periods": {
-       "Evening (7–11 PM)": "every 30 min",
-       "Late (11 PM–2 AM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "31",
-    "name": "31 — Alpine",
-    "destinations": [
-     {
-      "towards": "Alpine - via Nesters",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 15 min",
-       "Midday (9 AM–3 PM)": "every 41 min",
-       "PM peak (3–7 PM)": "every 15 min"
-      }
-     },
-     {
-      "towards": "Village",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 16 min",
-       "Midday (9 AM–3 PM)": "every 33 min",
-       "PM peak (3–7 PM)": "every 15 min",
-       "Evening (7–11 PM)": "2 trips from 7⁠–⁠9 PM"
-      }
-     }
-    ]
-   },
-   {
-    "route": "32",
-    "name": "32 — Emerald",
-    "destinations": [
-     {
-      "towards": "Emerald - via Spruve Grv",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 30 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 30 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "33",
-    "name": "33 — Alpine/Village",
-    "destinations": [
-     {
-      "towards": "Alpine - via Spruce Grv",
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 41 min"
-      }
-     }
-    ]
-   }
-  ],
-  "noCardRow": [
-   "25"
-  ],
-  "noCardRowNote": "The map's stop card has no row for route 25 at this stop, so Atlas gives no figure for it here, but the timetable lists its departures from this stop and allRoutes counts them. Ask with the route for its own departures.",
-  "allRoutes": {
-   "stops": [
-    {
-     "towards": [
-      "Marketplace - Free Shuttle",
-      "Gondola Transit Exch Bay 6",
-      "Spring Creek Dr at Khyber Lane",
-      "Alpine - via Nesters"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 47,
-       "departures": 42,
-       "every": "every 4 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 99,
-       "departures": 84,
-       "every": "every 8–13 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 73,
-       "departures": 59,
-       "every": "uneven: waits up to 12 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 42,
-       "departures": 36,
-       "every": "uneven: waits up to 15 min"
-      },
-      "Late (11 PM–2 AM)": {
-       "trips": 22,
-       "departures": 22,
-       "every": "every 8–16 min"
-      },
-      "Overnight (2–6 AM)": {
-       "trips": 5,
-       "departures": 5,
-       "every": "uneven: waits up to 152 min"
-      }
-     }
-    },
-    {
-     "towards": [
-      "Village",
-      "Gondola Transit Exch Bay 6",
-      "Village - via Function Jct",
-      "Village Exp- via Function Jct"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 30,
-       "departures": 27,
-       "every": "uneven: waits up to 27 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 59,
-       "departures": 57,
-       "every": "every 11–20 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 43,
-       "departures": 39,
-       "every": "every 6–19 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 31,
-       "departures": 25,
-       "every": "every 10–19 min"
-      },
-      "Late (11 PM–2 AM)": {
-       "trips": 22,
-       "departures": 21,
-       "every": "every 10–18 min"
-      },
-      "Overnight (2–6 AM)": {
-       "trips": 6,
-       "departures": 6,
-       "every": "uneven: waits up to 150 min"
-      }
-     }
-    },
-    {
-     "towards": [
-      "Cheakamus - Valley Exp",
-      "Cheakamus via Millar Creek - Valley Exp"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 7,
-       "departures": 7,
-       "every": "every 25 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 14,
-       "departures": 14,
-       "every": "every 26 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 10,
-       "departures": 10,
-       "every": "every 23 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 9,
-       "departures": 9,
-       "every": "every 28 min"
-      }
-     }
-    }
-   ],
-   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
-  },
-  "mapLink": "https://www.transitatlas.fyi/?agencies=whistler&day=Weekday",
-  "scheduleValidThrough": "2027-04-17",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 17, 2027.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "Schedules provided by BC Transit (Whistler) under the [BC Transit Open Data Terms of Use](https://www.bctransit.com/open-data/terms-of-use).",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "BC Transit (Whistler)",
+  "day": "Weekday",
+  "matched": "Village Gate Blvd at Northlands Blvd",
+  "stopsRead": 3,
+  "reads": "Departures at Village Gate Blvd at Northlands Blvd, toward each destination, as the map's stop card shows them.",
+  "eachStop": [
+   {
+    "stopId": "102456",
+    "routes": [
+     "4",
+     "6",
+     "20",
+     "20X",
+     "21",
+     "25",
+     "30",
+     "31",
+     "32",
+     "33"
+    ]
+   },
+   {
+    "stopId": "102455",
+    "routes": [
+     "6",
+     "20",
+     "20X",
+     "21",
+     "25",
+     "30",
+     "31"
+    ]
+   },
+   {
+    "stopId": "130007",
+    "routes": [
+     "10"
+    ]
+   }
+  ],
+  "eachStopNote": "3 stops share this name (often each side of the street or each platform); the figures read them together, as the map's stop card does. To ask about one of them alone, call again with its stop_id.",
+  "routes": [
+   {
+    "route": "4",
+    "name": "4 — Marketplace Shuttle Free Service",
+    "destinations": [
+     {
+      "towards": "Marketplace - Free Shuttle",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 8 min",
+       "Midday (9 AM–3 PM)": "every 12 min",
+       "PM peak (3–7 PM)": "every 10 min",
+       "Evening (7–11 PM)": "every 15 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "6",
+    "name": "6 — Tapley's/Blueberry",
+    "destinations": [
+     {
+      "towards": "Gondola Transit Exch Bay 6",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 30 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min",
+       "Evening (7–11 PM)": "every 30 min",
+       "Late (11 PM–2 AM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "10",
+    "name": "10 — Valley Express",
+    "destinations": [
+     {
+      "towards": "Cheakamus via Millar Creek - Valley Exp",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 25 min",
+       "Midday (9 AM–3 PM)": "every 25 min"
+      }
+     },
+     {
+      "towards": "Cheakamus - Valley Exp",
+      "direction": 1,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 25 min",
+       "PM peak (3–7 PM)": "every 21 min",
+       "Evening (7–11 PM)": "every 27 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "20",
+    "name": "20 — Cheakamus",
+    "destinations": [
+     {
+      "towards": "Village",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 30 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "Late (11 PM–2 AM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Village - via Function Jct",
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Cheakamus - via Function Jct",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 30 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "Late (11 PM–2 AM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Cheakamus Crossing at Bayly Park",
+      "direction": 1,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min",
+       "Evening (7–11 PM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "20X",
+    "name": "20X — Cheakamus Express",
+    "destinations": [
+     {
+      "towards": "Village Exp",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 30 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Village Exp- via Function Jct",
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Cheakamus Exp - via Function Jct",
+      "direction": 1,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Cheakamus Exp",
+      "direction": 1,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "21",
+    "name": "21 — Spring Creek",
+    "destinations": [
+     {
+      "towards": "Village",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 31 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min",
+       "Evening (7–11 PM)": "every 30 min",
+       "Late (11 PM–2 AM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Spring Creek Dr at Khyber Lane",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 31 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min",
+       "Evening (7–11 PM)": "every 30 min",
+       "Late (11 PM–2 AM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "30",
+    "name": "30 — Emerald",
+    "destinations": [
+     {
+      "towards": "Alpine/Emerald - via Nesters",
+      "direction": 0,
+      "periods": {
+       "Evening (7–11 PM)": "every 30 min",
+       "Late (11 PM–2 AM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "31",
+    "name": "31 — Alpine",
+    "destinations": [
+     {
+      "towards": "Alpine - via Nesters",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 15 min",
+       "Midday (9 AM–3 PM)": "every 41 min",
+       "PM peak (3–7 PM)": "every 15 min"
+      }
+     },
+     {
+      "towards": "Village",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 16 min",
+       "Midday (9 AM–3 PM)": "every 33 min",
+       "PM peak (3–7 PM)": "every 15 min",
+       "Evening (7–11 PM)": "2 trips from 7⁠–⁠9 PM"
+      }
+     }
+    ]
+   },
+   {
+    "route": "32",
+    "name": "32 — Emerald",
+    "destinations": [
+     {
+      "towards": "Emerald - via Spruve Grv",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 30 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 30 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "33",
+    "name": "33 — Alpine/Village",
+    "destinations": [
+     {
+      "towards": "Alpine - via Spruce Grv",
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 41 min"
+      }
+     }
+    ]
+   }
+  ],
+  "noCardRow": [
+   "25"
+  ],
+  "noCardRowNote": "The map's stop card has no row for route 25 at this stop, so Atlas gives no figure for it here, but the timetable lists its departures from this stop and allRoutes counts them. Ask with the route for its own departures.",
+  "allRoutes": {
+   "stops": [
+    {
+     "towards": [
+      "Marketplace - Free Shuttle",
+      "Gondola Transit Exch Bay 6",
+      "Spring Creek Dr at Khyber Lane",
+      "Alpine - via Nesters"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 47,
+       "departures": 42,
+       "every": "every 4 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 99,
+       "departures": 84,
+       "every": "every 8–13 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 73,
+       "departures": 59,
+       "every": "uneven: waits up to 12 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 42,
+       "departures": 36,
+       "every": "uneven: waits up to 15 min"
+      },
+      "Late (11 PM–2 AM)": {
+       "trips": 22,
+       "departures": 22,
+       "every": "every 8–16 min"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 7,
+       "departures": 7,
+       "every": "uneven: waits up to 152 min"
+      }
+     }
+    },
+    {
+     "towards": [
+      "Village",
+      "Gondola Transit Exch Bay 6",
+      "Village - via Function Jct",
+      "Village Exp- via Function Jct"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 30,
+       "departures": 27,
+       "every": "uneven: waits up to 27 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 59,
+       "departures": 57,
+       "every": "every 11–20 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 43,
+       "departures": 39,
+       "every": "every 6–19 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 31,
+       "departures": 25,
+       "every": "every 10–19 min"
+      },
+      "Late (11 PM–2 AM)": {
+       "trips": 22,
+       "departures": 21,
+       "every": "every 10–18 min"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 8,
+       "departures": 7,
+       "every": "uneven: waits up to 150 min"
+      }
+     }
+    },
+    {
+     "towards": [
+      "Cheakamus - Valley Exp",
+      "Cheakamus via Millar Creek - Valley Exp"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 7,
+       "departures": 7,
+       "every": "every 25 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 14,
+       "departures": 14,
+       "every": "every 26 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 10,
+       "departures": 10,
+       "every": "every 23 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 9,
+       "departures": 9,
+       "every": "every 28 min"
+      }
+     }
+    }
+   ],
+   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
+  },
+  "mapLink": "https://www.transitatlas.fyi/?agencies=whistler&day=Weekday",
+  "scheduleValidThrough": "2027-04-17",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 17, 2027.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "Schedules provided by BC Transit (Whistler) under the [BC Transit Open Data Terms of Use](https://www.bctransit.com/open-data/terms-of-use).",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## trip-whistler

```diff
- {
-  "agency": "BC Transit",
-  "from": [
-   "Village Gate Blvd at Northlands Blvd"
-  ],
-  "to": [
-   "Main St - Library / Museum"
-  ],
-  "day": "Weekday",
-  "scheduleRead": "Monday",
-  "scheduleValidThrough": "2027-04-17",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 17, 2027.",
-  "routes": [
-   {
-    "route": "6 — Tapley's/Blueberry",
-    "trips": 19,
-    "typicalMinutes": 1,
-    "shortest": 1,
-    "longest": 1,
-    "byHour": [
-     {
-      "leaving": "6–7 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "7–8 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "9–10 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "9–10 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "10–11 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "11 PM–12 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "12–1 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "1–2 AM",
-      "minutes": 1
-     }
-    ],
-    "outsidePeriods": "Includes 1 trip leaving outside Atlas's periods (6 AM to 6 AM the next morning), at 5:57 AM; stop and route figures read the periods only, so they count 1 fewer."
-   },
-   {
-    "route": "4 — Marketplace Shuttle Free Service",
-    "trips": 78,
-    "typicalMinutes": 1,
-    "shortest": 1,
-    "longest": 1,
-    "byHour": [
-     {
-      "leaving": "6–7 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "7–8 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "8–9 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "9–10 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "10–11 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "11 AM–12 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "12–1 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "1–2 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "2–3 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "3–4 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "4–5 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "5–6 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "6–7 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "7–8 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "8–9 PM",
-      "minutes": 1
-     }
-    ]
-   },
-   {
-    "route": "32 — Emerald",
-    "trips": 11,
-    "typicalMinutes": 1,
-    "shortest": 1,
-    "longest": 1,
-    "byHour": [
-     {
-      "leaving": "8–9 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "9–10 AM",
-      "minutes": 1
-     },
-     {
-      "leaving": "3–4 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "4–5 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "5–6 PM",
-      "minutes": 1
-     }
-    ]
-   },
-   {
-    "route": "33 — Alpine/Village",
-    "trips": 10,
-    "typicalMinutes": 1,
-    "shortest": 1,
-    "longest": 1,
-    "byHour": [
-     {
-      "leaving": "12–1 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "2–3 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "6–7 PM",
-      "minutes": 1
-     }
-    ]
-   },
-   {
-    "route": "31 — Alpine",
-    "trips": 10,
-    "typicalMinutes": 1,
-    "shortest": 1,
-    "longest": 1,
-    "byHour": [
-     {
-      "leaving": "3–4 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "4–5 PM",
-      "minutes": 1
-     },
-     {
-      "leaving": "5–6 PM",
-      "minutes": 1
-     }
-    ]
-   }
-  ],
-  "note": "Scheduled minutes from leaving the first stop to arriving at the second; an hour with fewer than two trips has no figure and is left out of byHour, so a missing hour can still have a trip. One direction only: trips that leave from_stop and later reach to_stop. For the other way, call trip_time again with the stops swapped.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "BC Transit",
+  "from": [
+   "Village Gate Blvd at Northlands Blvd"
+  ],
+  "to": [
+   "Main St - Library / Museum"
+  ],
+  "day": "Weekday",
+  "scheduleRead": "Monday",
+  "scheduleValidThrough": "2027-04-17",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until April 17, 2027.",
+  "routes": [
+   {
+    "route": "6 — Tapley's/Blueberry",
+    "trips": 19,
+    "typicalMinutes": 1,
+    "shortest": 1,
+    "longest": 1,
+    "byHour": [
+     {
+      "leaving": "6–7 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "7–8 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "9–10 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "9–10 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "10–11 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "11 PM–12 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "12–1 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "1–2 AM",
+      "minutes": 1
+     }
+    ]
+   },
+   {
+    "route": "4 — Marketplace Shuttle Free Service",
+    "trips": 78,
+    "typicalMinutes": 1,
+    "shortest": 1,
+    "longest": 1,
+    "byHour": [
+     {
+      "leaving": "6–7 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "7–8 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "8–9 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "9–10 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "10–11 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "11 AM–12 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "12–1 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "1–2 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "2–3 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "3–4 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "4–5 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "5–6 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "6–7 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "7–8 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "8–9 PM",
+      "minutes": 1
+     }
+    ]
+   },
+   {
+    "route": "32 — Emerald",
+    "trips": 11,
+    "typicalMinutes": 1,
+    "shortest": 1,
+    "longest": 1,
+    "byHour": [
+     {
+      "leaving": "8–9 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "9–10 AM",
+      "minutes": 1
+     },
+     {
+      "leaving": "3–4 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "4–5 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "5–6 PM",
+      "minutes": 1
+     }
+    ]
+   },
+   {
+    "route": "33 — Alpine/Village",
+    "trips": 10,
+    "typicalMinutes": 1,
+    "shortest": 1,
+    "longest": 1,
+    "byHour": [
+     {
+      "leaving": "12–1 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "2–3 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "6–7 PM",
+      "minutes": 1
+     }
+    ]
+   },
+   {
+    "route": "31 — Alpine",
+    "trips": 10,
+    "typicalMinutes": 1,
+    "shortest": 1,
+    "longest": 1,
+    "byHour": [
+     {
+      "leaving": "3–4 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "4–5 PM",
+      "minutes": 1
+     },
+     {
+      "leaving": "5–6 PM",
+      "minutes": 1
+     }
+    ]
+   }
+  ],
+  "note": "Scheduled minutes from leaving the first stop to arriving at the second; an hour with fewer than two trips has no figure and is left out of byHour, so a missing hour can still have a trip. One direction only: trips that leave from_stop and later reach to_stop. For the other way, call trip_time again with the stops swapped.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## stop-bc-ferries-busiest

```diff
- {
-  "agency": "BC Ferries",
-  "day": "Weekday",
-  "matched": "Horseshoe Bay (Vancouver)",
-  "stopsRead": 1,
-  "otherStopsNamedAlike": [
-   "Horseshoe Bay (Vancouver) Ferry Terminal"
-  ],
-  "otherStopsNote": "These stops also match the words asked for. Name them, and ask which one is meant if the question could mean another.",
-  "reads": "Departures at Horseshoe Bay (Vancouver), toward each destination, as the map's stop card shows them.",
-  "loopsBackHereNote": "A row with loopsBackHere has trips headed back to Horseshoe Bay (Vancouver) itself (a loop), so it names no other destination.",
-  "routes": [
-   {
-    "route": "12394",
-    "name": "12394 — West Van - Sunshine Coast (Horseshoe Bay-Langdale)",
-    "destinations": [
-     {
-      "towards": null,
-      "loopsBackHere": true,
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 138 min"
-      }
-     },
-     {
-      "towards": "Langdale (Sunshine Coast)",
-      "direction": 1,
-      "periods": {
-       "PM peak (3–7 PM)": "3 trips from 3⁠–⁠4 PM and 5⁠–⁠7 PM"
-      }
-     }
-    ]
-   },
-   {
-    "route": "12400",
-    "name": "12400 — Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
-    "destinations": [
-     {
-      "towards": null,
-      "loopsBackHere": true,
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 78 min",
-       "PM peak (3–7 PM)": "every 83 min",
-       "Evening (7–11 PM)": "every 65 min"
-      }
-     },
-     {
-      "towards": "Bowen Island (Snug Cove)",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "3 trips from 6⁠–⁠9 AM",
-       "Midday (9 AM–3 PM)": "every 78 min",
-       "PM peak (3–7 PM)": "every 80 min",
-       "Evening (7–11 PM)": "every 65 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "12444",
-    "name": "12444 — West Vancouver - Nanaimo (Horseshoe Bay-Departure Bay)",
-    "destinations": [
-     {
-      "towards": null,
-      "loopsBackHere": true,
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 140 min"
-      }
-     }
-    ]
-   }
-  ],
-  "allRoutes": {
-   "stops": [
-    {
-     "towards": [
-      "Bowen Island (Snug Cove)",
-      "Langdale (Sunshine Coast)",
-      "Departure Bay (Nanaimo)"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 5,
-       "departures": 5,
-       "every": "every 35 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 10,
-       "departures": 10,
-       "every": "every 55 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 6,
-       "departures": 6,
-       "every": "every 35 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 6,
-       "departures": 6,
-       "every": "every 39–65 min"
-      },
-      "Late (11 PM–2 AM)": {
-       "trips": 2,
-       "departures": 2,
-       "every": "too few trips for a regular frequency"
-      }
-     }
-    }
-   ],
-   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
-  },
-  "mapLink": "https://www.transitatlas.fyi/?agencies=bc-ferries&day=Weekday",
-  "scheduleValidThrough": "2027-05-06",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 6, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "BC Ferries",
+  "day": "Weekday",
+  "matched": "Horseshoe Bay (Vancouver)",
+  "stopsRead": 1,
+  "otherStopsNamedAlike": [
+   "Horseshoe Bay (Vancouver) Ferry Terminal"
+  ],
+  "otherStopsNote": "These stops also match the words asked for. Name them, and ask which one is meant if the question could mean another.",
+  "reads": "Departures at Horseshoe Bay (Vancouver), toward each destination, as the map's stop card shows them.",
+  "loopsBackHereNote": "A row with loopsBackHere has trips headed back to Horseshoe Bay (Vancouver) itself (a loop), so it names no other destination.",
+  "routes": [
+   {
+    "route": "12394",
+    "name": "12394 — West Van - Sunshine Coast (Horseshoe Bay-Langdale)",
+    "destinations": [
+     {
+      "towards": null,
+      "loopsBackHere": true,
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 138 min"
+      }
+     },
+     {
+      "towards": "Langdale (Sunshine Coast)",
+      "direction": 1,
+      "periods": {
+       "PM peak (3–7 PM)": "3 trips from 3⁠–⁠4 PM and 5⁠–⁠7 PM"
+      }
+     }
+    ]
+   },
+   {
+    "route": "12400",
+    "name": "12400 — Bowen Island - Vancouver (Snug Cove-Horseshoe Bay)",
+    "destinations": [
+     {
+      "towards": null,
+      "loopsBackHere": true,
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 78 min",
+       "PM peak (3–7 PM)": "every 83 min",
+       "Evening (7–11 PM)": "every 65 min"
+      }
+     },
+     {
+      "towards": "Bowen Island (Snug Cove)",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "3 trips from 6⁠–⁠9 AM",
+       "Midday (9 AM–3 PM)": "every 78 min",
+       "PM peak (3–7 PM)": "every 80 min",
+       "Evening (7–11 PM)": "every 65 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "12444",
+    "name": "12444 — West Vancouver - Nanaimo (Horseshoe Bay-Departure Bay)",
+    "destinations": [
+     {
+      "towards": null,
+      "loopsBackHere": true,
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 140 min"
+      }
+     }
+    ]
+   }
+  ],
+  "allRoutes": {
+   "stops": [
+    {
+     "towards": [
+      "Bowen Island (Snug Cove)",
+      "Langdale (Sunshine Coast)",
+      "Departure Bay (Nanaimo)"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 5,
+       "departures": 5,
+       "every": "every 35 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 10,
+       "departures": 10,
+       "every": "every 55 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 6,
+       "departures": 6,
+       "every": "every 35 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 6,
+       "departures": 6,
+       "every": "every 39–65 min"
+      },
+      "Late (11 PM–2 AM)": {
+       "trips": 2,
+       "departures": 2,
+       "every": "too few trips for a regular frequency"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 1,
+       "departures": 1,
+       "every": "too few trips for a regular frequency"
+      }
+     }
+    }
+   ],
+   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
+  },
+  "mapLink": "https://www.transitatlas.fyi/?agencies=bc-ferries&day=Weekday",
+  "scheduleValidThrough": "2027-05-06",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until May 6, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## stop-staten-island-ferry-busiest

```diff
- {
-  "agency": "Staten Island Ferry",
-  "day": "Weekday",
-  "matched": "St. George Ferry Terminal",
-  "stopsRead": 1,
-  "reads": "Departures at St. George Ferry Terminal, toward each destination, as the map's stop card shows them.",
-  "loopsBackHereNote": "A row with loopsBackHere has trips headed back to St. George Ferry Terminal itself (a loop), so it names no other destination.",
-  "routes": [
-   {
-    "route": "SIF",
-    "name": "SIF — Staten Island Ferry",
-    "destinations": [
-     {
-      "towards": null,
-      "loopsBackHere": true,
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 18 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 15 min",
-       "Evening (7–11 PM)": "every 30 min",
-       "Late (11 PM–2 AM)": "every 30 min",
-       "Overnight (2–6 AM)": "every 30 min"
-      }
-     },
-     {
-      "towards": "Whitehall Ferry Terminal",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 15 min",
-       "Midday (9 AM–3 PM)": "every 30 min",
-       "PM peak (3–7 PM)": "every 20 min",
-       "Evening (7–11 PM)": "every 30 min",
-       "Late (11 PM–2 AM)": "every 30 min",
-       "Overnight (2–6 AM)": "every 30 min"
-      }
-     }
-    ]
-   }
-  ],
-  "allRoutes": {
-   "stops": [
-    {
-     "towards": [
-      "Whitehall Ferry Terminal"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 11,
-       "departures": 11,
-       "every": "every 16 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 12,
-       "departures": 12,
-       "every": "every 30 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 13,
-       "departures": 13,
-       "every": "every 20 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 8,
-       "departures": 8,
-       "every": "every 30 min"
-      },
-      "Late (11 PM–2 AM)": {
-       "trips": 2,
-       "departures": 2,
-       "every": "every 30 min"
-      }
-     }
-    }
-   ],
-   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
-  },
-  "mapLink": "https://www.transitatlas.fyi/?agencies=staten-island-ferry&day=Weekday",
-  "scheduleValidThrough": "2028-01-30",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 30, 2028.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[This application may contain and/or utilize information which was originally compiled by the New York City Department of Transportation (NYC DOT) for governmental purposes; the information may subsequently been modified by entity/entities other than NYC DOT. NYC DOT and the City of New York make no representation as to the accuracy or usefulness of the information provided by this application or the information's suitability for any purpose and disclaim any liability for omissions or errors that may be contained therein. The public is advised to observe posted signage for compliance with applicable laws and regulations.](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Staten Island Ferry",
+  "day": "Weekday",
+  "matched": "St. George Ferry Terminal",
+  "stopsRead": 1,
+  "reads": "Departures at St. George Ferry Terminal, toward each destination, as the map's stop card shows them.",
+  "loopsBackHereNote": "A row with loopsBackHere has trips headed back to St. George Ferry Terminal itself (a loop), so it names no other destination.",
+  "routes": [
+   {
+    "route": "SIF",
+    "name": "SIF — Staten Island Ferry",
+    "destinations": [
+     {
+      "towards": null,
+      "loopsBackHere": true,
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 18 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 15 min",
+       "Evening (7–11 PM)": "every 30 min",
+       "Late (11 PM–2 AM)": "every 30 min",
+       "Overnight (2–6 AM)": "every 30 min"
+      }
+     },
+     {
+      "towards": "Whitehall Ferry Terminal",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 15 min",
+       "Midday (9 AM–3 PM)": "every 30 min",
+       "PM peak (3–7 PM)": "every 20 min",
+       "Evening (7–11 PM)": "every 30 min",
+       "Late (11 PM–2 AM)": "every 30 min",
+       "Overnight (2–6 AM)": "every 30 min"
+      }
+     }
+    ]
+   }
+  ],
+  "allRoutes": {
+   "stops": [
+    {
+     "towards": [
+      "Whitehall Ferry Terminal"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 11,
+       "departures": 11,
+       "every": "every 16 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 12,
+       "departures": 12,
+       "every": "every 30 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 13,
+       "departures": 13,
+       "every": "every 20 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 8,
+       "departures": 8,
+       "every": "every 30 min"
+      },
+      "Late (11 PM–2 AM)": {
+       "trips": 6,
+       "departures": 6,
+       "every": "every 30 min"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 8,
+       "departures": 8,
+       "every": "every 30 min"
+      }
+     }
+    }
+   ],
+   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
+  },
+  "mapLink": "https://www.transitatlas.fyi/?agencies=staten-island-ferry&day=Weekday",
+  "scheduleValidThrough": "2028-01-30",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 30, 2028.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[This application may contain and/or utilize information which was originally compiled by the New York City Department of Transportation (NYC DOT) for governmental purposes; the information may subsequently been modified by entity/entities other than NYC DOT. NYC DOT and the City of New York make no representation as to the accuracy or usefulness of the information provided by this application or the information's suitability for any purpose and disclaim any liability for omissions or errors that may be contained therein. The public is advised to observe posted signage for compliance with applicable laws and regulations.](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## trip-staten-island-ferry

```diff
- {
-  "agency": "Staten Island Ferry",
-  "from": [
-   "St. George Ferry Terminal"
-  ],
-  "to": [
-   "Whitehall Ferry Terminal"
-  ],
-  "day": "Weekday",
-  "scheduleRead": "Monday",
-  "scheduleValidThrough": "2028-01-30",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 30, 2028.",
-  "routes": [
-   {
-    "route": "Staten Island Ferry",
-    "trips": 58,
-    "typicalMinutes": 25,
-    "shortest": 25,
-    "longest": 25,
-    "byHour": [
-     {
-      "leaving": "5–6 AM",
-      "minutes": 25
-     },
-     {
-      "leaving": "6–7 AM",
-      "minutes": 25
-     },
-     {
-      "leaving": "7–8 AM",
-      "minutes": 25
-     },
-     {
-      "leaving": "8–9 AM",
-      "minutes": 25
-     },
-     {
-      "leaving": "9–10 AM",
-      "minutes": 25
-     },
-     {
-      "leaving": "10–11 AM",
-      "minutes": 25
-     },
-     {
-      "leaving": "11 AM–12 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "12–1 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "1–2 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "2–3 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "3–4 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "4–5 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "5–6 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "6–7 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "7–8 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "8–9 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "9–10 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "10–11 PM",
-      "minutes": 25
-     },
-     {
-      "leaving": "11 PM–12 AM",
-      "minutes": 25
-     }
-    ],
-    "outsidePeriods": "Includes 12 trips leaving outside Atlas's periods (6 AM to 6 AM the next morning), at 12 AM, 12:30 AM, 1 AM, 1:30 AM, 2 AM, 2:30 AM, 3 AM, 3:30 AM, 4 AM, 4:30 AM, 5 AM and 5:30 AM; stop and route figures read the periods only, so they count 12 fewer."
-   }
-  ],
-  "note": "Scheduled minutes from leaving the first stop to arriving at the second; an hour with fewer than two trips has no figure and is left out of byHour, so a missing hour can still have a trip. One direction only: trips that leave from_stop and later reach to_stop. For the other way, call trip_time again with the stops swapped.",
-  "source": "Atlas's published schedule data for this agency.",
-  "credit": "[This application may contain and/or utilize information which was originally compiled by the New York City Department of Transportation (NYC DOT) for governmental purposes; the information may subsequently been modified by entity/entities other than NYC DOT. NYC DOT and the City of New York make no representation as to the accuracy or usefulness of the information provided by this application or the information's suitability for any purpose and disclaim any liability for omissions or errors that may be contained therein. The public is advised to observe posted signage for compliance with applicable laws and regulations.](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml)",
-  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
- }
+ {
+  "agency": "Staten Island Ferry",
+  "from": [
+   "St. George Ferry Terminal"
+  ],
+  "to": [
+   "Whitehall Ferry Terminal"
+  ],
+  "day": "Weekday",
+  "scheduleRead": "Monday",
+  "scheduleValidThrough": "2028-01-30",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until January 30, 2028.",
+  "routes": [
+   {
+    "route": "Staten Island Ferry",
+    "trips": 58,
+    "typicalMinutes": 25,
+    "shortest": 25,
+    "longest": 25,
+    "byHour": [
+     {
+      "leaving": "5–6 AM",
+      "minutes": 25
+     },
+     {
+      "leaving": "6–7 AM",
+      "minutes": 25
+     },
+     {
+      "leaving": "7–8 AM",
+      "minutes": 25
+     },
+     {
+      "leaving": "8–9 AM",
+      "minutes": 25
+     },
+     {
+      "leaving": "9–10 AM",
+      "minutes": 25
+     },
+     {
+      "leaving": "10–11 AM",
+      "minutes": 25
+     },
+     {
+      "leaving": "11 AM–12 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "12–1 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "1–2 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "2–3 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "3–4 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "4–5 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "5–6 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "6–7 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "7–8 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "8–9 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "9–10 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "10–11 PM",
+      "minutes": 25
+     },
+     {
+      "leaving": "11 PM–12 AM",
+      "minutes": 25
+     }
+    ]
+   }
+  ],
+  "note": "Scheduled minutes from leaving the first stop to arriving at the second; an hour with fewer than two trips has no figure and is left out of byHour, so a missing hour can still have a trip. One direction only: trips that leave from_stop and later reach to_stop. For the other way, call trip_time again with the stops swapped.",
+  "source": "Atlas's published schedule data for this agency.",
+  "credit": "[This application may contain and/or utilize information which was originally compiled by the New York City Department of Transportation (NYC DOT) for governmental purposes; the information may subsequently been modified by entity/entities other than NYC DOT. NYC DOT and the City of New York make no representation as to the accuracy or usefulness of the information provided by this application or the information's suitability for any purpose and disclaim any liability for omissions or errors that may be contained therein. The public is advised to observe posted signage for compliance with applicable laws and regulations.](https://www.nyc.gov/html/dot/html/about/datafeeds.shtml)",
+  "creditNote": "Give this credit word for word at the end of the answer, keeping its markdown link exactly as given (the linked words are the licence's name; show no bare address): the data's licence requires it."
+ }
```

## stop-unioncity-busiest

```diff
- {
-  "agency": "Union City Transit",
-  "day": "Weekday",
-  "matched": "Decoto Rd & Union Square",
-  "stopsRead": 1,
-  "reads": "Departures at Decoto Rd & Union Square, toward each destination, as the map's stop card shows them.",
-  "routes": [
-   {
-    "route": "1",
-    "name": "1 — Delores",
-    "destinations": [
-     {
-      "towards": "Union City BART Stop 1",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 20 min",
-       "Midday (9 AM–3 PM)": "every 40 min",
-       "PM peak (3–7 PM)": "every 20 min",
-       "Evening (7–11 PM)": "every 40 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "2",
-    "name": "2 — Whipple",
-    "destinations": [
-     {
-      "towards": "Union City Bl & Whipple Rd",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 20 min",
-       "PM peak (3–7 PM)": "every 20 min"
-      }
-     },
-     {
-      "towards": "Calaveras Landing Shopping Center",
-      "direction": 0,
-      "periods": {
-       "Midday (9 AM–3 PM)": "every 40 min",
-       "Evening (7–11 PM)": "every 40 min"
-      }
-     }
-    ]
-   },
-   {
-    "route": "3",
-    "name": "3 — Almaden",
-    "destinations": [
-     {
-      "towards": "Union Landing Transit Center",
-      "direction": 0,
-      "periods": {
-       "AM peak (6–9 AM)": "every 61 min",
-       "Midday (9 AM–3 PM)": "every 60 min",
-       "PM peak (3–7 PM)": "every 60 min"
-      }
-     },
-     {
-      "towards": "Union City BART Stop 4",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 61 min",
-       "Midday (9 AM–3 PM)": "every 60 min",
-       "PM peak (3–7 PM)": "every 60 min"
-      }
-     }
-    ],
-    "allDestinations": {
-     "AM peak (6–9 AM)": "every 60 min"
-    }
-   },
-   {
-    "route": "5",
-    "name": "5 — Dyer",
-    "destinations": [
-     {
-      "towards": "Union City BART Stop 5",
-      "direction": 1,
-      "periods": {
-       "AM peak (6–9 AM)": "every 20 min",
-       "PM peak (3–7 PM)": "every 20 min",
-       "Evening (7–11 PM)": "every 40 min"
-      }
-     }
-    ]
-   }
-  ],
-  "noCardRow": [
-   "8"
-  ],
-  "noCardRowNote": "The map's stop card has no row for route 8 at this stop, so Atlas gives no figure for it here, but the timetable lists its departures from this stop and allRoutes counts them. Ask with the route for its own departures.",
-  "allRoutes": {
-   "stops": [
-    {
-     "towards": [
-      "Union City BART Stop 1",
-      "Union City BART Stop 5",
-      "Union City Bl & Whipple Rd",
-      "Union Landing Transit Center"
-     ],
-     "periods": {
-      "AM peak (6–9 AM)": {
-       "trips": 29,
-       "departures": 28,
-       "every": "every 10–20 min"
-      },
-      "Midday (9 AM–3 PM)": {
-       "trips": 40,
-       "departures": 36,
-       "every": "every 10–24 min"
-      },
-      "PM peak (3–7 PM)": {
-       "trips": 42,
-       "departures": 34,
-       "every": "every 7–14 min"
-      },
-      "Evening (7–11 PM)": {
-       "trips": 21,
-       "departures": 18,
-       "every": "every 14 min"
-      }
-     }
-    }
-   ],
-   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
-  },
-  "mapLink": "https://www.transitatlas.fyi/?agencies=unioncity&day=Weekday",
-  "scheduleValidThrough": "2027-08-16",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until August 16, 2027.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Union City Transit",
+  "day": "Weekday",
+  "matched": "Decoto Rd & Union Square",
+  "stopsRead": 1,
+  "reads": "Departures at Decoto Rd & Union Square, toward each destination, as the map's stop card shows them.",
+  "routes": [
+   {
+    "route": "1",
+    "name": "1 — Delores",
+    "destinations": [
+     {
+      "towards": "Union City BART Stop 1",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 20 min",
+       "Midday (9 AM–3 PM)": "every 40 min",
+       "PM peak (3–7 PM)": "every 20 min",
+       "Evening (7–11 PM)": "every 40 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "2",
+    "name": "2 — Whipple",
+    "destinations": [
+     {
+      "towards": "Union City Bl & Whipple Rd",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 20 min",
+       "PM peak (3–7 PM)": "every 20 min"
+      }
+     },
+     {
+      "towards": "Calaveras Landing Shopping Center",
+      "direction": 0,
+      "periods": {
+       "Midday (9 AM–3 PM)": "every 40 min",
+       "Evening (7–11 PM)": "every 40 min"
+      }
+     }
+    ]
+   },
+   {
+    "route": "3",
+    "name": "3 — Almaden",
+    "destinations": [
+     {
+      "towards": "Union Landing Transit Center",
+      "direction": 0,
+      "periods": {
+       "AM peak (6–9 AM)": "every 61 min",
+       "Midday (9 AM–3 PM)": "every 60 min",
+       "PM peak (3–7 PM)": "every 60 min"
+      }
+     },
+     {
+      "towards": "Union City BART Stop 4",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 61 min",
+       "Midday (9 AM–3 PM)": "every 60 min",
+       "PM peak (3–7 PM)": "every 60 min"
+      }
+     }
+    ],
+    "allDestinations": {
+     "AM peak (6–9 AM)": "every 60 min"
+    }
+   },
+   {
+    "route": "5",
+    "name": "5 — Dyer",
+    "destinations": [
+     {
+      "towards": "Union City BART Stop 5",
+      "direction": 1,
+      "periods": {
+       "AM peak (6–9 AM)": "every 20 min",
+       "PM peak (3–7 PM)": "every 20 min",
+       "Evening (7–11 PM)": "every 40 min"
+      }
+     }
+    ]
+   }
+  ],
+  "noCardRow": [
+   "8"
+  ],
+  "noCardRowNote": "The map's stop card has no row for route 8 at this stop, so Atlas gives no figure for it here, but the timetable lists its departures from this stop and allRoutes counts them. Ask with the route for its own departures.",
+  "allRoutes": {
+   "stops": [
+    {
+     "towards": [
+      "Union City BART Stop 1",
+      "Union City BART Stop 5",
+      "Union City Bl & Whipple Rd",
+      "Union Landing Transit Center"
+     ],
+     "periods": {
+      "AM peak (6–9 AM)": {
+       "trips": 29,
+       "departures": 28,
+       "every": "every 10–20 min"
+      },
+      "Midday (9 AM–3 PM)": {
+       "trips": 40,
+       "departures": 36,
+       "every": "every 10–24 min"
+      },
+      "PM peak (3–7 PM)": {
+       "trips": 42,
+       "departures": 34,
+       "every": "every 7–14 min"
+      },
+      "Evening (7–11 PM)": {
+       "trips": 21,
+       "departures": 18,
+       "every": "every 14 min"
+      },
+      "Overnight (2–6 AM)": {
+       "trips": 3,
+       "departures": 3,
+       "every": "too few trips for a regular frequency"
+      }
+     }
+    }
+   ],
+   "rule": "Every route leaving this stop together, the way combined_frequency counts them: departures in the same minute count as one, so the combined wait can read longer than the trips listed. One entry per side of the street or platform (towards: its most common destinations), since each is its own place to board."
+  },
+  "mapLink": "https://www.transitatlas.fyi/?agencies=unioncity&day=Weekday",
+  "scheduleValidThrough": "2027-08-16",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until August 16, 2027.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```

## trip-unioncity

```diff
- {
-  "agency": "Union City Transit",
-  "from": [
-   "Decoto Rd & Union Square"
-  ],
-  "to": [
-   "Union Landing Transit Center"
-  ],
-  "day": "Weekday",
-  "scheduleRead": "Monday",
-  "scheduleValidThrough": "2027-08-16",
-  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until August 16, 2027.",
-  "routes": [
-   {
-    "route": "3 — Almaden",
-    "trips": 14,
-    "typicalMinutes": 34,
-    "shortest": 34,
-    "longest": 36,
-    "byHour": [],
-    "outsidePeriods": "Includes 1 trip leaving outside Atlas's periods (6 AM to 6 AM the next morning), at 5:58 AM; stop and route figures read the periods only, so they count 1 fewer."
-   }
-  ],
-  "note": "Scheduled minutes from leaving the first stop to arriving at the second; an hour with fewer than two trips has no figure and is left out of byHour, so a missing hour can still have a trip. One direction only: trips that leave from_stop and later reach to_stop. For the other way, call trip_time again with the stops swapped.",
-  "source": "Atlas's published schedule data for this agency."
- }
+ {
+  "agency": "Union City Transit",
+  "from": [
+   "Decoto Rd & Union Square"
+  ],
+  "to": [
+   "Union Landing Transit Center"
+  ],
+  "day": "Weekday",
+  "scheduleRead": "Monday",
+  "scheduleValidThrough": "2027-08-16",
+  "scheduleValidThroughNote": "Give the schedule's end date with the figures, in the same answer: the schedule runs until August 16, 2027.",
+  "routes": [
+   {
+    "route": "3 — Almaden",
+    "trips": 14,
+    "typicalMinutes": 34,
+    "shortest": 34,
+    "longest": 36,
+    "byHour": []
+   }
+  ],
+  "note": "Scheduled minutes from leaving the first stop to arriving at the second; an hour with fewer than two trips has no figure and is left out of byHour, so a missing hour can still have a trip. One direction only: trips that leave from_stop and later reach to_stop. For the other way, call trip_time again with the stops swapped.",
+  "source": "Atlas's published schedule data for this agency."
+ }
```
