/* Egasining dashboardi uchun hisob-kitob. O‘yinchining ismi va Telegram raqami saqlanmaydi: o‘rniga qaytarib
   bo‘lmaydigan shifrlangan belgi (u) turadi. Faqat xaridlarda ism qoladi, uni Telegram to‘lov bilan beradi. Kunlar Toshkent vaqti bilan. Panel sahifasi: ../panel.html, ochilishi: botda /panel */
import G from '../goods.js';
import { hex, hmac, tg, user } from './tg.js';

const DAY = 864e5, TZ = 18e6, dayOf = t => Math.floor((t + TZ) / DAY), hourOf = t => Math.floor(((t + TZ) % DAY) / 36e5);
/* o‘yindan keladigan hodisalar. STEP dagilar bo‘yicha nechta odam qilgani ham sanaladi */
const NAMES = new Set(['open', 'play', 'win', 'shop', 'see', 'try', 'buy', 'gift', 'share', 'friend', 'claimed', 'group', 'video', 'ad']), STEP = new Set(['open', 'play', 'shop', 'see', 'try', 'buy', 'friend', 'paid']);

export class Stats {
  constructor(ctx, env) {
    this.q = ctx.storage.sql; this.kv = ctx.storage; this.test = env.TEST === '1';
    this.q.exec(`CREATE TABLE IF NOT EXISTS act(day INTEGER, k TEXT, u TEXT, PRIMARY KEY(day, k, u)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS ev(day INTEGER, k TEXT, v TEXT, n INTEGER, PRIMARY KEY(day, k, v)) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS usr(u TEXT PRIMARY KEY, first INTEGER, last INTEGER, lang TEXT, src TEXT) WITHOUT ROWID;
      CREATE TABLE IF NOT EXISTS sale(charge TEXT PRIMARY KEY, at INTEGER, day INTEGER, id TEXT, stars INTEGER, gift INTEGER, back INTEGER, name TEXT) WITHOUT ROWID;
      CREATE INDEX IF NOT EXISTS usr_first ON usr(first);`);
  }
  async fetch(req) {
    const q = await req.json(), now = this.test && q.now || Date.now();
    if (q.op === 'add') return Response.json(this.add(q, now));
    if (q.op === 'sale') { for (const x of q.list) this.sale(x); return Response.json({}); }
    if (q.op === 'back') { this.q.exec('UPDATE sale SET back = 1 WHERE charge = ?', q.charge); return Response.json({}); }
    if (q.op === 'owner') { if (q.id) await this.kv.put('owner', { id: q.id, at: now }); return Response.json((await this.kv.get('owner')) || {}); }
    if (q.op === 'view') return Response.json(this.view(Math.min(90, Math.max(1, q.days | 0)), now));
    return Response.json({}, { status: 400 });
  }
  up(day, k, v = '', n = 1) { this.q.exec('INSERT INTO ev(day, k, v, n) VALUES(?, ?, ?, ?) ON CONFLICT(day, k, v) DO UPDATE SET n = n + excluded.n', day, k, v, n); }
  add({ u, l, src, e }, now) {
    const d = dayOf(now);
    if (u) this.q.exec('INSERT INTO usr(u, first, last, lang, src) VALUES(?, ?, ?, ?, ?) ON CONFLICT(u) DO UPDATE SET last = excluded.last, lang = excluded.lang', u, d, now, l || 'uz', src || 'bot');
    for (const [k, v] of e) { this.up(d, k, v || ''); if (k === 'play') this.up(d, 'h', String(hourOf(now))); if (u && STEP.has(k)) this.q.exec('INSERT OR IGNORE INTO act(day, k, u) VALUES(?, ?, ?)', d, k, u); }
    return {};
  }
  sale(x) {
    const had = this.q.exec('SELECT 1 FROM sale WHERE charge = ?', x.charge).toArray().length, d = dayOf(x.at);
    this.q.exec('INSERT INTO sale(charge, at, day, id, stars, gift, back, name) VALUES(?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(charge) DO UPDATE SET back = MAX(back, excluded.back)', x.charge, x.at, d, x.id, x.stars, x.gift ? 1 : 0, x.back ? 1 : 0, x.name || '');
    if (!had && x.u) this.q.exec('INSERT OR IGNORE INTO act(day, k, u) VALUES(?, ?, ?)', d, 'paid', x.u);
  }
  one(sql, ...a) { return Object.values(this.q.exec(sql, ...a).toArray()[0] || {})[0] || 0; }
  view(N, now) {
    const D = dayOf(now), a = D - N + 1, p = a - N, q = this.q, all = (s, ...x) => q.exec(s, ...x).toArray();
    const ppl = (k, x, y) => this.one('SELECT COUNT(DISTINCT u) FROM act WHERE k = ? AND day BETWEEN ? AND ?', k, x, y), cnt = (k, x, y) => this.one('SELECT SUM(n) FROM ev WHERE k = ? AND day BETWEEN ? AND ?', k, x, y);
    const nu = (x, y) => this.one('SELECT COUNT(*) FROM usr WHERE first BETWEEN ? AND ?', x, y), stars = (x, y) => this.one('SELECT SUM(stars) FROM sale WHERE back = 0 AND day BETWEEN ? AND ?', x, y), buys = (x, y) => this.one('SELECT COUNT(*) FROM sale WHERE back = 0 AND day BETWEEN ? AND ?', x, y);
    const sum = (x, y) => ({ ppl: ppl('open', x, y), nu: nu(x, y), play: cnt('play', x, y), stars: stars(x, y), buys: buys(x, y) });
    const day = Array.from({ length: N }, (_, i) => ({ d: a + i, ppl: 0, nu: 0, play: 0, stars: 0 })), put = (rows, k) => { for (const r of rows) if (day[r.day - a]) day[r.day - a][k] = r.n; };
    put(all("SELECT day, COUNT(*) n FROM act WHERE k = 'open' AND day >= ? GROUP BY day", a), 'ppl'); put(all('SELECT first day, COUNT(*) n FROM usr WHERE first >= ? GROUP BY first', a), 'nu');
    put(all("SELECT day, SUM(n) n FROM ev WHERE k = 'play' AND day >= ? GROUP BY day", a), 'play'); put(all('SELECT day, SUM(stars) n FROM sale WHERE back = 0 AND day >= ? GROUP BY day', a), 'stars');
    const by = k => Object.fromEntries(all('SELECT v, SUM(n) n FROM ev WHERE k = ? AND day >= ? GROUP BY v', k, a).map(r => [r.v, r.n]));
    const ret = n => { const r = all(`SELECT COUNT(*) den, SUM(EXISTS(SELECT 1 FROM act WHERE day = usr.first + ${n} AND k = 'open' AND u = usr.u)) num FROM usr WHERE first BETWEEN ? AND ?`, a - n, D - n)[0]; return [r.num || 0, r.den || 0]; };
    const see = by('see'), tr = by('try'), it = {}; for (const [k, o] of [['see', see], ['try', tr]]) for (const id in o) (it[id] ||= {})[k] = o[id];
    for (const r of all('SELECT id, COUNT(*) n, SUM(stars) s FROM sale WHERE back = 0 AND day >= ? GROUP BY id', a)) Object.assign(it[r.id] ||= {}, { sold: r.n, stars: r.s });
    return {
      now, today: D, days: N, since: this.one("SELECT MIN(day) FROM act WHERE k = 'open'") || D, cur: sum(a, D), prev: sum(p, a - 1), day,
      live: { on: this.one('SELECT COUNT(*) FROM usr WHERE last > ?', now - 3e5), ...sum(D, D) }, total: { ppl: this.one('SELECT COUNT(*) FROM usr'), stars: this.one('SELECT SUM(stars) FROM sale WHERE back = 0') },
      ret: { d1: ret(1), d7: ret(7) }, room: { open: cnt('m.open', a, D), start: cnt('m.start', a, D), end: cnt('m.end', a, D), tech: cnt('m.tech', a, D) }, party: { open: cnt('g.open', a, D), start: cnt('g.start', a, D), end: cnt('g.end', a, D), ppl: cnt('g.ppl', a, D) }, online: { find: cnt('o.find', a, D), start: cnt('o.start', a, D), end: cnt('o.end', a, D), tech: cnt('o.tech', a, D), bot: cnt('o.bot', a, D) },
      shop: { shop: ppl('shop', a, D), see: ppl('see', a, D), try: ppl('try', a, D), buy: ppl('buy', a, D), paid: ppl('paid', a, D) }, items: Object.entries(it).map(([id, x]) => ({ id, name: G.itemOf(id)?.n[0] || id, see: 0, try: 0, sold: 0, stars: 0, ...x })),
      ads: { video: cnt('video', a, D), ekran: cnt('ad', a, D) }, play: by('play'), hour: by('h'), lang: Object.fromEntries(all("SELECT lang v, COUNT(*) n FROM usr WHERE u IN (SELECT u FROM act WHERE k = 'open' AND day >= ?) GROUP BY lang", a).map(r => [r.v, r.n])), src: Object.fromEntries(all('SELECT src v, COUNT(*) n FROM usr WHERE first >= ? GROUP BY src', a).map(r => [r.v, r.n])),
      last: all('SELECT at, id, stars, gift, back, name FROM sale ORDER BY at DESC LIMIT 15').map(r => ({ ...r, item: G.itemOf(r.id)?.n[0] || r.id })), refunds: this.one('SELECT COUNT(*) FROM sale WHERE back = 1 AND day BETWEEN ? AND ?', a, D),
    };
  }
}
const cell = async (env, q) => { if (!env.STATS) return {}; const r = await env.STATS.get(env.STATS.idFromName('all')).fetch('https://stats/', { method: 'POST', body: JSON.stringify(q) }); return r.ok ? r.json() : {}; };
/* hisob xatosi o‘yin yoki to‘lovga xalaqit bermasin */
export const count = (env, ...e) => cell(env, { op: 'add', e }).catch(x => console.log('stats', String(x)));
const mask = async (env, s) => hex(await hmac(env.BOT_TOKEN || 'x', 'odam:' + s)).slice(0, 16);
export const sold = async (env, uid, x) => cell(env, { op: 'sale', list: [{ ...x, u: await mask(env, 't' + uid) }] }).catch(e => console.log('stats', String(e)));
export const undone = (env, charge) => cell(env, { op: 'back', charge }).catch(e => console.log('stats', String(e)));

/* o‘yindan: { d: Telegram imzosi yoki k: saytdagi kalit, l: til, s: qayerdan, e: [[hodisa, tafsilot]] } */
export async function events(req, env) {
  const text = await req.text(); if (text.length > 9000) return false; let q; try { q = JSON.parse(text); } catch { return false; }
  if (!q || !Array.isArray(q.e)) return false; const e = q.e.slice(0, 60).filter(x => Array.isArray(x) && NAMES.has(x[0])).map(([k, v]) => [k, /^[a-z0-9.-]{1,24}$/.test(v) ? v : '']); if (!e.length) return false;
  const u = q.d ? await user(env, String(q.d)) : null, id = u ? 't' + u.id : /^[a-z0-9]{10,24}$/.test(q.k) ? 'k' + q.k : ''; if (!id) return false;
  await cell(env, { op: 'add', u: await mask(env, id), l: ['uz', 'ru', 'en'].includes(q.l) ? q.l : 'uz', src: u ? (/^(dost|sovga|chaqiriq|dokon|guruh)$/.test(q.s) ? q.s : 'bot') : 'sayt', e, now: q.now }); return true;
}
/* Egasi: yordam guruhini ochgan odam (SUPPORT). Telegramning o‘zidan so‘raladi va bir kun eslab qolinadi.
   Xohlasangiz, Cloudflare’da OWNER o‘zgaruvchisiga Telegram raqamini yozsa ham bo‘ladi */
export async function isOwner(env, uid) {
  if (String(env.OWNER || '').split(/[,\s]+/).includes(String(uid))) return true;
  const o = await cell(env, { op: 'owner' }).catch(() => ({})); if (o.id === uid && Date.now() - o.at < DAY) return true;
  if (!/^@\w{5,32}$/.test(env.SUPPORT || '')) return false;
  const r = await tg(env, 'getChatMember', { chat_id: env.SUPPORT, user_id: uid }); if (!r.ok) return null; /* bot guruhda emas */
  if (r.result?.status !== 'creator') return false; await cell(env, { op: 'owner', id: uid }).catch(() => {}); return true;
}
/* Telegramdagi to‘lovlar tarixi: hisob boshlanishidan oldingi va o‘tkazib yuborilgan xaridlarni qo‘shadi */
async function sync(env) {
  const r = await tg(env, 'getStarTransactions', { limit: 100 }); if (!r.ok) return; const m = {};
  for (const t of r.result?.transactions || []) { const p = /^([sg])[12]\.([a-z-]{3,14})\./.exec(t.source?.invoice_payload || ''); if (p) m[t.id] = { ...(m[t.id] || {}), charge: t.id, at: t.date * 1e3, id: p[2], stars: t.amount, gift: p[1] === 'g', name: String(t.source.user?.first_name || '').slice(0, 20), uid: t.source.user?.id }; else if (t.receiver?.type === 'user') m[t.id] = { ...(m[t.id] || {}), back: true }; }
  const list = []; for (const x of Object.values(m)) if (x.charge) list.push({ ...x, u: x.uid ? await mask(env, 't' + x.uid) : '' }); if (list.length) await cell(env, { op: 'sale', list });
}
export async function panel(req, env) {
  const text = await req.text(); if (text.length > 9000) return { error: 'size' }; let q; try { q = JSON.parse(text); } catch { return { error: 'json' }; }
  const u = await user(env, String(q?.d || '')); if (!u) return { error: 'auth' }; if (await isOwner(env, u.id) !== true) return { error: 'owner' };
  await sync(env).catch(e => console.log('stats', String(e))); const b = await tg(env, 'getMyStarBalance');
  return { ...(await cell(env, { op: 'view', days: q.days, now: q.now })), balance: b.ok ? b.result?.amount ?? null : null };
}
