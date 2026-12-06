import { describe, expect, it } from 'vitest';
import { LinearClient } from '../../../scripts/agents/lib/linear';
import { fileRequest, parseRequest, REQUEST_ISSUE, requestDescription, requestIssueTitle, requestPage } from './requestMore';

const form = (fields: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(fields)) f.set(k, v); return f; };
const link = { name: 'Jane Tester', cap: 300, used: 300 };

/** A Linear stand-in: answers the open-request search with `open` issues and records every query. */
function fakeLinear(open: number) {
  const queries: { query: string; variables: Record<string, unknown> }[] = [];
  const fetchImpl = (async (_url: string, init: RequestInit) => {
    const { query, variables } = JSON.parse(String(init.body));
    queries.push({ query, variables });
    const data = query.includes('issues(first: 1')
      ? { issues: { nodes: Array.from({ length: open }, (_, i) => ({ id: `i${i}` })) } }
      : query.includes('teams(first: 1')
        ? { teams: { nodes: [{ id: 'team', states: { nodes: [{ id: 'waiting', name: REQUEST_ISSUE.state }] } }] }, issueLabels: { nodes: [{ id: 'claude', name: 'Claude', team: { id: 'team' } }] }, projects: { nodes: [{ id: 'atlas', name: REQUEST_ISSUE.project }] } }
        : { issueCreate: { success: true, issue: { id: 'new', identifier: 'CIV-1', url: 'u' } } };
    return new Response(JSON.stringify({ data }), { status: 200 });
  }) as unknown as typeof fetch;
  return { client: new LinearClient('key', fetchImpl, async () => {}), queries };
}

describe('Request more calls (CIV-4354)', () => {
  it('needs a whole number of calls and a reason; the email is optional', () => {
    expect(parseRequest(form({ calls: '1000', reason: ' Daily route checks ' }))).toEqual({ calls: 1000, reason: 'Daily route checks', contact: '' });
    expect(parseRequest(form({ calls: '1000', reason: 'x', contact: 'a@b.c' }))?.contact).toBe('a@b.c');
    expect(parseRequest(form({ calls: '0', reason: 'x' }))).toBeNull();
    expect(parseRequest(form({ calls: '2.5', reason: 'x' }))).toBeNull();
    expect(parseRequest(form({ calls: '100', reason: '  ' }))).toBeNull();
    expect(parseRequest(form({ reason: 'x' }))).toBeNull();
    expect(parseRequest(form({ calls: '100', reason: 'y'.repeat(5000) }))?.reason).toHaveLength(1000);
  });

  it('files a Linear item for Ryan, Waiting on Ryan, with the link, its limit and the ask', async () => {
    const { client, queries } = fakeLinear(0);
    expect(await fileRequest(client, link, { calls: 1000, reason: 'Daily route checks', contact: '' })).toBe('filed');
    const created = queries.find(q => q.query.includes('issueCreate'))!.variables.input as Record<string, unknown>;
    expect(created).toMatchObject({ teamId: 'team', stateId: 'waiting', projectId: 'atlas', labelIds: ['claude'], title: requestIssueTitle('Jane Tester') });
    expect(created.description).toContain('- Asked for: 1,000 calls a day');
    expect(created.description).toContain('- Limit now: 300 calls in any 24 hours');
    expect(created.description).toContain('- Reply to: not given');
  });

  it('never files a second open request for the same link', async () => {
    const { client, queries } = fakeLinear(1);
    expect(await fileRequest(client, link, { calls: 1000, reason: 'x', contact: '' })).toBe('already');
    expect(queries.some(q => q.query.includes('issueCreate'))).toBe(false);
  });

  it('describes the request without changing anything itself', () => {
    expect(requestDescription(link, { calls: 2000, reason: 'r', contact: 'a@b.c' })).toMatch(/approve \(with the number\) or decline/);
  });

  it('serves the form, escaping what it shows, and keeps the page out of caches and search', async () => {
    const page = requestPage({ cap: 300 });
    expect(page.headers.get('Cache-Control')).toBe('no-store');
    const html = await page.text();
    expect(html).toContain('gets 300 calls in any 24 hours');
    expect(html).toContain('<form method="post">');
    expect(html).toContain('noindex');
    expect(await requestPage({ message: '<b>', status: 400 }).text()).toContain('&#60;b&#62;');
  });
});
