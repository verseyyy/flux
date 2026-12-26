// Home-screen icon: Orbi's head in sky blue on flat dark gray. After changing Orbi, run from the main folder: node tests/make-icons.mjs .
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const src = readFileSync('js/orbi.js', 'utf8').split('// ---- What Orbi says')[0], bg = '#1A1A1A';
const head = new Function(src.replace('INK="#23231F"', `INK="${bg}"`) + ';return oHead("up")')();
const out = process.argv[2], b = await chromium.launch({ args: ['--no-sandbox'] });
await Promise.all([[180, 192], [192, 192], [512, 192], ['512-maskable', 236]].map(async ([n, vb]) => { const s = parseInt(n), p = await b.newPage({ viewport: { width: s, height: s } });
  await p.setContent(`<style>*{margin:0}svg{display:block}</style><svg width="${s}" height="${s}" viewBox="${110 - vb / 2} ${72 - vb / 2} ${vb} ${vb}"><rect x="-50" y="-100" width="400" height="400" fill="${bg}"/>${head}</svg>`); await p.screenshot({ path: `${out}/icon-${n}.png` }) }));
await b.close();
