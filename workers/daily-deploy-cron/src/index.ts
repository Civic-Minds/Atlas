/**
 * CIV-3277: starts the site's daily deploy (.github/workflows/vercel-daily-deploy.yml) on time. GitHub ran that
 * workflow's own 10:05 UTC cron 7-11 hours late (and skipped it on its first day), so the schedule lives here instead:
 * a Cloudflare cron calls the workflow's workflow_dispatch, the same as "Run workflow" by hand.
 *
 * Secret (wrangler secret put GITHUB_DISPATCH_TOKEN): a fine-grained token for Civic-Minds/Atlas with Actions: read and
 * write, nothing else. No HTTP route: only the cron starts a run.
 */

interface Env {
  GITHUB_DISPATCH_TOKEN: string;
}

const REPO = 'Civic-Minds/Atlas';
const WORKFLOW = 'vercel-daily-deploy.yml';
const API = `https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW}`;

function headers(env: Env): HeadersInit {
  return {
    Authorization: `Bearer ${env.GITHUB_DISPATCH_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'atlas-daily-deploy-cron',
  };
}

/** Starts the workflow on main. Throws on any answer but GitHub's 204, so the cron run shows as failed in Cloudflare. */
export async function dispatchDailyDeploy(env: Env, fetcher: typeof fetch = fetch): Promise<void> {
  if (!env.GITHUB_DISPATCH_TOKEN) throw new Error('GITHUB_DISPATCH_TOKEN is not set');
  const response = await fetcher(`${API}/dispatches`, {
    method: 'POST',
    headers: { ...headers(env), 'Content-Type': 'application/json' },
    body: JSON.stringify({ ref: 'main' }),
  });
  if (response.status !== 204) throw new Error(`GitHub answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
}

export default {
  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    await dispatchDailyDeploy(env);
    console.log(`daily deploy started (${WORKFLOW} on main)`);
  },
} satisfies ExportedHandler<Env>;
