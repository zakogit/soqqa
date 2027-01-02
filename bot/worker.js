/* Soqqa boti. Cloudflare Workers’da ishlaydi, tokeni BOT_TOKEN maxfiy qiymatida turadi (kodda emas).
   GET  /bot     botni ulaydi: webhook, menyu tugmasi, buyruqlar
   POST /tg      Telegram xabarlari: buyruqlar, guruh va @bot orqali chaqirish (yozuvlari matn.js da)
   POST /invite  o‘yindan: GIF, matn va tugmali postni tayyorlaydi
   POST /shop    o‘yindan: narxlar va odam sotib olgan soqqalar
   POST /buy     o‘yindan: Telegram Stars hisobini ochadi
   POST /claim   o‘yindan: sovg‘ani oladi
   GET  /terms   do‘kon shartlari
   WS   /room    do‘st bilan jonli o‘yin (room.js)
   WS   /party   guruh o‘yini, 2–8 kishi (party.js)
   POST /match   onlayn raqib qidirish (lobby.js)
   POST /ev      o‘yindan: hisob uchun hodisalar
   POST /stats   egasining dashboardi (panel.html, botda /panel) */
import { TOKEN, find, same, hookKey, media, tg, user } from './tg.js';
import { ABOUT, M, SHORT, commands, groupCommands } from './matn.js';
import { S, giftFor, giftText, openShop, paid, precheck, pulled, purse, refunds, refundStep, shop } from './shop.js';
import { events, isOwner, panel } from './stats.js';
export { user };
export { Stats } from './stats.js';
import { match } from './lobby.js';
export { Lobby } from './lobby.js';
import { bindParty, callText, joinKb, partyResult } from './party.js';
export { Party } from './party.js';
export { Purse } from './shop.js';
export { Room } from './room.js';
const T = {
  uz: { start: 'Bolalikdagi soqqa, endi telefonda.\n\nOrqaga torting, qo‘yib yuboring, urib chiqaring.\n\n👥 Do‘st bilan: u havolani ochishi bilan o‘yin boshlanadi\n🌐 Onlayn: raqib bir necha soniyada topiladi\n🏆 Guruhda: 2–8 kishi bir vaqtda otadi',
    play: 'O‘ynash', ask: 'Do‘stni chaqirish', many: 'Guruhda o‘ynash', wait: 'Soqqa o‘ynaymizmi? Kir, seni kutyapman!', both: 'Soqqa o‘ynaymizmi? Ikkalamiz «O‘ynash»ni bosishimiz bilan o‘yin boshlanadi.',
    solo: n => `5 otishda ${n} ochko oldim. Shu maydonda yutib ko‘r!`, ad: 'Bolalikdagi soqqa endi telefonda. Bir o‘ynab ko‘r!', d: 'Doira', c: 'Chuqurcha', o: 'Oshiq' },
  ru: { start: 'Soqqa: шарики из детства, теперь в телефоне.\n\nПотяните, отпустите, выбейте.\n\n👥 С другом: он открывает ссылку, и игра начинается\n🌐 Онлайн: соперник найдётся за несколько секунд\n🏆 В группе: 2–8 человек бросают одновременно',
    play: 'Играть', ask: 'Позвать друга', many: 'Играть в группе', wait: 'Сыграем в Soqqa? Заходи, жду тебя!', both: 'Сыграем в Soqqa? Игра начнётся, как только мы оба нажмём «Играть».',
    solo: n => `Мой счёт за 5 бросков: ${n}. Обыграй меня на той же площадке!`, ad: 'Шарики из детства теперь в телефоне. Попробуй!', d: 'Круг', c: 'Лунки', o: 'Альчики' },
  en: { start: 'Soqqa: the childhood marbles game, now on your phone.\n\nPull back, let go, knock them out.\n\n👥 With a friend: they open the link and the game starts\n🌐 Online: an opponent in a few seconds\n🏆 In a group: 2–8 players shoot at once',
    play: 'Play', ask: 'Invite a friend', many: 'Play in a group', wait: 'Fancy a game of Soqqa? Come in, I’m waiting!', both: 'Fancy a game of Soqqa? It starts as soon as we both tap Play.',
    solo: n => `My score in 5 shots: ${n}. Beat me on the same field!`, ad: 'The marbles we grew up with, now on your phone. Give it a go!', d: 'Ring', c: 'Holes', o: 'Bones' },
};
const lang = l => (T[l] ? l : 'uz');

/* s = sovg‘a, r = do‘st bilan xona, p = guruh xonasi (harfi o‘yin turi), g = 5 otish chaqirig‘i */
const PKEY = /^p([dco])-([a-z0-9]{6})$/, KEY = /^(s-([0-9a-f]{12})|[rp]([dco])-[a-z0-9]{6}|g\d-([dco])[hmbt]-[0-9a-z]{1,6}-[a-z0-9]{1,10}-[0-9a-z]{7,35}(?:_s[0-9a-z]{1,2})?)$/;

const clip = (env, name) => ({ mpeg4_url: `${env.SITE}ad/${name}.mp4`, /* iPhone bu yerda video kutadi, rasm bo‘lsa bo‘sh ko‘rinadi */ thumbnail_url: `${env.SITE}ad/t-${name}.mp4`, thumbnail_mime_type: 'video/mp4', mpeg4_width: 720, mpeg4_height: 720, mpeg4_duration: 6 });
const gif = (env, mode, l) => clip(env, `${mode}-${l}`), many4 = mode => (mode === 'd' ? 'g' : mode); /* guruh posti: hamma birga otayotgan klip */
/* o‘zbekchadan boshqa tilda yuborilsa, o‘yin ham o‘sha tilda ochiladi (qabul qilgan odam tilni o‘zi tanlamagan bo‘lsa) */
const link = (env, l, key) => { const k = [key, l === 'uz' ? '' : l].filter(Boolean).join('_'); return !k ? env.APP : k.length <= 512 ? `${env.APP}?startapp=${k}` : `${env.SITE}#${key}`; };
const button = (env, l, key) => ({ inline_keyboard: [[{ text: '▶️ ' + T[l].play, url: link(env, l, key) }]] });
const post = (env, l, mode, key, caption, id, title) => ({ type: 'mpeg4_gif', id, title, ...gif(env, mode, l), caption, reply_markup: button(env, l, key) });

const giftPost = (env, l, code, g) => { const x = giftText(g.id, l), p = `${env.SITE}ad/s-${g.id}.jpg`; return { type: 'photo', id: 's-' + code, photo_url: p, thumbnail_url: p, photo_width: 640, photo_height: 640, caption: x.cap, reply_markup: { inline_keyboard: [[{ text: x.btn, url: link(env, l, 's-' + code) }]] } }; };
const newCode = () => [...crypto.getRandomValues(new Uint8Array(6))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
async function invite(req, env) {
  const text = await req.text(); if (text.length > 12000) return { error: 'size' };
  let q; try { q = JSON.parse(text); } catch { return { error: 'json' }; }
  const u = await user(env, String(q.d || '')); if (!u) return { error: 'auth' };
  const l = lang(q.l), key = String(q.k || ''), m = KEY.exec(key);
  if (key && (!m || key.length > 1500)) return { error: 'key' };
  const n = Number.isInteger(q.n) && q.n >= 0 && q.n < 100 ? q.n : 0, t = T[l];
  const f = m?.[2] ? await giftFor(env, m[2], u.id) : null; if (m?.[2] && !f) return { error: 'gift' };
  if (f) { const r = await tg(env, 'savePreparedInlineMessage', { user_id: u.id, result: giftPost(env, l, m[2], f), allow_user_chats: true, allow_group_chats: true }); return r.ok ? { id: r.result.id } : { error: 'telegram' }; }
  const pk = PKEY.exec(key);
  if (pk && q.r && env.PARTY) { /* guruh o‘yinining natijasi: matnini telefon emas, xona yozadi */
    const x = await partyResult(env, pk[2], l); if (!x.text) return { error: 'result' };
    const r = await tg(env, 'savePreparedInlineMessage', { user_id: u.id, result: { type: 'mpeg4_gif', id: crypto.randomUUID(), title: 'Soqqa', ...clip(env, 'w'), caption: x.text, reply_markup: joinKb(env, l, pk[1], pk[2], true) }, allow_user_chats: true, allow_group_chats: true });
    return r.ok ? { id: r.result.id } : { error: 'telegram' };
  }
  const cap = !m ? t.ad : m[4] ? t.solo(n) : pk ? callText(l) : t.wait;
  const r = await tg(env, 'savePreparedInlineMessage', { user_id: u.id, result: post(env, l, pk ? many4(pk[1]) : m ? m[3] || m[4] : 'd', key, cap, crypto.randomUUID(), 'Soqqa'), allow_user_chats: true, allow_group_chats: true, allow_channel_chats: true });
  return r.ok ? { id: r.result.id } : { error: 'telegram' };
}
async function update(u, env) {
  if (u.pre_checkout_query) return precheck(u.pre_checkout_query, env);
  if (u.message?.successful_payment) return paid(u.message, env);
  if (u.message?.refunded_payment) return pulled(u.message.chat.id, u.message.refunded_payment.telegram_payment_charge_id, env);
  if (u.inline_query) {
    const c = /^sovga ([0-9a-f]{12})$/.exec((u.inline_query.query || '').trim())?.[1];
    if (c) { const g = await giftFor(env, c, u.inline_query.from.id); return tg(env, 'answerInlineQuery', { inline_query_id: u.inline_query.id, cache_time: 0, is_personal: true, results: g ? [giftPost(env, lang(g.l), c, g)] : [] }); }
    /* har chaqiruvga yangi xona: xabardagi tugmani ikkalasi bossa, o‘yin boshlanadi. Hamma til ketma-ket: avval o‘zbekcha. "ru" yoki "en" deb yozilsa, faqat o‘sha til */
    const q = (u.inline_query.query || '').trim().toLowerCase().slice(0, 2), ls = T[q] ? [q] : Object.keys(T), code = newCode(), many = /group/.test(u.inline_query.chat_type || ''); /* guruhda yozilsa, ikki kishilik emas, guruh o‘yini */
    return tg(env, 'answerInlineQuery', { inline_query_id: u.inline_query.id, cache_time: 0, is_personal: true, results: ls.flatMap(l => ['d', 'c', 'o'].map(m => post(env, l, many ? many4(m) : m, `${many ? 'p' : 'r'}${m}-${code}`, many ? callText(l) : T[l].both, `${m}-${l}`, T[l][m]))) });
  }
  if (u.callback_query) {
    const c = u.callback_query, go = /^(?:bo:(qoida|dokon)|qd:([dco]))$/.exec(c.data || ''), l = /^til:(\w\w)$/.exec(c.data || '')?.[1], rf = /^(rf|rg|rn):(\d{1,3})$/.exec(c.data || '');
    await tg(env, 'answerCallbackQuery', { callback_query_id: c.id });
    if (rf && c.message && env.PURSE) return refundStep(c, rf, env);
    if (go && c.message) { const q = await langOf(env, c.from), t = c.message.chat; return go[1] === 'dokon' ? shopMsg(env, t.id, q) : rulesMsg(env, t, q, go[2] || 'd', go[2] && c.message.message_id); }
    if (T[l] && env.PURSE) await purse(env, c.from.id, { op: 'lang', lang: l }).catch(e => console.log(String(e)));
    if (T[l] && c.message) await tg(env, 'editMessageMedia', { chat_id: c.message.chat.id, message_id: c.message.message_id, media: { type: 'animation', media: gif(env, 'd', l).mpeg4_url, width: 720, height: 720, duration: 6, caption: T[l].start }, reply_markup: menu(env, l, `${env.SITE}?til=${l}`) });
    if (T[l] && c.message?.chat.type === 'private') await ownMenu(env, c.from.id, l);
    return;
  }
  /* bot guruhga qo‘shildi: o‘yin posti darrov chiqadi */
  const a = u.my_chat_member; if (a) return /group/.test(a.chat.type) && /^(member|administrator)$/.test(a.new_chat_member?.status) && /^(left|kicked)$/.test(a.old_chat_member?.status) ? groupGame(a.chat.id, a.from, '', env, true) : undefined;
  const m = u.message; if (!m) return;
  if (/group/.test(m.chat.type)) { const c = /^\/(soqqa|qoida)(?:@(\w+))?(?:\s+(\S+))?/i.exec(m.text || ''); if (!c || c[2] && c[2].toLowerCase() !== env.APP.split('/')[3].toLowerCase()) return; return c[1].toLowerCase() === 'soqqa' ? groupGame(m.chat.id, m.from, c[3], env) : rulesMsg(env, m.chat, await langOf(env, m.from), 'd'); }
  if (m.chat.type !== 'private') return;
  const cmd = /^\/(start|play|til|paysupport|support|help|terms|panel|qoida|guruh|dokon|rasm)\b/.exec(m.text || '')?.[1];
  /* oddiy yozuv, rasm yoki ovoz: javobsiz qoldirmaydi. @bot orqali o‘zi yuborgan post va xizmat xabarlari bundan mustasno */
  if (!cmd && (m.via_bot || !['text', 'photo', 'sticker', 'voice', 'video', 'video_note', 'animation', 'audio', 'document'].some(k => m[k]))) return;
  if (cmd === 'panel') return panelMsg(m, env);
  /* kirish oynasidagi GIFni Telegram faqat BotFather orqali qo‘yadi: shu xabar unga forward qilinadi. Ro‘yxatda ko‘rinmaydi */
  if (cmd === 'rasm') return tg(env, 'sendAnimation', { chat_id: m.chat.id, animation: env.SITE + 'ad/b.mp4', width: 640, height: 360, caption: `Bu GIF botning kirish oynasi uchun.\n\n1. @BotFather’da /mybots, keyin @${env.APP.split('/')[3]}, Edit Bot, Edit Description Picture ni bosing.\n2. Shu GIFni BotFather’ga forward qiling.` });
  if (cmd === 'paysupport' && env.PURSE) return refunds(m.chat.id, m.from.id, env);
  const l = await langOf(env, m.from), X = M[l], say = (text, kb) => tg(env, 'sendMessage', { chat_id: m.chat.id, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: { inline_keyboard: kb } }), play = { text: X.b.play, web_app: { url: env.SITE } };
  if (!cmd) return say(X.what(env.SUPPORT || '—'), [[play], [{ text: X.b.rules, callback_data: 'bo:qoida' }, ...helpBtn(env, l)]]);
  if (cmd === 'qoida') return rulesMsg(env, m.chat, l, 'd');
  if (cmd === 'dokon') return shopMsg(env, m.chat.id, l);
  if (cmd === 'guruh') return media(env, 'gif', m.chat.id, gif(env, 'g', l).mpeg4_url, X.group, { parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: X.b.add, url: addUrl(env) }], [{ text: X.b.room, url: link(env, l, 'guruh') }]] } });
  if (cmd === 'paysupport' || cmd === 'support' || cmd === 'help') return say(X.help(env.SUPPORT || '—'), [[play], [{ text: X.b.rules, callback_data: 'bo:qoida' }, ...helpBtn(env, l)]]);
  if (cmd === 'terms') return tg(env, 'sendMessage', { chat_id: m.chat.id, text: S[l].title + '\n\n' + S[l].terms(env.SUPPORT || '—').map(x => '• ' + x).join('\n'), reply_markup: { inline_keyboard: [[{ text: X.b.open, url: link(env, l, 'shop') }]] } });
  const arg = (m.text.split(' ')[1] || '').replace(/_(ru|en)$/, ''), open = KEY.test(arg) ? null : env.SITE;
  const msg = { chat_id: m.chat.id, animation: gif(env, 'd', l).mpeg4_url, width: 720, height: 720, duration: 6, caption: T[l].start };
  const r = await tg(env, 'sendAnimation', { ...msg, reply_markup: menu(env, l, open, arg) });
  if (!r.ok) await tg(env, 'sendAnimation', { ...msg, reply_markup: { inline_keyboard: menu(env, l, open, arg).inline_keyboard.filter(x => !('switch_inline_query' in x[0])) } });
}
const langOf = async (env, from) => (env.PURSE && from ? lang((await purse(env, from.id).catch(() => ({}))).lang) : 'uz');
const addUrl = env => `https://t.me/${env.APP.split('/')[3]}?startgroup=guruh`, helpBtn = (env, l) => (/^@\w+$/.test(env.SUPPORT || '') ? [{ text: M[l].b.help, url: 'https://t.me/' + env.SUPPORT.slice(1) }] : []);
/* qoidalar: bitta xabar, pastdagi uch tugma GIF va yozuvni almashtiradi */
async function rulesMsg(env, chat, l, mode, edit) {
  const X = M[l], g = gif(env, 'q' + mode, l).mpeg4_url, text = X.rules[mode] + '\n\n' + X.all, own = chat.type === 'private';
  const reply_markup = { inline_keyboard: [['d', 'c', 'o'].map(k => ({ text: (k === mode ? '✓ ' : '') + X.b[k], callback_data: 'qd:' + k })), [own ? { text: X.b.play, web_app: { url: env.SITE } } : { text: X.b.play, url: link(env, l, 'guruh') }]] };
  if (edit) return tg(env, 'editMessageMedia', { chat_id: chat.id, message_id: edit, media: { type: 'animation', media: g, width: 720, height: 720, caption: text, parse_mode: 'HTML' }, reply_markup });
  return media(env, 'gif', chat.id, g, text, { parse_mode: 'HTML', reply_markup });
}
const shopMsg = (env, chat, l) => media(env, 'gif', chat, clip(env, 'k').mpeg4_url, M[l].shop, { parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: M[l].b.open, url: link(env, l, 'shop') }]] } });
/* til tanlangach, shu odamning buyruqlar ro‘yxati va pastdagi tugmasi ham o‘sha tilga o‘tadi */
async function ownMenu(env, id, l) {
  const own = (await isOwner(env, id).catch(() => false)) === true;
  await tg(env, 'setMyCommands', { commands: [...(own ? [PANEL] : []), ...commands(l)], scope: { type: 'chat', chat_id: id } });
  await tg(env, 'setChatMenuButton', { chat_id: id, menu_button: { type: 'web_app', text: T[l].play, web_app: { url: `${env.SITE}?til=${l}` } } });
}
/* guruhda /soqqa: tugmali post chiqadi va xona shu guruhga bog‘lanadi, natija ham shu yerga keladi */
async function groupGame(chat, from, kind, env, hint) {
  if (!env.PARTY) return; const l = await langOf(env, from), k = (kind || '').toLowerCase(), mode = /^(chuq|лун|hol)/.test(k) ? 'c' : /^(osh|альч|bon)/.test(k) ? 'o' : 'd', code = newCode();
  const r = await media(env, 'gif', chat, gif(env, many4(mode), l).mpeg4_url, callText(l, hint), { reply_markup: joinKb(env, l, mode, code) });
  if (r.ok && r.result?.message_id) await bindParty(env, code, { chat, mid: r.result.message_id, l, mode, plain: r.plain, hint });
}
const LN = { uz: 'O‘zbek', ru: 'Русский', en: 'English' }; /* qisqa: telefonda uchtasi bir qatorga sig‘sin */
const menu = (env, l, url, key) => ({ inline_keyboard: [
  [url ? { text: '▶️ ' + T[l].play, web_app: { url } } : { text: '▶️ ' + T[l].play, url: link(env, l, key) }],
  [{ text: T[l].ask, switch_inline_query: l === 'uz' ? '' : l }, { text: T[l].many, url: addUrl(env) }],
  [{ text: M[l].b.rules, callback_data: 'bo:qoida' }, { text: M[l].b.shop, callback_data: 'bo:dokon' }],
  Object.keys(LN).map(x => ({ text: (x === l ? '✓ ' : '') + LN[x], callback_data: 'til:' + x })),
] });
/* /panel: faqat egasiga. Boshqalar oddiy odamdek hech narsa ko‘rmaydi */
async function panelMsg(m, env) {
  const o = await isOwner(env, m.from.id), say = (text, kb) => tg(env, 'sendMessage', { chat_id: m.chat.id, text, ...(kb ? { reply_markup: { inline_keyboard: kb } } : {}) });
  if (o === null) return say(`Dashboard faqat ${env.SUPPORT} guruhi egasiga ochiladi. Sizni tanishim uchun botni shu guruhga admin qilib qo‘shing, keyin /panel ni qayta yozing.`, [[{ text: '➕ Guruhga qo‘shish', url: `https://t.me/${env.APP.split('/')[3]}?startgroup=panel&admin=pin_messages` }]]);
  if (!o) return;
  await tg(env, 'setMyCommands', { commands: [PANEL, ...commands(await langOf(env, m.from))], scope: { type: 'chat', chat_id: m.chat.id } });
  return say('📊 Soqqa dashboardi. O‘yinchilar, o‘yinlar va do‘kon, jonli raqamlar.', [[{ text: '📊 Dashboardni ochish', web_app: { url: env.SITE + 'panel.html' } }]]);
}
const PANEL = { command: 'panel', description: 'Dashboard (faqat sizga ko‘rinadi)' };
async function setup(origin, env) {
  if (!env.BOT_TOKEN) {
    if (Object.keys(env).some(k => TOKEN.test(k.trim()))) return ['Token nom maydoniga yozilgan', 'O‘sha qatorni o‘chiring. Qaytadan qo‘shib, nomiga BOT_TOKEN, qiymatiga tokenni yozing.'];
    if (typeof env.RAW === 'string' && env.RAW.trim()) return ['BOT_TOKEN qiymati tokenga o‘xshamaydi', 'Token raqamlar, ikki nuqta va harflardan iborat, masalan 123456789:AA… To‘liq nusxalab, qaytadan yozing.'];
    return ['Token hali yetib kelmadi', 'U Settings sahifasidagi eng yuqori Variables and Secrets bo‘limida turishi kerak. Pastdagi Build bo‘limiga yozilsa, bot uni ko‘rmaydi. Qo‘shgandan keyin Deploy bosilsin va shu sahifa yangilansin.'];
  }
  const me = await tg(env, 'getMe'); if (!me.ok) return ['Token noto‘g‘ri', 'BotFather bergan tokenni qayta nusxalab, BOT_TOKEN qiymatini almashtiring.'];
  const w = await tg(env, 'setWebhook', { url: origin + '/tg', secret_token: await hookKey(env), allowed_updates: ['message', 'inline_query', 'callback_query', 'pre_checkout_query', 'my_chat_member'] });
  if (!w.ok) return ['Botni ulab bo‘lmadi', String(w.description || '')];
  await tg(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: 'O‘ynash', web_app: { url: env.SITE } } });
  const n = me.result.username, own = env.APP.split('/')[3];
  if (n !== own) return ['Bu boshqa bot', `Token @${n} botiniki, o‘yin esa @${own} ga ulangan.`];
  /* kirish oynasi, profil yozuvi va buyruqlar: asosiysi o‘zbekcha, telefoni ruscha yoki inglizcha bo‘lsa ikki tilda */
  const set = await Promise.all(Object.keys(ABOUT).flatMap(l => { const c = l === 'uz' ? {} : { language_code: l }; return [['setMyDescription', { description: ABOUT[l], ...c }], ['setMyShortDescription', { short_description: SHORT[l], ...c }], ['setMyCommands', { commands: commands(l, true), ...c }], ['setMyCommands', { commands: groupCommands(l), scope: { type: 'all_group_chats' }, ...c }]]; }).map(async ([m, b]) => ((await tg(env, m, b)).ok ? '' : m)));
  const bad = [...new Set(set.filter(Boolean))].join(', ');
  return [`@${n} ulandi`, me.result.supports_inline_queries ? (bad ? `Bot ishlayapti, lekin ba’zi yozuvlar yangilanmadi (${bad}). Birozdan keyin shu sahifani qayta oching. ` : 'Hammasi tayyor. Botga /start yozib ko‘ring. ') + (openShop(env) ? 'Do‘kon ochiq.' : 'Do‘kon yopiq: yordam uchun manzil (SUPPORT) yozilmagan.') : 'Bitta qadam qoldi: BotFather’ga /setinline yuboring, botni tanlang va "Soqqaga chaqirish" deb yozing.'];
}
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const termsPage = (env, l) => new Response(`<!doctype html><html lang="${l}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(S[l].title)}</title><body style="margin:0;background:#c9efec;color:#07262d;font:17px/1.55 system-ui,sans-serif"><main style="max-width:60ch;margin:0 auto;padding:32px 20px"><h1 style="font-size:28px;line-height:1.15;margin:0 0 16px">${esc(S[l].title)}</h1><ul style="padding-left:20px;margin:0;display:grid;gap:12px">${S[l].terms(env.SUPPORT || '—').map(x => `<li>${esc(x).replace(/@(\w{5,32})/g, '<a href="https://t.me/$1" style="color:inherit">@$1</a>')}</li>`).join('')}</ul></main>`, { headers: { 'content-type': 'text/html;charset=utf-8' } });
const page = ([h, p]) => new Response(`<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Soqqa boti</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:12px;padding:24px;box-sizing:border-box;background:#1fb0aa;color:#07262d;font:18px/1.5 system-ui,sans-serif;text-align:center"><h1 style="margin:0;font-size:32px;line-height:1.15">${esc(h)}</h1><p style="margin:0;max-width:44ch">${esc(p)}</p>`, { headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-store' } });

export default {
  async fetch(req, all, ctx) {
    const env = { ...all, RAW: all.BOT_TOKEN, BOT_TOKEN: find(all), HOME: new URL(req.url).origin };
    const url = new URL(req.url), cors = { 'access-control-allow-origin': new URL(env.SITE).origin, 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'origin' };
    if (['/invite', '/shop', '/buy', '/claim'].includes(url.pathname)) {
      if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
      if (req.method !== 'POST' || !env.BOT_TOKEN) return new Response(null, { status: 404 });
      const r = url.pathname === '/invite' ? await invite(req, env) : await shop(req, env, url.pathname).catch(e => (console.log(String(e)), { error: 'server' })); return Response.json(r, { status: r.error ? 400 : 200, headers: cors });
    }
    if (url.pathname === '/ev' || url.pathname === '/stats' || url.pathname === '/match') {
      const from = req.headers.get('origin'), h = { ...cors, 'access-control-allow-origin': from, 'cache-control': 'no-store' }; if (![new URL(env.SITE).origin, url.origin].includes(from) || !env.BOT_TOKEN) return new Response(null, { status: 404 });
      if (req.method === 'OPTIONS') return new Response(null, { headers: h }); if (req.method !== 'POST') return new Response(null, { status: 404 });
      if (url.pathname === '/match') return Response.json(env.LOBBY ? await match(req, env).catch(e => (console.log(String(e)), {})) : {}, { headers: h });
      if (url.pathname === '/ev') { await events(req, env).catch(e => console.log('stats', String(e))); return new Response(null, { status: 204, headers: h }); }
      const r = await panel(req, env).catch(e => (console.log(String(e)), { error: 'server' })); return Response.json(r, { status: r.error ? 403 : 200, headers: h });
    }
    if (url.pathname === '/room' || url.pathname === '/party') {
      const c = url.searchParams.get('c') || '', from = req.headers.get('origin');
      if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
      const http = req.method === 'POST' && +req.headers.get('content-length') < 8000;
      const many = url.pathname === '/party', NS = many ? env.PARTY : env.ROOM;
      if (!NS || !/^[a-z0-9]{6}$/.test(c) || !(http || req.headers.get('upgrade') === 'websocket') || ![new URL(env.SITE).origin, url.origin].includes(from)) return new Response(null, { status: 404 });
      const r = await NS.get(NS.idFromName((many ? 'p' : 'r') + c)).fetch(req); return http ? new Response(r.body, { headers: { ...cors, 'access-control-allow-origin': from, 'content-type': 'application/json' } }) : r;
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
