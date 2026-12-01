// CIV-3616: route card vs hour chart over whole release agency files (read-only). Usage:
//   tsx scripts/audit/reading-parity.mts <agency.json>...            print the disagreements and a count per agency
//   tsx scripts/audit/reading-parity.mts --fixture <out.json> <agency.json>...
//       also write the baseline test's fixture (gzipped JSON): the weekday features (properties only) of every route that
//       disagrees, so the test re-reads exactly the routes in its baseline.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { basename } from 'node:path';
import { normalizeRouteFilterFeatures } from '../../shared/routeHeadwayFilter';
import type { ShapeProperties } from '../../src/hooks/useIntervalStats';
import { cardChartDisagreements } from './readingParity';

const args = process.argv.slice(2);
const fixtureAt = args[0] === '--fixture' ? args[1] : null;
const inputs = fixtureAt ? args.slice(2) : args;
const fixture: Record<string, ShapeProperties[]> = {};
for (const file of inputs) {
  const slug = basename(file, '.json');
  const j = JSON.parse(readFileSync(file, 'utf8')) as { features: GeoJSON.Feature[] };
  normalizeRouteFilterFeatures(j.features as never);
  const props = j.features.map(f => f.properties as ShapeProperties).filter(p => p.day === 'Weekday');
  const found = cardChartDisagreements(slug, props);
  console.log(`${slug}: ${found.length} direction-periods where the chart differs from the card`);
  for (const d of found) console.log(`  ${d.key}: card ${d.card}, chart ${JSON.stringify(d.hours)}`);
  if (fixtureAt) {
    const routes = new Set(found.map(d => d.routeId));
    fixture[slug] = props.filter(p => routes.has(String(p.routeId)));
  }
}
if (fixtureAt) writeFileSync(fixtureAt, gzipSync(JSON.stringify(fixture), { level: 9 }));
