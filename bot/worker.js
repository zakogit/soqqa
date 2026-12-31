/* Soqqa boti. Cloudflare Workers’da ishlaydi, tokeni BOT_TOKEN maxfiy qiymatida turadi (kodda emas).
   GET  /bot     botni ulaydi: webhook, menyu tugmasi, buyruqlar
   POST /tg      Telegram xabarlari: /start va @bot orqali chaqirish
   POST /invite  o‘yindan: GIF, matn va tugmali postni tayyorlaydi
   POST /shop    o‘yindan: narxlar va odam sotib olgan soqqalar
   POST /buy     o‘yindan: Telegram Stars hisobini ochadi
   GET  /terms   do‘kon shartlari */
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

/* ---------- do‘kon. Narxlar yulduzda, shu yerda o‘zgartiriladi. Nomlar: uz, ru, en ---------- */
const GOODS = {
  paxta: { stars: 50, uz: 'Paxta', ru: 'Хлопок', en: 'Cotton' },
  suzani: { stars: 50, uz: 'So‘zana', ru: 'Сюзане', en: 'Suzani' },
  kahkashon: { stars: 100, uz: 'Kahkashon', ru: 'Галактика', en: 'Galaxy' },
};
const DAYS = 7; /* shuncha kun ichida o‘zi qaytara oladi */
const S = {
  uz: { about: 'Maxsus soqqa va uning izi. Faqat ko‘rinishni o‘zgartiradi, kuchi boshqalar bilan bir xil.', mine: 'Bu soqqa sizda bor.', other: 'Bu hisob boshqa odamga ochilgan. O‘yindan o‘zingiz oching.', old: 'Narx o‘zgargan. O‘yindan qaytadan oching.',
    thanks: n => `Rahmat! «${n}» endi sizniki. O‘yinda «Soqqalar» bo‘limida turibdi.\n\nYoqmasa, ${DAYS} kun ichida /paysupport orqali qaytarishingiz mumkin.`,
    none: `Oxirgi ${DAYS} kunda qaytariladigan xaridingiz yo‘q.`, list: 'Qaysi xaridni qaytaramiz? Yulduzlar to‘liq qaytadi, soqqa kolleksiyadan olinadi.', back: (n, p) => `↩️ ${n}, ${p} ⭐`, sure: (n, p) => `«${n}» qaytarilsinmi? ${p} ⭐ hisobingizga qaytadi, soqqa kolleksiyadan olinadi.`, yes: 'Ha, qaytarish', no: 'Yo‘q, qolsin', kept: 'Yaxshi, soqqa sizda qoladi.', done: (n, p) => `Qaytarildi: «${n}», ${p} ⭐.`, fail: 'Hozir qaytarib bo‘lmadi. Birozdan keyin yana urinib ko‘ring.', late: `${DAYS} kunlik muddat o‘tgan.`,
    help: c => `Savol yoki muammo bo‘lsa, yozing: ${c}\nXaridni qaytarish: /paysupport\nShartlar: /terms\n\nBu botdagi xaridlar bo‘yicha Telegram yordam xizmati javob bera olmaydi.`, title: 'Soqqa do‘koni shartlari',
    terms: c => ['Maxsus soqqalar faqat ko‘rinishni o‘zgartiradi. O‘yinda hech qanday ustunlik bermaydi.', 'To‘lov Telegram Stars bilan qilinadi. Soqqa to‘lagan Telegram akkauntiga biriktiriladi.', `${DAYS} kun ichida botda /paysupport orqali o‘zingiz qaytarishingiz mumkin. Yulduzlar to‘liq qaytadi, soqqa kolleksiyadan olinadi.`, 'Soqqani pulga, yulduzga yoki boshqa narsaga almashtirib bo‘lmaydi. O‘yinda hech narsa tikilmaydi.', '18 yoshga to‘lmagan bo‘lsangiz, sotib olishdan oldin ota-onangizdan ruxsat oling.', `Bu do‘kondagi xaridlar bo‘yicha Telegram yordam xizmati javob bera olmaydi. Bizga yozing: ${c}`] },
  ru: { about: 'Особый шарик и его след. Меняется только вид, сила такая же, как у других.', mine: 'Этот шарик у вас уже есть.', other: 'Счёт открыт для другого человека. Откройте свой в игре.', old: 'Цена изменилась. Откройте счёт в игре заново.',
    thanks: n => `Спасибо! «${n}» теперь ваш. Он в разделе «Шарики» в игре.\n\nЕсли не понравится, верните за ${DAYS} дней: /paysupport.`,
    none: `За последние ${DAYS} дней нет покупок, которые можно вернуть.`, list: 'Какую покупку вернуть? Звёзды вернутся полностью, шарик исчезнет из коллекции.', back: (n, p) => `↩️ ${n}, ${p} ⭐`, sure: (n, p) => `Вернуть «${n}»? ${p} ⭐ вернутся на ваш счёт, шарик исчезнет из коллекции.`, yes: 'Да, вернуть', no: 'Нет, оставить', kept: 'Хорошо, шарик остаётся у вас.', done: (n, p) => `Возвращено: «${n}», ${p} ⭐.`, fail: 'Сейчас вернуть не получилось. Попробуйте чуть позже.', late: `Срок ${DAYS} дней прошёл.`,
    help: c => `Вопрос или проблема? Напишите: ${c}\nВернуть покупку: /paysupport\nУсловия: /terms\n\nПоддержка Telegram не помогает с покупками в этом боте.`, title: 'Условия магазина Soqqa',
    terms: c => ['Особые шарики меняют только вид. Преимущества в игре они не дают.', 'Оплата в Telegram Stars. Шарик закрепляется за аккаунтом Telegram, с которого оплачен.', `В течение ${DAYS} дней покупку можно вернуть самому: команда /paysupport в боте. Звёзды возвращаются полностью, шарик исчезает из коллекции.`, 'Шарик нельзя обменять на деньги, звёзды или что-то ещё. Ставок в игре нет.', 'Если вам нет 18 лет, спросите разрешения у родителей перед покупкой.', `Поддержка Telegram не помогает с покупками в этом магазине. Пишите нам: ${c}`] },
  en: { about: 'A special marble and its trail. Only the look changes, it is as strong as any other.', mine: 'You already have this marble.', other: 'This invoice was opened for someone else. Open your own from the game.', old: 'The price has changed. Open the invoice again from the game.',
    thanks: n => `Thank you! “${n}” is yours. Find it under Marbles in the game.\n\nIf you don’t like it, return it within ${DAYS} days with /paysupport.`,
    none: `You have no purchases from the last ${DAYS} days to return.`, list: 'Which purchase should we refund? You get all the Stars back and the marble leaves your collection.', back: (n, p) => `↩️ ${n}, ${p} ⭐`, sure: (n, p) => `Refund “${n}”? ${p} ⭐ go back to you and the marble leaves your collection.`, yes: 'Yes, refund', no: 'No, keep it', kept: 'Fine, the marble stays with you.', done: (n, p) => `Refunded: “${n}”, ${p} ⭐.`, fail: 'The refund didn’t go through. Try again shortly.', late: `The ${DAYS}-day window has passed.`,
    help: c => `Question or problem? Write to ${c}\nRefund a purchase: /paysupport\nTerms: /terms\n\nTelegram support can’t help with purchases made in this bot.`, title: 'Soqqa shop terms',
    terms: c => ['Special marbles only change the look. They give no advantage in the game.', 'Payment is in Telegram Stars. The marble belongs to the Telegram account that paid.', `Within ${DAYS} days you can refund it yourself with /paysupport in the bot. All Stars are returned and the marble leaves your collection.`, 'A marble can’t be exchanged for money, Stars or anything else. Nothing is wagered in the game.', 'If you are under 18, ask a parent before buying.', `Telegram support can’t help with purchases from this shop. Write to us: ${c}`] },
};
/* har odamning xaridlari: Cloudflare’dagi kichik xotira, bir odamga bitta */
export class Purse {
  constructor(state) { this.s = state.storage; }
  async fetch(req) {
    const q = await req.json(), l = (await this.s.get('buys')) || [];
    if (q.op === 'add' && !l.some(x => x.charge === q.buy.charge)) { l.push(q.buy); await this.s.put('buys', l); }
    if (q.op === 'back') { const x = l.find(x => x.charge === q.charge); if (x && !x.back) { x.back = q.at; await this.s.put('buys', l); } }
    if (q.op === 'lang') await this.s.put('lang', q.lang);
    return Response.json({ buys: l, lang: (await this.s.get('lang')) || 'uz' });
  }
}
const purse = async (env, uid, q = {}) => { const r = await env.PURSE.get(env.PURSE.idFromName('u' + uid)).fetch('https://purse/', { method: 'POST', body: JSON.stringify(q) }); if (!r.ok) throw new Error('purse ' + r.status); return r.json(); };
const owned = p => [...new Set(p.buys.filter(x => !x.back).map(x => x.id))];
const openShop = env => !!(env.PURSE && env.SUPPORT);
const PAY = /^s1\.([a-z]+)\.(\d+)\.(uz|ru|en)$/;
const KEY = /^(t\d-([dco])[hmbt]-[0-9a-z]{1,6}-[a-z0-9]{1,10}-([a-z0-9]{1,10})-[0-9a-z]{1,2}-[0-9a-z]*(?:_s[0-9a-z]{1,2})?|g\d-([dco])[hmbt]-[0-9a-z]{1,6}-[a-z0-9]{1,10}-[0-9a-z]{7,35}(?:_s[0-9a-z]{1,2})?)$/;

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
  const r = await fetch(`${TGAPI(env)}/bot${env.BOT_TOKEN}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || {}) });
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
async function shop(req, env, buy) {
  const text = await req.text(); if (text.length > 12000) return { error: 'size' };
  let q; try { q = JSON.parse(text); } catch { return { error: 'json' }; }
  const u = await user(env, String(q.d || '')); if (!u) return { error: 'auth' };
  if (!env.PURSE) return { error: 'closed' };
  const own = owned(await purse(env, u.id));
  if (!buy) return { own, open: openShop(env), terms: env.HOME + '/terms', goods: Object.fromEntries(Object.entries(GOODS).map(([k, g]) => [k, g.stars])) };
  const l = lang(q.l), id = String(q.id || ''), g = Object.hasOwn(GOODS, id) && GOODS[id];
  if (!g) return { error: 'id' }; if (!openShop(env)) return { error: 'closed' }; if (own.includes(id)) return { error: 'own' };
  const r = await tg(env, 'createInvoiceLink', { title: g[l], description: S[l].about, payload: `s1.${id}.${u.id}.${l}`, provider_token: '', currency: 'XTR', prices: [{ label: g[l], amount: g.stars }], photo_url: `${env.SITE}ad/s-${id}.jpg`, photo_width: 640, photo_height: 640 });
  return r.ok ? { url: r.result } : { error: 'telegram' };
}
/* to‘lovdan oldingi oxirgi tekshiruv: 10 soniya ichida javob berish shart */
async function precheck(q, env) {
  const m = PAY.exec(q.invoice_payload || ''), l = lang(m?.[3]), g = m && Object.hasOwn(GOODS, m[1]) && GOODS[m[1]]; let no = '';
  if (!g || !openShop(env) || q.currency !== 'XTR' || q.total_amount !== g.stars) no = S[l].old;
  else if (m[2] !== String(q.from.id)) no = S[l].other;
  else if (owned(await purse(env, q.from.id)).includes(m[1])) no = S[l].mine;
  return tg(env, 'answerPreCheckoutQuery', no ? { pre_checkout_query_id: q.id, ok: false, error_message: no } : { pre_checkout_query_id: q.id, ok: true });
}
async function paid(m, env) {
  const p = m.successful_payment, k = PAY.exec(p.invoice_payload || ''); if (!k || p.currency !== 'XTR') { console.log('noma’lum to‘lov', p.telegram_payment_charge_id); return; }
  const had = await purse(env, m.from.id), again = had.buys.some(x => x.charge === p.telegram_payment_charge_id);
  await purse(env, m.from.id, { op: 'add', buy: { id: k[1], stars: p.total_amount, charge: p.telegram_payment_charge_id, at: Date.now() } });
  const l = k[3]; if (!again) await tg(env, 'sendMessage', { chat_id: m.chat.id, text: S[l].thanks(GOODS[k[1]]?.[l] || k[1]), reply_markup: { inline_keyboard: [[{ text: '▶️ ' + T[l].play, web_app: { url: env.SITE } }]] } });
}
const fresh = x => !x.back && Date.now() - x.at < DAYS * 864e5, nameOf = (x, l) => GOODS[x.id]?.[l] || x.id;
async function refunds(chat, uid, env) {
  const p = await purse(env, uid), l = lang(p.lang), b = p.buys.map((x, i) => [x, i]).filter(([x]) => fresh(x)).map(([x, i]) => [{ text: S[l].back(nameOf(x, l), x.stars), callback_data: 'rf:' + i }]);
  return tg(env, 'sendMessage', b.length ? { chat_id: chat, text: S[l].list, reply_markup: { inline_keyboard: b } } : { chat_id: chat, text: S[l].none + '\n\n' + S[l].help(env.SUPPORT || '—') });
}
async function refundStep(c, m, env) {
  const p = await purse(env, c.from.id), l = lang(p.lang), x = p.buys[+m[2]], say = (text, kb) => tg(env, 'editMessageText', { chat_id: c.message.chat.id, message_id: c.message.message_id, text, ...(kb ? { reply_markup: { inline_keyboard: kb } } : {}) });
  if (m[1] === 'rn') return say(S[l].kept);
  if (!x || x.back) return say(S[l].none); if (!fresh(x)) return say(S[l].late);
  if (m[1] === 'rf') return say(S[l].sure(nameOf(x, l), x.stars), [[{ text: S[l].yes, callback_data: 'rg:' + m[2] }, { text: S[l].no, callback_data: 'rn:0' }]]);
  const r = await tg(env, 'refundStarPayment', { user_id: c.from.id, telegram_payment_charge_id: x.charge });
  if (!r.ok && !/ALREADY_REFUNDED/.test(r.description || '')) return say(S[l].fail);
  await purse(env, c.from.id, { op: 'back', charge: x.charge, at: Date.now() }); return say(S[l].done(nameOf(x, l), x.stars));
}
async function update(u, env) {
  if (u.pre_checkout_query) return precheck(u.pre_checkout_query, env);
  if (u.message?.successful_payment) return paid(u.message, env);
  if (u.message?.refunded_payment) return purse(env, u.message.chat.id, { op: 'back', charge: u.message.refunded_payment.telegram_payment_charge_id, at: Date.now() });
  if (u.inline_query) {
    /* hamma til ketma-ket: avval o‘zbekcha. "ru" yoki "en" deb yozilsa, faqat o‘sha til */
    const q = (u.inline_query.query || '').trim().toLowerCase().slice(0, 2), ls = T[q] ? [q] : Object.keys(T);
    return tg(env, 'answerInlineQuery', { inline_query_id: u.inline_query.id, cache_time: 60, results: ls.flatMap(l => ['d', 'c', 'o'].map(m => post(env, l, m, '', T[l].ad, `${m}-${l}`, T[l][m]))) });
  }
  if (u.callback_query) {
    const c = u.callback_query, l = /^til:(\w\w)$/.exec(c.data || '')?.[1], rf = /^(rf|rg|rn):(\d{1,3})$/.exec(c.data || '');
    await tg(env, 'answerCallbackQuery', { callback_query_id: c.id });
    if (rf && c.message && env.PURSE) return refundStep(c, rf, env);
    if (T[l] && env.PURSE) await purse(env, c.from.id, { op: 'lang', lang: l }).catch(e => console.log(String(e)));
    if (T[l] && c.message) await tg(env, 'editMessageMedia', { chat_id: c.message.chat.id, message_id: c.message.message_id, media: { type: 'animation', media: gif(env, 'd', l).mpeg4_url, width: 720, height: 720, duration: 6, caption: T[l].start }, reply_markup: menu(env, l, `${env.SITE}?til=${l}`) });
    return;
  }
  const m = u.message; if (!m || m.chat.type !== 'private') return;
  const cmd = /^\/(start|play|til|paysupport|support|terms)\b/.exec(m.text || '')?.[1]; if (!cmd) return;
  if (cmd === 'paysupport' && env.PURSE) return refunds(m.chat.id, m.from.id, env);
  const l = env.PURSE ? lang((await purse(env, m.from.id).catch(() => ({}))).lang) : 'uz';
  if (cmd === 'paysupport' || cmd === 'support') return tg(env, 'sendMessage', { chat_id: m.chat.id, text: S[l].help(env.SUPPORT || '—') });
  if (cmd === 'terms') return tg(env, 'sendMessage', { chat_id: m.chat.id, text: S[l].title + '\n\n' + S[l].terms(env.SUPPORT || '—').map(x => '• ' + x).join('\n') });
  const arg = (m.text.split(' ')[1] || '').replace(/_(ru|en)$/, ''), open = KEY.test(arg) ? null : env.SITE;
  const msg = { chat_id: m.chat.id, animation: gif(env, 'd', l).mpeg4_url, width: 720, height: 720, duration: 6, caption: T[l].start };
  const r = await tg(env, 'sendAnimation', { ...msg, reply_markup: menu(env, l, open, arg) });
  if (!r.ok) await tg(env, 'sendAnimation', { ...msg, reply_markup: { inline_keyboard: menu(env, l, open, arg).inline_keyboard.filter(x => !('switch_inline_query' in x[0])) } });
}
const LN = { uz: 'O‘zbek', ru: 'Русский', en: 'English' }; /* qisqa: telefonda uchtasi bir qatorga sig‘sin */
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
  const w = await tg(env, 'setWebhook', { url: origin + '/tg', secret_token: await hookKey(env), allowed_updates: ['message', 'inline_query', 'callback_query', 'pre_checkout_query'] });
  if (!w.ok) return ['Botni ulab bo‘lmadi', String(w.description || '')];
  await tg(env, 'setMyCommands', { commands: [{ command: 'start', description: 'O‘ynash' }, { command: 'til', description: 'Til / Язык / Language' }, { command: 'paysupport', description: 'Xaridni qaytarish' }, { command: 'support', description: 'Yordam' }, { command: 'terms', description: 'Do‘kon shartlari' }] });
  await tg(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: 'O‘ynash', web_app: { url: env.SITE } } });
  const n = me.result.username, own = env.APP.split('/')[3];
  if (n !== own) return ['Bu boshqa bot', `Token @${n} botiniki, o‘yin esa @${own} ga ulangan.`];
  return [`@${n} ulandi`, me.result.supports_inline_queries ? 'Hammasi tayyor. Botga /start yozib ko‘ring. ' + (openShop(env) ? 'Do‘kon ochiq.' : 'Do‘kon yopiq: yordam uchun manzil (SUPPORT) yozilmagan.') : 'Bitta qadam qoldi: BotFather’ga /setinline yuboring, botni tanlang va "Soqqaga chaqirish" deb yozing.'];
}
const TGAPI = env => env.TG_API || 'https://api.telegram.org';
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const termsPage = (env, l) => new Response(`<!doctype html><html lang="${l}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(S[l].title)}</title><body style="margin:0;background:#c9efec;color:#07262d;font:17px/1.55 system-ui,sans-serif"><main style="max-width:60ch;margin:0 auto;padding:32px 20px"><h1 style="font-size:28px;line-height:1.15;margin:0 0 16px">${esc(S[l].title)}</h1><ul style="padding-left:20px;margin:0;display:grid;gap:12px">${S[l].terms(env.SUPPORT || '—').map(x => `<li>${esc(x).replace(/@(\w{5,32})/g, '<a href="https://t.me/$1" style="color:inherit">@$1</a>')}</li>`).join('')}</ul></main>`, { headers: { 'content-type': 'text/html;charset=utf-8' } });
const page = ([h, p]) => new Response(`<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soqqa boti</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;padding:24px;box-sizing:border-box;background:#1fb0aa;color:#07262d;font:18px/1.5 system-ui,sans-serif;text-align:center"><h1 style="margin:0;font-size:32px;line-height:1.15">${esc(h)}</h1><p style="margin:0;max-width:44ch">${esc(p)}</p>`, { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store' } });

export default {
  async fetch(req, all, ctx) {
    const env = { ...all, RAW: all.BOT_TOKEN, BOT_TOKEN: find(all), HOME: new URL(req.url).origin };
    const url = new URL(req.url), cors = { 'access-control-allow-origin': new URL(env.SITE).origin, 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'origin' };
    if (url.pathname === '/invite' || url.pathname === '/shop' || url.pathname === '/buy') {
      if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
      if (req.method !== 'POST' || !env.BOT_TOKEN) return new Response(null, { status: 404 });
      const r = url.pathname === '/invite' ? await invite(req, env) : await shop(req, env, url.pathname === '/buy').catch(e => (console.log(String(e)), { error: 'server' })); return Response.json(r, { status: r.error ? 400 : 200, headers: cors });
    }
    if (url.pathname === '/tg' && req.method === 'POST') {
      if (!env.BOT_TOKEN || !same(req.headers.get('x-telegram-bot-api-secret-token') || '', await hookKey(env))) return new Response(null, { status: 403 });
      const u = await req.json().catch(() => null);
      /* to‘lov saqlanmasa, 500 qaytadi va Telegram xabarni qayta yuboradi: xarid yo‘qolmaydi */
      if (u && (u.message?.successful_payment || u.message?.refunded_payment || u.pre_checkout_query)) { try { await update(u, env); return new Response('ok'); } catch (e) { console.log(String(e)); return new Response(null, { status: 500 }); } }
      if (u) ctx.waitUntil(update(u, env).catch(e => console.log(String(e)))); return new Response('ok');
    }
    if (url.pathname === '/terms' && req.method === 'GET') return termsPage(env, lang(url.searchParams.get('l')));
    if (/^\/bot\/?$/.test(url.pathname) && req.method === 'GET') return page(await setup(url.origin, env));
    return new Response(null, { status: 404 });
  },
};
