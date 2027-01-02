# Soqqa boti

Chaqiriqni GIF, matn va "O‘ynash" tugmasi bilan post qilib yuboradi, `/start` ga javob beradi va istalgan chatda `@soqqagamesbot` deb yozilganda ishlaydi.

Cloudflare’dagi `soqqa` Worker shu repo’ga ulangan: `main` ga yuklangan har o‘zgarish o‘zi o‘rnatiladi. Sozlamasi asosiy papkadagi `wrangler.jsonc` da.

1. Worker sozlamalarida, Variables and Secrets bo‘limida `BOT_TOKEN` nomli Secret bo‘lishi kerak. Token repo’ga yozilmaydi.
2. `https://soqqa.saqla.workers.dev/bot` ochilganda bot ulanadi va holatini ko‘rsatadi.
3. BotFather’da `/setinline` yoqilgan bo‘lishi kerak.

GIF’lar `ad/` papkasida: `d` doira, `c` chuqurcha, `o` oshiq, uch tilda.

## Do‘kon

Narsalar, narxlar, to‘plamlar va kun narxi navbati bitta joyda: asosiy papkadagi `goods.js`. O‘yin ham, bot ham shundan oladi. To‘lov, qaytarish va sovg‘a `bot/shop.js` da.

- Narxni o‘zgartirish: `goods.js` dagi `p`. To‘plam narxi o‘zi hisoblanadi (`OFF`, 30% arzon).
- Kun narxi: `DEALS` ro‘yxati, har kuni Toshkent yarim tunida almashadi.
- Bayram narsalari: `till` sanasigacha sotiladi, olganlarda qoladi.
- Yangi narsa qo‘shish: `goods.js` ga qator, `art.js` ga chizmasi, `ad/s-<nomi>.jpg` (640x640) hisob rasmi.
- Do‘kon `wrangler.jsonc` dagi `SUPPORT` (yordam uchun Telegram manzili) yozilganda ochiladi.
- Kim nimani olgani Cloudflare’dagi `Purse` xotirasida turadi. `migrations` qatorlarini o‘chirmang.
- Odam 2 soat ichida `/paysupport` orqali o‘zi qaytara oladi (`HOURS`), har bir narsani bir marta. Sovg‘a ochilmaguncha qaytadi.
- Yig‘ilgan yulduzlar Telegram’da, bot balansida ko‘rinadi.

## Do‘st bilan jonli o‘yin

`room.js` ikki kishini bitta xonaga ulaydi. Havola `?startapp=rd-abc123` ko‘rinishida: harf o‘yin turi (d doira, c chuqurcha, o oshiq), keyin 6 belgili xona kodi. Ikkalasi kirishi bilan o‘yin boshlanadi. Otish uchun 40 soniya (`TURN`), ikki marta ulgurmagan yutqazadi. O‘yin tugamasdan chiqib ketgan odam 30 soniyada (`GRACE`) qaytmasa, hisob qanday bo‘lmasin, texnik mag‘lubiyat oladi; bot uni 5 soniyadan keyin ogohlantiradi. O‘zining hamma otishini otib bo‘lgan odam ketsa, hisob o‘z kuchida qoladi. Biri kirib, ikkinchisi ilovani yopgan bo‘lsa, bot uni chaqiradi.

## Dashboard (`/panel`)

Botga `/panel` deb yozilganda dashboard ochiladi (`panel.html`). Faqat `SUPPORT` guruhini ochgan odamga ko‘rinadi: bot buni Telegramdan so‘raydi, shuning uchun u guruhda admin bo‘lishi kerak. Guruhsiz ishlatish uchun Cloudflare’da `OWNER` o‘zgaruvchisiga Telegram raqamingizni yozing.

Hisob `stats.js` da yuritiladi. O‘yinchining ismi va Telegram raqami o‘rniga shifrlangan belgi saqlanadi.

## Onlayn raqib (`lobby.js`)

“Onlayn” tugmasi bosilganda o‘yin `POST /match` ga murojaat qiladi. Navbatda boshqa odam bo‘lsa, ikkalasiga bitta xona kaliti beriladi va o‘yin `room.js` da boshlanadi. 5 soniyada hech kim topilmasa, ismli bot bilan boshlanadi. Bot ismi yonida “bot” belgisi turadi. Odam bot bilan o‘ynab turganda ham navbatda qoladi, kimdir kirsa, unga taklif chiqadi.

Onlayn o‘yinga to‘g‘ridan to‘g‘ri havola: `https://t.me/soqqagamesbot/play?startapp=onlayn`

## Yozuvlar va GIFlar (`matn.js`, `ad/`)

Botning doimiy yozuvlari `matn.js` da, uch tilda. Kirish oynasi (“Bu bot nima qila oladi?”), profil yozuvi va buyruqlar ro‘yxati `/bot` sahifasi ochilganda Telegramga yoziladi, shuning uchun ularni BotFather’da emas, shu faylda o‘zgartiring. Telefoni ruscha yoki inglizcha odamga o‘zbekchasi bilan birga o‘sha tildagisi ham chiqadi, tilni botda tanlagan odamga faqat o‘sha til.

`ad/` dagi kliplar: `d c o` do‘stni chaqirish, `g` guruh o‘yini, `qd qc qo` qoidalar, `k` do‘kon, `w` guruh natijasi, `b` kirish oynasi (640×360), `s-…jpg` do‘kon narsalari. `t-` bilan boshlangani kichik nusxa.

Kirish oynasidagi GIFni faqat BotFather qo‘ya oladi: botga `/rasm` deb yozilsa, GIF qadamlari bilan keladi.

## Guruh o‘yini (`party.js`)

2 kishidan 8 kishigacha, hamma bir vaqtda otadi. Har davrada hammaga bir xil maydon beriladi, 3 davradan keyin o‘rinlar chiqadi. Ochkoni server hisoblaydi: har otish `engine.js` da qayta o‘ynaladi.

Telegram guruhida ikki yo‘l bor:

- Bot guruhga qo‘shiladi. O‘yin posti darrov chiqadi, keyin istalgan odam `/soqqa` deb yozsa, yangi post chiqadi (`/soqqa chuqurcha`, `/soqqa oshiq` ham bo‘ladi). Postda kim kirgani ko‘rinib turadi, oxirida natija guruhga keladi.
- Bot qo‘shilmagan guruhda `@soqqagamesbot` deb yozib, chiqqan kartalardan biri tanlanadi.

Bot guruhdagi boshqa xabarlarni o‘qimaydi. Yangi guruh o‘yiniga to‘g‘ridan to‘g‘ri havola: `https://t.me/soqqagamesbot/play?startapp=guruh`

Vaqtlar `party.js` boshida: davra 45 soniya, ikkinchi odam kirgandan keyin kutish 30 soniya, davralar orasi 8 soniya.
