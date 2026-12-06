import { countText, decimalText } from './numberText';
import { HEADER_TAG_INTERNAL } from './siteMode';
import { mcpTesterLink } from './mcpTesters';
import { MCP_CALL_LOG_RETENTION_MONTHS } from './rules/limits';
import { MCP_LINK_KIND_KEPT, type McpDataKind, type McpLinkKind } from './mcpLinks';
/**
 * CIV-1900: the words on the MCP docs page (/internal/mcp). New UI text, waiting on Ryan's word-for-word OK. The tool
 * list itself is not here: the page reads it from the tool definitions (scripts/mcp/toolDefs.ts).
 */
/** Where a tester's private link goes in every setup command and step on the page (never a real link). CIV-4245 step 3: built
 * on the shared address. Not asked for: the words "<your key>". */
const MCP_LINK = mcpTesterLink('<your key>');

export const MCP_DOCS = {
  title: 'MCP',
  // Ryan, 2026-11-22: "in the table of contents the headings should be 1 word". Not asked for: the five words.
  contents: { answers: 'Answers', tools: 'Tools', freshness: 'Freshness', connect: 'Connect', testers: 'Testers', agency: 'Agency', usage: 'Usage', tests: 'Tests', calls: 'Calls' },
  card: 'What the MCP answers, its tools, how fresh its data is and how to connect it.',
  intro: 'The Atlas Studio MCP lets Claude answer a planner’s questions from Atlas’s own data. It only reads Atlas’s published figures; it changes nothing and reaches nothing outside Atlas.',
  answers: {
    heading: 'What it answers',
    items: [
      'How often a route runs in each part of the day, with its first and last trips and its branches.',
      'Which routes run every N min or better, in one agency or across several, and how agencies rank.',
      'Routes near a corner, station or stop, trip times between two stops, and how often any route leaves between them.',
      'How a route’s frequency has changed over the years, from History.',
      'Buses needed for a route, and what changed between two schedules, from Studio’s files.',
      'Where a route’s vehicles are bunched and where riders have waited longest right now, from the last half hour of Live’s recordings.',
      'Where each of a route’s vehicles is right now: the last stop it passed and its next stop, as the Live map shows them.',
      'How a route ran against its schedule and how evenly its vehicles were spaced over past weeks, from Live’s recordings.',
    ],
    outside: 'It has no ridership, crowding or reasons for a change. When a tool has no figure, the answer says so.',
  },
  tools: {
    heading: 'Tools',
    intro: 'Every tool, as the MCP describes it to Claude.',
    // Ryan, 2026-11-22: "In the MCP page should the Tools section be a table instead", picked 1: Tool | What it answers | Live.
    name: 'Tool', answers: 'What it answers', live: 'Live',
    liveTag: 'Live',
    // Ryan, 2026-11-22: "For the tools should we group them together at all on the page too"; on the options, "1" (one
    // table, a group label above each set of rows). Group names as proposed: Find, Schedules, Changes, Planning, Live.
    groups: { find: 'Find', schedules: 'Schedules', changes: 'Changes', planning: 'Planning', live: 'Live' },
    liveNote: 'Tools marked Live answer from Live’s recordings.',
  },
  freshness: {
    heading: 'How fresh the data is',
    items: [
      'The hosted server follows each published release by itself, within a minute of it going live.',
      'Every answer gives the hours it covers and the date the agency’s schedule runs to.',
      'Gaps and bunching right now come from the last half hour of Live’s recordings; reliability and bunching history cover past weeks.',
    ],
    version: (v: string) => `Server version ${v}.`,
  },
  connect: {
    heading: 'Connect it',
    // Ryan, 2026-11-22: "I don't want people downloading MCP atlas though i only want them using the hosted version":
    // the page gives the hosted setup only.
    hosted: 'Testers use the hosted server through a private link made for each of them.',
    // CIV-4287, Ryan 2026-12-05: "i think these would be more like help pages than the current mcp page u know": each
    // app's steps moved to the setup help page (MCP_SETUP). Not asked for: these words.
    setupLink: 'Steps for adding it to Claude, Claude Code, ChatGPT and other AI apps',
  },
  testers: {
    heading: 'Testers',
    intro: 'Who has a link to the hosted server, and how much they have used it. Choose a name to see their latest questions.',
    unavailable: 'Usage can’t be read: the admin token isn’t on this Mac, or the hosted server didn’t answer.',
    loading: 'Loading…',
    none: 'No testers yet.',
    name: 'Name', since: 'Since', calls: 'Calls', lastWeek: 'Calls, last 7 days', questions: 'Questions', questionsLastWeek: 'Questions, last 7 days', status: 'Status',
    active: 'Active', revoked: 'Link stopped',
    question: 'Question', tool: 'Tool', when: 'When',
    noQuestion: 'No question given',
    failed: 'failed',
    noCalls: 'No calls yet.',
    // CIV-2202 (Ryan, 2026-11-24: make and stop tester links on this page). Not asked for: these words. CIV-2944 (Ryan,
    // 2026-11-25, on a Stop link beside every row: "We don't need this beside every of them"): it sits in the tester's view.
    stop: 'Stop link',
    confirmStop: (name: string) => `Stop ${name}’s link? It stops working at once and can’t be turned back on.`,
    stopFailed: 'The link wasn’t stopped.',
    // CIV-4222 (Ryan, 2026-12-05: "I don't think any links should be hardcoded right"). Not asked for: these words.
    settings: { dailyCap: 'Calls a day', shared: 'Shared', save: 'Save', failed: 'Not saved.' },
    // CIV-4237 (CIV-4228's plan; Ryan: "Then group them by internal external etc too maybe idk"). Not asked for: these
    // words, the kind's keep-time beside its heading, and Internal reading the site-mode word.
    kind: 'Kind',
    kinds: { internal: HEADER_TAG_INTERNAL, agency: 'Agency', tester: 'Tester' } satisfies Record<McpLinkKind, string>,
    // CIV-4237: Ryan's own word for the heading over the Agency and Tester tables ("internal external etc").
    external: 'External',
    kindHeading: (label: string, links: number) => `${label} (${countText(links)})`,
    kindKeeps: (kind: McpLinkKind) => (kind === MCP_LINK_KIND_KEPT ? 'Calls kept forever.' : `Calls kept ${MCP_CALL_LOG_RETENTION_MONTHS} months.`),
    // CIV-4237: a link's rows, one city each with the data kinds it opens. Not asked for: these words and the note that
    // access doesn't read them yet (CIV-4238).
    rows: {
      heading: 'Extra access',
      none: 'No rows: this link gets what the public site shows.',
      stored: 'Saved with the link. Access doesn’t read them yet.',
      city: 'City',
      dataKinds: { schedules: 'Schedules', history: 'History', 'live-now': 'Live now', 'live-past': 'Live past' } satisfies Record<McpDataKind, string>,
      row: (city: string, kinds: string) => `${city}: ${kinds}`,
      add: 'Add row',
      remove: 'Remove',
      failed: 'Not changed.',
    },
    // CIV-4237: renaming keeps the link's past calls and rows. Not asked for: these words.
    rename: { label: 'New name', button: 'Rename', confirm: (from: string, to: string) => `Rename ${from} to ${to}? Its past calls and rows move with it; the link itself doesn’t change.`, failed: 'Not renamed.' },
    // CIV-4237 (Ryan: "for internal ones at least we should store the actual url maybe too"). Not asked for: these words.
    fullLink: { label: 'Link', missing: 'This link wasn’t kept when it was made. Paste it here to keep it:', save: 'Keep link', failed: 'Not kept: that isn’t this link.' },
    newLink: {
      heading: 'New link',
      name: 'Name',
      make: 'Make link',
      shownOnce: (name: string) => `${name}’s link. Copy it now: it is shown only once.`,
      kept: (name: string) => `${name}’s link. It is kept on the link’s record, so it shows here again.`,
      failed: 'The link wasn’t made.',
    },
  },
  // CIV-4237 (Ryan: "seeing what a transit agency employee actually used the MCP for would be useful (in a non-deceptive
  // way)"). Not asked for: these words and the column names.
  agency: {
    heading: 'Agency calls',
    intro: (shown: number) => `The latest ${countText(shown)} calls from Agency links: what was asked, the tool and the answer given.`,
    none: 'No calls from Agency links yet.',
    when: 'When', link: 'Link', question: 'Question', tool: 'Tool', answer: 'Answer',
  },
  // Ryan, 2026-11-22: "The MCP page could also have a chart for the usage at the bottom if we wanted too", then "Do both".
  usage: {
    heading: 'Usage',
    // CIV-2944 (Ryan, 2026-11-25: "Why not show questions and calls as two different lines"): two lines with a key, so the
    // intro no longer sends you to hover for calls. Not asked for: "and calls" in the intro and label, and the axis title.
    intro: (days: number) => `Questions and calls to the hosted server each day, every tester together, over the last ${days} days (UTC).`,
    chartLabel: (days: number) => `Line chart of questions and calls per day over the last ${days} days`,
    axis: 'Per day',
    /** The hover sentence for one day. */
    day: (questions: string, calls: string) => `${questions} questions, ${calls} calls`,
    // Ryan, 2026-11-25: "do 7 days w a toggle for 14 or 28". Not asked for: these words.
    daysLabel: 'Days shown',
    days: (days: number) => `${days} days`,
    partial: 'The earliest days may read low: the server can’t count by day yet, so these come from each tester’s latest calls.',
    none: 'No calls in this period.',
  },
  // CIV-4221 (Ryan, 2026-12-05: "In the MCP http://localhost:5182/internal/mcp page we could list how many questoins we have
  // tested w each and the pass/fail rate if we rlly wanted", picked 1). Not asked for: these words, the Pass rate and Last round
  // columns, "Not scored", and the line on how a round gets scored.
  tests: {
    heading: 'Test rounds',
    intro: 'How many questions each AI app has been asked in our test rounds, and how many passed where the round was scored. Counted from the saved rounds after each one.',
    app: 'AI app', questions: 'Questions', passed: 'Passed', failed: 'Failed', rate: 'Pass rate', lastRound: 'Last round',
    notScored: 'Not scored',
    scoring: 'Most rounds so far were checked by reading the answers, with no pass or fail saved per question. From now on each round saves one, so the rates fill in.',
  },
  // CIV-4222 (Ryan, 2026-12-05: "I think we should record the chats calls somehow no?"; the manager's brief: calls per app,
  // per tool, error rate, slowest tools). Not asked for: these words and the column names.
  calls: {
    heading: 'Every call',
    intro: 'Every tool call to the hosted server and to this Mac’s local server, all time: by the app that made it, and by tool, slowest on average first.',
    unavailable: 'Neither call log can be read: the admin token isn’t on this Mac or the hosted server didn’t answer, and this Mac has no local log yet.',
    partial: (which: 'hosted' | 'local') => (which === 'hosted' ? 'Only this Mac’s local calls are counted: the hosted log can’t be read.' : 'Only the hosted server’s calls are counted: this Mac has no local log yet.'),
    app: 'App', tool: 'Tool', calls: 'Calls', errors: 'Errors', errorRate: 'Error rate', average: 'Average time', slowest: 'Slowest',
    unknownApp: 'Not recorded',
    ms: (ms: number) => (ms < 1000 ? `${countText(ms)} ms` : `${decimalText(ms / 1000, 1)} s`),
    none: 'No calls yet.',
  },
} as const;

/** One AI app on the setup help page: who can add the MCP there, then its steps or the one command or config to paste. */
export interface McpSetupApp {
  id: string;
  name: string;
  who?: string;
  steps?: readonly string[];
  note?: string;
  code?: string;
}

/**
 * CIV-4287: the words on the MCP setup help page (/internal/mcp/setup). Ryan, 2026-12-05: "Do we need to add instructions
 * for claude etc for how to add atlas studio mcp to them eventually" / "and cli too" / "for all the ais", then "i think
 * these would be more like help pages than the current mcp page u know". New UI text, waiting on his word-for-word OK.
 * Each app's steps follow its own help pages, checked 2026-12-05; only apps that take a link with no sign-in are listed.
 * Not asked for: these words, the choice of apps and the name atlas-studio.
 */
export const MCP_SETUP = {
  title: 'Connect the MCP',
  contentsTitle: 'Apps',
  intro: 'Each tester has a private link. Paste it into any of these AI apps; none of them asks for a sign-in.',
  link: MCP_LINK,
  apps: [
    {
      id: 'claude', name: 'Claude',
      who: 'Every plan; Free can add one custom connector. On Team and Enterprise, an owner adds it first under Organization settings > Connectors.',
      steps: ['Open Customize > Connectors.', 'Choose Add > Add custom connector.', 'Name it Atlas Studio, paste the link and add it.'],
    },
    {
      id: 'claude-code', name: 'Claude Code',
      who: 'Nothing to install. This adds it for every project on your computer.',
      note: 'Run:', code: `claude mcp add --transport http --scope user atlas-studio ${MCP_LINK}`,
    },
    {
      id: 'chatgpt', name: 'ChatGPT',
      who: 'Business, Enterprise and Edu, where an admin or owner adds it. Pro gets read-only tools.',
      steps: ['Open Plugins and choose +.', 'Choose Add custom MCP server and paste the link.', 'Choose no authentication, then create the plugin and install it.'],
    },
    {
      id: 'copilot', name: 'Microsoft Copilot',
      who: 'Through Copilot Studio, in an agent with generative orchestration turned on.',
      steps: ['In the agent, open Tools > Add a tool > Model Context Protocol.', 'Paste the link as the Server URL and set Authentication to None.', 'Choose Create, then Add to agent.'],
    },
    {
      id: 'vscode', name: 'GitHub Copilot in VS Code',
      who: 'Free, Pro and Pro+ work as they are. On Business and Enterprise, an admin turns on MCP servers first.',
      steps: ['Run Chat: Open Customizations from the Command Palette and open MCP Servers.', 'Choose Add Server, then HTTP.', 'Paste the link, name it atlas-studio and choose Global.'],
    },
    {
      id: 'le-chat', name: 'Le Chat (Mistral)',
      who: 'The account owner adds it; on a team plan, ask your admin.',
      steps: ['Open Connectors > Add Connector > Custom MCP Connector.', 'Name it atlas-studio (no spaces) and paste the link.', 'Connect it.'],
    },
    {
      id: 'perplexity', name: 'Perplexity',
      who: 'In an organisation, an admin first allows members to add custom connectors.',
      steps: ['Open Plugins > Add custom > Add MCP connector > Remote.', 'Paste the link and set Authentication to None under Advanced.', 'Add it.'],
    },
    { id: 'codex', name: 'Codex CLI', note: 'Run:', code: `codex mcp add atlas-studio --url ${MCP_LINK}` },
    // CIV-4287: Google moved most users to Antigravity CLI on 2026-06-18; Gemini CLI stays for these two (Google blog,
    // 2026-05-19). Antigravity CLI's steps couldn't be confirmed, so it isn't listed. Not asked for: these words.
    {
      id: 'gemini', name: 'Gemini CLI',
      who: 'Gemini Code Assist for enterprise, or a paid Gemini API key.',
      note: 'Run:', code: `gemini mcp add --transport http atlas-studio ${MCP_LINK}`,
    },
  ] as const satisfies readonly McpSetupApp[],
  keepPrivate: 'The link is the key: anyone who has it can use it, so keep it out of shared files and screenshots.',
  back: 'Back to the MCP page',
};
