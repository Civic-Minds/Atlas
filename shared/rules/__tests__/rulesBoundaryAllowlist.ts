/**
 * Today's known copies of rule values outside shared/rules/, by file and kind, with how many each file has (rules
 * audit 4.2). Seeded on 2026-11-17 so the boundary test lands green. The list may only shrink: a file with more than
 * its count fails (a new copy), and a file with fewer fails until its count here is lowered or its row deleted.
 */
import type { RuleKind } from './rulesBoundaryScan';

/** Why each kind is still allowed, and which audit step moves it into shared/rules/. */
export const KIND_REASONS: Record<RuleKind, string> = {
  'definition': "a rule constant or type defined outside shared/rules (moves with its kind)",
  'scale-array': "a frequency scale typed by hand (step 1, frequency scales)",
  'grace-formula': "the grace formula typed by hand (step 1)",
  'period-minutes': "a period window in minutes; move 4 put every window in shared/rules/periods.ts, so only numbers that merely match one remain",
  'route-type-digit': "a route_type compared to a bare digit; move 9 named them all (ROUTE_TYPE in shared/rules/modes.ts), so none is allowed",
  'origin': "a site or R2 origin typed by hand (step 6, paths)",
  'colour': "a colour typed by hand: a one-use local palette (export theme, context ramps, story maps, debug) or a copy of a CSS token MapLibre can't read (move 8 left these)",
  'min-sample': "a minimum sample of 30 typed by hand (step 2, Live thresholds)",
  'earth-radius': "the earth's radius typed by hand (step 7, limits)",
  'colour-copy': "a colour from shared/rules/colours.ts typed again in a stylesheet or a Tailwind [#hex] class (CIV-1814 sweep)",
};

export const KNOWN_COPIES: Record<string, Partial<Record<RuleKind, number>>> = {
  'index.html': { 'origin': 9 },
  // Not period values: city populations that happen to match a period minute.
  'pipeline/discover-gaps.ts': { 'period-minutes': 2 },
  'pipeline/feedReview.ts': { 'definition': 1 },
  'pipeline/headway/gaps.ts': { 'definition': 1 },
  'pipeline/route-report.ts': { 'definition': 1 },
  'pipeline/tripSetRollups.ts': { 'definition': 1 },
  'scripts/audit/audit-frequency-candidates.ts': { 'grace-formula': 1 },
  'scripts/build/build-frequent-weekend-counts.ts': { 'scale-array': 1 },
  'scripts/build/build-share-maps.ts': { 'colour': 2 },
  'scripts/audit/check-logo-icon.mjs': { 'colour': 1, 'scale-array': 1 },
  'scripts/live/live-gtfs-for-window.ts': { 'min-sample': 1 },
  'scripts/planner-pictures/capture.mts': { 'colour': 2 },
  'scripts/ops/verify-deployments.mjs': { 'origin': 3 },
  'shared/config.ts': { 'definition': 2 },
  'shared/connections.ts': { 'scale-array': 1 },
  // CIV-1814: the night and frequent-service grades' one home each, replacing four typed copies; they move with step 1.
  'shared/frequentService.ts': { 'scale-array': 1 },
  'shared/liveWording.ts': { 'definition': 1 },
  'shared/nightService.ts': { 'scale-array': 1 },
  'shared/stopDelay.ts': { 'definition': 1 },
  // Not a period value: a bus time (2:33 AM) in the story's placeholder.
  'src/apps/AirportStory.tsx': { 'period-minutes': 1 },
  'src/apps/FrequentServiceStory.tsx': { 'scale-array': 1 },
  'src/components/AirportStoryMap.tsx': { 'colour': 6 },
  'src/components/Interval/map/useMapExport.ts': { 'colour': 1 },
  'src/components/Interval/map/mapLayers.ts': { 'colour': 6 },
  'src/components/Interval/map/stopStyle.ts': { 'colour': 2 },
  'src/components/Interval/map/useContextLayer.ts': { 'colour': 1 },
  'src/components/ModeTransition.tsx': { 'colour': 1 },
  'src/components/PageContents.tsx': { 'colour': 1 },
  // The stylesheet's theme tokens repeat rules colours that CSS can't import; seeded 2026-12-07 when .css joined the scan.
  // CIV-4868: +2 for --accent light and dark, now ACCENT_COLOUR in colours.ts (map paint's copies in stopStyle.ts went);
  // cssColourParity.test.ts keeps the stylesheet's values equal to the shared ones.
  'src/styles/index.css': { 'colour-copy': 43 },
  'shared/freeChildFares.ts': { 'scale-array': 2 },
  'src/utils/contextLayer.ts': { 'colour': 3 },
  'src/utils/mapExport.ts': { 'colour': 2 },
  'src/utils/mapExportDetails.ts': { 'colour': 1 },
  'vercel.json': { 'origin': 1 },
};
