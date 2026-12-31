/* Soqqa boti. Cloudflare Workers’da ishlaydi, tokeni BOT_TOKEN maxfiy qiymatida turadi (kodda emas).
   GET  /bot     botni ulaydi: webhook, menyu tugmasi, buyruqlar
   POST /tg      Telegram xabarlari: /start va @bot orqali chaqirish
   POST /invite  o‘yindan: GIF, matn va tugmali postni tayyorlaydi */
const T = {
  uz: { start: 'Bolalikdagi soqqa, endi telefonda.\n\nTorting, qo‘yib yuboring, urib chiqaring. Bir marta otib, navbatni do‘stingizga yuborsangiz, 1v1 boshlanadi.',
    play: 'O‘ynash', ask: 'Do‘stni chaqirish', first: 'Soqqa o‘ynaymizmi? Men otdim, endi navbat senda!', turn: 'Men otdim. Navbat senda!', end: 'O‘yin tugadi. Oxirgi zarbani ko‘r!',
    solo: n => `5 otishda ${n} ochko oldim. Shu maydonda yutib ko‘r!`, ad: 'Bolalikdagi soqqa endi telefonda. Bir o‘ynab ko‘r!', d: 'Doira', c: 'Chuqurcha', o: 'Oshiq' },
  ru: { start: 'Soqqa — шарики из детства, теперь в телефоне.\n\nПотяните, отпустите, выбейте. Сделайте бросок и отправьте ход другу — начнётся игра 1 на 1.',
    play: 'Играть', ask: 'Позвать друга', first: 'Сыграем в Soqqa? Я бросил, теперь твой ход!', turn: 'Я бросил. Твой ход!', end: 'Игра окончена. Посмотри последний бросок!',
    solo: n => `Мой счёт за 5 бросков: ${n}. Обыграй меня на той же площадке!`, ad: 'Шарики из детства теперь в телефоне. Попробуй!', d: 'Круг', c: 'Лунки', o: 'Альчики' },
  en: { start: 'Soqqa: the childhood marbles game, now on your phone.\n\nPull, let go, knock them out. Take one turn, send it to a friend, and a 1v1 begins.',
    play: 'Play', ask: 'Invite a friend', first: 'Fancy a game of Soqqa? I took my shot, now it’s your turn!', turn: 'I took my shot. Your turn!', end: 'Game over. Watch the last shot!',
    solo: n => `My score in 5 shots: ${n}. Beat me on the same field!`, ad: 'The marbles we grew up with, now on your phone. Give it a go!', d: 'Ring', c: 'Holes', o: 'Bones' },
};
const lang = l => (T[l] ? l : 'uz');
const KEY = /^(t\d-([dco])[hmbt]-[0-9a-z]{1,6}-[a-z0-9]{1,10}-([a-z0-9]{1,10})-[0-9a-z]{1,2}-[0-9a-z]*|g\d-([dco])[hmbt]-[0-9a-z]{1,6}-[a-z0-9]{1,10}-[0-9a-z]{7,35})$/;

/* Token nomi sal boshqacha yozilgan yoki atrofida bo‘sh joy qolgan bo‘lsa ham topiladi. Qiymati hech qayerda ko‘rsatilmaydi */
const TOKEN = /^\d{6,}:[\w-]{30,}$/;
const find = env => { for (const k of ['BOT_TOKEN', ...Object.keys(env)]) if (typeof env[k] === 'string' && TOKEN.test(env[k].trim())) return env[k].trim(); return ''; };

const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', typeof key === 'string' ? enc.encode(key) : key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', k, enc.encode(msg));
}
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const hookKey = async env => hex(await hmac(env.BOT_TOKEN, 'soqqa-webhook'));

async function tg(env, method, body) {
  const r = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({ ok: false, description: 'HTTP ' + r.status }));
  if (!j.ok) console.log(method, j.description);
  return j;
}
/* Telegram yuborgan ma’lumot haqiqiyligini tekshiradi, foydalanuvchini qaytaradi */
export async function user(env, initData, now = Date.now()) {
  const p = new URLSearchParams(initData), hash = p.get('hash') || ''; p.delete('hash');
  const s = [...p].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  if (!same(hex(await hmac(await hmac('WebAppData', env.BOT_TOKEN), s)), hash)) return null;
  if (now / 1000 - Number(p.get('auth_date')) > 86400) return null;
  try { const u = JSON.parse(p.get('user')); return Number.isSafeInteger(u.id) ? u : null; } catch { return null; }
}
const gif = (env, mode, l) => ({ mpeg4_url: `${env.SITE}ad/${mode}-${l}.mp4`, /* iPhone bu yerda video kutadi, rasm bo‘lsa bo‘sh ko‘rinadi */ thumbnail_url: `${env.SITE}ad/t-${mode}-${l}.mp4`, thumbnail_mime_type: 'video/mp4', mpeg4_width: 720, mpeg4_height: 720, mpeg4_duration: 6 });
/* o‘zbekchadan boshqa tilda yuborilsa, o‘yin ham o‘sha tilda ochiladi (qabul qilgan odam tilni o‘zi tanlamagan bo‘lsa) */
const link = (env, l, key) => { const k = [key, l === 'uz' ? '' : l].filter(Boolean).join('_'); return !k ? env.APP : k.length <= 512 ? `${env.APP}?startapp=${k}` : `${env.SITE}#${key}`; };
const button = (env, l, key) => ({ inline_keyboard: [[{ text: '▶️ ' + T[l].play, url: link(env, l, key) }]] });
const post = (env, l, mode, key, caption, id, title) => ({ type: 'mpeg4_gif', id, title, ...gif(env, mode, l), caption, reply_markup: button(env, l, key) });

async function invite(req, env) {
  const text = await req.text(); if (text.length > 12000) return { error: 'size' };
  let q; try { q = JSON.parse(text); } catch { return { error: 'json' }; }
  const u = await user(env, String(q.d || '')); if (!u) return { error: 'auth' };
  const l = lang(q.l), key = String(q.k || ''), m = KEY.exec(key);
  if (key && (!m || key.length > 1500)) return { error: 'key' };
  const n = Number.isInteger(q.n) && q.n >= 0 && q.n < 100 ? q.n : 0, t = T[l];
  const cap = !m ? t.ad : m[4] ? t.solo(n) : q.e ? t.end : m[3] === 'x' ? t.first : t.turn;
  const r = await tg(env, 'savePreparedInlineMessage', { user_id: u.id, result: post(env, l, m ? m[2] || m[4] : 'd', key, cap, crypto.randomUUID(), 'Soqqa'), allow_user_chats: true, allow_group_chats: true, allow_channel_chats: true });
  return r.ok ? { id: r.result.id } : { error: 'telegram' };
}
async function update(u, env) {
  if (u.inline_query) {
    /* hamma til ketma-ket: avval o‘zbekcha. "ru" yoki "en" deb yozilsa, faqat o‘sha til */
    const q = (u.inline_query.query || '').trim().toLowerCase().slice(0, 2), ls = T[q] ? [q] : Object.keys(T);
    return tg(env, 'answerInlineQuery', { inline_query_id: u.inline_query.id, cache_time: 60, results: ls.flatMap(l => ['d', 'c', 'o'].map(m => post(env, l, m, '', T[l].ad, `${m}-${l}`, T[l][m]))) });
  }
  if (u.callback_query) {
    const c = u.callback_query, l = /^til:(\w\w)$/.exec(c.data || '')?.[1];
    await tg(env, 'answerCallbackQuery', { callback_query_id: c.id });
    if (T[l] && c.message) await tg(env, 'editMessageMedia', { chat_id: c.message.chat.id, message_id: c.message.message_id, media: { type: 'animation', media: gif(env, 'd', l).mpeg4_url, width: 720, height: 720, duration: 6, caption: T[l].start }, reply_markup: menu(env, l, `${env.SITE}?til=${l}`) });
    return;
  }
  const m = u.message; if (!m || m.chat.type !== 'private' || !/^\/(start|play|til)\b/.test(m.text || '')) return;
  const l = 'uz', arg = (m.text.split(' ')[1] || '').replace(/_(ru|en)$/, ''), open = KEY.test(arg) ? null : env.SITE;
  const msg = { chat_id: m.chat.id, animation: gif(env, 'd', l).mpeg4_url, width: 720, height: 720, duration: 6, caption: T[l].start };
  const r = await tg(env, 'sendAnimation', { ...msg, reply_markup: menu(env, l, open, arg) });
  if (!r.ok) await tg(env, 'sendAnimation', { ...msg, reply_markup: { inline_keyboard: menu(env, l, open, arg).inline_keyboard.filter(x => !('switch_inline_query' in x[0])) } });
}
const LN = { uz: 'O‘zbekcha', ru: 'Русский', en: 'English' };
const menu = (env, l, url, key) => ({ inline_keyboard: [
  [url ? { text: '▶️ ' + T[l].play, web_app: { url } } : { text: '▶️ ' + T[l].play, url: link(env, l, key) }],
  [{ text: T[l].ask, switch_inline_query: l === 'uz' ? '' : l }],
  Object.keys(LN).map(x => ({ text: (x === l ? '✓ ' : '') + LN[x], callback_data: 'til:' + x })),
] });
async function setup(origin, env) {
  if (!env.BOT_TOKEN) {
    if (Object.keys(env).some(k => TOKEN.test(k.trim()))) return ['Token nom maydoniga yozilgan', 'O‘sha qatorni o‘chiring. Qaytadan qo‘shib, nomiga BOT_TOKEN, qiymatiga tokenni yozing.'];
    if (typeof env.RAW === 'string' && env.RAW.trim()) return ['BOT_TOKEN qiymati tokenga o‘xshamaydi', 'Token raqamlar, ikki nuqta va harflardan iborat, masalan 123456789:AA… To‘liq nusxalab, qaytadan yozing.'];
    return ['Token hali yetib kelmadi', 'U Settings sahifasidagi eng yuqori Variables and Secrets bo‘limida turishi kerak. Pastdagi Build bo‘limiga yozilsa, bot uni ko‘rmaydi. Qo‘shgandan keyin Deploy bosilsin va shu sahifa yangilansin.'];
  }
  const me = await tg(env, 'getMe'); if (!me.ok) return ['Token noto‘g‘ri', 'BotFather bergan tokenni qayta nusxalab, BOT_TOKEN qiymatini almashtiring.'];
  const w = await tg(env, 'setWebhook', { url: origin + '/tg', secret_token: await hookKey(env), allowed_updates: ['message', 'inline_query', 'callback_query'] });
  if (!w.ok) return ['Botni ulab bo‘lmadi', String(w.description || '')];
  await tg(env, 'setMyCommands', { commands: [{ command: 'start', description: 'O‘ynash' }, { command: 'til', description: 'Til / Язык / Language' }] });
  await tg(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: 'O‘ynash', web_app: { url: env.SITE } } });
  const n = me.result.username, own = env.APP.split('/')[3];
  if (n !== own) return ['Bu boshqa bot', `Token @${n} botiniki, o‘yin esa @${own} ga ulangan.`];
  return [`@${n} ulandi`, me.result.supports_inline_queries ? 'Hammasi tayyor. Botga /start yozib ko‘ring.' : 'Bitta qadam qoldi: BotFather’ga /setinline yuboring, botni tanlang va "Soqqaga chaqirish" deb yozing.'];
}
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const page = ([h, p]) => new Response(`<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soqqa boti</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;padding:24px;box-sizing:border-box;background:#1fb0aa;color:#07262d;font:18px/1.5 system-ui,sans-serif;text-align:center"><h1 style="margin:0;font-size:32px;line-height:1.15">${esc(h)}</h1><p style="margin:0;max-width:44ch">${esc(p)}</p>`, { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store' } });

export default {
  async fetch(req, all, ctx) {
    const env = { ...all, RAW: all.BOT_TOKEN, BOT_TOKEN: find(all) };
    const url = new URL(req.url), cors = { 'access-control-allow-origin': new URL(env.SITE).origin, 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'origin' };
    if (url.pathname === '/invite') {
      if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
      if (req.method !== 'POST' || !env.BOT_TOKEN) return new Response(null, { status: 404 });
      const r = await invite(req, env); return Response.json(r, { status: r.error ? 400 : 200, headers: cors });
    }
    if (url.pathname === '/tg' && req.method === 'POST') {
      if (!env.BOT_TOKEN || !same(req.headers.get('x-telegram-bot-api-secret-token') || '', await hookKey(env))) return new Response(null, { status: 403 });
      const u = await req.json().catch(() => null); if (u) ctx.waitUntil(update(u, env).catch(e => console.log(String(e)))); return new Response('ok');
    }
    if (/^\/bot\/?$/.test(url.pathname) && req.method === 'GET') return page(await setup(url.origin, env));
    return new Response(null, { status: 404 });
  },
};
