/**
 * GitHub issue reads for Atlas background agents. Uses GITHUB_TOKEN (the workflow's own
 * token is enough: Civic-Minds/Atlas is public). Logs nothing.
 */

export interface GithubIssue {
  number: number;
  title: string;
  body: string;
  url: string;
  comments: { author: string; body: string; createdAt: string }[];
}

/** Every Atlas GitHub issue number mentioned in the text (#123, issues/123 links). */
export function githubIssueRefs(text: string, repo = 'Civic-Minds/Atlas'): number[] {
  const found = new Set<number>();
  const link = new RegExp(`github\\.com/${repo.replace('/', '\\/')}/issues/(\\d+)`, 'gi');
  for (const m of text.matchAll(link)) found.add(Number(m[1]));
  for (const m of text.matchAll(/(?:^|[\s(])(?:GH-?|#)(\d{3,5})\b/g)) found.add(Number(m[1]));
  return [...found].sort((a, b) => a - b);
}

export async function getGithubIssue(
  number: number,
  opts: { repo?: string; token?: string; fetchImpl?: typeof fetch } = {},
): Promise<GithubIssue> {
  const repo = opts.repo ?? 'Civic-Minds/Atlas';
  const f = opts.fetchImpl ?? fetch;
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json' };
  const token = opts.token ?? process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  const issueRes = await f(`https://api.github.com/repos/${repo}/issues/${number}`, { headers });
  if (!issueRes.ok) throw new Error(`GitHub issue ${number}: ${issueRes.status}`);
  const issue = (await issueRes.json()) as { number: number; title: string; body: string | null; html_url: string };

  const comments: GithubIssue['comments'] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await f(`https://api.github.com/repos/${repo}/issues/${number}/comments?per_page=100&page=${page}`, { headers });
    if (!res.ok) throw new Error(`GitHub comments ${number}: ${res.status}`);
    const batch = (await res.json()) as { user: { login: string } | null; body: string | null; created_at: string }[];
    comments.push(...batch.map((c) => ({ author: c.user?.login ?? '', body: c.body ?? '', createdAt: c.created_at })));
    if (batch.length < 100) break;
  }
  return { number: issue.number, title: issue.title, body: issue.body ?? '', url: issue.html_url, comments };
}
