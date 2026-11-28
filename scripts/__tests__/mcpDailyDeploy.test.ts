import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// CIV-3258 (#1967; CIV-3111): the hosted MCP deploys in the site's daily deploy run, at the commit the atlas Deploy Hook
// builds, and nowhere else: no per-push deploy (it ran ahead of the daily site and skipped automation merges).
const root = join(import.meta.dirname, '../..');
const wf = readFileSync(join(root, '.github/workflows/vercel-daily-deploy.yml'), 'utf8');
const at = (s: string) => wf.indexOf(s);

describe('the hosted MCP deploys with the site (CIV-3258)', () => {
  it('has no per-push MCP deploy workflow', () => {
    expect(existsSync(join(root, '.github/workflows/mcp-deploy.yml'))).toBe(false);
  });

  it('deploys the MCP Worker in the daily run, after the atlas hook, at the commit read straight after it', () => {
    expect(at('Call the atlas Deploy Hook')).toBeGreaterThan(-1);
    expect(at('Note main\'s commit the site builds')).toBeGreaterThan(at('Call the atlas Deploy Hook'));
    expect(at('Deploy the MCP Worker')).toBeGreaterThan(at('Note main\'s commit the site builds'));
    expect(wf).toMatch(/ref: \$\{\{ steps\.site\.outputs\.sha \}\}/);
    expect(wf).toMatch(/BUILD_SHA: \$\{\{ steps\.site\.outputs\.sha \}\}/);
    expect(wf).toMatch(/wrangler@[\d.]+ deploy -c wrangler\.jsonc/);
  });

  it('smoke-checks the MCP and warns when it and the site run different commits', () => {
    expect(wf).toMatch(/- name: Smoke check the live MCP/);
    expect(wf).toMatch(/- name: Check the hosted MCP and the site run the same commit/);
  });

  it("the MCP steps don't run after a failed atlas hook (no always() on them)", () => {
    const mcp = wf.slice(at('Checkout the site\'s commit'), at('Say the MCP deploy failed'));
    expect(mcp).not.toMatch(/always\(\)/);
  });
});
