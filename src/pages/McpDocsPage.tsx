import { useCallback, useEffect, useState } from 'react';
import { MISSING_VALUE } from '../../shared/missingValue';
import { dateTimeText } from '../../shared/dateText';
import { listIn, MCP_TESTERS_API_URL, MCP_TESTERS_CHANGE_HEADER, MCP_USAGE_DAY_CHOICES, MCP_USAGE_DAYS_DEFAULT, type McpUsageDayChoice, type McpTester, type McpTesterCall, type McpUsageResponse } from '../../shared/mcpTesters';
import LineChart from '../components/charts/LineChart';
import PillGroup from '../components/ui/PillGroup';
import { STORY_CHART_PANEL } from './pageStyles';
import { countText, percentText } from '../../shared/numberText';
import { MCP_TEST_TALLY, type TallyRow } from '../../shared/mcpTestTally';
import { callTotals, type McpCallTotal, type McpCallsResponse } from '../../shared/mcpCallLog';
import { dateRange } from '../../shared/dateText';
import DocsPageLayout from '../components/ui/DocsPageLayout';
import { PAGE_LEAD } from '../components/ui/PageSection';
import { PageTitle, SectionTitle, SubsectionTitle } from '../components/ui/PageTitle';
import Tag from '../components/ui/Tag';
import CopyButton from '../components/ui/CopyButton';
import DataTable, { type DataTableColumn } from '../components/ui/DataTable';
import ExpandDialog from '../components/ui/ExpandDialog';
import { EXPAND_DIALOG_WIDE_WIDTH } from '../styles';
import { closeLabel } from '../../shared/noticeCopy';
import { TOOLS, TOOL_SUMMARIES, SERVER_VERSION } from '../../scripts/mcp/toolDefs';
import { LIVE_TOOLS } from '../../scripts/mcp/liveTools';
import { MCP_DOCS as C } from '../../shared/mcpDocsCopy';
import { MCP_AGENCY_CALLS_SHOWN, MCP_DATA_KINDS, MCP_LINK_KINDS, MCP_LINK_KIND_DEFAULT, MCP_LINK_KIND_KEPT, MCP_ROW_CITY_MAX, type McpAgencyCall, type McpDataKind, type McpLinkChange, type McpLinkKind } from '../../shared/mcpLinks';
import { TOOL_GROUPS, type ToolGroup } from '../../shared/mcpToolGroups';
import { tabTitle } from '../../shared/pageNames';
import { truncateAtWord } from '../../shared/seoText';

/**
 * CIV-1900: the internal docs page for the Atlas Studio MCP (dev server only, linked from /internal). The tool list is
 * read from the tool definitions the server sends Claude, each with its plain summary (TOOL_SUMMARIES), so it can't drift; the words are in shared/mcpDocsCopy.ts.
 */

/** A command or config block to paste elsewhere, with the shared copy button (CIV-2117). Long commands wrap onto more
 * lines (Ryan, 2026-11-22: "should the text wrap"), so the copy button stays in view instead of sitting past a scroll. */
function CodeBlock({ text }: { text: string }) {
  return (
    <div className="relative mt-3">
      <pre className={`${CODE} whitespace-pre-wrap break-all pr-20`}><code>{text}</code></pre>
      <CopyButton text={text} className="absolute right-2 top-2" />
    </div>
  );
}

// The "On this page" menu names each section in one word (Ryan, 2026-11-22); the section keeps its full heading.
const SECTIONS = [
  { id: 'mcp-answers', label: C.contents.answers, heading: C.answers.heading },
  { id: 'mcp-tools', label: C.contents.tools, heading: C.tools.heading },
  { id: 'mcp-freshness', label: C.contents.freshness, heading: C.freshness.heading },
  { id: 'mcp-connect', label: C.contents.connect, heading: C.connect.heading },
  { id: 'mcp-testers', label: C.contents.testers, heading: C.testers.heading },
  { id: 'mcp-agency', label: C.contents.agency, heading: C.agency.heading },
  { id: 'mcp-usage', label: C.contents.usage, heading: C.usage.heading },
  { id: 'mcp-rounds', label: C.contents.tests, heading: C.tests.heading },
  { id: 'mcp-calls', label: C.contents.calls, heading: C.calls.heading },
] as const;

// #1671: the same lead style as the other internal pages.
const PARAGRAPH = PAGE_LEAD;
// Ryan, 2026-11-22: the testers table's headers and cells all start on their top line (a wrapped header's second line
// hangs below), so a two-line figure doesn't leave the names floating mid-row.
const TESTERS_TABLE = 'mt-4 [&_thead_th]:align-top [&_tbody_td]:align-top [&_tbody_th]:align-top';
const LIST = 'mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--text-muted)]';
// CIV-4287: each AI tool's name, bold, before its setup steps.
const SETUP_NAME = 'font-semibold text-[var(--text-primary)]';
const CODE = 'overflow-x-auto rounded-lg border border-[var(--border-primary)] bg-[var(--bg-panel)] p-3 text-xs leading-5 text-[var(--text-primary)]';

function Section({ id, children }: { id: (typeof SECTIONS)[number]['id']; children: React.ReactNode }) {
  return (
    <section className="mt-12" aria-labelledby={id}>
      <SectionTitle id={id}>{SECTIONS.find(s => s.id === id)!.heading}</SectionTitle>
      {children}
    </section>
  );
}

type ToolRow = (typeof TOOLS)[number];
const GROUP_ORDER = Object.keys(TOOL_GROUPS) as ToolGroup[];
const groupOf = (name: string) => GROUP_ORDER.find(g => TOOL_GROUPS[g].includes(name));
/** The tools in group order (each group in its listed order); a tool with no group goes last, so none is ever dropped. */
const GROUPED_TOOLS: readonly ToolRow[] = [
  ...GROUP_ORDER.flatMap(g => TOOL_GROUPS[g].map(name => TOOLS.find(t => t.name === name)).filter((t): t is ToolRow => !!t)),
  ...TOOLS.filter(t => !groupOf(t.name)),
];
/** A group's label sits above its first tool. */
const toolGroupLabel = (t: ToolRow) => {
  const g = groupOf(t.name);
  return g && TOOL_GROUPS[g].find(name => TOOLS.some(x => x.name === name)) === t.name ? C.tools.groups[g] : null;
};
/** The Tools table (Ryan, 2026-11-22: "In the MCP page should the Tools section be a table instead", picked 1). */
const toolColumns: DataTableColumn<ToolRow>[] = [
  { key: 'tool', header: C.tools.name, rowHeader: true, cell: t => <span className="font-semibold text-[var(--text-primary)]">{t.title} <code className="text-xs font-normal text-[var(--text-muted)]">{t.name}</code></span> },
  { key: 'answers', header: C.tools.answers, cell: t => TOOL_SUMMARIES[t.name] },
  { key: 'live', header: C.tools.live, cell: t => (LIVE_TOOLS.includes(t.name) ? <Tag size="inline">{C.tools.liveTag}</Tag> : null) },
];

const T = C.testers;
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
const ACTION = 'rounded-md border border-[var(--border-primary)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] disabled:opacity-50';
const SMALL_LABEL = 'flex items-center gap-1.5 whitespace-nowrap text-xs text-[var(--text-muted)]';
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
    <form className="mt-3 flex flex-wrap items-center gap-3" onSubmit={e => { e.preventDefault(); void save(); }}>
      <PillGroup outlined label={T.kind} value={kind} onChange={setKind} options={KIND_OPTIONS} />
      <label className={SMALL_LABEL}>{S.dailyCap}<input type="number" min={1} step={1} value={cap} onChange={e => setCap(e.target.value)} placeholder={S.shared} className={`${FIELD} w-24 flex-none`} /></label>
      <button type="submit" className={ACTION} disabled={state === 'busy' || !capOk}>{S.save}</button>
      {state === 'failed' && <span className="text-xs text-[var(--text-muted)]" role="alert">{S.failed}</span>}
    </form>
  );
}

/** CIV-4237: an Internal link's full link with the Copy button, or, where it wasn't kept, a box to paste it into. */
function FullLink({ tester, onSaved }: { tester: McpTester; onSaved: () => void }) {
  const F = T.fullLink;
  const [link, setLink] = useState('');
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  if (kindOf(tester) !== MCP_LINK_KIND_KEPT || tester.revoked_at) return null;
  if (tester.full_link) return <><p className={PARAGRAPH}>{F.label}</p><CodeBlock text={tester.full_link} /></>;
  const keep = async () => {
    setState('busy');
    const r = await changeLink({ action: 'settings', name: tester.name, link: link.trim() });
    setState(r.ok ? 'idle' : 'failed');
    if (r.ok) { setLink(''); onSaved(); }
  };
  return (
    <form className="mt-3 flex max-w-xl flex-wrap items-center gap-2" onSubmit={e => { e.preventDefault(); void keep(); }}>
      <span className="w-full text-xs text-[var(--text-muted)]">{F.missing}</span>
      <input type="password" autoComplete="off" value={link} onChange={e => setLink(e.target.value)} aria-label={F.label} className={FIELD} />
      <button type="submit" className={ACTION} disabled={state === 'busy' || !link.trim()}>{F.save}</button>
      {state === 'failed' && <span className="text-xs text-[var(--text-muted)]" role="alert">{F.failed}</span>}
    </form>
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
    <div className="mt-4">
      <SubsectionTitle>{R.heading}</SubsectionTitle>
      {!rows.length ? <p className={PARAGRAPH}>{R.none}</p> : (
        <>
          <ul className={LIST}>
            {rows.map(r => (
              <li key={r.id}>
                {R.row(r.city, r.kinds.map(k => R.dataKinds[k]).join(', '))}{' '}
                <button type="button" className={`${ACTION} ml-2`} disabled={state === 'busy'} onClick={() => void run({ action: 'removeRow', name: tester.name, id: r.id })}>{R.remove}</button>
              </li>
            ))}
          </ul>
          <p className={PARAGRAPH}>{R.stored}</p>
        </>
      )}
      <form className="mt-3 flex flex-wrap items-center gap-3" onSubmit={e => { e.preventDefault(); void run({ action: 'addRow', name: tester.name, city: city.trim(), kinds }); }}>
        <input type="text" value={city} onChange={e => setCity(e.target.value)} aria-label={R.city} placeholder={R.city} maxLength={MCP_ROW_CITY_MAX} className={`${FIELD} max-w-xs`} />
        {MCP_DATA_KINDS.map(k => <label key={k} className={SMALL_LABEL}><input type="checkbox" checked={kinds.includes(k)} onChange={() => toggle(k)} />{R.dataKinds[k]}</label>)}
        <button type="submit" className={ACTION} disabled={state === 'busy' || !city.trim() || !kinds.length}>{R.add}</button>
        {state === 'failed' && <span className="text-xs text-[var(--text-muted)]" role="alert">{R.failed}</span>}
      </form>
    </div>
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
    <form className="mt-3 flex max-w-md items-center gap-2" onSubmit={e => { e.preventDefault(); void rename(); }}>
      <input type="text" value={to} onChange={e => setTo(e.target.value)} aria-label={N.label} placeholder={N.label} maxLength={60} className={FIELD} />
      <button type="submit" className={ACTION} disabled={state === 'busy' || !to.trim()}>{N.button}</button>
      {state === 'failed' && <span className="text-xs text-[var(--text-muted)]" role="alert">{N.failed}</span>}
    </form>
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
  const [calls, setCalls] = useState<McpTesterCall[] | null>(null);
  const [stopping, setStopping] = useState<string | null>(null);
  const [stopError, setStopError] = useState(false);
  const [reload, setReload] = useState(0);
  const refresh = () => setReload(n => n + 1);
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
  const testerColumns: DataTableColumn<McpTester>[] = [
    { key: 'name', header: T.name, rowHeader: true, cell: t => <button type="button" className="whitespace-nowrap text-left font-semibold text-[var(--text-primary)] underline" aria-haspopup="dialog" onClick={() => setOpen(t.name)}>{t.name}</button> },
    { key: 'since', header: T.since, cell: t => when(t.created_at) },
    { key: 'calls', header: T.calls, cell: t => t.calls },
    { key: 'lastWeek', header: T.lastWeek, cell: t => t.calls_7d ?? MISSING_VALUE },
    { key: 'questions', header: T.questions, cell: t => t.questions ?? MISSING_VALUE },
    { key: 'questionsLastWeek', header: T.questionsLastWeek, cell: t => t.questions_7d ?? MISSING_VALUE },
    { key: 'cap', header: T.settings.dailyCap, cell: t => (t.daily_cap ? countText(t.daily_cap) : T.settings.shared) },
    { key: 'status', header: T.status, cell: t => (t.revoked_at ? T.revoked : T.active) },
  ];
  const callColumns: DataTableColumn<McpTesterCall>[] = [
    { key: 'when', header: T.when, cell: c => when(c.at) },
    { key: 'question', header: T.question, cell: c => c.question ?? T.noQuestion },
    { key: 'tool', header: T.tool, cell: c => <><code className="text-xs">{c.tool}</code>{Number(c.ok) ? '' : ` (${T.failed})`}</> },
  ];
  // CIV-4237 (Ryan: "Then group them by internal external etc too maybe idk", then "can we grou pthese ... based on
  // internal external etc thought i alr asked for this"): an Internal heading, then an External one holding a table per
  // other kind (Agency, Tester), read from each link's kind on its record, never from its name. A kind with no links is left out.
  const tableOf = (kind: McpLinkKind) => {
    const links = testers.filter(t => kindOf(t) === kind);
    return links.length ? { kind, links } : null;
  };
  const internal = tableOf(MCP_LINK_KIND_KEPT);
  const external = MCP_LINK_KINDS.filter(k => k !== MCP_LINK_KIND_KEPT).map(tableOf).filter(g => g != null);
  const externalCount = external.reduce((n, g) => n + g.links.length, 0);
  const table = (g: { kind: McpLinkKind; links: McpTester[] }) => (
    <div className={TESTERS_TABLE}>
      <DataTable variant="ruled" columns={testerColumns} rows={g.links} rowKey={t => t.name} caption={T.kinds[g.kind]} />
    </div>
  );
  const openLink = testers.find(t => t.name === open);
  return (
    <>
      <p className={PARAGRAPH}>{T.intro}</p>
      {internal && (
        <div className="mt-6">
          <SubsectionTitle>{T.kindHeading(T.kinds[internal.kind], internal.links.length)}</SubsectionTitle>
          <p className={PARAGRAPH}>{T.kindKeeps(internal.kind)}</p>
          {table(internal)}
        </div>
      )}
      {external.length > 0 && (
        <div className="mt-6">
          <SubsectionTitle>{T.kindHeading(T.external, externalCount)}</SubsectionTitle>
          {external.map(g => (
            <div key={g.kind} className="mt-4">
              <p className={`${PARAGRAPH} font-semibold text-[var(--text-primary)]`}>{T.kindHeading(T.kinds[g.kind], g.links.length)}</p>
              <p className={PARAGRAPH}>{T.kindKeeps(g.kind)}</p>
              {table(g)}
            </div>
          ))}
        </div>
      )}
      {/* Ryan, 2026-12-05: "maybe instead of this opening in a drop down it opens in a pop up panel or smth bc this is too
          much too long idk": a link's latest questions and settings open in the shared dialog, so the table stays short. */}
      {openLink && (
        <ExpandDialog title={openLink.name} ariaLabel={openLink.name} closeLabel={closeLabel(openLink.name)} onClose={closeOpen} width={EXPAND_DIALOG_WIDE_WIDTH}>
          <div className="mt-4">
            <FullLink tester={openLink} onSaved={refresh} />
            <LinkSettings tester={openLink} onSaved={refresh} />
            <LinkRows tester={openLink} onSaved={refresh} />
            <RenameLink tester={openLink} onRenamed={to => { setOpen(to); refresh(); }} />
            {/* Settings and Stop first, so they're reachable without scrolling past the calls. CIV-2944: Stop link sits in the tester's own view, not beside every row. */}
            {!openLink.revoked_at && <button type="button" className={`${ACTION} mt-3 whitespace-nowrap`} disabled={stopping != null} onClick={() => void stop(openLink.name)}>{T.stop}</button>}
            {calls === null ? <p className={PARAGRAPH}>{T.loading}</p> : !calls.length ? <p className={PARAGRAPH}>{T.noCalls}</p> : (
              <div className="mt-4"><DataTable variant="ruled" columns={callColumns} rows={calls} rowKey={c => c.id} caption={openLink.name} /></div>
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
    { key: 'link', header: AG.link, rowHeader: true, cell: c => c.tester },
    { key: 'question', header: AG.question, cell: c => c.question ?? T.noQuestion },
    { key: 'tool', header: AG.tool, cell: c => <><code className="text-xs">{c.tool}</code>{Number(c.ok) ? '' : ` (${T.failed})`}</> },
    { key: 'answer', header: AG.answer, cell: c => <details><summary className="cursor-pointer text-xs">{answerPreview(c.result)}</summary><pre className={`${CODE} mt-2 max-h-80 whitespace-pre-wrap`}>{c.result}</pre></details> },
  ];
  return (
    <>
      <p className={PARAGRAPH}>{AG.intro(MCP_AGENCY_CALLS_SHOWN)}</p>
      <div className={TESTERS_TABLE}><DataTable variant="ruled" columns={columns} rows={calls} rowKey={c => c.id} caption={AG.heading} /></div>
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
      <p className={PARAGRAPH}>{U.intro(days)}</p>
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
const testColumns: DataTableColumn<TallyRow>[] = [
  { key: 'app', header: TT.app, rowHeader: true, cell: r => <span className="font-semibold text-[var(--text-primary)]">{r.app}</span> },
  { key: 'questions', header: TT.questions, cell: r => countText(r.questions) },
  { key: 'passed', header: TT.passed, cell: r => scoredCell(r, countText(r.passed)) },
  { key: 'failed', header: TT.failed, cell: r => scoredCell(r, countText(r.failed)) },
  { key: 'rate', header: TT.rate, cell: r => scoredCell(r, percentText(r.passed / r.scored)) },
  { key: 'last', header: TT.lastRound, cell: r => dateRange(r.lastRound, r.lastRound) },
];

const CL = C.calls;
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
    { key: 'app', header: CL.app, rowHeader: true, cell: t => t.key ?? CL.unknownApp },
    { key: 'calls', header: CL.calls, cell: t => countText(t.calls) },
    { key: 'errors', header: CL.errors, cell: t => countText(t.errors) },
    { key: 'rate', header: CL.errorRate, cell: rate },
  ];
  const toolColumns: DataTableColumn<McpCallTotal>[] = [
    { key: 'tool', header: CL.tool, rowHeader: true, cell: t => <code className="text-xs">{t.key}</code> },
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
      <div className="mt-4"><DataTable variant="ruled" columns={appColumns} rows={callTotals(groups, 'client')} rowKey={t => t.key ?? ''} caption={CL.app} /></div>
      <div className="mt-6"><DataTable variant="ruled" columns={toolColumns} rows={byTool} rowKey={t => t.key ?? ''} caption={CL.tool} /></div>
    </>
  );
}

export default function McpDocsPage() {
  useEffect(() => { document.title = tabTitle(C.title); }, []);
  return (
    <DocsPageLayout contents={{ title: C.title, items: SECTIONS }}>
      <PageTitle>{C.title}</PageTitle>
      <p className={PARAGRAPH}>{C.intro}</p>

      <Section id="mcp-answers">
        <ul className={LIST}>{C.answers.items.map(item => <li key={item}>{item}</li>)}</ul>
        <p className={PARAGRAPH}>{C.answers.outside}</p>
      </Section>

      <Section id="mcp-tools">
        <p className={PARAGRAPH}>{C.tools.intro}</p>
        <div className="mt-4"><DataTable variant="ruled" columns={toolColumns} rows={GROUPED_TOOLS} rowKey={t => t.name} caption={C.tools.heading} rowGroupLabel={toolGroupLabel} /></div>
        <p className={PARAGRAPH}>{C.tools.liveNote}</p>
      </Section>

      <Section id="mcp-freshness">
        <ul className={LIST}>{C.freshness.items.map(item => <li key={item}>{item}</li>)}</ul>
        <p className={PARAGRAPH}>{C.freshness.version(SERVER_VERSION)}</p>
      </Section>

      <Section id="mcp-connect">
        <p className={PARAGRAPH}>{C.connect.hosted}</p>
        <p className={PARAGRAPH}>{C.connect.hostedCode}</p>
        <CodeBlock text={C.connect.hostedCommand} />
        <p className={PARAGRAPH}>{C.connect.others}</p>
        <ul className={LIST}>
          {C.connect.apps.map(app => (
            <li key={app.name}><strong className={SETUP_NAME}>{app.name}:</strong> {app.steps}</li>
          ))}
        </ul>
        {C.connect.clis.map(cli => (
          <div key={cli.name}>
            <p className={PARAGRAPH}><strong className={SETUP_NAME}>{cli.name}:</strong> {cli.note}</p>
            <CodeBlock text={cli.code} />
          </div>
        ))}
        <p className={PARAGRAPH}>{C.connect.keepPrivate}</p>
      </Section>

      <Section id="mcp-testers">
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
        <div className="mt-4"><DataTable variant="ruled" columns={testColumns} rows={MCP_TEST_TALLY.apps} rowKey={r => r.app} caption={TT.heading} /></div>
        <p className={PARAGRAPH}>{TT.scoring}</p>
      </Section>

      <Section id="mcp-calls">
        <Calls />
      </Section>
    </DocsPageLayout>
  );
}
