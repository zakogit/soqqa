/* Guruh o‘yini: 2–8 kishi, hamma bir vaqtda. Har davrada hammaga aynan bir xil maydon beriladi va har kim o‘zinikida 4 tadan otadi,
   shuning uchun navbat kutilmaydi va kim birinchi boshlagani ahamiyatsiz. 3 davra, eng ko‘p ochko yiqqan yutadi.
   Har otishni server o‘yin dvijogida (engine.js) qayta hisoblaydi: ochkoni telefon aytmaydi.
   st: wait (yig‘ilish) → play (davra) → show (davra natijasi) → … → end (yakun) → yana wait.
   O‘yindan chiqib ketgan odam oxirigacha o‘ynaganlardan keyingi o‘ringa tushadi; bitta odam qolsa, o‘yin o‘sha zahoti tugaydi.
   Telefon → server: hi, shot, go, again, bye. Server → telefon: pt (to‘liq holat), full, dup. Ulanish room.js dagidek: WebSocket yoki oddiy so‘rov.
   Xona Telegram guruhidan ochilgan bo‘lsa (/soqqa), bot postda kim kirganini yozib boradi va oxirida natijani guruhga chiqaradi. */
import E from '../engine.js';
import { count } from './stats.js';
import { find, media, tg, user } from './tg.js';

const MAX = 8, SHOTS = 4, ROUNDS = 3, MAPS = ['h', 'm', 'b'], DAY = 864e5;
const LEN = 45e3, COUNT = 4e3, BREAK = 8e3, LOBBY = 30e3, AGAIN = 15e3, OFF = 8e3; /* davra, 3-2-1, oraliq, ikkinchi odam kirgandan keyingi kutish, qayta o‘yin, aloqa uzilsa kutish */
const SAY = {
  uz: { hint: 'Yangi o‘yin: /soqqa', call: 'Kim soqqa o‘ynaydi? Hamma bir vaqtda otadi, 2 kishidan 8 kishigacha.', in: 'Kirganlar', join: 'Kirish', on: 'O‘yin ketyapti', done: 'O‘yin tugadi', res: 'Soqqa natijasi', pts: n => `${n} ochko`, again: 'Yana o‘ynash', p: n => `O‘yinchi ${n}` },
  ru: { hint: 'Новая игра: /soqqa', call: 'Кто играет в Soqqa? Все бросают одновременно, от 2 до 8 человек.', in: 'Уже зашли', join: 'Войти', on: 'Игра идёт', done: 'Игра окончена', res: 'Результат Soqqa', pts: n => `очки: ${n}`, again: 'Играть ещё', p: n => `Игрок ${n}` },
  en: { hint: 'New game: /soqqa', call: 'Who’s up for Soqqa? Everyone shoots at once, 2 to 8 players.', in: 'Joined', join: 'Join', on: 'Game on', done: 'Game over', res: 'Soqqa results', pts: n => `${n} pts`, again: 'Play again', p: n => `Player ${n}` },
};
/* ism guruhdagi postga ham chiqadi, shuning uchun havola va @nom bo‘lib qoladigan belgilar olinadi */
const name = s => text(typeof s === 'string' ? s.replace(/[@/\\:.#]+/g, ' ').replace(/\s+/g, ' ') : '', 14);
const text = (s, n) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e]/g, '').trim().slice(0, n) : ''), sum = l => l.reduce((a, b) => a + (b || 0), 0), rnd = () => crypto.getRandomValues(new Uint32Array(1))[0];
/* guruhdagi post uchun matn va tugma (worker.js ham ishlatadi) */
export const callText = (l, hint) => SAY[l].call + (hint ? '\n\n' + SAY[l].hint : '');
export const joinKb = (env, l, mode, code, again) => ({ inline_keyboard: [[{ text: '▶️ ' + SAY[l][again ? 'again' : 'join'], url: `${env.APP}?startapp=p${mode}-${code}${l === 'uz' ? '' : '_' + l}` }]] });

export class Party {
  constructor(ctx, env) {
    this.c = ctx; this.env = { ...env, BOT_TOKEN: find(env) }; this.seen = {}; this.g = {}; const k = +env.PT_FAST || 1; /* sinovda vaqtlar qisqaradi */
    this.T = { len: +env.PT_LEN || LEN, cnt: COUNT / k, brk: BREAK / k, lob: LOBBY / k, again: AGAIN / k, off: OFF / k };
    ctx.setWebSocketAutoResponse?.(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.r = (await ctx.storage.get('r')) || null; });
  }
  async fetch(req) {
    const url = new URL(req.url), code = url.searchParams.get('c');
    if (url.pathname === '/bind') return Response.json(await this.bind(await req.json(), code));
    if (url.pathname === '/result') return Response.json({ text: this.r && this.r.res ? this.result((await req.json()).l) : '', mode: this.r?.mode });
    if (req.method === 'POST') { const q = await req.json().catch(() => null); return Response.json(q && typeof q === 'object' ? await this.poll(q, code) : { t: 'full' }); }
    if (this.c.getWebSockets().length > 24) return new Response(null, { status: 429 });
    const { 0: a, 1: b } = new WebSocketPair(); this.c.acceptWebSocket(b); b.serializeAttachment({ id: 0, code });
    return new Response(null, { status: 101, webSocket: a });
  }
  /* ---------- kim shu yerda ---------- */
  id(ws) { return ws.deserializeAttachment()?.id || 0; }
  socks(id) { return this.c.getWebSockets().filter(w => this.id(w) === id && w.readyState === 1); }
  on(p) { return this.socks(p.id).length > 0 || Date.now() - (this.seen[p.id] || 0) < OFF; }
  here() { return this.r.p.filter(p => this.on(p)); }
  host() { return this.here()[0]?.id || 0; }
  /* davrada hali kutiladigan odam: otishlari tugamagan va aloqasi uzilganiga ko‘p bo‘lmagan */
  gone(p) { return !this.on(p) && Date.now() - (p.off || 0) >= this.T.off; }
  owes(p) { return p.in && !p.fin && !this.gone(p); }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch {} }
  state(id) {
    const r = this.r, now = Date.now(), me = r.p.find(p => p.id === id);
    return { t: 'pt', me: id, st: r.st, n: r.n, len: this.T.len, rd: r.rd, mode: r.mode, map: r.map, seed: r.seed, ms: r.dl ? Math.max(0, r.dl - now) : 0, cd: r.st === 'play' ? Math.max(0, r.at - now) : 0, host: this.host(), shots: SHOTS, rounds: ROUNDS, max: MAX, chat: r.chat ? 1 : 0,
      log: me?.in ? me.log : [], p: r.p.map(p => ({ id: p.id, n: p.n, s: p.s, x: p.x, on: this.on(p), out: r.st === 'end' ? !!p.out : this.gone(p), in: p.in, sc: p.sc, left: p.fin ? 0 : SHOTS - p.log.length, fin: p.fin })) };
  }
  all() { for (const w of this.c.getWebSockets()) { const i = this.id(w); if (i) this.send(w, this.state(i)); } }
  async save() { const r = this.r; r.last = Date.now(); await this.c.storage.put('r', r); await this.c.storage.setAlarm(Math.max(Date.now() + 40, this.next())); }
  next() {
    const r = this.r, now = Date.now(), l = []; if (r.dl) l.push(r.dl); if (r.dirty) l.push((r.capAt || 0) + 3e3);
    if (r.st === 'play' || r.st === 'show') for (const p of r.p) if (p.in && p.off && !this.on(p) && !this.gone(p)) l.push(p.off + this.T.off);
    if (r.st !== 'end' && Object.values(this.seen).some(t => now - t < OFF)) l.push(now + OFF + 500);
    return l.length ? Math.min(...l) : r.last + 7 * DAY;
  }
  /* ---------- o‘yin ---------- */
  game(p) {
    const r = this.r, k = `${r.n}.${r.rd}`, c = this.g[p.id]; if (c?.k === k && c.i === p.log.length) return c.s;
    let s = E.newGame(r.mode, 'solo', r.seed, 0, r.map); s.left = SHOTS; for (const x of p.log) s = E.dry(s, E.dec(x))[0]; this.g[p.id] = { k, i: p.log.length, s }; return s;
  }
  /* yig‘ilish: ikkinchi odam kirishi bilan vaqt ketadi, 8 kishi bo‘lsa darrov boshlanadi */
  sched(ms) { const r = this.r, c = this.here().length; if (r.st !== 'wait') return; if (c < 2) r.dl = 0; else { if (!r.dl) r.dl = Date.now() + (ms || this.T.lob); if (c >= MAX) r.dl = Math.min(r.dl, Date.now() + 3e3); } }
  async begin() {
    const r = this.r, l = this.here(); if (l.length < 2) { r.dl = 0; await this.save(); return this.all(); }
    r.p = l; r.n++; this.g = {}; for (const p of r.p) Object.assign(p, { in: true, out: false, sc: [], off: 0 }); r.res = null; r.maps = MAPS.map((_, i) => MAPS[(i + r.n - 1) % MAPS.length]);
    this.c.waitUntil(count(this.env, ['g.start'], ...l.map(() => ['g.ppl']))); this.cap(); await this.round(0, this.T.cnt);
  }
  async round(rd, wait) {
    const r = this.r; Object.assign(r, { st: 'play', rd, seed: 1 + rnd() % 899999, map: r.maps[rd], at: Date.now() + wait }); r.dl = r.at + this.T.len;
    for (const p of r.p) if (p.in) { p.log = []; p.fin = false; p.sc[rd] = 0; } await this.save(); this.all();
  }
  async close(end) {
    const r = this.r, last = end || r.rd + 1 >= ROUNDS; for (const p of r.p) if (p.in) p.fin = true;
    if (!last) { r.st = 'show'; r.dl = Date.now() + this.T.brk; await this.save(); return this.all(); }
    for (const p of r.p) p.out = this.gone(p); r.st = 'end'; r.dl = 0; r.endAt = Date.now(); r.res = this.table(); this.c.waitUntil(count(this.env, ['g.end'], ['play', r.mode + '.pt']));
    this.cap(); await this.save(); this.all(); await this.post();
  }
  table() { const l = this.r.p.filter(p => p.in).map(p => ({ n: p.n, id: p.id, t: sum(p.sc), o: +p.out })).sort((a, b) => a.o - b.o || b.t - a.t); return l.map(x => ({ ...x, r: 1 + l.findIndex(y => y.t === x.t && y.o === x.o) })); }
  /* vaqti kelgan ishni bajaradi */
  async tick() {
    const r = this.r, now = Date.now(); if (!r) return;
    if ((r.st === 'play' || r.st === 'show') && r.p.filter(p => p.in && !this.gone(p)).length < 2) return this.close(true);
    if (r.st === 'play' && !r.p.some(p => this.owes(p))) return this.close();
    if (r.dl && now >= r.dl - 20) { if (r.st === 'wait') return this.begin(); if (r.st === 'play') return this.close(); if (r.st === 'show') return this.round(r.rd + 1, 700); }
    return false;
  }
  async act(id, q) {
    const r = this.r, p = r.p.find(p => p.id === id); if (!p) return false;
    if (q.t === 'shot') {
      const x = String(q.s || ''); if (r.st !== 'play' || q.n !== r.n || q.rd !== r.rd || !p.in || p.fin || q.i !== p.log.length || Date.now() < r.at - 400 || !/^[0-9a-z]{7}$/.test(x) || !E.dec(x)) return false;
      const s = E.dry(this.game(p), E.dec(x))[0]; p.log.push(x); this.g[id] = { k: `${r.n}.${r.rd}`, i: p.log.length, s }; p.sc[r.rd] = s.sc[0]; p.fin = s.over;
      if (await this.tick() === false) { await this.save(); this.all(); } return true;
    }
    if (q.t === 'go' && r.st === 'wait' && id === this.host()) return this.begin();
    if (q.t === 'again' && r.st === 'end') { this.lobby(this.T.again); await this.save(); return this.all(); }
  }
  lobby(ms) { const r = this.r; r.st = 'wait'; r.dl = 0; r.p = this.here(); for (const p of r.p) Object.assign(p, { in: false, sc: [], log: [], fin: false }); this.sched(ms); }
  /* ---------- kirish va chiqish ---------- */
  async join(q, code) {
    const u = q.d && this.env.BOT_TOKEN ? await user(this.env, String(q.d)) : null, k = u ? 't' + u.id : 'k' + text(q.k, 24); if (k.length < 9 && !u) return 0;
    this.r ||= this.blank(q.mode, code);
    const r = this.r; let p = r.p.find(p => p.k === k);
    if (!p) { if (r.p.length >= MAX) { const i = r.p.findIndex(x => !this.on(x) && (!x.in || r.st === 'wait' || r.st === 'end')); if (i < 0) return 0; r.p.splice(i, 1); } p = { id: ++r.ids, k, in: false, sc: [], log: [], fin: false }; r.p.push(p); }
    Object.assign(p, { n: name(u?.first_name || q.n) || (SAY[q.l] || SAY.uz).p(p.id), s: Number.isInteger(q.s) && q.s >= 0 && q.s < 100 ? q.s : 0, x: /^[a-z.-]{0,40}$/.test(q.x) ? q.x : '', off: 0 }); return p.id;
  }
  blank(mode, code) { this.c.waitUntil(count(this.env, ['g.open'])); return { code, mode: /^[dco]$/.test(mode) ? mode : 'd', map: 'h', maps: MAPS, seed: 1, st: 'wait', n: 0, rd: 0, at: 0, dl: 0, ids: 0, p: [], res: null, chat: null, last: Date.now() }; }
  async enter(open) { const r = this.r; if (open && r.st === 'end' && Date.now() - (r.endAt || 0) > 2e4) this.lobby(); this.sched(); if (r.st === 'wait') this.cap(); await this.save(); this.all(); }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 6000) return ws.close(1009); let q; try { q = JSON.parse(raw); } catch { return; } if (!q || typeof q !== 'object') return;
    if (q.t === 'hi') {
      const code = ws.deserializeAttachment()?.code, id = await this.join(q, code); if (!id) { this.send(ws, { t: 'full' }); return ws.close(1000); }
      for (const w of this.socks(id)) if (w !== ws) { this.send(w, { t: 'dup' }); w.serializeAttachment({ id: 0 }); w.close(1000); }
      ws.serializeAttachment({ id, code }); delete this.seen[id]; return this.enter(q.open);
    }
    const id = this.id(ws); if (!id || !this.r) return; if (q.t === 'bye') { ws.serializeAttachment({ id: 0 }); ws.close(1000); return this.left(id, true); }
    if (await this.act(id, q) === false) this.send(ws, this.state(id));
  }
  async poll(q, code) {
    const id = await this.join(q, code); if (!id) return { t: 'full' }; const back = !this.seen[id] || Date.now() - this.seen[id] > OFF; this.seen[id] = Date.now();
    if (q.open || back) await this.enter(q.open); for (const m of Array.isArray(q.m) ? q.m.slice(0, 12) : []) if (m && typeof m === 'object') { if (m.t === 'bye') { delete this.seen[id]; await this.left(id, true); return { t: 'bye' }; } await this.act(id, m); }
    await this.tick(); return this.state(id);
  }
  webSocketClose(ws) { return this.shut(ws); }
  webSocketError(ws) { return this.shut(ws); }
  shut(ws) { const id = this.id(ws); ws.serializeAttachment({ id: 0 }); const p = this.r?.p.find(p => p.id === id); if (p && !this.on(p)) return this.left(id); }
  /* o‘zi chiqqan odam darrov ketgan hisoblanadi, aloqasi uzilgan esa 8 soniya kutiladi. Yig‘ilgan ochkosi o‘z kuchida qoladi */
  async left(id, bye) {
    const r = this.r, p = r.p.find(p => p.id === id); if (!p) return; p.off = bye ? 1 : Date.now();
    if (r.st === 'wait') { r.p = r.p.filter(x => x !== p); this.sched(); } if (await this.tick() === false) { await this.save(); this.all(); }
  }
  async alarm() {
    const r = this.r, now = Date.now(); if (!r) return; if (r.dirty && now - (r.capAt || 0) >= 2900) this.cap();
    if (await this.tick() !== false) return;
    if (now - r.last >= 7 * DAY - 1e3 && !this.c.getWebSockets().length) { this.r = null; return this.c.storage.deleteAll(); }
    if (r.st === 'wait') { const c = r.p.length; r.p = this.here(); this.sched(); if (r.p.length !== c) this.all(); } await this.save();
  }
  /* ---------- Telegram guruhi ---------- */
  async bind(q, code) { this.r ||= this.blank(q.mode, code); this.r.chat = { id: q.chat, mid: q.mid, l: SAY[q.l] ? q.l : 'uz', plain: q.plain ? 1 : 0, hint: q.hint ? 1 : 0 }; await this.save(); return {}; }
  caption() { const r = this.r, t = SAY[r.chat.l], l = (r.st === 'wait' ? this.here() : r.p.filter(p => p.in)).map(p => p.n).join(', '); return r.st === 'wait' ? t.call + (l ? `\n\n${t.in} (${this.here().length}/${MAX}): ${l}` : '') + (r.chat.hint ? '\n\n' + t.hint : '') : `${r.st === 'end' ? t.done : t.on}: ${l}` + (r.st === 'end' ? '\n\n' + t.hint : ''); }
  /* postdagi yozuv: 3 soniyada ko‘pi bilan bir marta yangilanadi */
  cap() {
    const r = this.r, now = Date.now(); if (!r.chat || !this.env.BOT_TOKEN) return; if (now - (r.capAt || 0) < 2900) { r.dirty = 1; return; }
    const c = this.caption(); r.dirty = 0; if (c === r.capS) return; r.capS = c; r.capAt = now; this.c.waitUntil(tg(this.env, r.chat.plain ? 'editMessageText' : 'editMessageCaption', { chat_id: r.chat.id, message_id: r.chat.mid, [r.chat.plain ? 'text' : 'caption']: c, reply_markup: joinKb(this.env, r.chat.l, r.mode, r.code) }).catch(() => {}));
  }
  result(l) { const t = SAY[SAY[l] ? l : 'uz'], M = ['🥇', '🥈', '🥉']; return `🏆 ${t.res}\n\n` + this.r.res.map(x => `${(!x.o && M[x.r - 1]) || x.r + '.'} ${x.n}: ${t.pts(x.t)}`).join('\n'); }
  async post() {
    const r = this.r; if (!r.chat || !this.env.BOT_TOKEN || r.res.length < 2) return; const l = r.chat.l;
    await media(this.env, 'gif', r.chat.id, this.env.SITE + 'ad/w.mp4', this.result(l), { reply_parameters: { message_id: r.chat.mid, allow_sending_without_reply: true }, reply_markup: joinKb(this.env, l, r.mode, r.code, true) }).catch(() => {});
  }
}
const call = (env, code, path, q) => env.PARTY.get(env.PARTY.idFromName('p' + code)).fetch(`https://party/${path}?c=${code}`, { method: 'POST', body: JSON.stringify(q) }).then(r => r.json());
export const bindParty = (env, code, q) => call(env, code, 'bind', q);
export const partyResult = (env, code, l) => call(env, code, 'result', { l });
