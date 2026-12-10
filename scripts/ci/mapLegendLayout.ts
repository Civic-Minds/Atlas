/**
 * CIV-4908 / CIV-4909 (Ryan: "do u see the isue", "and the background pill thing lol is not long enough too"): a layout
 * check of the map's colour key in a real browser, at a phone and a desktop width. Fails when a step's number is not
 * inside its own colour, when the numbers are not all aligned the same way (CIV-4910), or when the key's card does not
 * wrap the bar and the numbers.
 *
 * Usage: npx tsx scripts/ci/mapLegendLayout.ts <origin>   (e.g. http://localhost:5190). Exit 1 on any failure.
 */
import { chromium } from 'playwright';
import { FREQUENCY_PATH } from '../../shared/rules/paths';
import { legendLayoutProblems, type LegendBoxes } from './mapLegendLayoutRules';

const FORMS = [
  { name: 'phone', viewport: { width: 390, height: 844 } },
  { name: 'desktop', viewport: { width: 1350, height: 940 } },
] as const;

async function main() {
  const origin = process.argv[2];
  if (!origin) { console.error('Usage: npx tsx scripts/ci/mapLegendLayout.ts <origin>'); process.exit(2); }
  const browser = await chromium.launch();
  let failed = false;
  try {
    for (const form of FORMS) {
      const page = await browser.newPage({ viewport: form.viewport, deviceScaleFactor: 1 });
      // The key is off until a reader turns it on (useAppSettings' saved setting): turn it on first.
      await page.addInitScript(() => localStorage.setItem('atlas_pref_map_legend', 'true'));
      await page.goto(`${origin}${FREQUENCY_PATH}`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('[data-legend-bar] [data-legend-number]', { timeout: 30_000 });
      // A string, not a function: tsx's helpers (__name) don't exist in the page.
      const boxes = await page.evaluate(`(() => {
        const r = el => { const b = el.getBoundingClientRect(); return { left: b.left, right: b.right, top: b.top, bottom: b.bottom }; };
        const bar = document.querySelector('[data-legend-bar]');
        return {
          card: r(bar.closest('[data-map-overlay="legend"]')),
          steps: [...bar.querySelectorAll('[data-legend-step]')].map(r),
          numbers: [...bar.querySelectorAll('[data-legend-number]')].map(el => ({ ...r(el), text: el.textContent || '' })),
          viewportWidth: window.innerWidth,
        };
      })()`) as LegendBoxes;
      const problems = legendLayoutProblems(boxes);
      console.log(`${form.name}: ${problems.length ? problems.join('; ') : 'ok'}`);
      if (problems.length) failed = true;
      await page.close();
    }
  } finally { await browser.close(); }
  process.exit(failed ? 1 : 0);
}

void main();
