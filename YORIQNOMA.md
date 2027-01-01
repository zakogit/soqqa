# Soqqani o‘z saytingiz va Telegram botga qo‘yish

Bu papka tayyor sayt. Server kerak emas, HTTPS bilan ishlaydigan oddiy fayl hosting yetadi (masalan, GitHub Pages).

## 1. Saytga qo‘yish

1. Papkadagi hamma faylni hostingning asosiy papkasiga yuklang. `index.html` nomi o‘zgarmasin.
2. Manzilni telefonda oching. Bir marta ochilgandan keyin o‘yin internetsiz ham ishlaydi.
3. Brauzer menyusidan «Bosh ekranga qo‘shish» bosilsa, o‘yin ilova kabi ochiladi.

## 2. Telegram botga ulash

1. Telegramda @BotFather ni oching va `/newbot` bilan bot yarating.
2. `/newapp` yuboring va botni tanlang. Nom, qisqa tavsif, rasm (`telegram-640x360.png`) va sayt manzilini bering. Oxirida qisqa nom so‘raydi, masalan `play`.
3. `config.js` faylida `SOQQA_BOT` ga bot va qisqa nomni yozing: `'botingiz_bot/play'`. Shundan keyin o‘yindagi hamma chaqiriq havolasi bot ichida ochiladi.
4. `/setmenubutton` bilan bot chatidagi tugmaga shu sayt manzilini bering.

5. Chaqiriq GIF va tugmali post bo‘lib borishi uchun `bot/README.md` dagi qadamlarni bajaring va berilgan manzilni `config.js` dagi `SOQQA_API` ga yozing. Bu bo‘sh tursa, chaqiriq oddiy havola bo‘lib ketadi.

Bot tokenini hech kimga bermang, bu papkaga ham yozmang. U faqat Cloudflare’dagi maxfiy maydonga yoziladi.

## 3. O‘yinchilar qaytishini o‘lchash

1. metrika.yandex.ru da hisoblagich oching.
2. Raqamini `config.js` dagi `SOQQA_METRIKA` ga yozing.
3. Ikkita maqsad qo‘shing (turi: JavaScript hodisa): `play` partiya tugaganda, `share` havola yuborilganda ishlaydi.

## 4. Reklama (AdsGram), hozircha o‘chiq

O‘yinchilar 1 000 taga yetganda yoqiladi: `config.js` dagi `SOQQA_ADS` ga `{ video: '69500', ekran: 'int-69501' }` yoziladi, `bot/shop.js` da `ADS = true` qilinadi. AdMob Telegram ichida ishlamaydi, shuning uchun AdsGram tanlangan.

1. partner.adsgram.ai da ro‘yxatdan o‘ting va ilovani qo‘shing: havolasi `https://t.me/soqqagamesbot/play`, sayti `https://zakogit.github.io/soqqa/`.
2. Yordam xizmatiga (support@adsgram.ai yoki @adsgram_supportbot) yozib, Gambling va Adult reklamalarini o‘chirtiring: o‘yinni bolalar ham o‘ynaydi.
3. Ikkita blok oching: Reward va Interstitial. Har birida Start bosing, shunda ular tekshiruvga ketadi.
4. Raqamlarini `config.js` dagi `SOQQA_ADS` ga yozing: `{ video: '1234', ekran: 'int-1234' }`. Bo‘sh qoldirilgani o‘chiq turadi.

Video evaziga do‘kondagi bitta narsa bir kunga beriladi, haftada bir marta. To‘liq ekranli reklama bot bilan har 3-o‘yindan keyin chiqadi. Yangi odamga, do‘st bilan o‘yinda va narsa sotib olgan odamga chiqmaydi.

## Yangilash

Fayllarni almashtirganda `sw.js` dagi `V` qiymatini ham o‘zgartiring, aks holda telefonlarda eski nusxa qolishi mumkin.
`engine.js` dagi fizikani o‘zgartirsangiz, `ENG` raqamini oshiring: eski havolalar yangi fizikada noto‘g‘ri ko‘rinadi.
