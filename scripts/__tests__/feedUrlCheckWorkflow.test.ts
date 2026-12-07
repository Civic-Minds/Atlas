import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// CIV-4443: the feed URL check is a hand-run, read-only probe in a public repo: no secrets, no writes, no artifacts, and the
// URL input reaches the shell only through an environment variable (never pasted into the script, where it could run code).
const wf = readFileSync('.github/workflows/feed-url-check.yml', 'utf8');
const code = wf.split('\n').filter(line => !line.trim().startsWith('#')).join('\n');

describe('feed URL check workflow (CIV-4443)', () => {
  it('runs only by hand', () => {
    const on = code.slice(code.indexOf('\non:'), code.indexOf('\npermissions:'));
    expect(on).toMatch(/workflow_dispatch:/);
    expect(on).not.toMatch(/\b(push|schedule|pull_request|workflow_run|issues):/);
  });
  it('holds no secrets and writes nothing', () => {
    expect(code).not.toMatch(/secrets\./);
    expect(code).toMatch(/contents: read/);
    expect(code).not.toMatch(/contents: write|git (commit|push)|upload-artifact|wrangler|r2/i);
  });
  it('passes the URL through the environment only', () => {
    const run = code.slice(code.indexOf('run: |'));
    expect(run).not.toMatch(/\$\{\{/);
    expect(code).toMatch(/FEED_URL: \$\{\{ inputs\.url \}\}/);
  });
});
