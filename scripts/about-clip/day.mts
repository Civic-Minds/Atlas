/**
 * About-page hero clip, concept "A day in 7 seconds" (CIV-5109, Marketing's pick after Ryan's "No tth ebiggest fan idk
 * should we be more creative" on the zoom-out): the map holds on one city while the frequency colours step through the
 * day's periods, with a small clock label (the period's name and hours, from shared/rules/periods and timeText).
 *
 * One still per period, from today's map (weekday, every frequency shown, app chrome hidden, basemap faded as in the
 * zoom-out). Usage (a dev server running, CARTO_BASEMAP_API_KEY in this process's env):
 *   ABOUT_BASE=http://localhost:5199 ABOUT_OUT=/tmp/c-about-day ../_tools/run-heavy.sh npx tsx scripts/about-clip/day.mts [light|dark ...]
 * Writes ABOUT_OUT/<theme>/<n>-<period>.png; encode with ffmpeg crossfades (xfade) into public/assets/about/.
 */
import { mkdirSync } from 'node:fs';
import { launchBrowser, openPage, waitForMap } from '../lib/headless.mjs';
import { handleCartoTiles } from '../../local-api/carto-tiles';
import { TIME_PERIODS } from '../../shared/rules/periods';
import { hourRange } from '../../shared/timeText';

const BASE = process.env.ABOUT_BASE ?? 'http://localhost:5173';
const OUT = process.env.ABOUT_OUT ?? '/tmp/c-about-day';
const W = 720, H = 648;
const AT = { lat: 43.68, lon: -79.40, z: 11.2 };
const themes = (process.argv.slice(2).length ? process.argv.slice(2) : ['light', 'dark']) as Array<'light' | 'dark'>;
const hideUi = 'body * { visibility: hidden !important; } .maplibregl-canvas-container, .maplibregl-canvas-container *, #clip-clock, #clip-clock * { visibility: visible !important; } .maplibregl-control-container { display:none !important; }';

const browser = await launchBrowser();
for (const theme of themes) {
  const dir = `${OUT}/${theme}`;
  mkdirSync(dir, { recursive: true });
  for (const [n, p] of TIME_PERIODS.entries()) {
    const { ctx, page, state } = await openPage(browser, { width: W, height: H, dpr: 1, theme, saveTheme: true, cartoTiles: handleCartoTiles });
    await page.goto(`${BASE}/?p=${p.key}&day=Weekday&lat=${AT.lat}&lon=${AT.lon}&z=${AT.z}`);
    await waitForMap(page, state, { hold: 1500, loadingText: true, onTimeout: 'warn' });
    await page.addStyleTag({ content: hideUi });
    await page.evaluate(({ label, hours }) => {
      const m = (window as any).__map;
      for (const id of ['basemap-light', 'basemap-dark']) if (m.getLayer(id)) m.setPaintProperty(id, 'raster-opacity', 0.55);
      const el = document.createElement('div');
      el.id = 'clip-clock';
      el.style.cssText = `position:fixed;left:20px;top:20px;z-index:99999;padding:8px 14px;border-radius:999px;font-weight:700;font-size:15px;background:var(--bg-panel);color:var(--text-primary);border:1px solid var(--border-primary)`;
      el.innerHTML = `${label} <span style="font-weight:500;opacity:.7">${hours}</span>`;
      document.body.appendChild(el);
    }, { label: p.label, hours: hourRange(p.startHour, p.endHour) });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${dir}/${n}-${p.key}.png` });
    console.log(theme, p.key, state.badTiles ? `bad tiles ${state.badTiles}` : 'ok');
    await ctx.close();
  }
}
await browser.close();
