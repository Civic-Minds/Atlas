/**
 * About-page hero clip (CIV-5109): a silent zoom-out of the real Atlas map, from downtown Toronto to the whole
 * continent ("650+ agencies"), drawn from today's map.
 *
 * Deterministic frames, not a screen recording: for each frame the map jumps to an eased zoom and centre, waits until
 * every tile is drawn, and is screenshotted (weekday midday, every frequency shown, no captions). App chrome is hidden and the basemap has no place names and is faded, as
 * in the planner pictures. The last frame is held, and the first frame is the loop restart.
 *
 * Usage (a dev server must be running, with CARTO_BASEMAP_API_KEY in this process's env for basemap tiles):
 *   ABOUT_BASE=http://localhost:5199 ABOUT_OUT=/tmp/c-about-clip ../_tools/run-heavy.sh --long npx tsx scripts/about-clip/record.mts [light|dark ...]
 * Writes ABOUT_OUT/<theme>/NNNN.png. Encode with ffmpeg afterwards into public/assets/about/: per theme an mp4
 *   (ffmpeg -framerate 24 -i <theme>/%04d.png -c:v libx264 -pix_fmt yuv420p -crf 31 -preset veryslow -tune animation -movflags +faststart -an)
 *   and a webp poster from frame 0000 (cwebp -q 82).
 */
import { mkdirSync } from 'node:fs';
import { launchBrowser, openPage, waitForMap } from '../lib/headless.mjs';
import { handleCartoTiles } from '../../local-api/carto-tiles';

const BASE = process.env.ABOUT_BASE ?? 'http://localhost:5173';
const OUT = process.env.ABOUT_OUT ?? '/tmp/c-about-clip';
const W = 720, H = 648, FPS = 24, SECONDS = 7, HOLD_FRAMES = 24;
const FROM = { lat: 43.6555, lon: -79.3925, z: 12.5 };
const TO = { lat: 41, lon: -95, z: 3.3 };
const themes = (process.argv.slice(2).length ? process.argv.slice(2) : ['light', 'dark']) as Array<'light' | 'dark'>;

const hideUi = 'body * { visibility: hidden !important; } .maplibregl-canvas-container, .maplibregl-canvas-container * { visibility: visible !important; } .maplibregl-control-container { display:none !important; }';
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// A page that has drawn ~125 frames of the zoom-out loses its tab (the context is destroyed with no navigation; the same
// frame fails when started fresh from the top, never when started near it), so each run of CHUNK frames gets a fresh page.
const CHUNK = 60;
const frameAt = (i: number, n: number) => {
  // Zoom eases in and out; the centre follows the same progress in zoom space so the move feels even.
  const t = ease(i / n);
  const z = FROM.z + (TO.z - FROM.z) * t;
  const k = (2 ** -z - 2 ** -FROM.z) / (2 ** -TO.z - 2 ** -FROM.z);
  return { lat: FROM.lat + (TO.lat - FROM.lat) * k, lon: FROM.lon + (TO.lon - FROM.lon) * k, z };
};

const browser = await launchBrowser();
for (const theme of themes) {
  const dir = `${OUT}/${theme}`;
  mkdirSync(dir, { recursive: true });
  const n = FPS * SECONDS;
  let badTiles = 0;
  for (let first = 0; first <= n; first += CHUNK) {
    const last = Math.min(n, first + CHUNK - 1);
    const at = frameAt(first, n);
    const { ctx, page, state } = await openPage(browser, { width: W, height: H, dpr: 1, theme, saveTheme: true, cartoTiles: handleCartoTiles });
    await page.goto(`${BASE}/?p=midday&day=Weekday&lat=${at.lat}&lon=${at.lon}&z=${at.z}`);
    await waitForMap(page, state, { hold: 1500, loadingText: true, onTimeout: 'warn' });
    await page.addStyleTag({ content: hideUi });
    await page.evaluate(() => {
      const m = (window as any).__map;
      for (const id of ['basemap-light', 'basemap-dark']) if (m.getLayer(id)) m.setPaintProperty(id, 'raster-opacity', 0.55);
    });
    for (let i = first; i <= last; i++) {
      await page.evaluate(v => (window as any).__map.jumpTo({ center: [v.lon, v.lat], zoom: v.z }), frameAt(i, n));
      await waitForMap(page, state, { hold: 250, loadingText: true, onTimeout: 'warn' });
      await page.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.png` });
      if (i % 24 === 0) console.log(theme, i, '/', n, 'z', frameAt(i, n).z.toFixed(2));
    }
    if (last === n) for (let h = 1; h <= HOLD_FRAMES; h++) await page.screenshot({ path: `${dir}/${String(n + h).padStart(4, '0')}.png` });
    badTiles += state.badTiles;
    await ctx.close();
  }
  if (badTiles) console.warn(theme, 'bad tiles:', badTiles);
}
await browser.close();
