import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  APEX_SITE_URL, BETA_SITE_URL, DEFAULT_R2_PUBLIC_URL, LIVE_READ_ORIGIN, MCP_ORIGIN, PREVIEW_SITE_URL, SITE_URL,
} from '../../shared/rules/paths';
import { LIVE_CLOUD_ORIGIN } from '../../shared/liveCloud';
import { MCP_PILOT_ORIGIN } from '../../shared/mcpTesters';

// CIV-4279: every Atlas origin is typed once, in shared/rules/paths.ts. Code imports it; files that can't import are
// checked here to match it. (Absorbs the old LIVE_READ_URL check; MCP_URL is also kept in mcpDailyDeploy.test.ts.)
const root = join(import.meta.dirname, '../..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');
const ORIGIN_FILE = 'shared/rules/paths.ts';

describe('one source for every Atlas origin (CIV-4279)', () => {
  it('the older names are the same values', () => {
    expect(LIVE_CLOUD_ORIGIN).toBe(LIVE_READ_ORIGIN);
    expect(MCP_PILOT_ORIGIN).toBe(MCP_ORIGIN);
  });

  it('the deploy workflow env values match the constants', () => {
    const wf = read('.github/workflows/vercel-daily-deploy.yml');
    expect(wf).toMatch(new RegExp(`^  MCP_URL: ${MCP_ORIGIN}$`, 'm'));
    expect(wf).toMatch(new RegExp(`^  LIVE_READ_URL: ${LIVE_READ_ORIGIN}$`, 'm'));
  });

  it('the Worker configs name the data origin and the MCP address', () => {
    for (const f of ['wrangler.jsonc', 'wrangler.perf.jsonc', 'wrangler.pilot-test.jsonc']) {
      expect(read(`workers/atlas-mcp/${f}`)).toContain(`"DATA_ORIGIN": "${DEFAULT_R2_PUBLIC_URL}"`);
    }
    expect(read('workers/atlas-mcp/wrangler.jsonc')).toContain(`"pattern": "${new URL(MCP_ORIGIN).host}"`);
  });

  it('static files that cannot import use the same site address', () => {
    const html = read('index.html');
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/" />`);
    expect(read('public/robots.txt')).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    const sitemap = read('public/sitemap.xml');
    for (const loc of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) expect(loc[1].startsWith(`${SITE_URL}/`)).toBe(true);
    // Every Atlas address in index.html is the public site's.
    for (const u of html.matchAll(/https?:\/\/[a-z0-9.-]*transitatlas\.fyi/g)) expect(u[0]).toBe(SITE_URL);
  });

  it('scripts/ops/verify-deployments.mjs (plain node, cannot import .ts) defaults match the constants', () => {
    const src = read('scripts/ops/verify-deployments.mjs');
    for (const o of [SITE_URL, PREVIEW_SITE_URL, BETA_SITE_URL]) expect(src).toContain(`?? '${o}'`);
  });

  it('config/r2-staging-cors.json lists only Atlas origins it should (known exception: JSON, no imports)', () => {
    const origins = (JSON.parse(read('config/r2-staging-cors.json')) as { rules: Array<{ allowed?: { origins?: string[] } }> })
      .rules.flatMap((r) => r.allowed?.origins ?? []);
    expect(origins.length).toBeGreaterThan(0);
    for (const o of origins.filter((x) => x.includes('transitatlas.fyi'))) {
      expect([SITE_URL, BETA_SITE_URL, PREVIEW_SITE_URL, APEX_SITE_URL, 'https://www.beta.transitatlas.fyi']).toContain(o);
    }
  });

  it('no TS/JS source types an Atlas origin by hand', () => {
    const files = execFileSync('git', ['ls-files', 'src', 'shared', 'scripts', 'local-api', 'api', 'workers', 'pipeline'], { cwd: root, encoding: 'utf8' })
      .split('\n')
      .filter((f) => /\.(ts|tsx|mjs|js|cjs)$/.test(f))
      .filter((f) => !/\.test\.|__tests__|\.d\.ts$/.test(f))
      .filter((f) => f !== ORIGIN_FILE && f !== 'scripts/ops/verify-deployments.mjs');
    const origin = /https?:\/\/(?:[a-z0-9-]+\.)*transitatlas\.fyi|atlas-(?:live-read|studio-mcp)[a-z0-9.-]*\.workers\.dev/;
    const offenders: string[] = [];
    for (const f of files) {
      read(f).split('\n').forEach((line, i) => {
        if (/^\s*(\/\/|\/\*|\*)/.test(line)) return;
        if (origin.test(line)) offenders.push(`${f}:${i + 1}`);
      });
    }
    expect(offenders).toEqual([]);
  });
});
