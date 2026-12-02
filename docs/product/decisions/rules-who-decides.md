# Settled rules: Who decides what

Current rules on this topic: what each does, why, and where it came from. Check here before asking Ryan anything, and do not re-ask what a rule answers; a rule with no new evidence against it stands. The reasoning behind each is in the [decision log](README.md). All topics: [Decisions](../DECISIONS.md).

- **Ryan decides how Atlas looks, what it says, new countries and R2 writes**
  - What: data questions can be decided by the manager; anything users see, any launch, any live write goes to Ryan once.
  - Why: his standing rules above; one question, asked once, by the manager.
  - Source: [STYLE.md](../../STYLE.md); the R2 and new-country rules above
- **Workers never push or merge; Linear first**
  - What: workers commit locally and report; the manager reviews, pushes and merges; every request is logged in Linear first.
  - Why: each push costs a deploy, and per-PR merging hit the deploy limit.
  - Source: Ryan, 2026-10-10 (manager and worker chats)
- **Atlas changes only for Atlas's reasons**
  - What: a request that only changes one consumer's presentation belongs in that consumer, not in Atlas's canonical data.
  - Why: downstream tools need stable data, and Atlas stays the shared platform.
  - Source: [decision log](2026-07.md) (2026-07-15, shared data platform and operational consumers)

- **A route's first and last times are read where its trips start**
  - What: the first time is the first trip's start and the last time the last trip's start, over the trips of the direction's representative weekday (CIV-2229, #1791). A night service's trip written as 0:xx counts as the night it ends, and a route that runs all night (the Night Service verdict) shows no exact last time.
  - Why: the reference stop's times are when a bus passes the middle of the route, not when a rider can first or last board.
  - Source: [decision log](2026-11.md) (2026-11-24, CIV-2229 first times; 2026-11-26, CIV-2963 last times)
- **A feed with a placeholder end date shows no end date, and a warning once its timetable is 12 months unchanged**
  - What: where a feed's calendar runs to a placeholder (2099, 2050) and feed_info gives no end that wins, the agency page says "Based on the agency’s published schedule, which has no end date." Once the timetable (its trips and stop times) hasn't changed for TIMETABLE_STALE_MONTHS (12), it adds "The agency hasn’t changed its timetable since February 2022, so it may be out of date." with the stored month and year.
  - Why: "today + 2 years" was a made-up date that moved with every refresh, so these feeds could never read as outdated.
  - Source: [decision log](2026-11.md#2026-11-27--no-end-date-for-placeholder-feeds-and-may-be-out-of-date-after-12-months-with-no-timetable-change-civ-3115) (2026-11-27, CIV-3115)
