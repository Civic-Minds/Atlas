/**
 * CIV-3807 (#2107, Ryan: "It wont let me lcick on "this route""): a card's floating parts (the Report a problem form) are drawn
 * in a portal outside the card, so a "click outside closes the card" handler saw a click in the form as a click outside, closed
 * the card, and took the form with it. Whatever a card floats above the page carries this attribute, and every
 * outside-click handler treats a click inside it as a click inside the card.
 */
export const CARD_LAYER_ATTR = 'data-card-layer';

/** True when the event target is inside a card's floating part (a portal marked with CARD_LAYER_ATTR). */
export function isInCardLayer(target: EventTarget | null): boolean {
  return typeof Element !== 'undefined' && target instanceof Element && target.closest(`[${CARD_LAYER_ATTR}]`) != null;
}
