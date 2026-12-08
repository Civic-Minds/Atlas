import { describe, expect, it } from 'vitest';
// @ts-expect-error: a plain .mjs CI script with no type declarations
import { DATA_WORKFLOWS, prProblem, releaseProblem, runProblem } from '../../.github/scripts/check-data-landed.mjs';

// CIV-4642 (Ryan: "need to make sure this does not happen again"): the 12-07 refresh's data never went live and nothing
// flagged it. The daily check names a failed or skipped publish, a closed or stuck data pull request, and a stale release.
const now = Date.parse('2026-12-08T15:30:00Z');
const refresh = DATA_WORKFLOWS[0];
const run = { id: 47890821056, status: 'completed', conclusion: 'failure', created_at: '2026-12-07T09:00:00Z', html_url: 'https://x/run' };

describe('runProblem', () => {
  it('flags a write run whose publish step failed (the 12-07 refresh)', () => {
    expect(runProblem(refresh, run, [{ name: 'Publish verified data release', conclusion: 'failure' }, { name: 'Summarize the no-write run', conclusion: 'skipped' }])).toMatch(/publish step failed/);
  });
  it('flags a write run that failed before publishing', () => {
    expect(runProblem(refresh, run, [{ name: 'Publish verified data release', conclusion: 'skipped' }, { name: 'Summarize the no-write run', conclusion: 'skipped' }])).toMatch(/failed before its publish step/);
  });
  it('leaves a failed run alone once a release built after it started is live (published later from pending, or newer)', () => {
    const steps = [{ name: 'Publish verified data release', conclusion: 'failure' }, { name: 'Summarize the no-write run', conclusion: 'skipped' }];
    expect(runProblem(refresh, run, steps, '2026-12-07T21:10:00Z')).toBeNull();
    expect(runProblem(refresh, run, steps, '2026-12-04T20:40:53Z')).toMatch(/publish step failed/);
  });
  it('leaves a no-write run, a published run and a running one alone', () => {
    expect(runProblem(refresh, { ...run, conclusion: 'success' }, [{ name: 'Publish verified data release', conclusion: 'skipped' }, { name: 'Summarize the no-write run', conclusion: 'success' }])).toBeNull();
    expect(runProblem(refresh, { ...run, conclusion: 'success' }, [{ name: 'Publish verified data release', conclusion: 'success' }])).toBeNull();
    expect(runProblem(refresh, { ...run, status: 'in_progress' }, [{ name: 'Publish verified data release', conclusion: 'failure' }])).toBeNull();
  });
});

describe('prProblem', () => {
  const pr = { number: 2275, headRefName: 'automation/weekly-gtfs-refresh', url: 'https://x/pr', createdAt: '2026-12-07T12:00:00Z', mergedAt: null };
  it('flags a data pull request closed without merging (PR #2275)', () => {
    expect(prProblem({ ...pr, state: 'CLOSED', closedAt: '2026-12-07T19:47:00Z' }, now)).toMatch(/closed without merging/);
  });
  it('flags one stuck conflicting past the grace period, not one just opened', () => {
    expect(prProblem({ ...pr, state: 'OPEN', mergeable: 'CONFLICTING' }, now)).toMatch(/don't close it/);
    expect(prProblem({ ...pr, state: 'OPEN', mergeable: 'CONFLICTING', createdAt: '2026-12-08T14:30:00Z' }, now)).toBeNull();
  });
  it('leaves merged and mergeable ones alone', () => {
    expect(prProblem({ ...pr, state: 'MERGED', mergedAt: '2026-12-07T13:00:00Z' }, now)).toBeNull();
    expect(prProblem({ ...pr, state: 'OPEN', mergeable: 'MERGEABLE' }, now)).toBeNull();
  });
});

describe('releaseProblem', () => {
  it('flags a live release older than the weekly refresh allows, or an unreadable pointer', () => {
    expect(releaseProblem({ releaseId: 'release-old', generatedAt: '2026-11-29T00:00:00Z' }, now)).toMatch(/9 days old/);
    expect(releaseProblem(null, now)).toMatch(/could not be read/);
    expect(releaseProblem({ releaseId: 'release-new', generatedAt: '2026-12-04T20:40:53Z' }, now)).toBeNull();
  });
});
