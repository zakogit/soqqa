/* Do‘st bilan jonli o‘yin. Bitta taklif = bitta xona, ikki kishi.
   Ikkalasi ulanishi bilan o‘yin o‘zi boshlanadi. Server har otishni o‘yin dvijogining o‘zida (engine.js) hisoblaydi,
   shuning uchun navbat, vaqt va g‘olibni telefon emas, server belgilaydi.
   Telefon → server: hi, shot, cfg, again, bye. Server → telefon: room (to‘liq holat), shot, note, full.
   Tarmoq WebSocket’ni to‘ssa, telefon shu manzilga har soniyada oddiy so‘rov yuboradi (poll) va to‘liq holatni oladi. */
import E from '../engine.js';
import { count } from './stats.js';
import { find, tg, user } from './tg.js';

const TURN = 40e3, SHOW = 7e3, COUNT = 4e3, DAY = 864e5; /* bitta otish vaqti, oldingi otish ko‘rinishi, 3-2-1 sanoq */
/* O‘yin tugamasdan chiqib ketgan odam: hisob qanday bo‘lmasin, GRACE ichida qaytmasa texnik mag‘lubiyat. 5 soniyadan keyin bot uni ogohlantiradi */
const GRACE = 30e3, WARN = 5e3;
const SAY = {
  uz: { in: n => `${n} o‘yinga kirdi va sizni kutyapti!`, go: 'O‘yinga kirish', who: 'Do‘stingiz', back: n => `O‘yin davom etyapti! ${n} soniya ichida qaytmasangiz, sizga texnik mag‘lubiyat yoziladi.`, ret: 'Qaytish' },
  ru: { in: n => `${n} уже в игре и ждёт вас!`, go: 'Войти в игру', who: 'Друг', back: n => `Игра ещё идёт! Вернитесь за ${n} секунд, иначе будет техническое поражение.`, ret: 'Вернуться' },
  en: { in: n => `${n} is in the game, waiting for you!`, go: 'Join the game', who: 'Your friend', back: n => `Your game is still on! Come back within ${n} seconds or you lose by forfeit.`, ret: 'Go back' },
};
const text = (s, n) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f\u200b-\u200f\u2028-\u202e]/g, '').trim().slice(0, n) : '');

export class Room {
  constructor(ctx, env) {
    this.c = ctx; this.env = { ...env, BOT_TOKEN: find(env) }; this.g = null; this.seen = [0, 0]; this.web = [false, false]; this.turn = +env.TURN_MS || TURN; this.grace = +env.GRACE_MS || GRACE;
    ctx.setWebSocketAutoResponse?.(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => { this.r = (await ctx.storage.get('r')) || null; if (this.r) this.r.away ||= [0, 0]; });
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
      g: g && { id: g.id, seed: g.seed, first: g.first, mode: g.mode, map: g.map, log: g.log, ms: r.dl ? Math.max(0, r.dl - Date.now()) : 0, aw: [0, 1].map(k => r.away[k] && this.owes(k) ? Math.max(1, r.away[k] + this.grace - Date.now()) : 0) } };
  }
  all() { for (const w of this.c.getWebSockets()) { const i = this.side(w); if (i >= 0) this.send(w, this.state(i)); } }
  async save(dl) {
    if (dl !== undefined) this.r.dl = dl;
    this.r.last = Date.now(); await this.c.storage.put('r', this.r);
    await this.c.storage.setAlarm(Math.max(Date.now() + 50, this.next()));
  }
  live() { const s = this.game(); return !!s && !s.over; }
  /* shu tomonning hali otishi kerakmi. Hamma otishini otib bo‘lgan odam ketsa, hisob o‘z kuchida qoladi */
  owes(i) {
    const s = this.game(); if (!s || s.over) return false; const end = s.tu < 2 * E.RULE.rounds ? 2 * E.RULE.rounds : s.tu - (s.tu & 1) + 2;
    for (let t = s.tu; t < end; t++) if (E.who({ tu: t, opp: 'net', first: s.first }) === i) return true; return false;
  }
  /* keyingi tekshiruv vaqti */
  next() {
    const r = this.r, l = []; if (!this.live()) return r.last + DAY;
    for (const i of [0, 1]) { if (r.away[i] && this.owes(i)) l.push(r.away[i] + this.grace, ...(r.warn?.[i] === r.g.id ? [] : [r.away[i] + WARN])); if (this.web[i]) l.push(Date.now() + 9e3); }
    if (r.dl && !r.away[this.game().cur]) l.push(r.dl + 1500); return l.length ? Math.min(...l) : r.last + DAY;
  }
  /* o‘yin holati: xotiradan ketgan bo‘lsa, otishlardan qayta yig‘iladi */
  game() {
    const g = this.r.g; if (!g) return null;
    if (this.g?.id !== g.id) { let s = E.newGame(g.mode, 'net', g.seed, g.first, g.map); for (const x of g.log) s = this.play(s, x); this.g = { id: g.id, s }; }
    return this.g.s;
  }
  play(s, x) {
    /* '!0', '!1' = shu tomon chiqib ketdi, '!0t' = javob bermay qo‘ydi, '-' = vaqti tugadi, qolgani otish */
    if (x[0] === '!') return { ...s, over: true, win: 1 - +x[1] };
    if (x === '-') { const k = E.copy(s); k.n++; E.pass(k, {}); return k; }
    return E.dry(s, E.dec(x))[0];
  }
  async put(x, not) {
    const r = this.r, had = [this.owes(0), this.owes(1)], s = this.play(this.game(), x); this.g.s = s; r.g.log.push(x); r.again = [0, 0]; if (s.over) this.c.waitUntil(count(this.env, [(r.z ? 'o.' : 'm.') + (x[0] === '!' ? 'tech' : 'end')], ['play', r.mode + (r.z ? '.onl' : '.net')]));
    for (const i of [0, 1]) if (r.away[i] && !had[i] && this.owes(i)) r.away[i] = Date.now(); /* qo‘shimcha davra boshlandi: muddat shu paytdan */
    this.cast({ t: 'shot', g: r.g.id, i: r.g.log.length - 1, s: x, ms: s.over ? 0 : this.turn + SHOW }, not);
    await this.save(s.over ? 0 : Date.now() + this.turn + SHOW); if (r.away[0] || r.away[1]) this.all();
  }
  async begin() {
    const r = this.r, first = r.g ? 1 - r.g.first : 0;
    r.g = { id: Date.now() % 1e10, seed: 1 + (crypto.getRandomValues(new Uint32Array(1))[0] % 899999), first, mode: r.mode, map: r.map, at: Date.now(), log: [] };
    r.again = [0, 0]; r.miss = [0, 0]; r.away = [0, 0]; this.c.waitUntil(count(this.env, [r.z ? 'o.start' : 'm.start'])); await this.save(Date.now() + COUNT + this.turn); this.all();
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
    if (!this.r && !q.z) this.c.waitUntil(count(this.env, ['m.open']));
    if (!this.r) this.r = { mode: /^[dco]$/.test(q.mode) ? q.mode : 'd', map: /^[hmbt]$/.test(q.map) ? q.map : 'h', p: [me, null], g: null, again: [0, 0], miss: [0, 0], note: [0, 0], away: [0, 0], dl: 0, code, z: q.z ? 1 : 0 }; /* z: onlayn topilgan begona raqib */
    const r = this.r; let i = r.p.findIndex(p => p && p.k === k);
    if (i < 0) { i = r.p[0] ? 1 : 0; if (r.p[i]) return -1; }
    r.p[i] = me; return i;
  }
  /* kirgandan keyin: ikkalasi shu yerda bo‘lsa o‘yin boshlanadi, do‘sti yo‘q bo‘lsa bot uni chaqiradi. Qaytaradi: xabar ketdimi */
  async enter(i, open) {
    const r = this.r, o = r.p[1 - i], there = this.on(1 - i), done = !!r.g && this.game().over;
    if (r.away[i]) { r.away[i] = 0; if (r.dl && this.game().cur === i) r.dl = Math.max(r.dl, Date.now() + this.turn); } /* qaytdi: o‘yin davom etadi */
    if (open && done) r.again[i] = 1; /* tugagan o‘yin havolasini qayta ochdi: yana o‘ynamoqchi */
    if (o && there && (!r.g || done && r.again[0] && r.again[1])) { await this.begin(); return null; }
    await this.save(); this.all(); if (!o || there || r.z || r.g && !done) return null;
    if (!o.uid || !this.env.BOT_TOKEN) return false; if (Date.now() - r.note[1 - i] < 6e4) return true;
    const me = r.p[i], l = SAY[o.l], a = await tg(this.env, 'sendMessage', { chat_id: o.uid, text: l.in(me.n || l.who), reply_markup: { inline_keyboard: [[{ text: '▶️ ' + l.go, url: `${this.env.APP}?startapp=r${r.mode}-${r.code}` }]] } }).catch(() => ({}));
    if (a.ok) { r.note[1 - i] = Date.now(); await this.save(); } return !!a.ok;
  }
  async hi(ws, q) {
    const code = ws.deserializeAttachment()?.code, i = await this.join(q, code); if (i < 0) { this.send(ws, { t: 'full' }); return ws.close(1000); }
    for (const w of this.socks(i)) if (w !== ws) { this.send(w, { t: 'dup' }); w.serializeAttachment({ side: -1 }); w.close(1000); }
    this.web[i] = false; ws.serializeAttachment({ side: i, code }); const ok = await this.enter(i, q.open); if (ok !== null) this.send(ws, { t: 'note', ok });
  }
  async poll(q, code) {
    const i = await this.join(q, code); if (i < 0) return { t: 'full' };
    const back = Date.now() - this.seen[i] > 8e3; this.seen[i] = Date.now(); this.web[i] = true; let note = null;
    if (q.open || back || this.r.away[i]) note = await this.enter(i, q.open);
    for (const m of Array.isArray(q.m) ? q.m.slice(0, 12) : []) if (m && typeof m === 'object') await this.act(i, m);
    return { ...this.state(i), note };
  }
  webSocketClose(ws) { this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }
  gone(ws) { const i = this.side(ws); ws.serializeAttachment({ side: -1 }); if (i >= 0 && this.r && !this.on(i)) return this.left(i); }
  async left(i) { const r = this.r; if (this.live() && !r.away[i]) r.away[i] = Date.now(); await this.save(); this.all(); }
  async warn(i) {
    const r = this.r, p = r.p[i], l = SAY[p.l]; r.warn ||= [0, 0]; r.warn[i] = r.g.id; if (!p.uid || !this.env.BOT_TOKEN) return;
    const n = Math.round((r.away[i] + this.grace - Date.now()) / 1e3); if (n < 5) return;
    await tg(this.env, 'sendMessage', { chat_id: p.uid, text: l.back(n), reply_markup: { inline_keyboard: [[{ text: '▶️ ' + l.ret, url: `${this.env.APP}?startapp=r${r.mode}-${r.code}` }]] } }).catch(() => {});
  }
  async alarm() {
    const r = this.r, now = Date.now(); if (!r) return;
    if (this.live()) {
      let ch = false; for (const i of [0, 1]) if (this.on(i) !== !r.away[i]) { r.away[i] = r.away[i] ? 0 : this.web[i] && this.seen[i] || now; ch = true; }
      const out = [0, 1].filter(i => r.away[i] && this.owes(i) && now - r.away[i] >= this.grace - 200).sort((a, b) => r.away[a] - r.away[b])[0];
      if (out !== undefined) return this.put('!' + out);
      const i = this.game().cur; if (r.dl && now >= r.dl && !r.away[i]) { r.miss[i]++; return this.put(r.miss[i] > 1 ? `!${i}t` : '-'); } /* shu yerda-yu, ikki marta otmagan ham yutqazadi */
      for (const k of [0, 1]) if (r.away[k] && this.owes(k) && r.warn?.[k] !== r.g.id && now - r.away[k] >= WARN - 200) await this.warn(k);
      if (ch) this.all(); return this.save();
    }
    if (now - r.last >= DAY - 1e3 && !this.c.getWebSockets().length) { this.r = this.g = null; return this.c.storage.deleteAll(); }
    r.dl = 0; await this.save();
  }
}
