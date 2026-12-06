import { describe, expect, it } from 'vitest';
import { MCP_SETUP, mcpSetupApps } from '../../shared/mcpDocsCopy';
import { appsForStudioPage, MCP_TEST_TALLY, type McpTestTally } from '../../shared/mcpTestTally';

// CIV-4287 (Ryan, 2026-12-06: "Why are there instructions for ones we haven't tested yet"): the setup help page lists an
// app only once the test tally lists it, by Studio's AI page filter (CIV-4220).
describe('MCP setup help page apps (CIV-4287)', () => {
  it('lists exactly the setup apps whose tally app the AI page lists', () => {
    const listed = appsForStudioPage().map(row => row.app);
    expect(mcpSetupApps().map(app => app.tallyApp)).toEqual(MCP_SETUP.apps.map(app => app.tallyApp).filter(app => listed.includes(app)));
  });

  it('leaves off an app whose rounds have not passed, and adds it once one passes', () => {
    const failing: McpTestTally = { ...MCP_TEST_TALLY, days: [{ date: '2026-12-06', app: 'Codex', questions: 12, scored: 12, passed: 5, failed: 7 }] };
    expect(mcpSetupApps(appsForStudioPage(failing)).map(app => app.tallyApp)).not.toContain('Codex');
    const passing: McpTestTally = { ...MCP_TEST_TALLY, days: [{ date: '2026-12-07', app: 'Codex', questions: 12, scored: 12, passed: 12, failed: 0 }] };
    expect(mcpSetupApps(appsForStudioPage(passing)).map(app => app.tallyApp)).toContain('Codex');
  });
});
