import Panel from './ui/Panel';
import { SIDEBAR_CARD_BODY, CARD_BODY_TEXT } from './Interval/cardUi';
import { PROMPT_BUTTON } from './AnalyticsConsent';
import { SLOW_CONNECTION_ACCEPT, SLOW_CONNECTION_DECLINE, SLOW_CONNECTION_PROMPT } from '../../shared/noticeCopy';

const ANSWERED_KEY = 'atlas_slow_connection_answered';

export function readSlowPromptAnswered(): boolean {
  try { return sessionStorage.getItem(ANSWERED_KEY) === 'true'; } catch { return false; }
}

export function rememberSlowPromptAnswered(): void {
  try { sessionStorage.setItem(ANSWERED_KEY, 'true'); } catch { /* the answer lasts only for this page then */ }
}

/** What the map passes down while the prompt is open (null once answered or never needed). */
export interface SlowPromptChoice { onAccept: () => void; onDecline: () => void }

/**
 * CIV-98: offered, never applied silently. While it shows, the map already loads like Data saver.
 * CIV-4467 (Ryan, 2026-12-07: "what if instead of this we tried using the panel design under the search bar?"): the
 * prompt is a card in the panel under the search bar (SidebarControls, the shared Panel), on phones and desktop alike,
 * no longer a floating pill over the map (CIV-2004, CIV-3071). Same words and buttons.
 */
export default function SlowConnectionPanel({ onAccept, onDecline }: SlowPromptChoice) {
  return (
    <Panel sidebarSurface enter role="status" aria-label={SLOW_CONNECTION_PROMPT} data-slow-connection-prompt="true">
      {/* CIV-4467 (Ryan: "make sure it looks similar to the other font/text etc"): the cards' own body and text style. */}
      {/* Phones: the sentence on its own line and the buttons under it, a card rather than the old one-line pill. */}
      <div className={`${SIDEBAR_CARD_BODY} flex flex-wrap items-baseline gap-x-3 gap-y-1 max-sm:flex-col max-sm:items-start max-sm:gap-y-2`}>
        <p className={`${CARD_BODY_TEXT} m-0`}>{SLOW_CONNECTION_PROMPT}</p>
        <span className={`${CARD_BODY_TEXT} flex gap-3`}>
          <button type="button" onClick={onAccept} className={PROMPT_BUTTON}>{SLOW_CONNECTION_ACCEPT}</button>
          <button type="button" onClick={onDecline} className={PROMPT_BUTTON}>{SLOW_CONNECTION_DECLINE}</button>
        </span>
      </div>
    </Panel>
  );
}
