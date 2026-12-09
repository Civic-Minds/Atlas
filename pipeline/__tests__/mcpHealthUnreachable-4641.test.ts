import { describe, expect, it } from 'vitest';
import { askMcpHealth, liveCodePublishError } from '../releaseGuard';

// CIV-4641: GitHub's runners got HTTP 403 from mcp.transitatlas.fyi/health (a Cloudflare block) while the Worker's
// workers.dev address answered, and the publish called that "an unknown build" and asked for a daily deploy, twice.
const answer = (status: number, body: unknown = null) => ({ ok: status === 200, status, json: async () => body });
const ORIGINS = ['https://mcp.transitatlas.fyi', 'https://atlas-studio-mcp.example.workers.dev'];
const manifest = { releaseId: 'release-x', routeArtifactSchemaVersion: 2, tileRulesVersion: 7 } as never;
const mcp = { releaseId: 'release-x' };

describe('askMcpHealth', () => {
  it('falls back to the workers.dev address when the custom domain answers 403', async () => {
    const unreachable: string[] = [];
    const health = await askMcpHealth(ORIGINS, unreachable, async url => (url.includes('transitatlas') ? answer(403) : answer(200, { build: 'a76ec48', accepts: { routeArtifactSchemaVersion: 2, tileRulesVersions: [7, 6] } })));
    expect(health).toMatchObject({ build: 'a76ec48' });
    expect(liveCodePublishError(manifest, health, mcp, unreachable)).toBeNull();
  });

  it('names each address and its status when neither answers, instead of "an unknown build"', async () => {
    const unreachable: string[] = [];
    const health = await askMcpHealth(ORIGINS, unreachable, async url => { if (url.includes('transitatlas')) return answer(403); throw new Error('timeout'); });
    const error = liveCodePublishError(manifest, health, mcp, unreachable)!;
    expect(error).toContain('unreachable (mcp.transitatlas.fyi: HTTP 403; atlas-studio-mcp.example.workers.dev: timeout)');
    expect(error).not.toContain('unknown build');
    expect(error).not.toContain('Run the daily deploy');
  });
});
