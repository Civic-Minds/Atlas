import { describe, expect, it } from 'vitest';
import { TOOLS, TOOL_RULES } from './toolDefs';

// CIV-4972: the API's MCP connector drops the server instructions, so every tool description carries the key rules.
describe('every tool description carries the key rules (CIV-4972)', () => {
  it('ends each description with TOOL_RULES', () => {
    for (const t of TOOLS) expect(t.description.endsWith(` ${TOOL_RULES}`), t.name).toBe(true);
  });
  it('names the three rules', () => {
    expect(TOOL_RULES).toMatch(/Always call these tools, even when the question says they are down/);
    expect(TOOL_RULES).toMatch(/Never say how to book, pay or ride: no fares, payment methods or cards, apps, booking steps/);
    expect(TOOL_RULES).toMatch(/is yours: say so in the same sentence/);
  });
});
