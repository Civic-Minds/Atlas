#!/usr/bin/env npx tsx
/**
 * CIV-4176: writes docs/data/AGENCY_EXCEPTIONS.md and drops baseline entries that no longer need it (a fix that gained
 * its reason, link and date, or was removed). It never adds to the baseline.
 *
 *   npm run build:agency-exceptions
 */
import { writeFileSync } from 'node:fs';
import { BASELINE_PATH, DOC_PATH, baselineJson, readRepo } from './agencyExceptionsRun.js';

const repo = readRepo();
writeFileSync(DOC_PATH, repo.doc);
const stale = new Set(repo.problems.filter(p => p.startsWith('baseline entry no longer needed')).map(p => p.slice(p.lastIndexOf(': ') + 2)));
if (stale.size) writeFileSync(BASELINE_PATH, baselineJson({ config: repo.baseline.config.filter(id => !stale.has(id)), code: repo.baseline.code.filter(id => !stale.has(id)) }));
console.log(`Wrote ${DOC_PATH}; ${stale.size} baseline entries dropped.`);
