/* Botning doimiy yozuvlari: kirish oynasi, profil, buyruqlar ro‘yxati, /help, /qoida, /guruh, /dokon.
   Kirish oynasi, profil va buyruqlar Telegramga /bot sahifasi ochilganda yoziladi. Shu yerda o‘zgartiring, keyin /bot ni oching:
   BotFather’da qo‘lda yozilgani o‘sha payt bularga almashadi.
   Telefoni ruscha yoki inglizcha bo‘lgan o‘zbeklar ham ko‘p: ularga avval o‘zbekcha, pastida o‘sha til chiqadi. */
import { HOURS } from './shop.js';

/* bo‘sh chatda “Bu bot nima qila oladi?” ostida turadi, 512 belgigacha */
export const ABOUT = {
  uz: 'Bolalikdagi soqqa, endi telefonda!\n\nOrqaga torting, qo‘yib yuboring, urib chiqaring.\n\n👥 Do‘st bilan: u havolani ochishi bilan o‘yin boshlanadi\n🌐 Onlayn: raqib bir necha soniyada topiladi\n🏆 Guruhda: 2–8 kishi bir vaqtda otadi\n\nDoira, chuqurcha va oshiq. O‘yin bepul, hech narsa yuklab olinmaydi.',
  ru: 'Bolalikdagi soqqa, endi telefonda! Do‘st bilan, onlayn yoki guruhda 2–8 kishi.\n\nШарики из детства, теперь в телефоне! Потяните, отпустите, выбейте.\n\n👥 С другом: он открывает ссылку, и игра начинается\n🌐 Онлайн: соперник найдётся за несколько секунд\n🏆 В группе: 2–8 человек бросают одновременно\n\nКруг, лунки и альчики. Игра бесплатная, скачивать ничего не нужно.',
  en: 'Bolalikdagi soqqa, endi telefonda! Do‘st bilan, onlayn yoki guruhda 2–8 kishi.\n\nThe marbles we grew up with, now on your phone! Pull back, let go, knock them out.\n\n👥 With a friend: they open the link and the game starts\n🌐 Online: an opponent in a few seconds\n🏆 In a group: 2–8 players shoot at once\n\nRing, holes and bones. Free to play, nothing to download.',
};
/* profilda va bot havolasi yuborilganda chiqadi, 120 belgigacha */
export const SHORT = {
  uz: 'Bolalikdagi soqqa o‘yini: do‘st bilan, onlayn yoki guruhda 2–8 kishi. Doira, chuqurcha va oshiq.',
  ru: 'Bolalikdagi soqqa o‘yini. Шарики из детства: с другом, онлайн или в группе до 8 человек.',
  en: 'Bolalikdagi soqqa o‘yini. The childhood marbles game: with a friend, online or in a group of up to 8.',
};
const C = {
  start: ['O‘ynash', 'Играть', 'Play'], qoida: ['Qanday o‘ynaladi', 'Как играть', 'How to play'], guruh: ['Guruhda o‘ynash, 2–8 kishi', 'Играть в группе, 2–8 человек', 'Play in a group of 2–8'], dokon: ['Do‘kon', 'Магазин', 'Shop'],
  til: ['Tilni almashtirish', 'Сменить язык', 'Change language'], paysupport: ['Xaridni qaytarish', 'Вернуть покупку', 'Refund a purchase'], terms: ['Do‘kon shartlari', 'Условия магазина', 'Shop terms'], help: ['Yordam', 'Помощь', 'Help'],
  soqqa: ['Guruhda soqqa o‘ynash', 'Сыграть в Soqqa группой', 'Play Soqqa in this group'],
};
const LG = ['uz', 'ru', 'en'], MINE = ['start', 'qoida', 'guruh', 'dokon', 'til', 'paysupport', 'terms', 'help'], GROUP = ['soqqa', 'qoida'];
/* both: telefon tili bo‘yicha beriladigan ro‘yxat, o‘zbekchasi bilan birga. Tilni botda tanlagan odamga faqat o‘sha til */
const cmds = (l, keys, both) => { const i = LG.indexOf(l); return keys.map(k => ({ command: k, description: both && i ? `${C[k][0]} · ${C[k][i]}` : C[k][i] })); };
export const commands = (l, both) => cmds(l, MINE, both), groupCommands = l => cmds(l, GROUP, true);

const line = (l, k) => `/${k} ${C[k][LG.indexOf(l)].replace(/^./, x => x.toLowerCase())}`;
export const M = {
  uz: { b: { play: '▶️ O‘ynash', rules: '📖 Qoidalar', shop: '🛍 Do‘kon', open: '🛍 Do‘konni ochish', add: '➕ Guruhga qo‘shish', room: '▶️ Xona ochish', help: '💬 Yordam guruhi', d: 'Doira', c: 'Chuqurcha', o: 'Oshiq' },
    help: c => `<b>Soqqa boti</b>\n\n${MINE.slice(0, 7).map(k => line('uz', k)).join('\n')}\n\nSavol yoki muammo bo‘lsa, yozing: ${c}\nBu botdagi xaridlar bo‘yicha Telegram yordam xizmati javob bera olmaydi.`,
    what: c => `Men o‘yin botiman, yozganingizga javob bera olmayman. O‘ynash uchun pastdagi tugmani bosing.\n\nSavol yoki taklif bo‘lsa, yozing: ${c}`,
    rules: { d: '<b>Doira</b>\n\nDoiradagi soqqalarni tashqariga urib chiqaring. Har biri 1 ochko. Hammasini chiqarsangiz, yangisi teriladi.', c: '<b>Chuqurcha</b>\n\nO‘z soqqangiz bilan boshqa soqqalarni urib, chuqurchaga tushiring. Uzoq chuqurcha qimmatroq: 1, 2 va 3 ochko.\n\nO‘z soqqangiz tushib ketsa, shu davradagi qolgan otishlaringiz kuyadi.', o: '<b>Oshiq</b>\n\nQator turgan oshiqlarni chiziqdan tashqariga urib chiqaring. Har biri 1 ochko. Oshiq soqqadan og‘irroq sirpanadi, shuning uchun kuchli va aniq uring.' },
    all: 'Ikki kishi: 3 davra, har birida 3 tadan otasiz.\nGuruh: 3 davra, har birida 4 tadan, hamma bir vaqtda.\nMaydon hammaga bir xil teriladi.',
    group: '<b>Guruhda o‘ynash, 2–8 kishi</b>\n\n1. Botni guruhingizga qo‘shing, o‘yin posti o‘zi chiqadi.\n2. Kim o‘ynasa, postdagi «Kirish» tugmasini bosadi.\n3. Hamma bir vaqtda otadi, natija guruhga chiqadi.\n\nKeyingi safar guruhga /soqqa deb yozsangiz kifoya.',
    shop: `<b>Do‘kon</b>\n\nSoqqalar, maydonlar, izlar va effektlar. Faqat ko‘rinish o‘zgaradi, kuch hammada bir xil.\n\nHar birini sotib olishdan oldin o‘yinda bepul sinab ko‘rasiz. Yoqmasa, ${HOURS} soat ichida bir marta qaytarasiz: /paysupport` },
  ru: { b: { play: '▶️ Играть', rules: '📖 Правила', shop: '🛍 Магазин', open: '🛍 Открыть магазин', add: '➕ Добавить в группу', room: '▶️ Открыть комнату', help: '💬 Группа помощи', d: 'Круг', c: 'Лунки', o: 'Альчики' },
    help: c => `<b>Бот Soqqa</b>\n\n${MINE.slice(0, 7).map(k => line('ru', k)).join('\n')}\n\nВопрос или проблема? Напишите: ${c}\nПоддержка Telegram не помогает с покупками в этом боте.`,
    what: c => `Я игровой бот и не умею отвечать на сообщения. Чтобы играть, нажмите кнопку ниже.\n\nЕсть вопрос или идея? Напишите: ${c}`,
    rules: { d: '<b>Круг</b>\n\nВыбивайте шарики за пределы круга. Каждый даёт 1 очко. Выбьете все, и на поле выйдут новые.', c: '<b>Лунки</b>\n\nСвоим шариком загоняйте другие в лунки. Чем дальше лунка, тем дороже: 1, 2 и 3 очка.\n\nЕсли в лунку упадёт ваш шарик, оставшиеся броски в этом раунде сгорают.', o: '<b>Альчики</b>\n\nВыбивайте альчики из ряда за линию. Каждый даёт 1 очко. Они скользят тяжелее шариков, поэтому бейте сильно и точно.' },
    all: 'Вдвоём: 3 раунда по 3 броска.\nГруппой: 3 раунда по 4 броска, все бросают одновременно.\nПоле у всех одинаковое.',
    group: '<b>Игра в группе, 2–8 человек</b>\n\n1. Добавьте бота в свою группу, пост с игрой появится сам.\n2. Кто играет, нажимает в нём «Войти».\n3. Все бросают одновременно, результат приходит в группу.\n\nВ следующий раз просто напишите в группе /soqqa.',
    shop: `<b>Магазин</b>\n\nШарики, поля, следы и эффекты. Меняется только вид, сила у всех одинаковая.\n\nПеред покупкой любую вещь можно бесплатно попробовать в игре. Не понравится, вернёте один раз в течение ${HOURS} часов: /paysupport` },
  en: { b: { play: '▶️ Play', rules: '📖 Rules', shop: '🛍 Shop', open: '🛍 Open the shop', add: '➕ Add to a group', room: '▶️ Open a room', help: '💬 Help group', d: 'Ring', c: 'Holes', o: 'Bones' },
    help: c => `<b>Soqqa bot</b>\n\n${MINE.slice(0, 7).map(k => line('en', k)).join('\n')}\n\nQuestion or problem? Write to ${c}\nTelegram support can’t help with purchases made in this bot.`,
    what: c => `I’m a game bot, so I can’t reply to messages. Tap the button below to play.\n\nGot a question or an idea? Write to ${c}`,
    rules: { d: '<b>Ring</b>\n\nKnock the marbles out of the ring. Each one is 1 point. Clear them all and a new set appears.', c: '<b>Holes</b>\n\nUse your marble to knock the others into the holes. The farther the hole, the more it pays: 1, 2 and 3 points.\n\nIf your own marble falls in, you lose your remaining shots this round.', o: '<b>Bones</b>\n\nKnock the row of bones over the line. Each one is 1 point. They slide heavier than marbles, so hit hard and straight.' },
    all: 'Two players: 3 rounds, 3 shots each.\nGroup: 3 rounds, 4 shots each, everyone at once.\nEverybody gets the same field.',
    group: '<b>Group game, 2–8 players</b>\n\n1. Add the bot to your group and the game post appears by itself.\n2. Whoever wants to play taps Join.\n3. Everyone shoots at once and the result is posted in the group.\n\nNext time just send /soqqa in the group.',
    shop: `<b>Shop</b>\n\nMarbles, fields, trails and effects. Only the look changes, everyone plays with the same strength.\n\nYou can try any item in the game for free before buying. If you don’t like it, return it once within ${HOURS} hours with /paysupport` },
};
