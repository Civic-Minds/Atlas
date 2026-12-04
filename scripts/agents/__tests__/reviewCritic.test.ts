import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type Anthropic from '@anthropic-ai/sdk';
import { describe, expect, it } from 'vitest';
import { costOf, runAgent } from '../lib/claude';
import { githubIssueRefs } from '../lib/github';
import { CHECKS, formatComment, readPage, type CriticVerdict } from '../review-critic';

function fakeClient(responses: Partial<Anthropic.Beta.BetaMessage>[]): { client: Anthropic; calls: unknown[] } {
  const calls: unknown[] = [];
  let i = 0;
  const client = {
    beta: {
      messages: {
        stream: (params: unknown) => {
          calls.push(structuredClone(params));
          const r = responses[i++];
          return {
            finalMessage: async () => ({
              model: 'claude-opus-5-5',
              usage: { input_tokens: 1000, output_tokens: 100, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 },
              ...r,
            }),
          };
        },
      },
    },
  } as unknown as Anthropic;
  return { client, calls };
}

describe('runAgent', () => {
  it('runs custom tools, stops at the turn cap and sums cost', async () => {
    const toolTurn = { stop_reason: 'tool_use', content: [{ type: 'tool_use', id: 't1', name: 'echo', input: { x: 1 } }] } as Partial<Anthropic.Beta.BetaMessage>;
    const { client, calls } = fakeClient([toolTurn, toolTurn, toolTurn]);
    const r = await runAgent({
      client,
      model: 'claude-opus-5-5',
      system: 's',
      content: [{ type: 'text', text: 'hi' }],
      tools: [{ definition: { name: 'echo', description: 'e', input_schema: { type: 'object' } }, run: async (inp) => JSON.stringify(inp) }],
      maxTurns: 2,
      maxTokensPerTurn: 100,
    });
    expect(calls).toHaveLength(2);
    expect(r.hitTurnCap).toBe(true);
    expect(r.usage.inputTokens).toBe(2000);
    expect(r.costUsd).toBeCloseTo(costOf('claude-opus-5-5', { inputTokens: 2000, outputTokens: 200, cacheReadTokens: 0, cacheWriteTokens: 0 }));
    const second = calls[1] as { messages: { role: string; content: unknown }[] };
    expect(second.messages.at(-1)).toEqual({ role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: '{"x":1}' }] });
  });

  it('adds MCP servers with the connector beta and parses structured output', async () => {
    const { client, calls } = fakeClient([{ stop_reason: 'end_turn', content: [{ type: 'text', text: '{"ok":true}', citations: null }] }]);
    const r = await runAgent({
      client,
      model: 'claude-sonnet-5-5',
      system: 's',
      content: [{ type: 'text', text: 'hi' }],
      mcpServers: [{ name: 'atlas', url: 'https://example.test/mcp' }],
      outputSchema: { type: 'object' },
      maxTurns: 3,
      maxTokensPerTurn: 100,
    });
    const p = calls[0] as { betas: string[]; tools: unknown[]; mcp_servers: unknown[] };
    expect(p.betas).toContain('mcp-client-2025-11-20');
    expect(p.tools).toEqual([{ type: 'mcp_toolset', mcp_server_name: 'atlas' }]);
    expect(p.mcp_servers).toEqual([{ type: 'url', name: 'atlas', url: 'https://example.test/mcp' }]);
    expect(r.json).toEqual({ ok: true });
    expect(r.hitTurnCap).toBe(false);
  });
});

describe('githubIssueRefs', () => {
  it('finds links and #numbers, not CIV ids', () => {
    expect(githubIssueRefs('see https://github.com/Civic-Minds/Atlas/issues/2169 and #1786, CIV-3911 (GH-1804)')).toEqual([1786, 1804, 2169]);
  });
});

describe('readPage', () => {
  it('reads the pictures the page uses and its manifest', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'critic-'));
    writeFileSync(path.join(dir, 'index.html'), '<img src="today.png"><img src="option-1.png"><img src="today.png">');
    writeFileSync(path.join(dir, 'today.png'), 'a');
    writeFileSync(path.join(dir, 'option-1.png'), 'b');
    writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify({ issue: 'CIV-1', shotMainSha: 'abc' }));
    const page = readPage(dir);
    expect(page.images.map((i) => i.name)).toEqual(['today.png', 'option-1.png']);
    expect(page.manifest.issue).toBe('CIV-1');
  });
});

describe('formatComment', () => {
  const allPass = CHECKS.map((name) => ({ name, verdict: 'pass' as const, reason: 'ok' }));
  it('passes only when every complaint and check passes', () => {
    const v: CriticVerdict = { complaints: [{ quote: 'q', source: 'Linear', verdict: 'not_applicable', pictures: [], reason: 'r' }], checks: allPass };
    expect(formatComment(v, { costUsd: 0.1 }).passed).toBe(true);
    const failing: CriticVerdict = { ...v, complaints: [{ ...v.complaints[0], verdict: 'fail' }] };
    const out = formatComment(failing, { costUsd: 0.1 });
    expect(out.passed).toBe(false);
    expect(out.body).toContain('❌ "q"');
  });
  it('fails when a check is missing', () => {
    expect(formatComment({ complaints: [], checks: allPass.slice(1) }, { costUsd: 0 }).passed).toBe(false);
  });
});
