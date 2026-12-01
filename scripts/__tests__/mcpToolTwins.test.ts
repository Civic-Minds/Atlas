import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { expectOnlyShrinks, stripComments } from '../../shared/__tests__/onlyShrinks';

// CIV-3616 (refactor Phase 0, CIV-3534 §3, Phase 1A): each MCP tool has one handler, and each MCP data function one
// definition. CIV-3633 retired the schedule-zip twins (localTools.ts, and localData.ts's tripTimes, departuresAtStop and
// agencyLabel); Ryan picked the app's counting (tripData.ts / tripTools.ts) as the only copy. The counts are a baseline
// that can only shrink: a tool gaining a second handler, or a new same-named function in a second MCP file, fails.
const MCP_FILES = execSync('git ls-files scripts/mcp workers/atlas-mcp/src', { encoding: 'utf8' })
  .split('\n').filter(f => /\.(ts|mts)$/.test(f) && !/\.test\.|\.d\.ts$|\.generated\./.test(f));
const TOOL_NAMES = [...readFileSync('scripts/mcp/toolDefs.ts', 'utf8').matchAll(/\{ name: '([a-z_]+)'/g)].map(m => m[1]);
const texts = MCP_FILES.map(f => [f, stripComments(readFileSync(f, 'utf8'))] as const);

describe('one handler per MCP tool (CIV-3616)', () => {
  it('reads the tool list and the MCP files', () => {
    expect(TOOL_NAMES.length).toBeGreaterThan(20);
    expect(MCP_FILES).toContain('scripts/mcp/tools.ts');
  });

  it('handlers per tool only shrink', () => {
    const found: Record<string, number> = {};
    for (const tool of TOOL_NAMES) {
      const handler = new RegExp(`^\\s+${tool}: (async )?\\(`, 'gm');
      const n = texts.reduce((sum, [, text]) => sum + (text.match(handler)?.length ?? 0), 0);
      expect(n, `${tool} has no handler`).toBeGreaterThan(0);
      if (n > 1) found[tool] = n;
    }
    expectOnlyShrinks('mcpToolHandlers', found, { about: 'CIV-3616: MCP tools with more than one handler (count of handlers). Phase 1A (CIV-3617) diffs each twin on real feeds before one is removed; a tool gaining a second handler fails.' });
  });

  it('trip counting has one copy: no MCP file reads schedule zips or the pipeline\'s stop-to-stop runs (CIV-3633)', () => {
    expect(MCP_FILES).not.toContain('scripts/mcp/localTools.ts');
    const hits = texts.filter(([, text]) => /pipeline\/(stopToStop|parseGtfs)/.test(text)).map(([f]) => f);
    expect(hits).toEqual([]);
  });

  it('exported MCP functions defined in more than one file only shrink', () => {
    const where = new Map<string, string[]>();
    for (const [f, text] of texts) {
      for (const m of text.matchAll(/^export (?:async )?function\s+(\w+)|^export const (\w+)\s*=\s*(?:async\s*)?\(/gm)) {
        const name = m[1] ?? m[2];
        where.set(name, [...(where.get(name) ?? []), f]);
      }
    }
    const found = Object.fromEntries([...where].filter(([, fs]) => fs.length > 1).map(([name, fs]) => [name, fs.length]));
    expectOnlyShrinks('mcpFunctionTwins', found, { about: 'CIV-3616: exported functions defined under the same name in more than one MCP file (count of files). Merging the twins (CIV-3617 1A) lowers a count; a new twin fails.' });
  });
});
