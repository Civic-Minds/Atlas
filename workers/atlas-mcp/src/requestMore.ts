/**
 * CIV-4354: the "Request more calls" form a limited link's answer points to (limitMessage.ts). It lives on the MCP server's
 * own address, the one address every tester already reaches (the MCP page is internal). Each request becomes a Linear item
 * for Ryan to approve, never a raise by itself; once he approves, the link's "Calls a day" is raised on the MCP page.
 * An open request for the same link is not filed twice.
 */
import { LinearClient } from '../../../scripts/agents/lib/linear';
import { countText } from '../../../shared/numberText';
import { countOf } from '../../../shared/overflowText';

export const REQUEST_MORE_COPY = {
  title: 'Request more calls',
  intro: (cap: number) => `Your Atlas Studio link gets ${countOf(cap, 'call')} in any 24 hours. Tell us what you need and we'll look at it.`,
  calls: 'How many calls a day would you need?',
  reason: 'What are you using Atlas Studio for?',
  contact: 'Email, if you would like a reply (optional)',
  send: 'Send request',
  sent: "Thanks. We've got your request and will look at it soon. Your limit stays the same until then.",
  already: "We already have a request from this link. We'll look at it soon.",
  failed: "Your request couldn't be sent. Please try again later.",
  invalid: 'Give a number of calls and a few words on what you use Atlas Studio for.',
  unknown: 'This link is not valid.',
} as const;
const C = REQUEST_MORE_COPY;

export const REQUEST_LIMITS = { maxCalls: 1_000_000, reason: 1000, contact: 200 } as const;

/** Where requests are filed: Ryan decides them (Waiting on Ryan), Claude raises the cap. */
export const REQUEST_ISSUE = { teamKey: 'CIV', project: 'Atlas', state: 'Waiting on Ryan', labels: ['Claude'] } as const;
export const requestIssueTitle = (link: string) => `More Atlas Studio calls for ${link}`;

export interface RequestLink { name: string; cap: number; used: number }
export interface MoreRequest { calls: number; reason: string; contact: string }

/** The form's fields, checked; null when the calls or the reason are missing. */
export function parseRequest(form: FormData): MoreRequest | null {
  const calls = Number(String(form.get('calls') ?? '').trim());
  const reason = String(form.get('reason') ?? '').trim().slice(0, REQUEST_LIMITS.reason);
  const contact = String(form.get('contact') ?? '').trim().slice(0, REQUEST_LIMITS.contact);
  if (!Number.isInteger(calls) || calls < 1 || calls > REQUEST_LIMITS.maxCalls || !reason) return null;
  return { calls, reason, contact };
}

export function requestDescription(link: RequestLink, r: MoreRequest): string {
  return [
    `A tester asked for a higher daily limit through the "Request more calls" form (CIV-4354).`,
    '',
    `- Link: ${link.name}`,
    `- Limit now: ${countText(link.cap)} calls in any 24 hours (${countText(link.used)} used in the last 24 hours)`,
    `- Asked for: ${countText(r.calls)} calls a day`,
    `- What for: ${r.reason}`,
    `- Reply to: ${r.contact || 'not given'}`,
    '',
    'Ryan: approve (with the number) or decline. Claude then sets the link\'s "Calls a day" on the MCP page.',
  ].join('\n');
}

/** Files the request, unless an open one for the link exists. */
export async function fileRequest(client: LinearClient, link: RequestLink, r: MoreRequest): Promise<'filed' | 'already'> {
  const title = requestIssueTitle(link.name);
  const open = await client.query<{ issues: { nodes: { id: string }[] } }>(
    `query($title: String!, $team: String!) { issues(first: 1, filter: { title: { eq: $title }, team: { key: { eq: $team } }, state: { type: { nin: ["completed", "canceled"] } } }) { nodes { id } } }`,
    { title, team: REQUEST_ISSUE.teamKey },
  );
  if (open.issues.nodes.length) return 'already';
  await client.createIssue({ ...REQUEST_ISSUE, labels: [...REQUEST_ISSUE.labels], title, description: requestDescription(link, r) });
  return 'filed';
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);

/** The form, or the page after sending it (message only). */
export function requestPage(opts: { cap?: number; message?: string; status?: number }): Response {
  const body = opts.message != null
    ? `<p>${escapeHtml(opts.message)}</p>`
    : `<p>${escapeHtml(C.intro(opts.cap ?? 0))}</p>
<form method="post">
<label>${escapeHtml(C.calls)}<input name="calls" type="number" min="1" max="${REQUEST_LIMITS.maxCalls}" step="1" required></label>
<label>${escapeHtml(C.reason)}<textarea name="reason" maxlength="${REQUEST_LIMITS.reason}" rows="4" required></textarea></label>
<label>${escapeHtml(C.contact)}<input name="contact" type="email" maxlength="${REQUEST_LIMITS.contact}"></label>
<button type="submit">${escapeHtml(C.send)}</button>
</form>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(C.title)} · Atlas Studio</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:32rem;margin:3rem auto;padding:0 1rem;color:#111}label{display:block;margin:1rem 0;font-weight:600}input,textarea{display:block;width:100%;margin-top:.35rem;padding:.5rem;font:inherit;font-weight:400;border:1px solid #bbb;border-radius:6px;box-sizing:border-box}button{padding:.55rem 1rem;font:inherit;border:0;border-radius:6px;background:#111;color:#fff;cursor:pointer}</style>
</head><body><h1>${escapeHtml(C.title)}</h1>${body}</body></html>`;
  return new Response(html, { status: opts.status ?? 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
}
