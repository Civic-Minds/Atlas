import { useCallback, useEffect, useState } from 'react';
import { MISSING_VALUE } from '../../shared/missingValue';
import { dateTimeText, recentDateTimeText } from '../../shared/dateText';
import { listIn, MCP_TESTERS_API_URL, MCP_TESTERS_CHANGE_HEADER, MCP_DAILY_CALL_CAP_DEFAULT, MCP_CALL_TOOLS_SHOWN, MCP_USAGE_DAY_CHOICES, MCP_USAGE_DAYS_DEFAULT, type McpUsageDayChoice, type McpTester, groupCallsByQuestion, type McpQuestionCalls, type McpTesterCall, type McpUsageResponse } from '../../shared/mcpTesters';
import LineChart from '../components/charts/LineChart';
import PillGroup from '../components/ui/PillGroup';
import Tabs from '../components/ui/Tabs';
import InlineList from '../components/ui/InlineList';
import { STORY_CHART_PANEL } from './pageStyles';
import { countText, percentText } from '../../shared/numberText';
import { MCP_CHECKS_KEY, MCP_TEST_TALLY, mcpClientAppName, mcpClientKey, type TallyRow } from '../../shared/mcpTestTally';
import { callTotals, type McpCallTotal, type McpCallsResponse } from '../../shared/mcpCallLog';
import { dateRange, localDayText } from '../../shared/dateText';
import DocsPageLayout from '../components/ui/DocsPageLayout';
import { PAGE_LEAD } from '../components/ui/PageSection';
import { PageTitle, SectionTitle } from '../components/ui/PageTitle';
import CodeBlock, { CODE } from '../components/ui/CodeBlock';
import { MCP_SETUP_PATH, MCP_TOOLS_PATH } from '../../shared/rules/paths';
import DataTable, { PAGE_FIGURE_COLUMN_REM, type DataTableColumn } from '../components/ui/DataTable';
import ScrollX from '../components/ui/ScrollX';
import ExpandDialog from '../components/ui/ExpandDialog';
import Pill from '../components/ui/Pill';
import Toggle from '../components/ui/Toggle';
import { CardDivider, CardSectionLabel } from '../components/Interval/cardUi';
import { CARD_NOTE, CARD_NOTICE, EXPAND_DIALOG_WIDE_WIDTH, HOVER_TRANSITION } from '../styles';
import { closeLabel, LIVE_FEED_STATE_LABEL } from '../../shared/noticeCopy';
import { LiveStatusDot } from '../apps/live/components/LiveStatusPill';
import { useMcpDataFreshness, type McpDataFreshness } from '../hooks/useMcpDataFreshness';
import { SERVER_VERSION } from '../../scripts/mcp/toolDefs';
import { MCP_DOCS as C, MCP_TESTERS_SECTION_ID } from '../../shared/mcpDocsCopy';
import { MCP_AGENCY_CALLS_SHOWN, MCP_DATA_KINDS, MCP_LINK_KINDS, MCP_LINK_KIND_DEFAULT, MCP_LINK_KIND_KEPT, MCP_ROW_CITY_MAX, type McpAgencyCall, type McpDataKind, type McpLinkChange, type McpLinkKind } from '../../shared/mcpLinks';
import { tabTitle } from '../../shared/pageNames';
import { truncateAtWord } from '../../shared/seoText';

/**
 * CIV-1900: the internal docs page for the Atlas Studio MCP (dev server only, linked from /internal). The tool list and
 * the setup steps are their own pages (CIV-4535), linked under the On this page menu (CIV-4614); the words are in shared/mcpDocsCopy.ts.
 */

// The "On this page" menu and each section heading are the same one word (Ryan, 2026-11-22; CIV-4535, Editorial's list).
const SECTIONS = [
  { id: 'mcp-freshness', label: C.contents.freshness },
  { id: MCP_TESTERS_SECTION_ID, label: C.contents.testers },
  { id: 'mcp-agency', label: C.contents.agency },
  { id: 'mcp-usage', label: C.contents.usage },
  { id: 'mcp-rounds', label: C.contents.tests },
  { id: 'mcp-calls', label: C.contents.calls },
] as const;

// #1671: the same lead style as the other internal pages.
const PARAGRAPH = PAGE_LEAD;
// Ryan, 2026-11-22: the testers table's headers and cells all start on their top line (a wrapped header's second line
// hangs below), so a two-line figure doesn't leave the names floating mid-row.

function Section({ id, children }: { id: (typeof SECTIONS)[number]['id']; children: React.ReactNode }) {
  return (
    <section className="mt-12" aria-labelledby={id}>
      <SectionTitle id={id}>{SECTIONS.find(s => s.id === id)!.label}</SectionTitle>
      {children}
    </section>
  );
}

/** CIV-4535 B: Editorial's freshness table (Data | How current). */
type FreshnessRow = (typeof C.freshness.rows)[number];
/** CIV-4892: the freshness each row's dot reads, in the rows' order (Schedules, Live now, Live past). */
const FRESHNESS_ROW_KEYS = ['schedules', 'liveNow', 'livePast'] as const satisfies readonly (keyof McpDataFreshness)[];
/** CIV-4892 (Ryan picked a dot on each row): Live's status dot before each row's name, from that data's real freshness. */
const freshnessColumns = (f: McpDataFreshness): DataTableColumn<FreshnessRow>[] => [
  { key: 'data', header: C.freshness.data, rowHeader: true, className: 'font-normal', cell: r => {
    const status = f[FRESHNESS_ROW_KEYS[C.freshness.rows.indexOf(r)]];
    return (
      <span className="inline-flex items-center gap-2">
        {status && <span title={LIVE_FEED_STATE_LABEL[status]} aria-label={LIVE_FEED_STATE_LABEL[status]} role="img" className="inline-flex"><LiveStatusDot status={status} /></span>}
        {r.data}
      </span>
    );
  } },
  { key: 'current', header: C.freshness.current, align: 'left', cell: r => r.current },
];

const T = C.testers;
/** The link card's call log: a compact When and a narrow Tool, so Question gets the rest. */
const CALL_WHEN_REM = 9;
const CALL_TOOL_REM = 16;
const when = (iso: string) => dateTimeText(iso) ?? MISSING_VALUE;

/**
 * CIV-2202, CIV-4222, CIV-4237: changes a link through the local API (make, stop, settings, rename, rows); the admin token
 * stays on the Mac. The change goes as a JSON body, so a full link never sits in a URL.
 */
async function changeLink(c: McpLinkChange): Promise<{ ok: boolean; link?: string; error?: string | null }> {
  try {
    const res = await fetch(MCP_TESTERS_API_URL, { method: 'POST', headers: { [MCP_TESTERS_CHANGE_HEADER]: '1', 'Content-Type': 'application/json' }, body: JSON.stringify(c) });
    const body = await res.json() as { link?: string; revoked?: boolean; updated?: boolean; error?: string | null };
    return { ok: res.ok && (c.action === 'make' ? !!body.link : c.action === 'stop' ? body.revoked === true : body.updated === true), link: body.link, error: body.error };
  } catch { return { ok: false }; }
}

const FIELD = 'min-w-0 flex-1 rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-1.5 text-sm text-[var(--text-primary)]';
const ACTION = `rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] ${HOVER_TRANSITION} hover:text-[var(--text-primary)] disabled:opacity-50`;
/** The text boxes in the link card: one width, so they start and end in the same place. */
const FORM_INPUT = `${FIELD} w-56 flex-none`;
/**
 * CIV-4617: a labelled section of the link card, laid out as the route and agency cards lay theirs out: the shared small
 * section label over its content, a shared divider between sections.
 */
function CardSection({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <>
      <CardDivider className="my-4" />
      <section>
        {label && <CardSectionLabel>{label}</CardSectionLabel>}
        {children}
      </section>
    </>
  );
}
/** The shared outline pill as the card's action button (Save, Rename, Add row, Remove, Stop link). */
const ACTION_PILL = { tone: 'control', size: 'segment', 'aria-pressed': undefined, className: 'disabled:opacity-40 disabled:cursor-default' } as const;
/** CIV-4819: tools with a failed call come first, so "+X more" never hides a failure; the rest keep their order. */
export const failedFirst = <T extends { failed: number }>(tools: readonly T[]): T[] => [...tools.filter(t => t.failed), ...tools.filter(t => !t.failed)];
const kindOf = (t: McpTester): McpLinkKind => t.kind ?? MCP_LINK_KIND_DEFAULT;
const KIND_OPTIONS = MCP_LINK_KINDS.map(k => [k, T.kinds[k]] as const);

/**
 * CIV-4222, CIV-4237 (Ryan, 2026-12-05: "I don't think any links should be hardcoded right"): a link's own settings, kept
 * on its record: its kind (how long its calls are kept) and its daily cap (blank: the shared one).
 */
function LinkSettings({ tester, onSaved }: { tester: McpTester; onSaved: () => void }) {
  const S = T.settings;
  const [kind, setKind] = useState<McpLinkKind>(kindOf(tester));
  const [cap, setCap] = useState(tester.daily_cap ? String(tester.daily_cap) : '');
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const capValue = cap.trim() ? Number(cap) : null;
  const capOk = capValue === null || (Number.isInteger(capValue) && capValue > 0);
  const save = async () => {
    setState('busy');
    const r = await changeLink({ action: 'settings', name: tester.name, kind, dailyCap: capValue });
    setState(r.ok ? 'idle' : 'failed');
    if (r.ok) onSaved();
  };
  return (
    // CIV-4617 (Ryan: "could still be reorg'd fuether looks not great as is not like the rest of the atlas ui"): Kind and
    // Calls a day are each their own labelled section, the pills without a second outline, Save beside the box it saves.
    <form onSubmit={e => { e.preventDefault(); void save(); }}>
      <CardSection label={T.kind}>
        <PillGroup tone="outline" label={T.kind} value={kind} onChange={setKind} options={KIND_OPTIONS} />
      </CardSection>
      <CardSection label={S.dailyCap}>
        <div className="flex flex-wrap items-center gap-3">
          <input type="number" min={1} step={1} value={cap} onChange={e => setCap(e.target.value)} aria-label={S.dailyCap} placeholder={countText(MCP_DAILY_CALL_CAP_DEFAULT)} className={`${FIELD} w-24 flex-none`} />
          <Pill {...ACTION_PILL} submit disabled={state === 'busy' || !capOk}>{S.save}</Pill>
          {state === 'failed' && <span className={CARD_NOTICE} role="alert">{S.failed}</span>}
        </div>
      </CardSection>
    </form>
  );
}

/** CIV-4618: the figures the links table no longer shows, as one compact line at the top of the card, under the table's own labels. */
function LinkFigures({ tester }: { tester: McpTester }) {
  const figures: [string, string][] = [
    [T.since, localDayText(tester.created_at) ?? MISSING_VALUE],
    [T.calls, countText(tester.calls)],
    [T.questions, tester.questions == null ? MISSING_VALUE : countText(tester.questions)],
    [T.questionsLastWeek, tester.questions_7d == null ? MISSING_VALUE : countText(tester.questions_7d)],
  ];
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-1 text-xs">
      {figures.map(([label, value]) => <div key={label} className="flex gap-1.5"><dt className="text-[var(--text-muted)]">{label}</dt><dd className="text-[var(--text-primary)]">{value}</dd></div>)}
    </dl>
  );
}

/** CIV-4237: an Internal link's full link with the Copy button, or, where it wasn't kept, a box to paste it into. */
function FullLink({ tester, onSaved }: { tester: McpTester; onSaved: () => void }) {
  const F = T.fullLink;
  const [link, setLink] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  if (kindOf(tester) !== MCP_LINK_KIND_KEPT || tester.revoked_at) return null;
  if (tester.full_link) return <CardSection label={F.label}><CodeBlock text={tester.full_link} /></CardSection>;
  const keep = async () => {
    setState('busy');
    const r = await changeLink({ action: 'settings', name: tester.name, link: link.trim() });
    setState(r.ok ? 'idle' : 'failed');
    if (r.ok) { setLink(''); onSaved(); }
  };
  return (
    <CardSection label={F.label}>
      <form className="flex max-w-xl flex-wrap items-center gap-2" onSubmit={e => { e.preventDefault(); void keep(); }}>
        <span className={`w-full ${CARD_NOTICE}`}>{F.missing}</span>
        <input type="password" autoComplete="off" value={link} onChange={e => setLink(e.target.value)} aria-label={F.label} className={FIELD} />
        <Pill {...ACTION_PILL} submit disabled={state === 'busy' || !link.trim()}>{F.save}</Pill>
        {state === 'failed' && <span className={CARD_NOTICE} role="alert">{F.failed}</span>}
      </form>
    </CardSection>
  );
}

/** CIV-4237: a link's rows (one city each, with the data kinds it opens), with Add row and Remove. */
function LinkRows({ tester, onSaved }: { tester: McpTester; onSaved: () => void }) {
  const R = T.rows;
  const [city, setCity] = useState('');
  const [kinds, setKinds] = useState<McpDataKind[]>([]);
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const rows = tester.rows ?? [];
  const run = async (c: McpLinkChange) => {
    setState('busy');
    const r = await changeLink(c);
    setState(r.ok ? 'idle' : 'failed');
    if (r.ok) { setCity(''); setKinds([]); onSaved(); }
    return r.ok;
  };
  const toggle = (k: McpDataKind) => setKinds(ks => (ks.includes(k) ? ks.filter(x => x !== k) : MCP_DATA_KINDS.filter(x => x === k || ks.includes(x))));
  return (
    <CardSection label={R.heading}>
      {!rows.length ? <p className={CARD_NOTICE}>{R.none}</p> : (
        <>
          <ul className="flex flex-col gap-1.5 text-sm text-[var(--text-primary)]">
            {rows.map(r => (
              <li key={r.id} className="flex flex-wrap items-center gap-3">
                {R.row(r.city, r.kinds.map(k => R.dataKinds[k]).join(', '))}
                <Pill {...ACTION_PILL} disabled={state === 'busy'} onClick={() => void run({ action: 'removeRow', name: tester.name, id: r.id })}>{R.remove}</Pill>
              </li>
            ))}
          </ul>
          <p className={`mt-2 ${CARD_NOTICE}`}>{R.stored}</p>
        </>
      )}
      <form className="mt-3 flex flex-col items-start gap-3" onSubmit={e => { e.preventDefault(); void run({ action: 'addRow', name: tester.name, city: city.trim(), kinds }); }}>
        <input type="text" value={city} onChange={e => setCity(e.target.value)} aria-label={R.city} placeholder={R.city} maxLength={MCP_ROW_CITY_MAX} className={FORM_INPUT} />
        <div className="flex flex-wrap gap-x-5 gap-y-2" role="group" aria-label={R.heading}>
          {MCP_DATA_KINDS.map(k => <div key={k} className="flex items-center gap-2"><Toggle on={kinds.includes(k)} onToggle={() => toggle(k)} label={R.dataKinds[k]} /><span className={CARD_NOTE}>{R.dataKinds[k]}</span></div>)}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Pill {...ACTION_PILL} submit disabled={state === 'busy' || !city.trim() || !kinds.length}>{R.add}</Pill>
          {state === 'failed' && <span className={CARD_NOTICE} role="alert">{R.failed}</span>}
        </div>
      </form>
    </CardSection>
  );
}

/** CIV-4237: a new name for a link; its past calls and rows move with it, and the link itself doesn't change. */
function RenameLink({ tester, onRenamed }: { tester: McpTester; onRenamed: (to: string) => void }) {
  const N = T.rename;
  const [to, setTo] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const rename = async () => {
    const next = to.trim();
    if (!next || next === tester.name || !window.confirm(N.confirm(tester.name, next))) return;
    setState('busy');
    const r = await changeLink({ action: 'rename', name: tester.name, to: next });
    setState(r.ok ? 'idle' : 'failed');
    if (r.ok) { setTo(''); onRenamed(next); }
  };
  return (
    <CardSection label={N.label}>
      <form className="flex flex-wrap items-center gap-3" onSubmit={e => { e.preventDefault(); void rename(); }}>
        <input type="text" value={to} onChange={e => setTo(e.target.value)} aria-label={N.label} maxLength={60} className={FORM_INPUT} />
        <Pill {...ACTION_PILL} submit disabled={state === 'busy' || !to.trim()}>{N.button}</Pill>
        {state === 'failed' && <span className={CARD_NOTICE} role="alert">{N.failed}</span>}
      </form>
    </CardSection>
  );
}

/** CIV-2202: a name, a kind and "Make link"; an Agency or Tester link shows once, with the copy button, and is kept nowhere. */
function NewLink({ onMade }: { onMade: () => void }) {
  const N = T.newLink;
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<McpLinkKind>(MCP_LINK_KIND_DEFAULT);
  const [busy, setBusy] = useState(false);
  const [made, setMade] = useState<{ name: string; link: string; kept: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const make = async () => {
    const who = name.trim();
    if (!who) return;
    setBusy(true); setError(null); setMade(null);
    const r = await changeLink({ action: 'make', name: who, kind });
    setBusy(false);
    if (r.ok && r.link) { setMade({ name: who, link: r.link, kept: kind === MCP_LINK_KIND_KEPT }); setName(''); setKind(MCP_LINK_KIND_DEFAULT); onMade(); } else setError(r.error || N.failed);
  };
  // CIV-2944 (Ryan, 2026-11-27, picked 1: "A 'New link' button under the table, with the form opening in place"):
  // the form no longer sits open under the table.
  if (!formOpen) return <button type="button" className={`${ACTION} mt-4`} onClick={() => setFormOpen(true)}>{N.heading}</button>;
  return (
    <div className="mt-4">
      <form className="flex flex-wrap items-center gap-3" onSubmit={e => { e.preventDefault(); void make(); }}>
        <input type="text" value={name} onChange={e => setName(e.target.value)} aria-label={N.name} placeholder={N.name} maxLength={60} className={`${FIELD} max-w-xs`} autoFocus />
        <PillGroup outlined label={T.kind} value={kind} onChange={setKind} options={KIND_OPTIONS} />
        <button type="submit" className={ACTION} disabled={busy || !name.trim()}>{N.make}</button>
      </form>
      {error && <p className={PARAGRAPH} role="alert">{error}</p>}
      {made && (
        <>
          <p className={PARAGRAPH}>{made.kept ? N.kept(made.name) : N.shownOnce(made.name)}</p>
          <CodeBlock text={made.link} />
        </>
      )}
    </div>
  );
}

function Testers() {
  const [testers, setTesters] = useState<McpTester[] | null | 'unavailable'>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [kindTab, setKindTab] = useState<McpLinkKind | null>(null);
  const [calls, setCalls] = useState<McpTesterCall[] | null>(null);
  const [stopping, setStopping] = useState<string | null>(null);
  const [stopError, setStopError] = useState(false);
  const [reload, setReload] = useState(0);
  const refresh = () => setReload(n => n + 1);
  const [cardTab, setCardTab] = useState<'permissions' | 'calls'>('permissions');
  const closeOpen = useCallback(() => setOpen(null), []);
  useEffect(() => {
    fetch(MCP_TESTERS_API_URL).then(r => r.json()).then(d => setTesters(listIn<McpTester>(d, 'testers') ?? 'unavailable')).catch(() => setTesters('unavailable'));
  }, [reload]);
  const stop = async (name: string) => {
    if (!window.confirm(T.confirmStop(name))) return;
    setStopping(name); setStopError(false);
    const r = await changeLink({ action: 'stop', name });
    setStopping(null);
    if (r.ok) refresh(); else setStopError(true);
  };
  useEffect(() => {
    if (!open) return;
    setCalls(null);
    fetch(`${MCP_TESTERS_API_URL}?name=${encodeURIComponent(open)}`).then(r => r.json()).then(d => setCalls(listIn<McpTesterCall>(d, 'calls') ?? [])).catch(() => setCalls([]));
  }, [open, reload]);
  if (testers === 'unavailable') return <p className={PARAGRAPH}>{T.unavailable}</p>;
  if (testers === null) return <p className={PARAGRAPH}>{T.loading}</p>;
  if (!testers.length) return <><p className={PARAGRAPH}>{T.none}</p><NewLink onMade={refresh} /></>;
  // CIV-4618 (Ryan: "bc we have the card open then we dont need *all* this shown in this table"): the table keeps Name, the
  // last 7 days and Status; the other figures are at the top of the link's card.
  const testerColumns: DataTableColumn<McpTester>[] = [
    { key: 'name', header: T.name, rowHeader: true, className: 'font-normal', cell: t => <button type="button" className="whitespace-nowrap text-left underline" aria-haspopup="dialog" onClick={() => { setOpen(t.name); setCardTab('permissions'); }}>{t.name}</button> },
    { key: 'lastWeek', header: T.lastWeek, width: PAGE_FIGURE_COLUMN_REM, cell: t => t.calls_7d ?? MISSING_VALUE },
    { key: 'status', header: T.status, cell: t => (t.revoked_at ? T.revoked : T.active) },
  ];
  // CIV-4616 (Ryan, twice: "should the question not be the widest column here"): Question takes the width, When is compact.
  // CIV-4623: one row per question, with its tool calls beside it.
  const callColumns: DataTableColumn<McpQuestionCalls>[] = [
    { key: 'when', header: T.when, width: CALL_WHEN_REM, cell: c => <span className="whitespace-nowrap">{recentDateTimeText(c.at) ?? MISSING_VALUE}</span> },
    { key: 'question', header: T.question, align: 'left', grow: true, cell: c => c.question ?? T.noQuestion },
    // CIV-4616 (Ryan: "why is the tools one so skinny now idgi omfg"): each tool's name and count stay on one line, and a
    // row of several tools breaks only between them; CIV-4819 (Ryan: "first 3 actually the +x more after that"): the first
    // MCP_CALL_TOOLS_SHOWN tools, then "+X more"; Tools keeps CALL_TOOL_REM so a row takes two or three lines, not six.
    { key: 'tools', header: T.tools, align: 'left', width: CALL_TOOL_REM, cell: c => <InlineList minRem={CALL_TOOL_REM} limit={MCP_CALL_TOOLS_SHOWN} more={T.moreTools} items={failedFirst(c.tools).map(t => ({ key: t.tool, text: T.toolCount(t.tool, t.count, t.failed) }))} /> },
  ];
  // CIV-4620 (Ryan: "this could be a single table w tabs or smth too if easier/better"): one table with a tab per kind, each
  // with its count; a kind with no links has no tab. The kind is the link's own record (CIV-4237), never its name.
  const groups = MCP_LINK_KINDS.map(kind => ({ kind, links: testers.filter(t => kindOf(t) === kind) })).filter(g => g.links.length);
  const shown = groups.find(g => g.kind === kindTab) ?? groups[0];
  const openLink = testers.find(t => t.name === open);
  return (
    <>
      <p className={PARAGRAPH}>{T.intro}</p>
      <div className="mt-6">
        <Tabs label={T.kind} value={shown.kind} onChange={setKindTab} options={groups.map(g => [g.kind, T.kindHeading(T.kinds[g.kind], g.links.length)] as const)} />
        {/* CIV-4619 (Ryan: "why not put these on one line with the retention policy beside it not bolded"): the kind is the tab, so the line is just its retention text. */}
        <p className={PARAGRAPH}>{T.kindKeeps(shown.kind)}</p>
        {/* CIV-4890 (Ryan: "if i hover over one of the rows should it highlguthe row so its easier to see ont his mcp page only"):
            the row under the pointer lights up; -mx-2 keeps the text in line with the tint's inner space. */}
        <div className="mt-4 -mx-2"><ScrollX>
          <DataTable layout="page" alignTop rowHover columns={testerColumns} rows={shown.links} rowKey={t => t.name} caption={T.kinds[shown.kind]} />
        </ScrollX></div>
      </div>
      {/* Ryan, 2026-12-05: "maybe instead of this opening in a drop down it opens in a pop up panel or smth bc this is too
          much too long idk": a link's latest questions and settings open in the shared dialog, so the table stays short. */}
      {openLink && (
        <ExpandDialog title={openLink.name} ariaLabel={openLink.name} closeLabel={closeLabel(openLink.name)} onClose={closeOpen} width={EXPAND_DIALOG_WIDE_WIDTH}>
          <div className="mt-4">
            {/* CIV-4623 (Ryan: "How are these tabs lmfao"): the shared underlined Tabs, not pills. */}
            <Tabs label={openLink.name} value={cardTab} onChange={setCardTab} options={[['permissions', T.tabs.permissions], ['calls', T.tabs.calls]] as const} />
            {cardTab === 'permissions' ? (
              <>
                <div className="mt-4"><LinkFigures tester={openLink} /></div>
                <FullLink tester={openLink} onSaved={refresh} />
                <LinkSettings tester={openLink} onSaved={refresh} />
                <LinkRows tester={openLink} onSaved={refresh} />
                <RenameLink tester={openLink} onRenamed={to => { setOpen(to); refresh(); }} />
                {/* CIV-2944: Stop link sits in the tester's own view, not beside every row. */}
                {!openLink.revoked_at && <CardSection><Pill {...ACTION_PILL} disabled={stopping != null} onClick={() => void stop(openLink.name)}>{T.stop}</Pill></CardSection>}
              </>
            ) : calls === null ? <p className={PARAGRAPH}>{T.loading}</p> : !calls.length ? <p className={PARAGRAPH}>{T.noCalls}</p> : (
              // CIV-4623 (Ryan: "i dont like having to scroll here"): the card fits the window; only this list scrolls.
              <div className="mt-4 max-h-[calc(100vh-14rem)] overflow-y-auto"><ScrollX><DataTable layout="page" columns={callColumns} rows={groupCallsByQuestion(calls)} rowKey={c => c.key} caption={openLink.name} /></ScrollX></div>
            )}
          </div>
        </ExpandDialog>
      )}
      {stopError && <p className={PARAGRAPH} role="alert">{T.stopFailed}</p>}
      <NewLink onMade={refresh} />
    </>
  );
}

const AG = C.agency;
/** An answer's first words, cut at a word with an ellipsis, for its collapsed row (the whole answer opens below). */
const ANSWER_PREVIEW_CHARS = 80;
const answerPreview = (text: string) => (text.length <= ANSWER_PREVIEW_CHARS ? text : `${truncateAtWord(text, ANSWER_PREVIEW_CHARS)}…`);
/** CIV-4237: the Agency links' latest calls, each with what was asked, the tool and the answer. */
function AgencyCalls() {
  const [calls, setCalls] = useState<McpAgencyCall[] | null | 'unavailable'>(null);
  useEffect(() => {
    fetch(`${MCP_TESTERS_API_URL}?agencyCalls=1`).then(r => r.json()).then(d => setCalls(listIn<McpAgencyCall>(d, 'calls') ?? 'unavailable')).catch(() => setCalls('unavailable'));
  }, []);
  if (calls === 'unavailable') return <p className={PARAGRAPH}>{T.unavailable}</p>;
  if (calls === null) return <p className={PARAGRAPH}>{T.loading}</p>;
  if (!calls.length) return <p className={PARAGRAPH}>{AG.none}</p>;
  const columns: DataTableColumn<McpAgencyCall>[] = [
    { key: 'when', header: AG.when, cell: c => when(c.at) },
    { key: 'link', header: AG.link, rowHeader: true, align: 'left', className: 'font-normal', cell: c => c.tester },
    { key: 'question', header: AG.question, align: 'left', cell: c => c.question ?? T.noQuestion },
    { key: 'tool', header: AG.tool, align: 'left', cell: c => <>{c.tool}{Number(c.ok) ? '' : ` (${T.failed})`}</> },
    { key: 'answer', header: AG.answer, align: 'left', cell: c => <details><summary className="cursor-pointer text-xs">{answerPreview(c.result)}</summary><pre className={`${CODE} mt-2 max-h-80 whitespace-pre-wrap`}>{c.result}</pre></details> },
  ];
  return (
    <>
      <p className={PARAGRAPH}>{AG.intro(MCP_AGENCY_CALLS_SHOWN)}</p>
      <div className="mt-4"><ScrollX><DataTable layout="page" alignTop columns={columns} rows={calls} rowKey={c => c.id} caption={C.contents.agency} /></ScrollX></div>
    </>
  );
}

const U = C.usage;

/** Questions per day, all testers together, read through the local API (`?usage`), at the bottom of the page. */
function Usage() {
  const [usage, setUsage] = useState<McpUsageResponse | null>(null);
  const [days, setDays] = useState<McpUsageDayChoice>(MCP_USAGE_DAYS_DEFAULT);
  useEffect(() => {
    fetch(`${MCP_TESTERS_API_URL}?usage=1`).then(r => r.json() as Promise<McpUsageResponse>).then(setUsage).catch(() => setUsage({ available: false }));
  }, []);
  if (usage == null) return <p className={PARAGRAPH}>{T.loading}</p>;
  if (!usage.available) return <p className={PARAGRAPH}>{T.unavailable}</p>;
  if (!usage.days.length) return <p className={PARAGRAPH}>{U.none}</p>;
  const shown = usage.days.slice(-days);
  return (
    <>
      <p className={PARAGRAPH}>{U.intro}</p>
      <div className="mt-4 flex">
        <PillGroup outlined label={U.daysLabel} value={days} onChange={setDays} options={MCP_USAGE_DAY_CHOICES.map(d => [d, U.days(d)] as const)} />
      </div>
      <div className={`mt-4 ${STORY_CHART_PANEL} p-5 sm:p-8`}>
        <LineChart
          label={U.chartLabel(days)}
          yTitle={U.axis}
          yMin={0}
          formatY={countText}
          height={200}
          name={T.questions}
          second={{ name: T.calls, values: shown.map(d => d.calls) }}
          points={shown.map((d, i) => ({ x: i, y: d.questions, label: dateRange(d.date, d.date), sentence: U.day(countText(d.questions), countText(d.calls)) }))}
          xTickLabels={(_p, i) => shown.length <= 7 || i % 7 === 0}
        />
      </div>
      {!usage.complete && <p className={PARAGRAPH}>{U.partial}</p>}
    </>
  );
}

const TT = C.tests;
/** CIV-4221: per AI app, the questions asked in test rounds and, where a round was scored, how many passed. */
const scoredCell = (r: TallyRow, value: string) => (r.scored ? value : <span className="text-[var(--text-muted)]">{TT.notScored}</span>);
/** The pass rate reads against Scored, not Questions (CIV-4221: "649 asked" beside "69%" read as 69% of all 649). */
export const testColumns: DataTableColumn<TallyRow>[] = [
  { key: 'app', header: TT.app, rowHeader: true, className: 'font-normal', cell: r => r.app },
  { key: 'rounds', header: TT.rounds, cell: r => countText(r.rounds) },
  { key: 'questions', header: TT.questions, cell: r => countText(r.questions) },
  { key: 'scored', header: TT.scored, cell: r => scoredCell(r, countText(r.scored)) },
  { key: 'passed', header: TT.passed, cell: r => scoredCell(r, countText(r.passed)) },
  { key: 'failed', header: TT.failed, cell: r => scoredCell(r, countText(r.failed)) },
  { key: 'rate', header: TT.rate, cell: r => scoredCell(r, percentText(r.passed / r.scored)) },
  { key: 'last', header: TT.lastRound, cell: r => dateRange(r.lastRound, r.lastRound) },
];

const CL = C.calls;
/** CIV-4622: an app's friendly name with its raw client name beside it, muted; a client with no friendly name shows just the raw one. */
function clientCell(t: McpCallTotal) {
  if (t.key == null) return CL.unknownApp;
  const name = t.key === MCP_CHECKS_KEY ? CL.checksApp : mcpClientAppName(t.key);
  return name && name !== t.key ? <>{name}{t.key !== MCP_CHECKS_KEY && <span className="text-[var(--text-muted)]"> · {t.key}</span>}</> : t.key;
}
/** CIV-4222: every call, hosted and local together, per app and per tool (slowest on average first). */
function Calls() {
  const [res, setRes] = useState<McpCallsResponse | null>(null);
  useEffect(() => {
    fetch(`${MCP_TESTERS_API_URL}?calls=1`).then(r => r.json() as Promise<McpCallsResponse>).then(setRes).catch(() => setRes({ hosted: null, local: null }));
  }, []);
  if (res == null) return <p className={PARAGRAPH}>{T.loading}</p>;
  if (!res.hosted && !res.local) return <p className={PARAGRAPH}>{CL.unavailable}</p>;
  const groups = [...(res.hosted ?? []), ...(res.local ?? [])];
  if (!groups.length) return <p className={PARAGRAPH}>{CL.none}</p>;
  const rate = (t: McpCallTotal) => percentText(t.calls ? t.errors / t.calls : 0);
  const appColumns: DataTableColumn<McpCallTotal>[] = [
    { key: 'app', header: CL.app, rowHeader: true, className: 'font-normal', cell: clientCell },
    { key: 'calls', header: CL.calls, cell: t => countText(t.calls) },
    { key: 'errors', header: CL.errors, cell: t => countText(t.errors) },
    { key: 'rate', header: CL.errorRate, cell: rate },
  ];
  const toolColumns: DataTableColumn<McpCallTotal>[] = [
    { key: 'tool', header: CL.tool, rowHeader: true, className: 'font-normal', cell: t => t.key },
    { key: 'calls', header: CL.calls, cell: t => countText(t.calls) },
    { key: 'rate', header: CL.errorRate, cell: rate },
    { key: 'average', header: CL.average, cell: t => CL.ms(t.averageMs) },
    { key: 'slowest', header: CL.slowest, cell: t => CL.ms(t.maxMs) },
  ];
  const byTool = callTotals(groups, 'tool').sort((a, b) => b.averageMs - a.averageMs);
  return (
    <>
      <p className={PARAGRAPH}>{CL.intro}</p>
      {!res.hosted && <p className={PARAGRAPH}>{CL.partial('hosted')}</p>}
      {!res.local && <p className={PARAGRAPH}>{CL.partial('local')}</p>}
      <div className="mt-4"><ScrollX><DataTable layout="page" columns={appColumns} rows={callTotals(groups.map(g => ({ ...g, client: mcpClientKey(g.client) })), 'client')} rowKey={t => t.key ?? ''} caption={CL.app} /></ScrollX></div>
      <div className="mt-6"><ScrollX><DataTable layout="page" columns={toolColumns} rows={byTool} rowKey={t => t.key ?? ''} caption={CL.tool} /></ScrollX></div>
    </>
  );
}

export default function McpDocsPage() {
  const freshness = useMcpDataFreshness();
  useEffect(() => { document.title = tabTitle(C.title); }, []);
  return (
    // CIV-4346: the data pages' wide layout, as the agency pages use, so the tables get their width instead of the reading
    // column (where they clipped and scrolled). Wide has no "On this page" menu; that loss is in the question to Ryan.
    // CIV-4346: the wide layout, so the tables get their width; CIV-4535 (Ryan: "i liked the sidebar table of contents"):
    // with the side menu.
    // CIV-4614 (Ryan: "add a line below the last link in the table of contents then add these below it w the arrow
    // beside them"): Tools and Connect sit under the On this page menu, not in the page body.
    <DocsPageLayout width="wide" contents={{ items: SECTIONS, links: [{ href: MCP_TOOLS_PATH, label: C.contents.tools }, { href: MCP_SETUP_PATH, label: C.contents.connect }] }}>
      {/* CIV-4535 B: the server version beside the page title. */}
      <div className="flex flex-wrap items-baseline gap-x-4">
        <PageTitle>{C.title}</PageTitle>
        <span className="text-sm text-[var(--text-muted)]">{C.freshness.version(SERVER_VERSION)}</span>
      </div>
      <p className={PARAGRAPH}>{C.intro}</p>

      <Section id="mcp-freshness">
        <div className="mt-4"><ScrollX><DataTable layout="fill" columns={freshnessColumns(freshness)} rows={C.freshness.rows} rowKey={r => r.data} caption={C.contents.freshness} /></ScrollX></div>
      </Section>

      <Section id={MCP_TESTERS_SECTION_ID}>
        <Testers />
      </Section>

      <Section id="mcp-agency">
        <AgencyCalls />
      </Section>

      <Section id="mcp-usage">
        <Usage />
      </Section>

      <Section id="mcp-rounds">
        <p className={PARAGRAPH}>{TT.intro}</p>
        <div className="mt-4"><ScrollX><DataTable layout="page" columns={testColumns} rows={MCP_TEST_TALLY.apps} rowKey={r => r.app} caption={C.contents.tests} /></ScrollX></div>
        <p className={PARAGRAPH}>{TT.scoring}</p>
      </Section>

      <Section id="mcp-calls">
        <Calls />
      </Section>
    </DocsPageLayout>
  );
}
