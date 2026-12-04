// CIV-3885: the stamped directionReading against the app's own figure over a dry run's agency files (read-only). Usage:
//   tsx scripts/audit/direction-stamp-parity.mts <agency.json>...     (the file name is the agency's slug)
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { stampParity } from './directionStampParity';

const index = JSON.parse(readFileSync('public/data/index.json', 'utf8')) as { agencies: never[] };
let total = 0, bad = 0, cardBad = 0, cardGroups = 0, fromStamp = 0, unstamped = 0, withStamp = 0, features = 0;
for (const file of process.argv.slice(2)) {
  const slug = basename(file, '.json');
  const j = JSON.parse(readFileSync(file, 'utf8')) as { features: GeoJSON.Feature[] };
  const r = stampParity(slug, j.features, index.agencies);
  features += j.features.length;
  withStamp += j.features.filter(f => (f.properties as { directionReading?: unknown })?.directionReading).length;
  console.log(`${slug}: ${r.directionPeriods} direction-periods compared, ${r.mismatches.length} mismatches, ${r.unstamped} unstamped; card ${r.cardGroups} groups (${r.cardReadFromStamp} read the stamp), ${r.cardMismatches.length} differ`);
  for (const m of r.mismatches.slice(0, 10)) console.log(`  ${m}`);
  for (const m of r.cardMismatches.slice(0, 10)) console.log(`  card: ${m}`);
  total += r.directionPeriods; bad += r.mismatches.length; cardBad += r.cardMismatches.length; cardGroups += r.cardGroups; fromStamp += r.cardReadFromStamp; unstamped += r.unstamped;
}
console.log(`TOTAL: ${total} direction-periods compared, ${bad} mismatches, ${unstamped} unstamped; card ${cardGroups} groups (${fromStamp} read the stamp), ${cardBad} differ; ${withStamp}/${features} features stamped`);
process.exit(bad || cardBad ? 1 : 0);
