/**
 * CIV-4710: the one-issue alarm the uptime check (CIV-3834) and the daily health check share. Each keeps one open issue
 * in the private issues repo, found by its title: opened when something is wrong, updated (body plus a comment) when what
 * is wrong changes, closed with a comment when all is well.
 */
import { githubRepoFetch } from '../agents/lib/github.ts';

export type OneIssueAction = 'none' | 'open' | 'update' | 'close';
export interface OpenIssue { number: number; body: string | null }

/** The open issue with this title, or null. */
export async function findOpenIssue(title: string): Promise<OpenIssue | null> {
  const issues = (await (await githubRepoFetch('/issues?state=open&per_page=100')).json()) as { number: number; title: string; body: string | null; pull_request?: unknown }[];
  return issues.find(i => !i.pull_request && i.title === title) ?? null;
}

/** Carries out the action on the one issue; `updateNote` and `closeNote` are the comments posted with an update and a close. */
export async function applyIssueAction(action: OneIssueAction, opts: { title: string; body: string; open: OpenIssue | null; updateNote: string; closeNote: string }): Promise<void> {
  const { title, body, open } = opts;
  if (action === 'open') {
    const created = (await (await githubRepoFetch('/issues', { method: 'POST', body: JSON.stringify({ title, body }) })).json()) as { number: number };
    console.log(`Opened #${created.number}.`);
  } else if (action === 'update' && open) {
    await githubRepoFetch(`/issues/${open.number}`, { method: 'PATCH', body: JSON.stringify({ body }) });
    await githubRepoFetch(`/issues/${open.number}/comments`, { method: 'POST', body: JSON.stringify({ body: opts.updateNote }) });
    console.log(`Updated #${open.number}.`);
  } else if (action === 'close' && open) {
    await githubRepoFetch(`/issues/${open.number}/comments`, { method: 'POST', body: JSON.stringify({ body: opts.closeNote }) });
    await githubRepoFetch(`/issues/${open.number}`, { method: 'PATCH', body: JSON.stringify({ state: 'closed', state_reason: 'completed' }) });
    console.log(`Closed #${open.number}: ${opts.closeNote}`);
  }
}
