import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MCP_DOCS, MCP_SETUP, mcpSetupApps } from '../../shared/mcpDocsCopy';
import { AI_ASSISTANT_COPY } from '../../shared/noticeCopy/marketingCards';
import { AI_APPS, appsForStudioPage, MCP_TEST_TALLY, supportedAiApps, type McpTestTally } from '../../shared/mcpTestTally';

// CIV-4287 (Ryan, 2026-12-06: "should we not have a list that these cards can pull from of which ones we support
// instead"): one list of supported AI apps (AI_APPS, shown once the test tally lists them); the setup page, the MCP page
// and the AI page's cards read their app names from it.
describe('the supported AI apps list (CIV-4287)', () => {
  const tallied = (app: 'Codex', passed: number): McpTestTally => ({ ...MCP_TEST_TALLY, days: [{ date: '2026-12-07', app, questions: 12, scored: 12, passed, failed: 12 - passed }] });

  it('holds the apps the tally lists, by the AI page filter (CIV-4220)', () => {
    const listed = appsForStudioPage().map(row => row.app);
    expect(supportedAiApps().map(a => a.tally)).toEqual(AI_APPS.map(a => a.tally).filter(app => listed.includes(app)));
  });

  it('adds an app only once one of its rounds passes', () => {
    expect(supportedAiApps(appsForStudioPage(tallied('Codex', 5))).map(a => a.tally)).not.toContain('Codex');
    expect(supportedAiApps(appsForStudioPage(tallied('Codex', 12))).map(a => a.tally)).toContain('Codex');
  });

  it('the setup page shows exactly the supported apps, named from the list', () => {
    expect(mcpSetupApps().map(app => app.name)).toEqual(supportedAiApps().filter(a => MCP_SETUP.apps.some(s => s.tallyApp === a.tally)).map(a => a.app));
  });

  it('the AI page card and the MCP page name every supported AI and no other', () => {
    for (const text of [AI_ASSISTANT_COPY.cards.hosted.text, MCP_DOCS.intro]) {
      for (const a of AI_APPS) expect([a.ai, text.includes(a.ai)]).toEqual([a.ai, supportedAiApps().includes(a)]);
    }
  });
});

// Guard: no AI app's name is typed anywhere under src/ outside tests; pages read it from AI_APPS.
describe('guard: no AI app name is hand-typed in src/ (CIV-4287)', () => {
  const SRC = join(__dirname, '..');
  const files = (dir: string): string[] => readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === '__tests__' || name === 'data' ? [] : files(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
  const names = [...new Set(AI_APPS.flatMap(a => [a.ai, a.app]))];

  it('finds none', () => {
    const hits = files(SRC).flatMap(path => {
      const code = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
      return names.filter(n => new RegExp(`['"\`][^'"\`\\n]*\\b${n}\\b`).test(code)).map(n => `${relative(SRC, path)}: ${n}`);
    });
    expect(hits).toEqual([]);
  });
});
