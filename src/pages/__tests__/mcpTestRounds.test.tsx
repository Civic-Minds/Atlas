import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DataTable from '../../components/ui/DataTable';
import { testColumns } from '../McpDocsPage';
import { MCP_DOCS } from '../../../shared/mcpDocsCopy';
import { countText, percentText } from '../../../shared/numberText';
import type { TallyRow } from '../../../shared/mcpTestTally';

const TT = MCP_DOCS.tests;
const ROWS: TallyRow[] = [
  { app: 'Claude Code', questions: 50, scored: 10, passed: 7, failed: 3, lastRound: '2026-11-28' },
  { app: 'Gemini', questions: 20, scored: 0, passed: 0, failed: 0, lastRound: '2026-11-18' },
];

function table() {
  const { container } = render(<DataTable columns={testColumns} rows={ROWS} rowKey={r => r.app} />);
  const headers = [...container.querySelectorAll('thead th')].map(th => th.textContent);
  const cells = (app: string) => {
    const row = [...container.querySelectorAll('tbody tr')].find(tr => tr.textContent?.includes(app))!;
    return Object.fromEntries([...row.querySelectorAll('th, td')].map((c, i) => [headers[i], c.textContent]));
  };
  return { headers, cells };
}

// CIV-4221: the Test rounds table shows how many questions were scored, between Questions and Passed, and the pass rate
// reads against Scored, not every question asked.
describe('MCP page Test rounds table (CIV-4221)', () => {
  it('puts Scored between Questions and Passed', () => {
    const { headers } = table();
    expect(headers).toEqual([TT.app, TT.questions, TT.scored, TT.passed, TT.failed, TT.rate, TT.lastRound]);
  });

  it('reads the pass rate against Scored', () => {
    const c = table().cells('Claude Code');
    expect(c[TT.scored]).toBe(countText(10));
    expect(c[TT.rate]).toBe(percentText(7 / 10));
  });

  it('keeps the not-scored wording where nothing was scored', () => {
    const c = table().cells('Gemini');
    expect(c[TT.questions]).toBe(countText(20));
    for (const col of [TT.scored, TT.passed, TT.failed, TT.rate]) expect(c[col]).toBe(TT.notScored);
  });
});
