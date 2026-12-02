// Accessibility checks with axe-core on a running Atlas (CIV-3835): the main map, a route card, a stop card and Live.
// Reports missing labels, colour contrast (the frequency colours included) and keyboard traps; it fixes nothing.
//
//   node scripts/audit/check-a11y.mjs [--base http://localhost:5182] [--width 390] [--json out.json] [--strict]
//
// --strict exits 1 when anything is found (for a later CI step); without it the run only reports.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { launchBrowser, openPage } from '../lib/headless.mjs';

const args = process.argv.slice(2);
const arg = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const BASE = arg('--base') ?? process.env.ATLAS_BASE ?? 'http://localhost:5182';
const JSON_OUT = arg('--json');
/** Page width for the axe and keyboard checks (CIV-3838): 1440 is the desktop bar; --width 390 checks the phone bar. */
const WIDTH = Number(arg('--width') ?? 1440);
const HEIGHT = WIDTH < 640 ? 844 : 1000;
const STRICT = args.includes('--strict');
const SETTLE_MS = Number(process.env.A11Y_SETTLE_MS ?? 20000);

const AXE_SOURCE = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
/** WCAG 2.1 A and AA: the level public-sector sites are held to. */
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const TAB_PRESSES = 40;

const q = params => `${BASE}/?${new URLSearchParams({ atlas_internal: '1', ...params })}`;

/** The map instance, reached through React's fiber from the map's container (no global is exposed). */
const MAP_FROM_FIBER = () => {
  const el = document.querySelector('.maplibregl-map');
  if (!el) return null;
  const key = Object.keys(el).find(k => k.startsWith('__reactFiber$'));
  for (let f = el[key]; f; f = f.return) {
    for (let h = f.memoizedState; h; h = h.next) {
      const v = h.memoizedState;
      if (v && v.current && typeof v.current.getStyle === 'function') return v.current;
    }
  }
  return null;
};

const PAGES = [
  { name: 'Main map', url: q({}) },
  { name: 'Route card (TTC 510)', url: q({ route: 'ttc::510', day: 'Weekday', period: 'midday' }) },
  {
    name: 'Stop card (a TTC 510 stop)',
    url: q({ route: 'ttc::510', day: 'Weekday', period: 'midday', lat: '43.6537', lon: '-79.3985', z: '16' }),
    // Opens the card the way a rider does: a click on a stop dot the map has drawn.
    open: async page => {
      // The card frames the whole route; zoom to street level on Spadina so stop dots draw.
      await page.evaluate(`(() => { const map = (${MAP_FROM_FIBER})(); map && map.jumpTo({ center: [-79.3985, 43.6537], zoom: 16.5 }); })()`);
      await page.waitForTimeout(6000);
      const point = await page.evaluate(`(() => {
        const map = (${MAP_FROM_FIBER})();
        if (!map || !map.getLayer('stops-layer')) return null;
        const [f] = map.queryRenderedFeatures({ layers: ['stops-layer'] }).filter(x => x.geometry.type === 'Point');
        if (!f) return null;
        const p = map.project(f.geometry.coordinates);
        const r = map.getContainer().getBoundingClientRect();
        return { x: r.x + p.x, y: r.y + p.y };
      })()`);
      if (!point) return 'no stop drawn';
      await page.mouse.click(point.x, point.y);
      await page.waitForTimeout(4000);
      return new URL(page.url()).searchParams.get('stop') ? null : 'clicked a stop dot, but no stop card opened';
    },
  },
  { name: 'Live', url: `${BASE}/apps/live?atlas_internal=1` },
];

/** Focus walks with Tab; a trap is focus stuck on one or two elements while the page has more to reach. */
async function keyboardTrap(page) {
  await page.evaluate(() => { (document.activeElement instanceof HTMLElement) && document.activeElement.blur(); });
  const seen = [];
  for (let i = 0; i < TAB_PRESSES; i++) {
    await page.keyboard.press('Tab');
    seen.push(await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return 'body';
      const label = el.getAttribute('aria-label') || el.textContent?.trim().slice(0, 40) || '';
      return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${label ? ` "${label}"` : ''}`;
    }));
  }
  const focusable = await page.evaluate(() => document.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])').length);
  const last = seen.slice(-10);
  const distinct = new Set(last.filter(s => s !== 'body'));
  return { reached: new Set(seen.filter(s => s !== 'body')).size, focusable, trapped: focusable > 2 && distinct.size > 0 && distinct.size <= 2, last };
}

/** The frequency colours, read from their one source (shared/rules/colours.ts) so this check never holds a copy. */
const COLOURS_TS = await readFile(new URL('../../shared/rules/colours.ts', import.meta.url), 'utf8');
const listOf = name => [...(COLOURS_TS.match(new RegExp(`export const ${name} = \\[([^\\]]*)\\]`))?.[1] ?? '').matchAll(/'(#[0-9a-f]{6})'/gi)].map(m => m[1]);
const TIER_SETS = { 'Frequency colours': listOf('TIER_COLOURS'), 'Colour-vision colours': listOf('COLOR_VISION_TIER_COLOURS') };
const luminance = hex => {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const toHex = css => {
  const m = css.match(/rgba?\(([^)]+)\)/);
  if (!m) return css.length === 4 ? `#${[...css.slice(1)].map(c => c + c).join('')}` : css;
  return `#${m[1].split(',').slice(0, 3).map(v => Math.round(Number(v.trim())).toString(16).padStart(2, '0')).join('')}`;
};
/** WCAG 1.4.11: lines and bars need 3:1 against what is behind them. */
const NON_TEXT_MIN = 3;

const browser = await launchBrowser();
const report = [];
const lineContrast = [];
for (const theme of ['light', 'dark']) {
  const { page } = await openPage(browser, { width: 1440, height: 1000, dpr: 1 });
  await page.addInitScript(t => localStorage.setItem('theme', t), theme);
  await page.goto(q({}), { waitUntil: 'load' });
  await page.waitForTimeout(SETTLE_MS);
  // The basemap is a raster image, so its colour is measured: route lines hidden, the most common colour on screen.
  await page.evaluate(`(() => { const map = (${MAP_FROM_FIBER})(); if (!map) return; for (const l of map.getStyle().layers) if (l.type !== 'raster') map.setLayoutProperty(l.id, 'visibility', 'none'); })()`);
  await page.waitForTimeout(3000);
  const shot = (await page.screenshot({ clip: { x: 500, y: 200, width: 600, height: 600 } })).toString('base64');
  const bg = await page.evaluate(async data => {
    const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
    const px = ctx.getImageData(0, 0, c.width, c.height).data; const counts = new Map();
    for (let i = 0; i < px.length; i += 4) { const k = `rgb(${px[i]}, ${px[i + 1]}, ${px[i + 2]})`; counts.set(k, (counts.get(k) ?? 0) + 1); }
    return [...counts].sort((a, b) => b[1] - a[1])[0][0];
  }, shot);
  await page.close();
  if (!bg || bg.startsWith('[')) { lineContrast.push({ theme, background: null, note: bg }); continue; }
  const background = toHex(bg);
  for (const [set, colours] of Object.entries(TIER_SETS)) {
    lineContrast.push({ theme, background, set, colours: colours.map(c => ({ colour: c, ratio: Math.round(contrast(c, background) * 100) / 100 })) });
  }
}
for (const spec of PAGES) {
  const { page } = await openPage(browser, { width: WIDTH, height: HEIGHT, dpr: 1 });
  await page.goto(spec.url, { waitUntil: 'load' });
  await page.waitForTimeout(SETTLE_MS);
  const openProblem = spec.open ? await spec.open(page) : null;
  await page.addScriptTag({ content: AXE_SOURCE });
  const axe = await page.evaluate(async tags => {
    // The map canvas draws its own pixels: axe can't read colours inside it, so it is left out.
    const result = await window.axe.run({ exclude: [['.maplibregl-canvas']] }, { runOnly: { type: 'tag', values: tags }, resultTypes: ['violations', 'incomplete'] });
    // Text over the map or a see-through panel: axe can't tell its background, so contrast lands in "needs review".
    const review = result.incomplete.filter(v => v.id === 'color-contrast').flatMap(v => v.nodes.map(n => ({ target: n.target.join(' '), html: n.html.slice(0, 120), why: n.any?.[0]?.message ?? '' })));
    return { review, violations: result.violations.map(v => ({
      id: v.id, impact: v.impact, help: v.help, helpUrl: v.helpUrl,
      nodes: v.nodes.map(n => ({ target: n.target.join(' '), html: n.html.slice(0, 160), summary: n.failureSummary?.split('\n').slice(0, 3).join(' ') })),
    })) };
  }, AXE_TAGS);
  const trap = await keyboardTrap(page);
  report.push({ page: spec.name, url: spec.url, openProblem, violations: axe.violations, contrastReview: axe.review, keyboard: trap });
  await page.close();
}
await browser.close();

let total = 0;
for (const r of report) {
  console.log(`\n## ${r.page}`);
  if (r.openProblem) console.log(`  (could not open: ${r.openProblem})`);
  if (r.violations.length === 0) console.log('  axe: nothing found');
  for (const v of r.violations) {
    total += v.nodes.length;
    console.log(`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})`);
    for (const n of v.nodes.slice(0, 5)) console.log(`      ${n.target}  ${n.html}`);
    if (v.nodes.length > 5) console.log(`      … ${v.nodes.length - 5} more`);
  }
  if (r.contrastReview.length) {
    console.log(`  contrast needs review (axe can't see the background): ${r.contrastReview.length}`);
    const why = {}; for (const n of r.contrastReview) why[n.why] = (why[n.why] ?? 0) + 1;
    for (const [w, c] of Object.entries(why)) console.log(`      ${c} × ${w}`);
  }
  console.log(`  keyboard: Tab reached ${r.keyboard.reached} of ${r.keyboard.focusable} focusable${r.keyboard.trapped ? `; TRAPPED on ${[...new Set(r.keyboard.last)].join(', ')}` : ''}`);
  if (r.keyboard.trapped) total += 1;
}
console.log('\n## Frequency colours on the map (lines need 3:1, WCAG 1.4.11)');
for (const r of lineContrast) {
  if (!r.background) { console.log(`  ${r.theme}: could not read the map background ${r.note ?? ''}`); continue; }
  const low = r.colours.filter(c => c.ratio < NON_TEXT_MIN);
  console.log(`  ${r.theme} map (${r.background}), ${r.set}: ${r.colours.map(c => `${c.colour} ${c.ratio}`).join(', ')}${low.length ? `  ← ${low.length} under 3:1` : ''}`);
  total += low.length;
}
if (JSON_OUT) await writeFile(JSON_OUT, JSON.stringify({ pages: report, lineContrast }, null, 2));
console.log(`\n${total} finding(s).`);
if (STRICT && total > 0) process.exit(1);
