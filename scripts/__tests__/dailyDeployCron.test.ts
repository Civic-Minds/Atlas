import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dispatchDailyDeploy } from '../../workers/daily-deploy-cron/src/index';

// CIV-3277: GitHub ran the daily deploy's own cron 7-11 hours late, so a Cloudflare cron starts it instead.
const root = join(import.meta.dirname, '../..');
const wf = readFileSync(join(root, '.github/workflows/vercel-daily-deploy.yml'), 'utf8');
const wrangler = readFileSync(join(root, 'workers/daily-deploy-cron/wrangler.jsonc'), 'utf8');
const ignoreBuild = readFileSync(join(root, 'scripts/vercel-ignore-build.sh'), 'utf8');

describe('the daily deploy starts from the Cloudflare cron (CIV-3277)', () => {
  it('has no GitHub schedule, only workflow_dispatch, so it never deploys twice a day', () => {
    expect(wf).not.toMatch(/^\s+schedule:/m);
    expect(wf).toMatch(/^\s+workflow_dispatch:/m);
  });

  it('fires at 10:05 UTC, inside the Vercel ignored-build step\'s daily window', () => {
    const cron = wrangler.match(/"crons":\s*\["([^"]+)"\]/)?.[1];
    expect(cron).toBe('5 10 * * *');
    const start = Number(ignoreBuild.match(/^DAILY_WINDOW_START_UTC=(\d+)/m)?.[1]);
    const hours = Number(ignoreBuild.match(/^DAILY_WINDOW_HOURS=(\d+)/m)?.[1]);
    const hour = Number(cron!.split(' ')[1]);
    expect(hour).toBeGreaterThanOrEqual(start);
    expect(hour).toBeLessThan(start + hours);
  });

  it('is deployed by the daily deploy, not by hand (CIV-4015, one-week bar)', () => {
    expect(wf).toMatch(/working-directory: workers\/daily-deploy-cron\n\s+run: npx --yes wrangler@[\d.]+ deploy -c wrangler\.jsonc/);
  });

  it('dispatches the workflow on main and fails on anything but 204', async () => {
    const ok = vi.fn(async () => new Response(null, { status: 204 }));
    await dispatchDailyDeploy({ GITHUB_DISPATCH_TOKEN: 't' }, ok as unknown as typeof fetch);
    const [url, init] = ok.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.github.com/repos/Civic-Minds/Atlas/actions/workflows/vercel-daily-deploy.yml/dispatches');
    expect(JSON.parse(init.body as string)).toEqual({ ref: 'main' });
    const denied = vi.fn(async () => new Response('Bad credentials', { status: 401 }));
    await expect(dispatchDailyDeploy({ GITHUB_DISPATCH_TOKEN: 't' }, denied as unknown as typeof fetch)).rejects.toThrow('401');
    await expect(dispatchDailyDeploy({ GITHUB_DISPATCH_TOKEN: '' }, ok as unknown as typeof fetch)).rejects.toThrow('not set');
  });
});
