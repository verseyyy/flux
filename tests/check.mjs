// Run: npm i playwright && node tests/check.mjs [folder for screenshots]
// Opens the app on an iPhone-size dark screen with a pretend Google Sheet and walks through the main flows.
import { readFileSync, readdirSync, mkdirSync } from 'node:fs'; import { createServer } from 'node:http'; import { extname, join } from 'node:path'; import assert from 'node:assert/strict';
import { createRequire } from 'node:module'; import { state } from './demo-data.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const root = new URL('..', import.meta.url).pathname, shots = process.argv[2]; if (shots) mkdirSync(shots, { recursive: true });
const read = f => readFileSync(join(root, f), 'utf8');
// Same version everywhere
const v = read('js/core.js').match(/VERSION="(.*?)"/)[1]; assert(read('sw.js').includes(`'${v}'`));
const links = [...read('index.html').matchAll(/(?:css|js)\/[\w.]+\?v=([\d.]+)/g)]; assert.equal(links.length, 1 + readdirSync(join(root, 'js')).length); links.forEach(l => assert.equal(l[1], v));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/json' };
const srv = createServer((q, r) => { let p = new URL(q.url, 'http://x').pathname; if (p === '/') p = '/index.html'; try { r.setHeader('content-type', types[extname(p)] || 'text/plain'); r.end(readFileSync(join(root, p))) } catch { r.statusCode = 404; r.end() } }).listen(0);
const url = `http://localhost:${srv.address().port}/`, clone = o => JSON.parse(JSON.stringify(o)), T = n => new Date(Date.UTC(2026, 0, n)).toISOString();
const br = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
let done = 0; const ok = m => { done++; console.log('ok  ' + m) };
async function open(sheet, store, opt = {}) {
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: 'dark', hasTouch: true, serviceWorkers: 'block', ...opt }), p = await ctx.newPage(); p.errs = [];
  p.on('pageerror', e => p.errs.push(e.message)); p.calls = [];
  await p.route('https://script.google.com/**', async r => { const b = JSON.parse(r.request().postData()); p.calls.push(b.action); if (sheet.down) return r.abort();
    if (b.action === 'push') { sheet.state = b.state; sheet.updated = T(++sheet.n) }
    await new Promise(z => setTimeout(z, sheet.slow || 0));
    r.fulfill({ json: { ok: true, updated: sheet.updated, state: b.action === 'pull' ? sheet.state : undefined, stocks: { VOO: 650, AAPL: 250 }, crypto: { BTC: 70000, ...(sheet.usd ? { USDILS: sheet.usd } : {}) } } }) });
  await p.route('https://fonts.g*/**', r => { const f = process.env.FONTS; if (!f) return r.abort(); const u = r.request().url(); r.fulfill(u.includes('css2') ? { path: join(f, 'r.css'), contentType: 'text/css' } : { path: join(f, u.split('/').pop()), headers: { 'access-control-allow-origin': '*' } }) });
  await p.addInitScript(s => { if (!localStorage.seeded) { localStorage.seeded = 1; for (const k in s) if (k !== 'app') localStorage.setItem(k, JSON.stringify(s[k])) } }, store); await p.goto(url); p.ctx = ctx; return p }
const sheet = () => ({ state: clone(state), updated: T(5), n: 5 }), link = { url: 'https://script.google.com/macros/s/x/exec', token: 't', auto: 1 };
const local = { ...clone(state), flux_sync: { ...link, last: T(5) }, flux_dirty: 0 };
const idle = p => p.waitForFunction(() => !busy), msg = p => p.locator('#toast.on').innerText(), shot = async (p, n, full) => { if (shots) { await p.waitForTimeout(900); await p.screenshot({ path: join(shots, n + '.png'), fullPage: !!full }) } };

const jobs = [];
jobs.push(async () => { const s = sheet(), p = await open(s, { flux_sync: link }); await idle(p);
  assert.equal(await p.evaluate(() => DATA.accounts.length), 4); assert.equal(await p.evaluate(() => px.VOO.p), 650); assert.equal(await p.evaluate(() => dirty), 0); assert(!s.n || s.n === 5);
  assert.match(await p.locator('#stat').innerText(), /^Updated/); ok('an empty device loads data and prices on open, and does not write to the sheet'); await shot(p, '01-home'); await shot(p, '01-home-full', 1); assert.deepEqual(p.errs, []); await p.ctx.close() });
jobs.push(async () => { const s = sheet(); s.state.flux_tx = [{ id: 'NEW-9', date: '2026-01-02', type: 'expense', amt: 5, cat: 'Food', desc: 'From other device', acc: 'ACC-003' }]; s.updated = T(6); const p = await open(s, local); await idle(p);
  assert.equal(await p.evaluate(() => extra.length), 1); ok('newer sheet data loads by itself when this device has nothing unsaved'); await p.ctx.close() });
jobs.push(async () => { const s = { ...sheet(), usd: 3.299355 }, p = await open(s, local); await idle(p);
  assert.deepEqual(await p.evaluate(() => [R, fx().date === TODAY(), dirty, DATA.fx.rate]), [3.2994, true, 0, 3.5]); assert.equal(s.n, 5);
  const [a, b] = await p.evaluate(() => { const n = netWorth(); R = 3.5; const o = netWorth(); R = 3.2994; return [n, o] }); assert(a !== b);
  await p.evaluate(() => go('settings')); assert.match(await p.locator('#app').textContent(), /USD\/ILS 3\.2994/);
  s.down = 1; await p.reload(); await idle(p); assert.equal(await p.evaluate(() => R), 3.2994); s.down = 0;
  s.updated = T(6); s.state.flux_px = {}; s.usd = 0; await p.evaluate(() => refresh()); await idle(p); assert.equal(await p.evaluate(() => R), 3.5); s.usd = 999; await p.evaluate(() => refresh()); await idle(p); assert.equal(await p.evaluate(() => R), 3.5);
  ok('the dollar rate updates from the sheet, stays after a restart, and never counts as a change'); assert.deepEqual(p.errs, []); await p.ctx.close() });
for (const d of [1, undefined]) jobs.push(async () => { const s = sheet(); s.updated = T(6); s.state.flux_wish = []; const l = clone(local); if (d) l.flux_dirty = 1; else delete l.flux_dirty; const p = await open(s, l); await idle(p);
  assert.equal(await p.evaluate(() => wish.length), 1); assert.equal(s.n, 5); assert.match(await msg(p), /newer copy/); if (d) await shot(p, '09-choice');
  await p.click('#toast .btn'); if (d) await shot(p, '10-choice-popup'); await p.click(d ? '#kD' : '#kS'); await p.waitForFunction(() => dirty === 0);
  assert.equal(await p.evaluate(() => wish.length), d ? 1 : 0); assert.equal(s.state.flux_wish.length, d ? 1 : 0); ok(`both changed (${d ? 'known' : 'first run after the update'}): nothing is replaced until a choice is made`); assert.deepEqual(p.errs, []); await p.ctx.close() });
jobs.push(async () => { const s = sheet(), l = clone(local); l.flux_dirty = 1; const p = await open(s, l); await idle(p); assert.equal(s.n, 6); ok('changes that were not saved last time are saved on the next open'); await p.ctx.close() });
jobs.push(async () => { const s = sheet(); s.updated = T(6); s.slow = 500; s.state.flux_tx = [{ id: 'NEW-8', date: '2026-01-02', type: 'expense', amt: 7, cat: 'Food', desc: 'Other', acc: 'ACC-003' }]; const p = await open(s, local);
  await p.click('#add'); await p.click('#k0'); await p.fill('#am', '12'); await idle(p); await p.click('#sv'); assert.equal(await p.evaluate(() => extra.length), 2); ok('adding an expense while newer data loads keeps both'); await p.ctx.close() });
jobs.push(async () => { const s = sheet(); s.updated = T(6); s.slow = 400; s.state.flux_bud = { limit: 999, cats: {} }; const p = await open(s, local); await p.evaluate(() => budForm()); await p.waitForTimeout(1300);
  assert.equal(await p.evaluate(() => bud.limit), 1500); await p.click('#dlg .x'); await p.waitForFunction(() => bud.limit === 999); ok('new data waits until an open form is closed'); await p.ctx.close() });
jobs.push(async () => { const s = { ...sheet(), down: 1 }, p = await open(s, local); await idle(p); assert.equal(await p.locator('#stat').innerText(), 'Offline'); assert.equal(await p.locator('#toast.on').count(), 0); await p.click('#stat'); assert.match(await msg(p), /Could not reach the sheet/); await p.waitForTimeout(600);
  const b = await p.locator('#toast').boundingBox(); assert(b.height === 844 && b.width === 390, JSON.stringify(b)); ok('a problem message takes the whole screen; offline opens quietly'); await shot(p, '08-problem'); await p.click('#toast .x'); await p.waitForFunction(() => !document.querySelector('#toast.on')); await p.ctx.close() });
jobs.push(async () => { const s = sheet(), p = await open(s, local); await idle(p); await p.click('#add'); await shot(p, '02-add-menu'); await p.click('#k0');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'am'); assert.equal(await p.locator('#ac2').inputValue(), 'ACC-003'); assert.equal(await p.locator('#cts [aria-pressed=true]').innerText(), 'Food'); await shot(p, '03-expense');
  await p.click('#sv'); assert.match(await p.locator('.werr').innerText(), /amount/); await shot(p, '04-expense-problem');
  await p.fill('#ds', 'cof'); await p.click('#sg button'); assert.equal(await p.locator('#ds').inputValue(), 'Coffee'); assert.equal(await p.locator('#am').inputValue(), '18'); assert.equal(await p.locator('#cts [aria-pressed=true]').innerText(), 'Eating out'); await shot(p, '05-expense-filled');
  await p.click('#sv'); assert.match(await msg(p), /Expense saved/); { const b = await p.locator('#toast').boundingBox(); assert(b.height < 190 && b.x >= 0 && b.x + b.width <= 390) } await p.evaluate(() => go('activity')); await p.waitForTimeout(500); await shot(p, '06-saved'); await p.waitForFunction(() => dirty === 0, null, { timeout: 9000 }); assert.equal(s.state.flux_tx.length, 1); ok('expense: usual choices, suggestion, inline problem, save, and automatic save to the sheet');
  await p.click('#app [data-edit^=NEW]'); await p.fill('#am', '20'); await shot(p, '07-edit'); await p.click('#sv'); assert.equal(await p.evaluate(() => extra.length === 1 && extra[0].amt), 20); await p.click('#app [data-edit^=NEW]'); await p.click('#rmv'); await p.click('#dy'); assert.equal(await p.evaluate(() => all().filter(t => t.id.startsWith('NEW')).length), 0); ok('edit and delete from the popup');
  for (const g of ['accounts', 'activity', 'investments', 'budget', 'bills', 'orbi', 'wishlist', 'snapshot', 'trends', 'more', 'settings']) { await p.evaluate(g => go(g), g); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390, g + ' is too wide'); await p.evaluate(() => { const t = document.querySelector('#toast'); t.className = ''; t.hidePopover() }); await shot(p, '2-' + g, 1) }
  for (const i of ['stocks', 'crypto', 'watch']) { await p.evaluate(i => { inv = i; go('investments') }, i); await p.waitForTimeout(300); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 390); await shot(p, '3-' + i, 1) }
  { const m = await p.evaluate(() => { const m = month(); return { ...m, all: tsum(m.B) + tsum(m.N) } }); assert(Math.abs(m.all - m.e) < 0.01); assert(Math.abs(m.left - (1500 - m.e - m.plan)) < 0.01); assert(m.week <= Math.max(0, m.left) + 0.01) }
  await p.evaluate(() => go('budget')); for (const k of ['[data-flow=i]', '[data-flow=b]', '[data-cat=Food]']) { await p.click(k); await shot(p, '6-' + k.replace(/\W/g, '')); await p.click('#dlg .x') }
  await p.evaluate(() => go('home')); await p.click('.ohb'); for (const k of ['left', 'top', 'bills', 'last']) { await p.click(`[data-ask=${k}]`); const a = await p.locator('.bb').last().innerText(); assert(a.length > 10 && !/NaN|undefined|Infinity/.test(a), a); await shot(p, '8-ask-' + k) }
  await p.evaluate(() => { bud = { limit: 0, cats: {} }; go('home') }); await shot(p, '7-no-budget'); await p.evaluate(() => { DATA.tx = DATA.tx.filter(t => t.type !== 'income'); render() }); assert.match(await p.locator('.left').innerText(), /Set a monthly budget/); await shot(p, '7-no-budget-no-income'); await p.evaluate(() => { bud = { limit: 100, cats: {} }; render() }); assert.match(await p.locator('.left').innerText(), /Over for this month/); await shot(p, '7-over');
  await p.evaluate(() => go('budget')); await p.click('[data-futs]'); await shot(p, '4-bill'); await p.click('[data-pay]'); await p.click('#p1'); assert.equal(await p.evaluate(() => fut.length), 2);
  await p.evaluate(() => go('wishlist')); await p.click('[data-wsheet]'); await p.click('[data-wbuy]'); await p.click('#w0'); assert.equal(await p.evaluate(() => wish[0].st), 'purchased');
  await p.evaluate(() => wishForm()); await p.click('#wsv'); assert.match(await p.locator('.werr').innerText(), /item/); await p.click('#dlg .x');
  await p.evaluate(() => openAsset({})); await p.click('#as'); assert.match(await p.locator('.werr').innerText(), /ticker/i); await p.fill('#at', 'VOO'); await p.fill('#aq', '1'); await p.fill('#ap', '600'); await p.click('#as'); assert.equal(await p.evaluate(() => xa.length), 1);
  ok('every page fits the screen; bills, wishlist and trades work'); assert.deepEqual(p.errs, []); await p.ctx.close() });
jobs.push(async () => { const p = await open(sheet(), {}); await p.evaluate(() => go('settings')); await p.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true)); await p.setInputFiles('#rf', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(state)) }); await p.waitForFunction(() => DATA.accounts.length === 4); await p.evaluate(() => go('accounts')); assert.match(await p.locator('#app').innerText(), /Main bank/); ok('restore shows accounts without a reload'); assert.deepEqual(p.errs, []); await p.ctx.close() });
jobs.push(async () => { const p = await open(sheet(), { ...local, flux_theme: 'dark' }, { viewport: { width: 320, height: 640 } }); await idle(p); for (const g of ['home', 'budget', 'activity', 'investments', 'orbi', 'settings']) { await p.evaluate(g => go(g), g); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320, g) } await p.evaluate(() => go('home')); await shot(p, '5-small-dark'); ok('fits a small screen in dark mode'); await p.ctx.close() });
// Three scenarios at a time, each in its own browser profile
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await jobs.shift()() }));
await br.close(); srv.close(); console.log(done + ' checks passed');
