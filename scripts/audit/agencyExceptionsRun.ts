/**
 * CIV-4176: reads the repo for the agency exceptions list and check (agencyExceptions.ts). Shared by the build and the
 * check so both see the same configs, code scan and baseline.
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { exceptionsOfAgency, exceptionProblems, readAgencyConfigs, renderExceptionsDoc, scanAgencySlugs, type Baseline } from './agencyExceptions.js';
import { AGENCY_LIST_FILES, CODE_EXCEPTIONS, WORD_SLUGS } from './codeExceptions.js';

export const ROOT = resolve(import.meta.dirname, '..', '..');
export const DOC_PATH = resolve(ROOT, 'docs/data/AGENCY_EXCEPTIONS.md');
export const BASELINE_PATH = resolve(ROOT, 'scripts/audit/agency-exceptions-baseline.json');

export function readRepo(root = ROOT) {
  const configs = readAgencyConfigs(resolve(root, 'config/agencies'));
  const scan = scanAgencySlugs(root, new Set(configs.map(c => String(c.slug))), WORD_SLUGS);
  const baseline: Baseline = existsSync(BASELINE_PATH) ? JSON.parse(readFileSync(BASELINE_PATH, 'utf8')) as Baseline : { config: [], code: [] };
  const code = [...CODE_EXCEPTIONS];
  return {
    configs, scan, code, baseline,
    doc: renderExceptionsDoc(configs.flatMap(exceptionsOfAgency), code),
    problems: exceptionProblems({ configs, scan, code, listFiles: AGENCY_LIST_FILES, baseline }),
  };
}

export const baselineJson = (b: Baseline) => `${JSON.stringify({ config: [...b.config].sort(), code: [...b.code].sort() }, null, 1)}\n`;
