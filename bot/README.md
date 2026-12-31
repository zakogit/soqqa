# Soqqa boti

Chaqiriqni GIF, matn va "O‘ynash" tugmasi bilan post qilib yuboradi, `/start` ga javob beradi va istalgan chatda `@soqqagamesbot` deb yozilganda ishlaydi.

Cloudflare’dagi `soqqa` Worker shu repo’ga ulangan: `main` ga yuklangan har o‘zgarish o‘zi o‘rnatiladi. Sozlamasi asosiy papkadagi `wrangler.jsonc` da.

1. Worker sozlamalarida, Variables and Secrets bo‘limida `BOT_TOKEN` nomli Secret bo‘lishi kerak. Token repo’ga yozilmaydi.
2. `https://soqqa.saqla.workers.dev/bot` ochilganda bot ulanadi va holatini ko‘rsatadi.
3. BotFather’da `/setinline` yoqilgan bo‘lishi kerak.

GIF’lar `ad/` papkasida: `d` doira, `c` chuqurcha, `o` oshiq, uch tilda.
