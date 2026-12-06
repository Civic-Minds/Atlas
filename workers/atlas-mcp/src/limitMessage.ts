/**
 * CIV-4354 (Ryan, 2026-12-06: "the best flow would be inside the mcp tool right? 'You've hit your limit for Atlas Studio
 * until X hour' or whatever. 'need more use? click here or smth idk"): what a tool answers once a link is over its daily
 * cap. The cap counts the last 24 hours, so calls free up when enough of the oldest counted calls are 24 hours old.
 *
 * The time is given in UTC, with the zone named: a call reaches the server from the assistant's own servers as often as
 * from the person's computer, so the request's location says nothing reliable about the person's time zone. The
 * "in about N hours" part needs no zone at all.
 */
import { countText } from '../../../shared/numberText';
import { countOf } from '../../../shared/overflowText';
import { MCP_ORIGIN } from '../../../shared/rules/paths';

export const DAY_MS = 86_400_000;

/** The request-more form's address for a link: its reference, never its token (the answer can end up in a shared chat). */
export const requestMoreUrl = (ref: string, origin: string = MCP_ORIGIN) => `${origin}/more/${ref}`;
/** A link's reference: the start of its token's SHA-256 (already on its record), so the form can find the link. */
export const REF_LENGTH = 16;
export const refOf = (tokenHash: string) => tokenHash.slice(0, REF_LENGTH);
export const isRef = (s: string) => new RegExp(`^[0-9a-f]{${REF_LENGTH}}$`).test(s);

/**
 * How many of the oldest counted calls to skip to reach the one whose ageing out frees a call: with `used` calls counted
 * and a cap of `cap`, the count drops below the cap once the oldest used - cap + 1 calls are out of the window.
 */
export const freeingCallOffset = (used: number, cap: number) => Math.max(0, used - cap);

/** When the call at `at` stops counting. */
export const freesUpAt = (at: string) => new Date(Date.parse(at) + DAY_MS);

const UTC_TIME = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' });
const UTC_DAY = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });

/** "3:40 PM UTC on Sunday, December 6". */
export const utcTimeText = (d: Date) => `${UTC_TIME.format(d)} UTC on ${UTC_DAY.format(d)}`;

/** "in about 5 hours", "in about 20 minutes", "in about a minute". */
export function waitText(ms: number): string {
  const minutes = Math.ceil(Math.max(0, ms) / 60_000);
  if (minutes <= 1) return 'in about a minute';
  if (minutes < 60) return `in about ${countText(minutes)} minutes`;
  const hours = Math.round(minutes / 60);
  return hours === 1 ? 'in about an hour' : `in about ${countText(hours)} hours`;
}

/** The whole answer. `freeAt` is null only when the freeing call couldn't be read (the time is left out). */
export function limitText(cap: number, freeAt: Date | null, formUrl: string, now: Date = new Date()): string {
  const until = freeAt ? ` until ${utcTimeText(freeAt)} (${waitText(freeAt.getTime() - now.getTime())})` : ' for now';
  return `You've hit your limit for Atlas Studio${until}. Each link gets ${countOf(cap, 'call')} in any 24 hours. Need more? Ask for a higher limit here: ${formUrl}`;
}

/** Retry-After in whole seconds (at least 60), or an hour when the time is unknown. */
export const retryAfterSeconds = (freeAt: Date | null, now: Date = new Date()) =>
  String(freeAt ? Math.max(60, Math.ceil((freeAt.getTime() - now.getTime()) / 1000)) : 3600);
