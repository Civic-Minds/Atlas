# Strategy

Competitive context and long-term product positioning.

---

## Where Atlas sits

The main players in transit analytics are Remix (Via), Swiftly, and Optibus. All three are agency-facing SaaS products with sales teams and long procurement cycles. Atlas approaches the same problem differently: collect data first, sell access to it later.

| Feature | Atlas | Remix | Swiftly | Optibus |
|---------|-------|-------|---------|---------|
| Frequency mapping | Automatic from GTFS | Manual/auto | Static only | No |
| Real-time headway tracking | Paused in the product ([Feature flags](../FEATURE_FLAGS.md)); TTC streetcar and Hamilton vehicle positions recorded every minute, kept 30 days | No | Yes | Yes |
| Historical schedule snapshots | History app (beta only), agencies with 10 or more years of schedules ([History coverage](../data/DATA_HISTORY.md)) | No | No | No |
| Adherence analysis | Paused in the product: trip updates recorded only for Hamilton (kept 30 days) and Kingston (Atlas Studio demo, kept 60 days) | No | Yes | No |
| Open public view | Yes | No | No | No |

The main gap vs. Swiftly is live operations depth — Swiftly is purpose-built for operations monitoring and has years of data. Atlas's advantage is that it accumulates data passively across a broad regional network, and the public map is something agencies can actually share with riders and stakeholders.

---

## The data flywheel

The live data layer (GTFS-RT archiving → Postgres → pattern analysis) is the core long-term logic:

1. Atlas watches agency networks continuously
2. Historical data accumulates
3. Atlas surfaces patterns the agency can't see in their own tools
4. Agency subscribes to see their own data in context

An agency doesn't need to set up anything — Atlas has already been watching before they subscribe.

---

## Who pays

Transit planner or analytics team at a mid-sized agency. Not the executive level. The value is time savings on analysis they're already doing manually and evidence they currently can't produce at all (segment-level lateness, before/after a schedule change).

Target: ~$500/month per agency. Mid-sized agencies (10–100 buses) are the sweet spot — large enough to have planning staff, small enough not to have Swiftly already.

---

## Access model (future)

| Tier | Who | Sees |
|------|-----|------|
| Public | Anyone | The frequency map and public performance data |
| Agency | Subscribing agency | Their own reliability data |
| Regional | MPO or regional authority | All agencies in their geography |

Agency data is isolated by default — an agency only sees their own numbers.

---

## Focus cities and agencies

The main map covers every agency it can. The deeper products (Live, History, Studio and the vehicles-needed figures) take work per agency, so they go deep in a few places first. This is the one list of those places (CIV-1865, Ryan 2026-11-18). Each product's list of who is in it today lives in its own source, linked below (checked 2026-11-18); this section says where each product should go next.

### Focus areas

| Area | Agencies | Why |
|------|----------|-----|
| Greater Golden Horseshoe | TTC, Hamilton (HSR), Burlington, Brampton, MiWay, Durham Region Transit, YRT, GRT, GO Transit | Where Atlas started. The first pilot planners for the Atlas Studio MCP are here (CIV-1841). |
| Kingston | Kingston Transit | The Studio demo agency: a mid-sized agency (the buyer in "Who pays"), recorded every minute for Studio. |
| Denver | RTD | Already in Studio and History. |
| A small Ontario city | Guelph Transit | Shows the vehicles-needed figures on a small agency (CIV-1806). Picked on 2026-11-18 (Barrie is the fallback): every Guelph trip has a vehicle assignment in its feed, and its figures match the schedule, with scheduled and needed vehicles agreeing on every route at midday. |
| Boston | MBTA | Live and History work on a US city (CIV-1930). |

Live only (Ryan, 2026-11-28, CIV-3173 pick 1: start recording Edmonton, Halifax and Muni now): these cities are recorded for Live so every agency on Live's map has recordings and, in time, weekly figures. They are not focus areas for Studio, the vehicles-needed figures or the pilot.

| Area | Agencies | Why |
|------|----------|-----|
| Edmonton (Live only) | ETS | On Live's map; recorded since CIV-3173. |
| Halifax (Live only) | Halifax Transit | On Live's map; recorded since CIV-3173. |
| San Francisco (Live only) | Muni (SFMTA) | On Live's map; recorded since CIV-3173, positions only at 90 s inside 511's hourly limit. |

### Per product

| Product | In it today (source) | Focus |
|---------|----------------------|-------|
| Main map | Every agency in the public catalog, Canada and the US (`npm run report:agency-count`, [Agencies](../data/AGENCIES.md)) | No focus limit. New agencies follow the [Agency backlog](../data/AGENCY_BACKLOG.md). |
| Live | Recording every minute: TTC streetcars, Hamilton and the MBTA (Green, Silver and Mattapan lines and buses 23, 57, 66 and 111), plus Kingston for Studio only. Switched off on every site (`shared/liveArchiveFeeds.ts`, [Live polling](../operations/LIVE_POLLING.md); check with `npm run audit-live-state`) | TTC, Hamilton, Kingston and the MBTA. Other configured feeds stay paused until an agency or consultant asks, or a paid pilot starts. |
| History | Agencies with 10 or more years of schedules, mostly large US systems; from the focus areas, TTC, Burlington, Brampton, GRT and RTD Denver (`shared/data/history-agencies.json`, [History coverage](../data/DATA_HISTORY.md)) | Eligibility stays automatic. Among new candidates, focus agencies go first: Kingston (one more year needed) and Hamilton, which is in Live and Studio but not History. |
| Studio | Kingston (opens first), Hamilton, RTD Denver, Guelph, TTC, YRT and the MBTA: the agencies with a Schedules file (`tmp/studio/<slug>-before-after.json`, local only and not in git; `shared/studioAgencies.ts`) | These seven (Ryan, 2026-11-21, CIV-2046); TransLink and OC Transpo are out. Studio's Live lists the same cities as the main app's Live. |
| Vehicles needed (Studio) | The same seven (`tmp/studio/<slug>-vehicles.json`). | These seven (CIV-2046). Every route except intercity coach (rule below). |
| Atlas Studio for AI assistants (MCP) | Every published agency for schedule questions; Live questions only where Live records ([MCP server](../../scripts/mcp/README.md)) | Pilot planners from the Greater Golden Horseshoe (CIV-1841). |

### Rules

- **An agency joins Live, Studio or the vehicles-needed figures only if it is in a focus area, or an agency or consultant asks for it.** The main map and History have no such limit; History only puts focus agencies first. Live may also hold the Live-only cities above (Ryan, 2026-11-28, CIV-3173 pick 1); the earlier rule that Live holds only focus areas is superseded by 2026-11-28 / CIV-3173.
- **Intercity coach is out of the vehicles-needed figures (Bustang, CIV-1806).** The figures assume buses cycle back and forth on one route all day. Checked on Bustang's feed on 2026-11-18, the figures break: the feed has no vehicle assignments and no layover on most routes, most periods hold only part of a round trip, and the AM peak shows 0 vehicles needed on North and South against 4 scheduled (the PM peak, 0 against 12 on West). Bustang stays on the main map. Every other route counts (Ryan, 2026-11-21, CIV-2053): buses and streetcars as vehicles, subway and light rail in trains.
- **Code reads the list, it doesn't copy it.** The list is `shared/rules/focus.ts` (CIV-1866): the focus areas, each product's focus agencies and Studio's demo agency. Studio's default agency and the vehicles-needed script read it, and a test keeps every product list inside the focus areas. Change the list there and here together.
