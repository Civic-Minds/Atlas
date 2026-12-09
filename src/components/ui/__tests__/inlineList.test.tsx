import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import InlineList from '../InlineList';

afterEach(cleanup);

// CIV-4616 (Ryan: "why is the tools one so skinny now idgi omfg"): items stay whole on one line, the list wraps only
// between them, and a minimum width keeps the column from going skinny again.
describe('InlineList (CIV-4616)', () => {
  it('keeps each item on one line, breaks only between items, and holds its minimum width', () => {
    const { container } = render(<InlineList minRem={16} items={[{ key: 'a', text: 'list_agencies (failed)' }, { key: 'b', text: 'route_history ×2' }]} />);
    const list = container.querySelector('[data-inline-list]') as HTMLElement;
    expect(list.style.minWidth).toBe('16rem');
    const items = [...list.querySelectorAll('span')];
    expect(items.map(s => s.className)).toEqual(['whitespace-nowrap', 'whitespace-nowrap']);
    expect(items.map(s => s.textContent)).toEqual(['list_agencies (failed),', 'route_history ×2']);
    expect(list.textContent).toBe('list_agencies (failed), route_history ×2');
  });
  it('is what the MCP call log\'s Tools column uses, with its minimum width', () => {
    const src = readFileSync(join(import.meta.dirname, '../../../pages/McpDocsPage.tsx'), 'utf8');
    const tools = src.slice(src.indexOf("key: 'tools'"), src.indexOf('\n', src.indexOf("key: 'tools'")));
    expect(tools).toMatch(/<InlineList minRem=\{CALL_TOOL_REM\}/);
    expect(Number(/const CALL_TOOL_REM = (\d+)/.exec(src)?.[1])).toBeGreaterThanOrEqual(16);
  });
});
