// Marketing card pictures (CIV-5116, Ryan: real screenshots): the real app with its UI showing, at 1200x900 (4:3),
// device scale factor 2, light and dark. Written as webp to public/assets/cards/<name>-desktop-<theme>.webp, plus a 640px <name>-phone-<theme>.webp (FeatureCardPicture's files, CIV-5207; needs cwebp).
//
// Usage: with the 5182 dev server up (Live and Studio are on there),
//   ATLAS_URL=http://localhost:5182 CARDS=map-route,live,studio ../_tools/run-heavy.sh --shots npx tsx scripts/card-pictures/shoot.mts <work-dir>
// CARDS limits which pictures are remade. Raw PNGs go to <work-dir>.
import { launchBrowser, openPage, waitForMap } from '../lib/headless.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const BASE = process.env.ATLAS_URL ?? 'http://localhost:5182';
const WORK = resolve(process.argv[2] ?? 'tmp-card-pictures');
const OUT = resolve('public/assets/cards');
mkdirSync(WORK, { recursive: true });
mkdirSync(OUT, { recursive: true });

const DOWNTOWN = 'lat=43.6532&lon=-79.3832';
const SHOTS: Record<string, string> = {
  'map-route': `/?${DOWNTOWN}&z=13&p=midday&day=Weekday&route=ttc::504`,
  live: `/apps/live?${DOWNTOWN}&z=13.5`,
  studio: `/studio?${DOWNTOWN}&z=13`,
};
const want = process.env.CARDS ? process.env.CARDS.split(',') : Object.keys(SHOTS);

const b = await launchBrowser();
for (const theme of ['light', 'dark'] as const) for (const [name, path] of Object.entries(SHOTS)) {
  if (!want.includes(name)) continue;
  const { ctx, page, state } = await openPage(b, { width: 1200, height: 900, dpr: 2, theme, saveTheme: true });
  await page.goto(`${BASE}${path}`);
  await waitForMap(page, state, { hold: 2500, loadingText: true, onTimeout: 'warn' });
  await page.waitForTimeout(3000);
  const png = `${WORK}/${name}-${theme}.png`;
  await page.screenshot({ path: png });
  execFileSync('cwebp', ['-quiet', '-q', '82', png, '-o', `${OUT}/${name}-desktop-${theme}.webp`]);
  execFileSync('cwebp', ['-quiet', '-q', '80', '-resize', '640', '0', png, '-o', `${OUT}/${name}-phone-${theme}.webp`]);
  await ctx.close();
}
await b.close();
console.log('ok');
