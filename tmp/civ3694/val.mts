// CIV-3694 validation: process each agency's local zip with its config, then every weekday/Sat/Sun route card row's words and dot,
// plus each feature's filter-relevant values. W=<code root> OUT=<dir>. Read-only (writes only OUT).
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
const W = process.env.W!, OUT = process.env.OUT!; mkdirSync(OUT, { recursive: true });
const F = '/Users/atlas/Developer/Code/Platforms/Atlas-worktrees/_feeds';
const { processGtfsBuffer } = await import(`${W}/pipeline/process-core.ts`);
const { agencyProcessOptions } = await import(`${W}/pipeline/agencyFeeds.ts`);
const { buildRouteCardModel } = await import(`${W}/src/utils/routeCardRows.ts`);
const { buildDirectionGroups } = await import(`${W}/src/utils/routeCardDirectionGroups.ts`);
const { routeCardDirectionOrder } = await import(`${W}/src/utils/routeCardRoute.ts`);
const { normalizeRouteFilterFeatures, routeFilterTileProps } = await import(`${W}/shared/routeHeadwayFilter.ts`);
const PERIODS = ['amPeak', 'midday', 'pmPeak', 'evening', 'late'];
const zipOf: Record<string, string> = { ttc: '20261221-current.zip', mbta: '20261212-fresh.zip' };
for (const slug of process.argv.slice(2)) {
  const dir = `${F}/${slug}`;
  const zip = zipOf[slug] ?? readdirSync(dir).filter(n => n.endsWith('.zip')).sort((a, b) => statSync(`${dir}/${b}`).mtimeMs - statSync(`${dir}/${a}`).mtimeMs)[0];
  const cfg = JSON.parse(readFileSync(`${W}/config/agencies/${slug}.json`, 'utf8'));
  const r = await processGtfsBuffer(readFileSync(`${dir}/${zip}`), () => {}, agencyProcessOptions(cfg));
  const j = JSON.parse(r.geojson); normalizeRouteFilterFeatures(j.features);
  const lines: string[] = [];
  const byRoute = new Map<string, any[]>();
  for (const f of j.features) { const p = f.properties; if (!p || p.routeId == null || p.isCorridor || !/LineString/.test(f.geometry?.type)) continue; const k = `${p.day}|${p.routeId}`; (byRoute.get(k) ?? byRoute.set(k, []).get(k))!.push(p); }
  for (const [key, feats] of [...byRoute].sort(([a], [b]) => a.localeCompare(b))) {
    for (const p of feats) { const t = routeFilterTileProps(p); lines.push(`F\t${key}|${p.directionId}|${p.headsign}|${p.routeVariant ?? ''}\t${JSON.stringify(Object.fromEntries(Object.entries(t).filter(([k]) => /^(rv|tv|ewf|pch|wdpch|hph|wdph)_/.test(k)).sort()))}`); }
    for (const period of PERIODS) {
      let m; try { const directions = routeCardDirectionOrder(feats, period); const route = { routeShortName: directions[0]?.routeShortName ?? null, routeLongName: directions[0]?.routeLongName ?? null, directions };
        m = buildRouteCardModel({ ...route, directionGroups: buildDirectionGroups(route, period), agencyFeatures: j.features, period, maxHeadway: Infinity, nightView: false, stableColors: false, hideSpan: false }); } catch (e) { lines.push(`C\t${key}|${period}\tERR`); continue; }
      for (const g of m.groups) {
        if (g.shared) lines.push(`C\t${key}|${period}|${g.dirId}|shared\t${g.shared.edgeText ?? `every ${g.shared.headway}`}`);
        for (const r of g.rows) { const v = r.display(null).value; lines.push(`C\t${key}|${period}|${g.dirId}|${r.label}\t${v.headwayLabel ?? (v.shownHeadway != null ? `every ${v.shownHeadway} min` : '')}\tdot ${v.colorHeadway}`); }
      }
    }
  }
  writeFileSync(`${OUT}/${slug}.tsv`, lines.join('\n'));
  console.log(slug, zip, lines.length);
}
