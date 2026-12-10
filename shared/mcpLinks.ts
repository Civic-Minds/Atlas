/**
 * CIV-4237 (CIV-4228's plan, approved by Ryan): each hosted MCP link's kind and its rows, kept on the link's record in the
 * MCP database and set on the MCP page. No link is named here or anywhere else in code.
 *
 * A link's kind sets only how long its calls are kept: an Internal link's (our own chats and checks) forever, an Agency or
 * Tester link's for MCP_CALL_LOG_RETENTION_MONTHS after each call. It grants nothing.
 * A row is one city and the data kinds it opens for that link. Rows are stored and shown now; the access check that reads
 * them is CIV-4238.
 */
/** CIV-4927 (Ryan: "rename Outside tester to External then put it beside Internal"): the order the tabs and pills show. */
export const MCP_LINK_KINDS = ['internal', 'tester', 'agency'] as const;
export type McpLinkKind = typeof MCP_LINK_KINDS[number];
/** A new link's kind unless the page picks another. */
export const MCP_LINK_KIND_DEFAULT: McpLinkKind = 'tester';
/** The kind whose calls are never deleted, and the only kind whose full link is stored (Ryan: "for internal ones at least we should store the actual url maybe too"). */
export const MCP_LINK_KIND_KEPT: McpLinkKind = 'internal';
/** The kind whose calls the MCP page lists one by one (Ryan: "seeing what a transit agency employee actually used the MCP for would be useful"). */
export const MCP_LINK_KIND_AGENCY: McpLinkKind = 'agency';
export const isMcpLinkKind = (v: unknown): v is McpLinkKind => typeof v === 'string' && (MCP_LINK_KINDS as readonly string[]).includes(v);

/** The data kinds a row can open (CIV-4228's plan: schedules, History, Live now and Live past). */
export const MCP_DATA_KINDS = ['schedules', 'history', 'live-now', 'live-past'] as const;
export type McpDataKind = typeof MCP_DATA_KINDS[number];
/** The data kinds named in `v` (a list), in MCP_DATA_KINDS order, unknown ones and repeats dropped. */
export const mcpDataKindsOf = (v: unknown): McpDataKind[] => (Array.isArray(v) ? MCP_DATA_KINDS.filter(k => v.includes(k)) : []);

/** One row on a link: a city and the data kinds it opens there. */
export interface McpLinkRow { id: number; city: string; kinds: McpDataKind[] }
/** A city as typed on the page: up to 80 characters, trimmed. */
export const MCP_ROW_CITY_MAX = 80;

/** A link's name: up to 60 letters, numbers, spaces, dots, dashes or underscores (new names use lower-case words and dashes). */
export const MCP_LINK_NAME = /^[A-Za-z0-9 ._-]{1,60}$/;

/** A change the MCP page asks of the local API (local-api/mcp-testers.ts), sent as a JSON body. */
export type McpLinkChange =
  | { action: 'make'; name: string; kind: McpLinkKind; dailyCap?: number | null }
  | { action: 'stop'; name: string }
  | { action: 'settings'; name: string; kind?: McpLinkKind; dailyCap?: number | null; link?: string }
  | { action: 'rename'; name: string; to: string }
  | { action: 'addRow'; name: string; city: string; kinds: McpDataKind[] }
  | { action: 'removeRow'; name: string; id: number };

/** How many of the Agency links' latest calls the MCP page lists. */
export const MCP_AGENCY_CALLS_SHOWN = 100;
/** One Agency link's call, as the MCP page lists it: the question, the tool, the answer and when. */
export interface McpAgencyCall { id: number; at: string; tester: string; tool: string; question: string | null; ok: number; result: string }
