# Niholzor — ko‘chatlar internet-do‘koni

Niholzor — HTML5, CSS3 va Vanilla JavaScript asosida tayyorlangan responsive katalog va savatchali do‘kon. Buyurtmalar Vercel Serverless Function orqali Telegram botga yuboriladi.

## 1. Loyihani ishga tushirish

Oddiy statik ko‘rish uchun `index.html` faylini ochish mumkin, lekin Telegram API ishlashi uchun Vercel Functions talab qilinadi. Tavsiya etilgan usul:

1. Node.js LTS va Git o‘rnating.
2. Vercel CLI o‘rnating: `npm i -g vercel`.
3. Loyiha papkasida terminal oching.
4. `npm install` (loyihada qo‘shimcha paketlar talab qilinmaydi).
5. `vercel dev` buyrug‘ini bajaring.
6. Saytni terminal ko‘rsatgan localhost manzilida oching.

## 2. GitHub'ga yuklash

1. GitHub'da yangi, **Private** yoki Public repository yarating.
2. Ushbu loyiha papkasida:
   ```bash
   git init
   git add .
   git commit -m "Initial Niholzor website"
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPOSITORY.git
   git push -u origin main
   ```
3. `USERNAME` va `REPOSITORY` o‘rniga o‘zingizning GitHub ma’lumotlaringizni yozing.
4. `.env` faylini hech qachon GitHub'ga yuklamang. `.gitignore` uni bloklaydi.

## 3. Telegram bot yaratish

1. Telegram'da `@BotFather` ni oching.
2. `/newbot` yuboring va ko‘rsatmalarga amal qiling.
3. BotFather bergan tokenni maxfiy saqlang. Uni hech kimga yubormang va frontend kodga qo‘ymang.
4. Yangi bot bilan Telegram'da chatni ochib, `/start` yuboring.
5. Shaxsiy chat uchun `CHAT_ID` ni aniqlashda botga xabar yuborib, `https://api.telegram.org/bot< BOT_TOKEN >/getUpdates` manzilidagi natijani ko‘rish mumkin. URL ichidagi tokenni hech kimga ko‘rsatmang. `message.chat.id` qiymati — CHAT_ID.
6. Guruhga buyurtma yuborish uchun botni guruhga qo‘shing, guruhda xabar yozing va `getUpdates` natijasidagi `message.chat.id` (ko‘pincha manfiy son) qiymatini oling. Botga kerakli ruxsatlar berilganini tekshiring.

> Tokenni brauzer manzili, ommaviy skrinshot yoki GitHub commit ichida qoldirmang. Agar token oshkor bo‘lsa, BotFather orqali yangilang.

## 4. Vercel'ga deploy qilish

1. Vercel'ga GitHub orqali kiring.
2. **Add New → Project** ni tanlang.
3. Niholzor repository'sini import qiling.
4. Framework Preset: **Other**; Build Command va Output Directory talab qilinmaydi (bo‘sh qoldiring).
5. **Environment Variables** bo‘limida quyidagilarni yarating:
   - `BOT_TOKEN` — BotFather tokeni.
   - `CHAT_ID` — shaxsiy chat yoki guruh ID raqami.
6. Deploy tugmasini bosing.
7. Deploy tugagach, domenni oching, mahsulotni savatchaga qo‘shing va test buyurtma yuboring.
8. Telegram'da xabar kelganini tekshiring.

Environment Variable o‘zgartirilganda yangi deployment (Redeploy) qiling. `BOT_TOKEN` va `CHAT_ID` faqat server muhitida turishi kerak.

## 5. Buyurtma oqimi va xavfsizlik

- `api/order.js` faqat POST so‘rovini qabul qiladi.
- Server mahsulot ID, miqdor, mavjudlik va narxni o‘z katalogidan tekshiradi. Brauzerdan yuborilgan narxga ishonmaydi.
- Ism, telefon, manzil, izoh va buyurtma identifikatori tekshiriladi.
- Telegram tokeni server environment variable'dan olinadi.
- Telegram API muvaffaqiyatli javob bermasa, frontend muvaffaqiyat xabarini ko‘rsatmaydi va savatchani tozalab yubormaydi.
- Takroriy yuborishni cheklash uchun idempotency kaliti va oddiy tezlik cheklovi mavjud.

**Muhim cheklov:** Vercel Function xotirasidagi takroriy buyurtma kalitlari doimiy saqlanmaydi va bir nechta server nusxalari o‘rtasida ulashilmaydi. Telegram vaqtincha ishlamasa, ushbu versiya buyurtmani ma’lumotlar bazasiga navbat sifatida saqlamaydi; mijoz savatchasini saqlab, qayta urinishi mumkin. Ishlab chiqarish (production) uchun buyurtmalar yo‘qolmasligi kafolati kerak bo‘lsa, Supabase/Postgres, Vercel KV/Redis yoki boshqa doimiy ma’lumotlar bazasi va retry queue qo‘shing.

## 6. Mahsulot rasmlari va katalog

`assets/images/` ichida yuborilgan 23 ta original rasm `photo_1.jpg` … `photo_23.jpg` nomlari bilan saqlangan. Katalog `js/products.js` ichida. Mahsulot nomlari ko‘rinadigan belgilar asosida berildi; ishonchli aniqlanmagan tur/navlar `note` maydonida alohida qayd etilgan. Rasmlar `object-fit: contain` bilan ko‘rsatiladi va kesib tashlanmaydi.

Narxlar, zaxira soni, nom va tavsiflar demo/boshlang‘ich qiymatlardir. Haqiqiy savdodan oldin `js/products.js` va `api/order.js` dagi katalog narxlari/zaxiralarini bir xil haqiqiy ma’lumotlarga yangilang. Frontend va server katalogi mos bo‘lishi shart.

## 7. Til, mavzu, saqlash

- Til tanlovi va tun-kun rejimi `localStorage` orqali saqlanadi.
- Savatcha va sevimlilar brauzerda saqlanadi.
- Mahsulotlar katalogi, qidiruv, kategoriya va narx bo‘yicha saralash, miqdor nazorati ishlaydi.
- To‘rtta til tanlovi mavjud. Asosiy navigatsiya va bosh sahifaning asosiy sarlavhalari tarjima qilingan; mahsulot tavsiflari va ayrim ikkilamchi sahifa matnlari hozircha o‘zbekcha qolgan. To‘liq lokalizatsiya uchun `js/app.js` dagi `translations` obyektini barcha kontent bilan kengaytiring.

## 8. Kirish, ro‘yxatdan o‘tish va aloqa

Kirish/ro‘yxatdan o‘tish oynalari ataylab soxta autentifikatsiya qilmaydi. Haqiqiy foydalanuvchi akkauntlari uchun Supabase Auth, Firebase Authentication yoki o‘zingizning xavfsiz backend autentifikatsiyangizni ulang. Kontakt formasi ham hozircha namoyish rejimida; haqiqiy yuborish uchun email/CRM backend qo‘shish kerak.

## 9. Tekshiruv ro‘yxati

- [ ] 23 ta mahsulot rasmi ochiladi.
- [ ] Kategoriya, qidiruv va saralash ishlaydi.
- [ ] Savatcha va miqdor boshqaruvi ishlaydi.
- [ ] Savatcha sahifa yangilanganda saqlanadi.
- [ ] Dark/Light rejimi va til tanlovi saqlanadi.
- [ ] Vercel Environment Variables kiritilgan.
- [ ] Botga `/start` yuborilgan va CHAT_ID tekshirilgan.
- [ ] Vercel'da test buyurtmasi Telegramga keladi.
- [ ] Telefon/planshetda ko‘rinish tekshiriladi.
- [ ] Brauzer konsoli va Vercel Function loglari tekshiriladi.

Telegram integratsiyasi real `BOT_TOKEN`, `CHAT_ID` va Vercel deployment bilan sinovdan o‘tkazilmaguncha ishlashi tasdiqlangan deb hisoblanmaydi.
