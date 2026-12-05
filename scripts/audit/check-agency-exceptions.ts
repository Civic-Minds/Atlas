#!/usr/bin/env npx tsx
/**
 * CIV-4176 CI guard: docs/data/AGENCY_EXCEPTIONS.md matches config/agencies and the code, every config key is
 * classified, and every exception added since the baseline has a reason, an issue link and a date.
 *
 *   npm run check:agency-exceptions
 */
import { existsSync, readFileSync } from 'node:fs';
import { DOC_PATH, readRepo } from './agencyExceptionsRun.js';

const repo = readRepo();
const problems = [...repo.problems];
if (!existsSync(DOC_PATH) || readFileSync(DOC_PATH, 'utf8') !== repo.doc) problems.unshift('docs/data/AGENCY_EXCEPTIONS.md is out of date: run npm run build:agency-exceptions');
if (problems.length) {
  console.error(`Agency exceptions check failed (${problems.length}):\n${problems.slice(0, 40).map(p => `- ${p}`).join('\n')}${problems.length > 40 ? `\n… and ${problems.length - 40} more` : ''}`);
  process.exit(1);
}
console.log('Agency exceptions list is current.');
