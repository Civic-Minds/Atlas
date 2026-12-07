# Roadmap

Atlas is a regional transit atlas for understanding where transit runs frequently, how service changes, and—where available—how it performs in practice. It began in the Greater Golden Horseshoe and is expanding outward.

- **[Vision](../product/VISION.md)**: Product philosophy — frequency mapping to live performance evidence and long-term accumulation of real service data.

### Product and platform
- **[Product](./PRODUCT.md)**: Map apps (Frequency Map, History), live data layer, filters, design principles.
- **[Platform](./PLATFORM.md)**: History & change analysis, public tools (shareable views, multi-agency merges).
- **[Technical](./TECHNICAL.md)**: Future engineering direction for live data, rendering, and analysis infrastructure.

### Atlas Studio

The planner toolkit, local only for now ([decision log](../product/decisions/2026-11.md), 2026-11-15).
- **First page: Live** (CIV-1828): the Live tool's route performance views, in the Studio shell (page menu, agency menu, address). Ryan, 2026-11-17: "1 but second page is to be determined later".
- **Second page: Schedules** (CIV-1828): the before/after schedule changes are their own Studio page, off Fleet. Ryan, 2026-11-20: "Should Schedule be another page instead", and he chose 1.
- **Fleet** (placeholder name, CIV-1828): shows the buses the whole agency needs, for every agency Studio covers (`shared/studioAgencies.ts`, CIV-2046). Ryan, 2026-11-17: "We can add Fleet as a placeholder perhaps".
- **Split by time: now, past, plan** (CIV-2917). Ryan, 2026-11-26, picked "1": "This split, with Speed".
  - Now: **Live** and **Fleet** stay map panels.
  - Past: **Performance** is a full page. Live's weekly late figures move into it, so trip time and lateness each show in one place. Its first new view is **Speed**: average speed by stretch and time of day, plus recorded trip time beside the timetable's on the route card's chart.
  - Plan: **Schedules** becomes a full page, starting from Studio's mock-up (option 5 on CIV-2182).
- **Atlas Studio for AI assistants, next** (CIV-4434). Ryan, 2026-12-07, picked "1":
  1. Find routes and agencies from loose names ("Brownsville Route 5", "MTA New York"): one shared matcher for every tool that gives the closest few when a name is unclear.
  2. How much service runs: scheduled bus-hours, kilometres, trips and hours of service by day type, per route and per agency.
  3. The scheduled wait at a transfer between two named routes at one stop.
  - Not planned: a search for "how often from A to B" across any routes. It needs walking and route search, and adding two routes' frequencies together overstates service.

### Future (not now)

Open data and the public Atlas Studio for AI assistants depend on a licence decision for Atlas's data (Ryan, 2026-11-17).
- **Open data**: publish route, stop, map and freshness data that other transit tools can build on, with a licence to match.
- **Atlas Studio for AI assistants, public**: lets any AI assistant ask Atlas about published schedules and, where Atlas records it, live service. A private version is already hosted as part of Atlas Studio (since 2026-11-25, #1804; first built on Ryan's Mac, CIV-1650).
- **Sign-in, for Atlas Studio only** (CIV-1857): built when a listing in the AI app directories, paid Studio or the number of testers needs it. The map stays account-free (Ryan, 2026-12-07, CIV-4323).

---

### Status

- **Corridors:** retired 2026-10-13; its old URLs redirect to the map. This is the one place the status is stated.
- **Live:** see [Feature flags](../FEATURE_FLAGS.md), the one place its status is stated.

---

Strategy, research, decisions and every other doc are listed in the [documentation index](../README.md).

Ideas kicked around just for fun, no commitment: [Experiment ideas](./EXPERIMENT_IDEAS.md).
