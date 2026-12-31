# Soqqa boti

Chaqiriqni GIF, matn va "O‘ynash" tugmasi bilan post qilib yuboradi, `/start` ga javob beradi va istalgan chatda `@soqqagamesbot` deb yozilganda ishlaydi.

Cloudflare’dagi `soqqa` Worker shu repo’ga ulangan: `main` ga yuklangan har o‘zgarish o‘zi o‘rnatiladi. Sozlamasi asosiy papkadagi `wrangler.jsonc` da.

1. Worker sozlamalarida, Variables and Secrets bo‘limida `BOT_TOKEN` nomli Secret bo‘lishi kerak. Token repo’ga yozilmaydi.
2. `https://soqqa.saqla.workers.dev/bot` ochilganda bot ulanadi va holatini ko‘rsatadi.
3. BotFather’da `/setinline` yoqilgan bo‘lishi kerak.

GIF’lar `ad/` papkasida: `d` doira, `c` chuqurcha, `o` oshiq, uch tilda.

## Do‘kon

Maxsus soqqalar Telegram Stars’ga sotiladi. Narx va nomlar `worker.js` boshidagi `GOODS` da, ko‘rinishi `art.js` da (`p` maydoni bir xil bo‘lsin).

- Do‘kon `wrangler.jsonc` dagi `SUPPORT` (yordam uchun Telegram manzili) yozilganda ochiladi.
- Kim nimani olgani Cloudflare’dagi `Purse` xotirasida turadi. `migrations` qatorini o‘chirmang.
- Odam 2 soat ichida `/paysupport` orqali o‘zi qaytara oladi (`HOURS`), har bir narsani bir marta.
- Yig‘ilgan yulduzlar Telegram’da, bot balansida ko‘rinadi.

## Do‘st bilan jonli o‘yin

`room.js` ikki kishini bitta xonaga ulaydi. Havola `?startapp=rd-abc123` ko‘rinishida: harf o‘yin turi (d doira, c chuqurcha, o oshiq), keyin 6 belgili xona kodi. Ikkalasi kirishi bilan o‘yin boshlanadi. Otish uchun 40 soniya (`TURN`), ikki marta ulgurmagan yutqazadi. Biri kirib, ikkinchisi ilovani yopgan bo‘lsa, bot uni chaqiradi.
