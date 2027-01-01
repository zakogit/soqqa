/* Onlayn raqib qidirish. Bitta navbat: kirgan odam kutayotgan boshqa odam bilan juftlanadi va ikkalasiga bitta xona kaliti (room.js) beriladi.
   So‘rov javobsiz kutib turadi: raqib topilsa { c: kalit }, {w} ichida topilmasa { }. bg = bot bilan o‘ynab turib kutayotgan odam,
   unga o‘yin o‘rtasida taklif chiqadi, shuning uchun avval bo‘sh kutayotganlar juftlanadi. Hech narsa saqlanmaydi */
import { count } from './stats.js';
import { user } from './tg.js';

const AB = 'abcdefghjkmnpqrstuvwxyz23456789', code = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => AB[x % 31]).join('');
export class Lobby {
  constructor(ctx, env) { this.c = ctx; this.env = env; this.w = []; }
  drop(u, r = {}) { const x = this.w.find(x => x.u === u); if (!x) return; this.w = this.w.filter(y => y !== x); clearTimeout(x.h); x.ok(Response.json(r)); }
  async fetch(req) {
    const q = await req.json(); this.drop(q.u); if (q.x) return Response.json({});
    const log = (...e) => this.c.waitUntil(count(this.env, ...e)); if (!q.bg) log(['o.find']);
    const o = this.w.slice().sort((a, b) => a.bg - b.bg || a.at - b.at)[0];
    if (o) { const c = code(); log(['o.hit']); this.drop(o.u, { c, bg: q.bg }); return Response.json({ c, bg: o.bg }); }
    if (this.w.length > 300) return Response.json({});
    return new Promise(ok => { const x = { u: q.u, bg: q.bg, at: Date.now(), ok }; x.h = setTimeout(() => { if (!q.bg) log(['o.bot']); this.drop(q.u); }, q.w); this.w.push(x); });
  }
}
/* o‘yindan: { d: Telegram imzosi yoki k: saytdagi kalit, w: necha ms kutish, bg, x: qidiruv to‘xtadi } */
export async function match(req, env) {
  const text = await req.text(); if (text.length > 6000) return {}; let q; try { q = JSON.parse(text); } catch { return {}; } if (!q || typeof q !== 'object') return {};
  const u = q.d ? await user(env, String(q.d)) : null, id = u ? 't' + u.id : /^[a-z0-9]{10,24}$/.test(q.k) ? 'k' + q.k : ''; if (!id) return {};
  const r = await env.LOBBY.get(env.LOBBY.idFromName('all')).fetch('https://lobby/', { method: 'POST', body: JSON.stringify({ u: id, w: Math.min(25e3, Math.max(1e3, +q.w || 5e3)), bg: q.bg ? 1 : 0, x: q.x ? 1 : 0 }) });
  return r.ok ? r.json() : {};
}
