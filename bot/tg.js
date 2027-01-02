/* Telegram bilan ishlash: token, imzo tekshiruvi, so‘rov */
const TGAPI = env => env.TG_API || 'https://api.telegram.org';
/* Token nomi sal boshqacha yozilgan yoki atrofida bo‘sh joy qolgan bo‘lsa ham topiladi. Qiymati hech qayerda ko‘rsatilmaydi */
export const TOKEN = /^\d{6,}:[\w-]{30,}$/;
export const find = env => { for (const k of ['BOT_TOKEN', ...Object.keys(env)]) if (typeof env[k] === 'string' && TOKEN.test(env[k].trim())) return env[k].trim(); return ''; };

const enc = new TextEncoder();
export const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', typeof key === 'string' ? enc.encode(key) : key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', k, enc.encode(msg));
}
export const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export const hookKey = async env => hex(await hmac(env.BOT_TOKEN, 'soqqa-webhook'));

export async function tg(env, method, body) {
  const r = await fetch(`${TGAPI(env)}/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });
  const j = await r.json().catch(() => ({ ok: false, description: 'HTTP ' + r.status }));
  if (!j.ok) console.log(method, j.description);
  return j;
}
/* GIF (yoki rasm) yuboradi. Guruhda media taqiqlangan yoki fayl ochilmagan bo‘lsa, yozuvi baribir yetib boradi */
export async function media(env, kind, chat, url, caption, more = {}) {
  const r = await tg(env, kind === 'photo' ? 'sendPhoto' : 'sendAnimation', { chat_id: chat, ...(kind === 'photo' ? { photo: url } : { animation: url, width: 720, height: 720 }), caption, ...more });
  return r.ok ? r : { ...(await tg(env, 'sendMessage', { chat_id: chat, text: caption, ...more })), plain: true };
}
/* Telegram yuborgan ma’lumot haqiqiyligini tekshiradi, foydalanuvchini qaytaradi */
export async function user(env, initData, now = Date.now()) {
  const p = new URLSearchParams(initData), hash = p.get('hash') || ''; p.delete('hash');
  const s = [...p].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  if (!same(hex(await hmac(await hmac('WebAppData', env.BOT_TOKEN), s)), hash)) return null;
  if (now / 1000 - Number(p.get('auth_date')) > 86400) return null;
  try { const u = JSON.parse(p.get('user')); return Number.isSafeInteger(u.id) ? u : null; } catch { return null; }
}
