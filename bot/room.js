/* Do‘st bilan jonli o‘yin. Bitta taklif = bitta xona, ikki kishi.
   Ikkalasi ulanishi bilan o‘yin o‘zi boshlanadi. Server har otishni o‘yin dvijogining o‘zida (engine.js) hisoblaydi,
   shuning uchun navbat, vaqt va g‘olibni telefon emas, server belgilaydi.
   Telefon → server: hi, shot, cfg, again, bye. Server → telefon: room (to‘liq holat), shot, note, full.
   Tarmoq WebSocket’ni to‘ssa, telefon shu manzilga har soniyada oddiy so‘rov yuboradi (poll) va to‘liq holatni oladi. */
import E from '../engine.js';
import { find, tg, user } from './tg.js';

const TURN = 40e3, SHOW = 7e3, COUNT = 4e3, DAY = 864e5; /* bitta otish vaqti, oldingi otish ko‘rinishi, 3-2-1 sanoq */
const SAY = {
  uz: { in: n => `${n} o‘yinga kirdi va sizni kutyapti!`, go: 'O‘yinga kirish', who: 'Do‘stingiz' },
  ru: { in: n => `${n} уже в игре и ждёт вас!`, go: 'Войти в игру', who: 'Друг' },
  en: { in: n => `${n} is in the game, waiting for you!`, go: 'Join the game', who: 'Your friend' },
};
const text = (s, n) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e]/g, '').trim().slice(0, n) : '');

export class Room {
  constructor(ctx, env) {
    this.c = ctx; this.env = { ...env, BOT_TOKEN: find(env) }; this.g = null; this.seen = [0, 0]; this.turn = +env.TURN_MS || TURN;
    ctx.setWebSocketAutoResponse?.(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.r = (await ctx.storage.get('r')) || null; });
  }
  async fetch(req) {
    if (req.method === 'POST') { const q = await req.json().catch(() => null); return Response.json(q && typeof q === 'object' ? await this.poll(q, new URL(req.url).searchParams.get('c')) : { t: 'full' }); }
    if (this.c.getWebSockets().length > 12) return new Response(null, { status: 429 });
    const { 0: a, 1: b } = new WebSocketPair(); this.code = new URL(req.url).searchParams.get('c');
    this.c.acceptWebSocket(b); b.serializeAttachment({ side: -1, code: this.code });
    return new Response(null, { status: 101, webSocket: a });
  }
  /* ---------- yordamchilar ---------- */
  side(ws) { return ws.deserializeAttachment()?.side ?? -1; }
  socks(i) { return this.c.getWebSockets().filter(w => this.side(w) === i && w.readyState === 1); }
  on(i) { return this.socks(i).length > 0 || Date.now() - this.seen[i] < 8e3; }
  send(ws, m) { try { ws.send(JSON.stringify(m)); } catch {} }
  cast(m, not) { for (const w of this.c.getWebSockets()) if (w !== not && this.side(w) >= 0) this.send(w, m); }
  state(i) {
    const r = this.r, on = [this.on(0), this.on(1)], g = r.g;
    return { t: 'room', me: i, mode: r.mode, map: r.map, p: r.p.map((p, k) => p && { n: p.n, s: p.s, x: p.x, on: on[k] }), again: r.again, cd: g && !g.log.length && Date.now() < g.at + COUNT ? 1 : 0,
      g: g && { id: g.id, seed: g.seed, first: g.first, mode: g.mode, map: g.map, log: g.log, ms: r.dl ? Math.max(0, r.dl - Date.now()) : 0 } };
  }
  all() { for (const w of this.c.getWebSockets()) { const i = this.side(w); if (i >= 0) this.send(w, this.state(i)); } }
  async save(dl) {
    if (dl !== undefined) this.r.dl = dl;
    this.r.last = Date.now(); await this.c.storage.put('r', this.r);
    await this.c.storage.setAlarm(this.r.dl ? this.r.dl + 1500 : this.r.last + DAY);
  }
  /* o‘yin holati: xotiradan ketgan bo‘lsa, otishlardan qayta yig‘iladi */
  game() {
    const g = this.r.g; if (!g) return null;
    if (this.g?.id !== g.id) { let s = E.newGame(g.mode, 'net', g.seed, g.first, g.map); for (const x of g.log) s = this.play(s, x); this.g = { id: g.id, s }; }
    return this.g.s;
  }
  play(s, x) {
    /* '!0', '!1' = shu tomon chiqib ketdi, '-' = vaqti tugadi, qolgani otish */
    if (x[0] === '!') return { ...s, over: true, win: 1 - +x[1] };
    if (x === '-') { const k = E.copy(s); k.n++; E.pass(k, {}); return k; }
    return E.dry(s, E.dec(x))[0];
  }
  async put(x, not) {
    const r = this.r, s = this.play(this.game(), x); this.g.s = s; r.g.log.push(x); r.again = [0, 0];
    this.cast({ t: 'shot', g: r.g.id, i: r.g.log.length - 1, s: x, ms: s.over ? 0 : this.turn + SHOW }, not);
    await this.save(s.over ? 0 : Date.now() + this.turn + SHOW);
  }
  async begin() {
    const r = this.r, first = r.g ? 1 - r.g.first : 0;
    r.g = { id: Date.now() % 1e10, seed: 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 899999), first, mode: r.mode, map: r.map, at: Date.now(), log: [] };
    r.again = [0, 0]; r.miss = [0, 0]; await this.save(Date.now() + COUNT + this.turn); this.all();
  }
  /* ---------- xabarlar ---------- */
  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 6000) return ws.close(1009);
    let q; try { q = JSON.parse(raw); } catch { return; } if (!q || typeof q !== 'object') return;
    if (q.t === 'hi') return this.hi(ws, q);
    const i = this.side(ws); if (i < 0 || !this.r) return;
    if (q.t === 'bye') { ws.serializeAttachment({ side: -1 }); ws.close(1000); }
    if (await this.act(i, q, ws) === false) this.send(ws, this.state(i));
  }
  /* o‘yinchining bitta harakati. false = qabul qilinmadi, telefonga to‘g‘ri holat qaytariladi */
  async act(i, q, ws) {
    const r = this.r, idle = !r.g || this.game().over;
    if (q.t === 'shot') {
      const s = this.game(), x = String(q.s || '');
      if (!r.g || q.g !== r.g.id || s.over || q.i !== r.g.log.length || s.cur !== i || !/^[0-9a-z]{7}$/.test(x) || !E.dec(x)) return false;
      r.miss[i] = 0; return this.put(x, ws);
    }
    if (q.t === 'cfg' && i === 0 && idle) { if (/^[dco]$/.test(q.mode)) r.mode = q.mode; if (/^[hmbt]$/.test(q.map)) r.map = q.map; await this.save(); return this.all(); }
    if (q.t === 'again' && r.g && idle) { r.again[i] = 1; if (r.again[0] && r.again[1] && this.on(1 - i)) return this.begin(); await this.save(); return this.all(); }
    if (q.t === 'bye') { this.seen[i] = 0; if (!idle && !this.on(i)) await this.put('!' + i); return this.all(); }
  }
  /* kim kirgani: Telegramdagi odam imzo bo‘yicha, saytdagi esa o‘z kaliti bo‘yicha taniladi. -1 = joy yo‘q */
  async join(q, code) {
    const u = q.d && this.env.BOT_TOKEN ? await user(this.env, String(q.d)) : null, k = u ? 't' + u.id : 'k' + text(q.k, 24); if (k.length < 9 && !u) return -1;
    const me = { k, n: text(q.n, 14), s: Number.isInteger(q.s) && q.s >= 0 && q.s < 100 ? q.s : 0, x: /^[a-z.-]{0,40}$/.test(q.x) ? q.x : '', l: SAY[q.l] ? q.l : 'uz', uid: u?.id || 0 };
    if (!this.r) this.r = { mode: /^[dco]$/.test(q.mode) ? q.mode : 'd', map: /^[hmbt]$/.test(q.map) ? q.map : 'h', p: [me, null], g: null, again: [0, 0], miss: [0, 0], note: [0, 0], dl: 0, code };
    const r = this.r; let i = r.p.findIndex(p => p && p.k === k);
    if (i < 0) { i = r.p[0] ? 1 : 0; if (r.p[i]) return -1; }
    r.p[i] = me; return i;
  }
  /* kirgandan keyin: ikkalasi shu yerda bo‘lsa o‘yin boshlanadi, do‘sti yo‘q bo‘lsa bot uni chaqiradi. Qaytaradi: xabar ketdimi */
  async enter(i, open) {
    const r = this.r, o = r.p[1 - i], there = this.on(1 - i), done = !!r.g && this.game().over;
    if (open && done) r.again[i] = 1; /* tugagan o‘yin havolasini qayta ochdi: yana o‘ynamoqchi */
    if (o && there && (!r.g || done && r.again[0] && r.again[1])) { await this.begin(); return null; }
    await this.save(); this.all(); if (!o || there || r.g && !done) return null;
    if (!o.uid || !this.env.BOT_TOKEN) return false; if (Date.now() - r.note[1 - i] < 6e4) return true;
    const me = r.p[i], l = SAY[o.l], a = await tg(this.env, 'sendMessage', { chat_id: o.uid, text: l.in(me.n || l.who), reply_markup: { inline_keyboard: [[{ text: '▶️ ' + l.go, url: `${this.env.APP}?startapp=r${r.mode}-${r.code}` }]] } }).catch(() => ({}));
    if (a.ok) { r.note[1 - i] = Date.now(); await this.save(); } return !!a.ok;
  }
  async hi(ws, q) {
    const code = ws.deserializeAttachment()?.code, i = await this.join(q, code); if (i < 0) { this.send(ws, { t: 'full' }); return ws.close(1000); }
    for (const w of this.socks(i)) if (w !== ws) { this.send(w, { t: 'dup' }); w.serializeAttachment({ side: -1 }); w.close(1000); }
    ws.serializeAttachment({ side: i, code }); const ok = await this.enter(i, q.open); if (ok !== null) this.send(ws, { t: 'note', ok });
  }
  async poll(q, code) {
    const i = await this.join(q, code); if (i < 0) return { t: 'full' };
    const back = Date.now() - this.seen[i] > 8e3; this.seen[i] = Date.now(); let note = null;
    if (q.open || back) note = await this.enter(i, q.open);
    for (const m of Array.isArray(q.m) ? q.m.slice(0, 12) : []) if (m && typeof m === 'object') await this.act(i, m);
    return { ...this.state(i), note };
  }
  webSocketClose(ws) { this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }
  gone(ws) { const i = this.side(ws); ws.serializeAttachment({ side: -1 }); if (i >= 0 && this.r && !this.socks(i).length) this.all(); }
  async alarm() {
    const r = this.r; if (!r) return;
    if (r.dl && Date.now() >= r.dl) { const s = this.game(), i = s.cur; if (s.over) return this.save(0); r.miss[i]++; return this.put(r.miss[i] > 1 ? '!' + i : '-'); /* ikki marta javob bermagan yutqazadi */ }
    if (!r.dl && Date.now() - r.last >= DAY - 1e3 && !this.c.getWebSockets().length) { this.r = this.g = null; return this.c.storage.deleteAll(); }
    await this.save();
  }
}
