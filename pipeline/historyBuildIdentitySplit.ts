/**
 * build-history.ts's route identity split (v2): a reused route number becomes separate routes, by long name
 * and how much of the line ran before, with today's map as the last period of the test.
 */
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { aliasedLineKey, type HistoryRouteAliases } from './historyIdentity.js';
import { segmentStarts, splitKey, splitRouteHistory, terminiOf } from './historyRouteIdentity.js';
import { getPeriodKeySortValue } from './historyPeriods.js';
import { identitySplitApplies, type HistoryIdentityKeys } from './historyRouteConfig.js';
import type { HistoryPeriodShapes } from '../shared/historyV2.js';
import type { ArchiveChange } from './historyBuildArchive.js';
import type { SidecarRouteEntry } from './historyBuildV2Reads.js';
import type { CurrentHistoryRoute } from './historyBuildCurrent.js';

/** Splits the listed keys in place (sidecar and change-file maps); returns each new key's original key by agency. */
export function applyRouteIdentitySplits(
  v2: boolean,
  buildYear: number,
  archiveRoutes: Record<string, Record<string, ArchiveChange[]>>,
  sidecarRoutes: Record<string, Record<string, SidecarRouteEntry[]>>,
  currentHeadways: Record<string, Record<string, CurrentHistoryRoute>>,
  shapePeriods: Record<string, Map<string, HistoryPeriodShapes>>,
  routeAliases: HistoryRouteAliases,
): Record<string, Record<string, string>> {
  // CIV-1582: today's map as the last period of the identity test (a key no archived period uses).
  const TODAY_PERIOD_KEY = 'today';
  const buildDate = `${buildYear}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}`;
  // CIV-422: a reused route number becomes separate routes, by long name and how much of the line ran before.
  // Off unless ATLAS_HISTORY_ROUTE_IDENTITY=1; an earlier route is published as "<number> (<years>)".
  const splitOrigin: Record<string, Record<string, string>> = {};
  // CIV-1481: keys listed in config/history-route-identity.json get the same split while the flag is off.
  const identityFlag = process.env.ATLAS_HISTORY_ROUTE_IDENTITY === '1';
  const identityKeys = JSON.parse(readFileSync(resolve('config/history-route-identity.json'), 'utf8')) as HistoryIdentityKeys;
  if (v2 && (identityFlag || Object.keys(identityKeys).length > 0)) {
    let splitCount = 0;
    for (const [slug, routes] of Object.entries(sidecarRoutes)) {
      for (const [key, entries] of Object.entries({ ...routes })) {
        if (!identitySplitApplies(identityFlag, identityKeys, slug, key)) continue;
        // CIV-1582: today's map is the route's last period, so the test also runs across the boundary between the last
        // archived period and today (TriMet 10: Harold St until 2022, Steele today, 65% shared). Today's segment keeps
        // the key; an earlier route becomes "<number> (<years>)" and gets no current endpoint.
        const today = currentHeadways[slug]?.[key];
        const todayPeriod = today && (today.geometry || today.routeLongName)
          ? [{ periodKey: TODAY_PERIOD_KEY, sortKey: buildDate, year: buildYear, name: today.routeLongName, termini: terminiOf(today.geometry), line: today.geometry ?? null }]
          : [];
        // The line is stored under the key the feed used, which for an aliased route can be an old key (SEPTA T5 Bus ← 36B).
        const lineOf = (periodKey: string) => {
          const lines = shapePeriods[slug]?.get(periodKey)?.routes;
          const k = lines ? aliasedLineKey(x => !!lines[x]?.c, key, routeAliases[slug]) : undefined;
          return k ? lines![k].c : undefined;
        };
        const { segments, splits } = splitRouteHistory([...entries.map(e => ({
          periodKey: e.periodKey,
          sortKey: e.v2.refDate,
          year: Number(e.v2.refDate.slice(0, 4)),
          // CIV-1485: a route whose only name is its number reads the feed's description (historyNameFromDesc).
          name: e.v2.desc ?? e.v2.name,
          termini: terminiOf(lineOf(e.periodKey)),
          line: lineOf(e.periodKey) ?? null,
        })), ...todayPeriod], key);
        if (segments.length < 2) continue;
        splitCount++;
        for (const sp of splits) console.log(`  identity split ${slug}/${key}: ${sp.fromYear} "${sp.before}" -> ${sp.toYear} "${sp.after}" (${sp.verdict.reason})`);
        // Change files with no sidecar go to the segment their date falls in.
        const starts = segmentStarts(segments, getPeriodKeySortValue, TODAY_PERIOD_KEY);
        const segmentOf = (periodKey: string) => {
          const v = getPeriodKeySortValue(periodKey);
          let i = 0;
          while (i + 1 < starts.length && v >= starts[i + 1]) i++;
          return i;
        };
        const changes = archiveRoutes[slug]?.[key] ?? [];
        segments.slice(0, -1).forEach((seg, i) => {
          const newKey = splitKey(key, seg);
          const keys = new Set(seg.periodKeys);
          routes[newKey] = entries.filter(e => keys.has(e.periodKey));
          routes[key] = routes[key].filter(e => !keys.has(e.periodKey));
          if (archiveRoutes[slug]) {
            archiveRoutes[slug][newKey] = changes.filter(c => segmentOf(c.periodKey) === i);
            archiveRoutes[slug][key] = archiveRoutes[slug][key].filter(c => segmentOf(c.periodKey) !== i);
          }
          (splitOrigin[slug] ??= {})[newKey] = key;
        });
      }
    }
    console.log(`Route identity: ${splitCount} route keys split.`);
  }
  return splitOrigin;
}
