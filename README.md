# Chiziqjon

Mavzu yozasiz, dastur stikmen videoni tayyorlaydi (1280x720, ovoz va subtitr bilan).

## Render.com’ga joylash
1. Shu uch faylni GitHub repozitoriyasiga yuklang.
2. Render → New → Web Service → repozitoriyani tanlang.
3. Build command: `npm install`, Start command: `npm start`.
4. Environment bo‘limiga `CAPUZ_KEY` qo‘shing (qiymati: cpz_… kalitingiz).

GitHub Pages ishlamaydi, chunki u server ishga tushirmaydi.

## Ixtiyoriy sozlamalar
- `CAPUZ_VOICE` (standart: Davronbek)
- `DAILY_CHARS` (hamma uchun kunlik limit, standart: 20000)
- `IP_CHARS` (bitta foydalanuvchi uchun, standart: 4000)

Capuz ilovasida kalitga oylik chegara ham qo‘ying. Kalitni hech qachon GitHub’ga yozmang.
