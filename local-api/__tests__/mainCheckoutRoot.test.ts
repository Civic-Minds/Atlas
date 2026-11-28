import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// #1968 (CIV-3261): the Mac MCP finds the main checkout, and so its read-only keys, from its own files, not from the
// folder it was started in. A headless chat started from ~/Desktop got "Atlas has no figures" for every Live and Studio
// question.
const repo = join(import.meta.dirname, '../..');
const tsx = join(repo, 'node_modules/tsx/dist/cli.mjs');

describe('the main checkout is found from the code, not the working folder (#1968)', () => {
  it('finds the same checkout when started from outside the repo', () => {
    const script = `import { mainCheckoutRoot } from ${JSON.stringify(join(repo, 'local-api/mcp-coverage.ts'))}; console.log(mainCheckoutRoot());`;
    const run = (cwd: string) => execFileSync(process.execPath, [tsx, '--eval', script], { cwd, encoding: 'utf8' }).trim();
    const inside = run(repo);
    expect(inside).not.toBe('null');
    expect(run(tmpdir())).toBe(inside);
  }, 30_000);
});
