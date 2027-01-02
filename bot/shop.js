/* Do‘kon: narx, to‘lov, qaytarish, sovg‘a. Narsalar ro‘yxati va narxlar ../goods.js da.
   Purse nomi bilan ikki xil xotira yuritiladi: "u<id>" har odamning xaridlari, "g<kod>" har bir sovg‘a. */
import G from '../goods.js';
import { sold, undone } from './stats.js';
import { hex, hmac, media, tg, user } from './tg.js';

/* reklama yoqilganda (config.js, SOQQA_ADS) buni ham true qiling: shartlarda reklama bandi chiqadi */
const ADS = false;

export const HOURS = 2; /* shuncha soat ichida o‘zi qaytara oladi. Har bir narsa faqat bir marta qaytariladi */
const GIFT = 21 * 864e5; /* ochilmagan sovg‘ani shuncha vaqtgacha qaytarsa bo‘ladi */
const LG = ['uz', 'ru', 'en'], nm = (id, l) => G.itemOf(id)?.n[LG.indexOf(l)] || id;
export const S = {
  uz: { k: { m: 'Maxsus soqqa.', f: 'Maydon ko‘rinishi.', i: 'Soqqa ortidan qoladigan iz.', e: 'Urib chiqarganda chiqadigan effekt.' }, look: 'Faqat ko‘rinishni o‘zgartiradi, kuchi hammada bir xil.', set: 'Ichida:', gift: 'Do‘stingizga sovg‘a.', mine: 'Bu sizda bor.', other: 'Bu hisob boshqa odamga ochilgan. O‘yindan o‘zingiz oching.', old: 'Bu narxning vaqti o‘tgan. O‘yindan qaytadan oching.',
    thanks: n => `Rahmat! «${n}» endi sizniki. O‘yinda «Do‘kon» bo‘limida turibdi.\n\nYoqmasa, ${HOURS} soat ichida /paysupport orqali bir marta qaytarishingiz mumkin.`,
    again: n => `Rahmat! «${n}» yana sizniki. O‘yinda «Do‘kon» bo‘limida turibdi.\n\nBuni oldin bir marta qaytargansiz, shuning uchun endi qaytarilmaydi.`, once: ' Oldin qaytarilgani uchun bu safar qaytarib bo‘lmaydi.',
    sent: n => `Sovg‘a tayyor: «${n}». Pastdagi tugma bilan do‘stingizga yuboring, u havolani ochishi bilan sovg‘a uniki bo‘ladi.\n\nU ochmaguncha /paysupport orqali qaytarib olishingiz mumkin.`, send: '🎁 Do‘stga yuborish', got: (a, n) => `${a || 'Do‘stingiz'} sovg‘angizni ochdi: «${n}».`, for: n => `Senga sovg‘a: «${n}»! Ochib ol.`, open: '🎁 Sovg‘ani ochish',
    none: `Hozir qaytariladigan xaridingiz yo‘q. Xaridni ${HOURS} soat ichida, har bir narsani bir marta qaytarish mumkin.`, list: 'Qaysi xaridni qaytaramiz? Yulduzlar to‘liq qaytadi, narsa o‘yindan olinadi.', back: (n, p) => `↩️ ${n}, ${p} ⭐`, sure: (n, p) => `«${n}» qaytarilsinmi? ${p} ⭐ hisobingizga qaytadi, narsa o‘yindan olinadi.`, yes: 'Ha, qaytarish', no: 'Yo‘q, qolsin', kept: 'Yaxshi, sizda qoladi.', done: (n, p) => `Qaytarildi: «${n}», ${p} ⭐.`, fail: 'Hozir qaytarib bo‘lmadi. Birozdan keyin yana urinib ko‘ring.', late: 'Qaytarish muddati o‘tgan.', taken: 'Sovg‘a allaqachon ochilgan, endi qaytarib bo‘lmaydi.',
    help: c => `Savol yoki muammo bo‘lsa, yozing: ${c}\nXaridni qaytarish: /paysupport\nShartlar: /terms\n\nBu botdagi xaridlar bo‘yicha Telegram yordam xizmati javob bera olmaydi.`, title: 'Soqqa do‘koni shartlari',
    terms: c => ['Do‘kondagi soqqa, maydon, iz va effektlar faqat ko‘rinishni o‘zgartiradi. O‘yinda hech qanday ustunlik bermaydi.', 'To‘lov Telegram Stars bilan qilinadi. Narsa to‘lagan Telegram akkauntiga biriktiriladi.', 'Sotib olishdan oldin har bir narsani o‘yinda bepul sinab ko‘rsa bo‘ladi.', `Xaridni ${HOURS} soat ichida botda /paysupport orqali o‘zingiz qaytarishingiz mumkin. Yulduzlar to‘liq qaytadi, narsa o‘yindan olinadi.`, 'Har bir narsa bir marta qaytariladi. Qaytarilgan narsani yana sotib olsangiz, ikkinchi marta qaytarilmaydi.', 'To‘plam butunicha qaytariladi.', 'Sovg‘ani do‘stingiz ochmaguncha qaytarib olishingiz mumkin. Ochilgandan keyin u do‘stingizniki.', `To‘lov o‘tib, narsa ochilmay qolsa, vaqtidan qat’i nazar yulduzlarni qaytaramiz. Yozing: ${c}`, 'Narsalarni pulga, yulduzga yoki boshqa narsaga almashtirib bo‘lmaydi. O‘yinda hech narsa tikilmaydi.', '18 yoshga to‘lmagan bo‘lsangiz, sotib olishdan oldin ota-onangizdan ruxsat oling.', `Bu do‘kondagi xaridlar bo‘yicha Telegram yordam xizmati javob bera olmaydi. Bizga yozing: ${c}`, 'O‘yinni yaxshilash uchun nechta o‘yin o‘ynalgani va do‘konda nimalar ko‘rilganini sanaymiz. Bu hisobda ismingiz va Telegram raqamingiz yozilmaydi.', ...(ADS ? ['O‘yinda reklama bor, uni AdsGram ko‘rsatadi. Buning uchun AdsGram Telegram raqamingiz va telefoningiz haqidagi ma’lumotni olishi mumkin. Do‘kondan biror narsa olsangiz, o‘yindan keyingi reklama chiqmaydi.'] : []), 'Onlayn o‘yinda raqibingiz Telegramdagi ismingizni ko‘radi. Ismi yonida “bot” yozilgan raqib odam emas, kompyuter.'] },
  ru: { k: { m: 'Особый шарик.', f: 'Вид поля.', i: 'След за шариком.', e: 'Эффект при выбивании.' }, look: 'Меняется только вид, сила у всех одинаковая.', set: 'Внутри:', gift: 'Подарок другу.', mine: 'Это у вас уже есть.', other: 'Счёт открыт для другого человека. Откройте свой в игре.', old: 'Время этой цены вышло. Откройте счёт в игре заново.',
    thanks: n => `Спасибо! «${n}» теперь ваш. Ищите в разделе «Магазин» в игре.\n\nЕсли не понравится, в течение ${HOURS} часов можно один раз вернуть: /paysupport.`,
    again: n => `Спасибо! «${n}» снова ваш. Ищите в разделе «Магазин» в игре.\n\nВы уже возвращали эту покупку, поэтому теперь вернуть её нельзя.`, once: ' Вы уже возвращали это, поэтому второй раз вернуть нельзя.',
    sent: n => `Подарок готов: «${n}». Отправьте его другу кнопкой ниже. Как только он откроет ссылку, подарок станет его.\n\nПока друг не открыл, подарок можно вернуть: /paysupport.`, send: '🎁 Отправить другу', got: (a, n) => `${a || 'Ваш друг'}: подарок «${n}» открыт.`, for: n => `Тебе подарок: «${n}»! Открывай.`, open: '🎁 Открыть подарок',
    none: `Сейчас нет покупок для возврата. Вернуть можно в течение ${HOURS} часов, каждую вещь один раз.`, list: 'Какую покупку вернуть? Звёзды вернутся полностью, вещь исчезнет из игры.', back: (n, p) => `↩️ ${n}, ${p} ⭐`, sure: (n, p) => `Вернуть «${n}»? ${p} ⭐ вернутся на ваш счёт, вещь исчезнет из игры.`, yes: 'Да, вернуть', no: 'Нет, оставить', kept: 'Хорошо, остаётся у вас.', done: (n, p) => `Возвращено: «${n}», ${p} ⭐.`, fail: 'Сейчас вернуть не получилось. Попробуйте чуть позже.', late: 'Срок возврата прошёл.', taken: 'Подарок уже открыт, вернуть его нельзя.',
    help: c => `Вопрос или проблема? Напишите: ${c}\nВернуть покупку: /paysupport\nУсловия: /terms\n\nПоддержка Telegram не помогает с покупками в этом боте.`, title: 'Условия магазина Soqqa',
    terms: c => ['Шарики, поля, следы и эффекты меняют только вид. Преимущества в игре они не дают.', 'Оплата в Telegram Stars. Покупка закрепляется за аккаунтом Telegram, с которого оплачена.', 'Перед покупкой любую вещь можно бесплатно попробовать в игре.', `В течение ${HOURS} часов покупку можно вернуть самому: команда /paysupport в боте. Звёзды возвращаются полностью, вещь исчезает из игры.`, 'Каждую вещь можно вернуть один раз. Если купить её снова, второго возврата не будет.', 'Набор возвращается целиком.', 'Подарок можно вернуть, пока друг его не открыл. После этого он принадлежит другу.', `Если оплата прошла, а вещь не открылась, вернём звёзды в любое время. Пишите: ${c}`, 'Вещи нельзя обменять на деньги, звёзды или что-то ещё. Ставок в игре нет.', 'Если вам нет 18 лет, спросите разрешения у родителей перед покупкой.', `Поддержка Telegram не помогает с покупками в этом магазине. Пишите нам: ${c}`, 'Чтобы улучшать игру, мы считаем, сколько игр сыграно и что смотрят в магазине. Имя и Telegram ID в эту статистику не записываются.', ...(ADS ? ['В игре есть реклама, её показывает AdsGram. Для этого AdsGram может получать ваш Telegram ID и данные о телефоне. Если вы купили что-нибудь в магазине, реклама после игры не показывается.'] : []), 'В онлайн-игре соперник видит ваше имя из Telegram. Соперник с пометкой «бот» не человек, а компьютер.'] },
  en: { k: { m: 'A special marble.', f: 'A look for the field.', i: 'A trail behind your marble.', e: 'An effect when you knock one out.' }, look: 'Only the look changes, everyone plays with the same strength.', set: 'Inside:', gift: 'A gift for a friend.', mine: 'You already have this.', other: 'This invoice was opened for someone else. Open your own from the game.', old: 'This price has expired. Open the invoice again from the game.',
    thanks: n => `Thank you! “${n}” is yours. Find it under Shop in the game.\n\nIf you don’t like it, you can return it once within ${HOURS} hours with /paysupport.`,
    again: n => `Thank you! “${n}” is yours again. Find it under Shop in the game.\n\nYou have already returned this once, so it can’t be returned again.`, once: ' You returned it before, so this time it can’t be returned.',
    sent: n => `Your gift is ready: “${n}”. Send it with the button below. It becomes your friend’s as soon as they open the link.\n\nUntil they open it, you can get your Stars back with /paysupport.`, send: '🎁 Send to a friend', got: (a, n) => `${a || 'Your friend'} opened your gift: “${n}”.`, for: n => `A gift for you: “${n}”! Open it.`, open: '🎁 Open the gift',
    none: `You have nothing to return right now. Returns work within ${HOURS} hours, once per item.`, list: 'Which purchase should we refund? You get all the Stars back and the item leaves the game.', back: (n, p) => `↩️ ${n}, ${p} ⭐`, sure: (n, p) => `Refund “${n}”? ${p} ⭐ go back to you and the item leaves the game.`, yes: 'Yes, refund', no: 'No, keep it', kept: 'Fine, it stays with you.', done: (n, p) => `Refunded: “${n}”, ${p} ⭐.`, fail: 'The refund didn’t go through. Try again shortly.', late: 'The return window has passed.', taken: 'The gift has been opened, so it can’t be returned.',
    help: c => `Question or problem? Write to ${c}\nRefund a purchase: /paysupport\nTerms: /terms\n\nTelegram support can’t help with purchases made in this bot.`, title: 'Soqqa shop terms',
    terms: c => ['Marbles, fields, trails and effects only change the look. They give no advantage in the game.', 'Payment is in Telegram Stars. The item belongs to the Telegram account that paid.', 'You can try any item in the game for free before buying.', `Within ${HOURS} hours you can refund a purchase yourself with /paysupport in the bot. All Stars are returned and the item leaves the game.`, 'Each item can be returned once. If you buy it again, there is no second refund.', 'A set is returned as a whole.', 'You can take a gift back until your friend opens it. After that it is theirs.', `If you paid and the item did not appear, we refund the Stars at any time. Write to ${c}`, 'Items can’t be exchanged for money, Stars or anything else. Nothing is wagered in the game.', 'If you are under 18, ask a parent before buying.', `Telegram support can’t help with purchases from this shop. Write to us: ${c}`, 'To improve the game we count how many games are played and what people view in the shop. Your name and Telegram ID are not kept in these counts.', ...(ADS ? ['The game has ads, shown by AdsGram. To do this, AdsGram may receive your Telegram ID and details about your phone. If you buy anything in the shop, ads after games are not shown.'] : []), 'In online games your opponent sees your Telegram first name. An opponent marked “bot” is a computer, not a person.'] },
};
export class Purse {
  constructor(state) { this.s = state.storage; }
  async fetch(req) {
    const q = await req.json();
    /* sovg‘a xotirasi */
    if (q.op === 'gift') { if (!(await this.s.get('gift')) || q.again) await this.s.put('gift', q.gift); return Response.json({ gift: await this.s.get('gift') }); }
    if (q.op === 'look' || q.op === 'claim' || q.op === 'void') {
      const g = await this.s.get('gift'); if (!g) return Response.json({ gift: null });
      let ok = false; if (q.op === 'claim' && !g.void && (!g.by || g.by === q.uid)) { ok = true; if (!g.by) { g.by = q.uid; g.at2 = Date.now(); await this.s.put('gift', g); } }
      if (q.op === 'void' && !g.by && !g.void) { ok = true; g.void = 1; await this.s.put('gift', g); }
      return Response.json({ gift: g, ok });
    }
    const l = (await this.s.get('buys')) || [];
    if (q.op === 'add' && !l.some(x => x.charge === q.buy.charge)) { l.push(q.buy); await this.s.put('buys', l); }
    if (q.op === 'back') { const x = l.find(x => x.charge === q.charge); if (x && !x.back) { x.back = q.at; await this.s.put('buys', l); } }
    if (q.op === 'lang') await this.s.put('lang', q.lang);
    return Response.json({ buys: l, lang: (await this.s.get('lang')) || 'uz' });
  }
}
const cell = async (env, name, q) => { const r = await env.PURSE.get(env.PURSE.idFromName(name)).fetch('https://purse/', { method: 'POST', body: JSON.stringify(q) }); if (!r.ok) throw new Error('purse ' + r.status); return r.json(); };
export const purse = (env, uid, q = {}) => cell(env, 'u' + uid, q);
const gift = (env, code, q) => cell(env, 'g' + code, q);
const items = x => x.items || [x.id];
const owned = p => [...new Set(p.buys.filter(x => !x.back && !x.gift).flatMap(items))];
const returned = p => [...new Set(p.buys.filter(x => x.back && !x.gift).flatMap(items))];
export const openShop = env => !!(env.PURSE && env.SUPPORT);
const lang = l => (S[l] ? l : 'uz');
/* to‘lov yozuvi: s sotib olish, g sovg‘a . narsa . kim . til . vaqti . narxi . to‘plamdan nechanchilari. Uni faqat shu server yozadi */
const PAY = /^([sg])2\.([a-z-]{3,14})\.(\d+)\.(uz|ru|en)\.([0-9a-z]+)\.(\d+)\.([0-9a-f]+)$/, PAY1 = /^s1\.([a-z]+)\.(\d+)\.(uz|ru|en)$/;
const read = s => { const m = PAY.exec(s || ''); if (m) { const l = G.partsOf(m[2]), k = parseInt(m[7], 16); return G.itemOf(m[2]) ? { gift: m[1] === 'g', id: m[2], uid: m[3], l: m[4], at: parseInt(m[5], 36), n: +m[6], items: l.filter((_, i) => k >> i & 1) } : null; }
  const o = PAY1.exec(s || ''); return o && G.GOODS[o[1]] ? { gift: false, id: o[1], uid: o[2], l: o[3], at: 0, n: G.GOODS[o[1]].p, items: [o[1]] } : null; };

/* o‘yindan keladigan so‘rovlar: /shop ro‘yxat, /buy hisob ochish, /claim sovg‘ani olish */
export async function shop(req, env, path) {
  const text = await req.text(); if (text.length > 12000) return { error: 'size' };
  let q; try { q = JSON.parse(text); } catch { return { error: 'json' }; }
  const u = await user(env, String(q.d || '')); if (!u) return { error: 'auth' };
  if (!env.PURSE) return { error: 'closed' };
  const p = await purse(env, u.id), mine = owned(p), was = returned(p), now = Date.now(), l = lang(q.l);
  /* have: eski versiyada bepul ochilganlari. Ular to‘plam narxidan chiqariladi, lekin xarid ichida ham berilmaydi */
  const own = [...new Set([...mine, ...(Array.isArray(q.have) ? q.have.slice(0, 40).filter(x => G.GOODS[x]?.k === 'm') : [])])];
  if (path === '/claim') return claim(env, u, String(q.code || ''), l);
  if (path === '/shop') return { own: mine, was, hours: HOURS, open: openShop(env), terms: env.HOME + '/terms', deal: G.dealOf(own, now), goods: Object.fromEntries([...Object.keys(G.GOODS), ...Object.keys(G.SETS)].map(k => [k, G.priceOf(k, own, now)])) };
  const id = String(q.id || ''), g = G.itemOf(id), have = q.gift ? [] : own, n = g ? G.priceOf(id, have, now) : null;
  if (!g) return { error: 'id' }; if (!openShop(env)) return { error: 'closed' };
  const parts = G.partsOf(id), get = parts.filter(x => !have.includes(x)); if (!get.length) return { error: 'own' }; if (!n) return { error: 'over' };
  const mask = parts.reduce((a, x, i) => a | (get.includes(x) ? 1 << i : 0), 0).toString(16), T = S[l];
  const about = q.gift ? `${T.gift} ${T.look}` : (G.SETS[id] ? `${T.set} ${get.map(x => nm(x, l)).join(', ')}. ${T.look}` : `${T.k[g.k]} ${T.look}`) + (get.some(x => was.includes(x)) ? T.once : '');
  const r = await tg(env, 'createInvoiceLink', { title: nm(id, l), description: about.slice(0, 250), payload: `${q.gift ? 'g' : 's'}2.${id}.${u.id}.${l}.${now.toString(36)}.${n}.${mask}`, provider_token: '', currency: 'XTR', prices: [{ label: nm(id, l), amount: n }], photo_url: `${env.SITE}ad/s-${id}.jpg`, photo_width: 640, photo_height: 640 });
  return r.ok ? { url: r.result, n } : { error: 'telegram' };
}
/* to‘lovdan oldingi oxirgi tekshiruv: 10 soniya ichida javob berish shart. Hisob 3 soat amal qiladi */
export async function precheck(q, env) {
  const m = read(q.invoice_payload), l = lang(m?.l); let no = '';
  if (!m || !openShop(env) || q.currency !== 'XTR' || q.total_amount !== m.n || Date.now() - m.at > 3 * 36e5 || !G.onSale(m.id, Date.now() - 36e5)) no = S[l].old;
  else if (m.uid !== String(q.from.id)) no = S[l].other;
  else if (!m.gift) { const own = owned(await purse(env, q.from.id)); if (m.items.some(x => own.includes(x))) no = S[l].mine; }
  return tg(env, 'answerPreCheckoutQuery', no ? { pre_checkout_query_id: q.id, ok: false, error_message: no } : { pre_checkout_query_id: q.id, ok: true });
}
const pic = (env, id) => `${env.SITE}ad/s-${id}.jpg`;
const codeOf = async (env, charge) => hex(await hmac(env.BOT_TOKEN, 'gift:' + charge)).slice(0, 12);
export async function paid(m, env) {
  const p = m.successful_payment, k = read(p.invoice_payload); if (!k || p.currency !== 'XTR') { console.log('noma’lum to‘lov', p.telegram_payment_charge_id); return; }
  const charge = p.telegram_payment_charge_id, had = await purse(env, m.from.id), again = had.buys.some(x => x.charge === charge), now = Date.now(), l = k.l, name = nm(k.id, l);
  if (!again) await sold(env, m.from.id, { charge, at: now, id: k.id, stars: p.total_amount, gift: k.gift, name: String(m.from.first_name || '').slice(0, 20) });
  if (k.gift) {
    const code = await codeOf(env, charge);
    await gift(env, code, { op: 'gift', gift: { id: k.id, items: k.items, from: m.from.id, name: String(m.from.first_name || '').slice(0, 20), stars: p.total_amount, at: now, l } });
    await purse(env, m.from.id, { op: 'add', buy: { id: k.id, items: k.items, stars: p.total_amount, charge, at: now, till: now + GIFT, gift: code } });
    if (!again) await media(env, 'photo', m.chat.id, pic(env, k.id), S[l].sent(name), { reply_markup: { inline_keyboard: [[{ text: S[l].send, switch_inline_query: 'sovga ' + code }]] } });
    return;
  }
  await purse(env, m.from.id, { op: 'add', buy: { id: k.id, items: k.items, stars: p.total_amount, charge, at: now, till: now + HOURS * 36e5 } });
  const was = returned(had); if (!again) await media(env, 'photo', m.chat.id, pic(env, k.id), S[l][k.items.some(x => was.includes(x)) ? 'again' : 'thanks'](name), { reply_markup: { inline_keyboard: [[{ text: '▶️ ' + { uz: 'O‘ynash', ru: 'Играть', en: 'Play' }[l], web_app: { url: env.SITE } }]] } });
}
/* Telegramning o‘zi qaytargan to‘lov */
export async function pulled(uid, charge, env) { await undone(env, charge); const p = await purse(env, uid, { op: 'back', charge, at: Date.now() }), x = p.buys.find(x => x.charge === charge); if (x?.gift) await gift(env, x.gift, { op: 'void' }); }
/* ---------- sovg‘a ---------- */
async function claim(env, u, code, l) {
  if (!/^[0-9a-f]{12}$/.test(code)) return { error: 'code' };
  const g = (await gift(env, code, { op: 'look' })).gift; if (!g || g.void) return { error: 'gone' };
  if (g.from === u.id) return { error: 'self', id: g.id, open: !g.by }; if (g.by && g.by !== u.id) return { error: 'taken' };
  const own = owned(await purse(env, u.id)); if (!g.by && g.items.every(x => own.includes(x))) return { error: 'own', id: g.id };
  const c = await gift(env, code, { op: 'claim', uid: u.id }); if (!c.ok) return { error: 'taken' };
  await purse(env, u.id, { op: 'add', buy: { id: g.id, items: g.items, stars: 0, charge: 'gift-' + code, at: Date.now(), till: 0 } });
  if (!g.by) await media(env, 'photo', g.from, pic(env, g.id), S[lang(g.l)].got(String(u.first_name || '').slice(0, 20), nm(g.id, lang(g.l)))).catch(() => {});
  return { id: g.id, items: g.items, from: g.name };
}
export const giftFor = async (env, code, uid) => { const g = env.PURSE && /^[0-9a-f]{12}$/.test(code) ? (await gift(env, code, { op: 'look' })).gift : null; return g && !g.void && !g.by && g.from === uid ? g : null; };
export const giftText = (id, l) => ({ cap: S[l].for(nm(id, l)), btn: S[l].open });
/* ---------- qaytarish. Muddat xarid paytida va’da qilinganidek qoladi (eski xaridlarda 7 kun edi) ---------- */
const fresh = (x, p) => !x.back && x.stars > 0 && Date.now() < (x.till ?? x.at + 7 * 864e5) && (!!x.gift || !items(x).some(i => returned(p).includes(i)));
export async function refunds(chat, uid, env) {
  const p = await purse(env, uid), l = lang(p.lang), b = [];
  for (const [i, x] of p.buys.entries()) if (fresh(x, p) && (!x.gift || !(await gift(env, x.gift, { op: 'look' })).gift?.by)) b.push([{ text: S[l].back((x.gift ? '🎁 ' : '') + nm(x.id, l), x.stars), callback_data: 'rf:' + i }]);
  return tg(env, 'sendMessage', b.length ? { chat_id: chat, text: S[l].list, reply_markup: { inline_keyboard: b } } : { chat_id: chat, text: S[l].none + '\n\n' + S[l].help(env.SUPPORT || '—') });
}
export async function refundStep(c, m, env) {
  const p = await purse(env, c.from.id), l = lang(p.lang), x = p.buys[+m[2]], say = (text, kb) => tg(env, 'editMessageText', { chat_id: c.message.chat.id, message_id: c.message.message_id, text, ...(kb ? { reply_markup: { inline_keyboard: kb } } : {}) });
  if (m[1] === 'rn') return say(S[l].kept);
  if (!x || x.back) return say(S[l].none); if (!fresh(x, p)) return say(S[l].late);
  if (m[1] === 'rf') return say(S[l].sure(nm(x.id, l), x.stars), [[{ text: S[l].yes, callback_data: 'rg:' + m[2] }, { text: S[l].no, callback_data: 'rn:0' }]]);
  /* sovg‘a avval bekor qilinadi, shunda qaytarish paytida ochib olib bo‘lmaydi */
  let g = null; if (x.gift) { const v = await gift(env, x.gift, { op: 'void' }); if (!v.ok && !v.gift?.void) return say(S[l].taken); g = v.gift; }
  const r = await tg(env, 'refundStarPayment', { user_id: c.from.id, telegram_payment_charge_id: x.charge });
  if (!r.ok && !/ALREADY_REFUNDED/.test(r.description || '')) { if (g) { delete g.void; await gift(env, x.gift, { op: 'gift', again: 1, gift: g }); } return say(S[l].fail); }
  await purse(env, c.from.id, { op: 'back', charge: x.charge, at: Date.now() }); await undone(env, x.charge); return say(S[l].done(nm(x.id, l), x.stars));
}
