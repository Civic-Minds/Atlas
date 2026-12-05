/**
 * Local-only: "where vehicles lose time" and headway adherence for one route
 * of an archived agency (TTC by default), from archived vehicle positions (one
 * JSONL per UTC day, see Atlas-worktrees/_live-data) and a GTFS whose trip IDs
 * match the live feed (for the TTC, the "Surface Routes and Schedules for
 * BusTime" GTFS).
 *
 *   npx tsx scripts/live/live-segment-delay.ts [--agency ttc] --gtfs <dir> --archive <dir> --route 504 --out <file> [--days 7] [--obs-out <file>]
 *
 * --agency picks the timezone (config/agencies/<slug>.json), the service-day end and any agency-only places such as
 * the TTC's carhouses (shared/liveAgencyConfig.ts). Keep each agency's archive in its own folder.
 *
 * Schema v3 (the `v3` block) adds the dashboard analysis over the last --days service dates (default 7): adherence, stops with
 * the most delay, where delays start, and where and why bunching forms. See docs/operations/LIVE_ANALYSIS.md.
 *
 * Days the GTFS calendar doesn't cover are dropped, not guessed (with several --gtfs folders, a window date none covers is an error).
 * --gtfs takes one folder or a comma-separated list; each service date uses the feed that covers it (scripts/live/live-gtfs-feeds.ts).
 *
 * Timetable folder: pass the timetable that covers the route's archive dates, or the run comes back empty (a 504 run once used the
 * wrong one). TTC: every folder with a trips.txt under <live-data>/gtfs/candidates/surface-feeds/ (comma-separated when the window
 * spans a feed change), else gtfs/candidates/surface. Other agencies: <live-data>/gtfs/candidates/<slug>-feeds/*. scripts/live/live-analyze.sh
 * (npm run live:analyze) picks these for you.
 *
 * The code is split by job into scripts/live/segment-delay/ (CIV-4098); each part runs when imported, in the order below:
 * setup (arguments, time) > gtfs (timetable) > runs (archived positions) > headways > v2 (missed trips, holds) > v3-core, v3-runtime,
 * v3-weeks (the dashboard analysis) > outputs (files and the agency summary). Parts share top-level values through exports.
 */
import './segment-delay/setup.js';
import './segment-delay/gtfs.js';
import './segment-delay/runs.js';
import './segment-delay/headways.js';
import './segment-delay/v2.js';
import './segment-delay/v3-core.js';
import './segment-delay/v3-runtime.js';
import './segment-delay/v3-weeks.js';
import './segment-delay/outputs.js';
