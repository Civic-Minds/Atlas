/** CIV-4908 / CIV-4909: what the map key's layout check measures, kept apart from the browser so a unit test runs it. */
type Box = { left: number; right: number; top: number; bottom: number };
export interface LegendBoxes { card: Box; steps: Box[]; numbers: (Box & { text: string })[]; viewportWidth: number }

/** Half a pixel of rounding either way. */
const SLACK = 0.5;

/** Every problem found: a number off its own colour, or anything outside the card or the screen. Empty when the key is right. */
export function legendLayoutProblems(b: LegendBoxes): string[] {
  const out: string[] = [];
  if (b.steps.length !== b.numbers.length || !b.steps.length) out.push(`${b.steps.length} colours but ${b.numbers.length} numbers`);
  b.numbers.forEach((n, i) => {
    const s = b.steps[i];
    if (!s) return;
    const centre = (n.left + n.right) / 2;
    if (Math.abs(centre - (s.left + s.right) / 2) > 1) out.push(`"${n.text}" is not centred under its colour`);
    if (n.left < s.left - SLACK || n.right > s.right + SLACK) out.push(`"${n.text}" runs past its colour`);
  });
  for (const x of [...b.steps, ...b.numbers]) {
    if (x.left < b.card.left - SLACK || x.right > b.card.right + SLACK || x.bottom > b.card.bottom + SLACK) { out.push('the card does not wrap the bar and the numbers'); break; }
  }
  if (b.card.left < -SLACK || b.card.right > b.viewportWidth + SLACK) out.push('the card runs off the screen');
  return out;
}
