# KTRI ilmiy jurnal platformasi - umumiy hujjat

## 1. Platformaning maqsadi

**Jurnal ktri** — Kasbiy ta'limni rivojlantirish instituti ilmiy jurnali uchun elektron platformadir. Platforma jurnal haqida ma'lumot berish, ilmiy maqolalarni qabul qilish va tekshirish, mualliflar, taqrizchilar hamda administratorlar o'rtasidagi ishlash jarayonini boshqarish uchun yaratilgan.

Platforma quyidagi asosiy vazifalarni bajaradi:

- Ilmiy jurnal va uning muharririyati haqida jamoatchilikka ma'lumot berish;
- Jurnal sonlari, konferensiya to'plamlari, e'lonlar va muhim sanalarni namoyish qilish;
- Mualliflarga maqola yuborish imkonini berish;
- Maqolalarni taqrizlash jarayonini raqamlashtirish;
- Muallif, taqrizchi va administrator rollari bo'yicha boshqaruvni ajratish;
- Maqola holatini kuzatish va bildirishnomalar orqali xabardor qilish;
- To'lov jarayonini nazorat qilish;
- Jurnal kontentini backend API orqali boshqarish.

## 2. Hozirgi texnologik asos

- **Frontend:** React 19
- **Build va dev server:** Vite / Rolldown Vite
- **Routing:** React Router DOM
- **Holat boshqaruvi:** Zustand va React Context
- **UI:** Tailwind CSS, daisyUI, React Icons
- **Backend aloqasi:** REST API, `VITE_BASE_URL`
- **Autentifikatsiya:** JWT access va refresh token
- **Qo'shimcha integratsiyalar:** Google OAuth, PDF ko'rish, Swiper, React Toastify
- **SEO:** React Helmet va Structured Data
- **Xavfsizlik:** DOMPurify, authenticated fetch, API xatoliklarini markazlashtirilgan ishlash

Asosiy o'zgaruvchilar:

- `VITE_BASE_URL` — backend API manzili;
- `VITE_API_URL` — Google OAuth uchun ixtiyoriy API origin;
- Google OAuth Web Client ID — muhitga qarab Google login uchun ishlatiladi.

## 3. Platforma tuzilmasi

```text
src/
  components/      Qayta ishlatiladigan UI komponentlari
  constants/       Rollar va maqola statuslari
  context/         Auth, bildirishnoma, hero va global holatlar
  hooks/           API va umumiy React hooklari
  layouts/         Asosiy sahifa layouti
  pages/           Sahifalar va boshqaruv modullari
  store/           Zustand store'lari
  utils/           API, autentifikatsiya, formatlash va yordamchi funksiyalar
public/            Logotiplar, bannerlar, rasm, video va hujjatlar
```

## 4. Ommaviy sahifalar

### 4.1. Bosh sahifa

Bosh sahifada:

- Jurnal missiyasi;
- Jurnalning maqsad va vazifalari;
- Maqolalarni ko'rib chiqish tartibi;
- Nashr talablari;
- Ochiq ma'lumotlar va ruknlar;
- Jurnalning nashr siyosati;
- Jurnalga oid asosiy ma'lumotlar;
- Maqola berish havolasi;
- Yordamchi floating action va suhbat komponentlari mavjud.

### 4.2. Tahririyat

`/leadership` sahifasi backenddan tahririyat a'zolari ro'yxatini oladi va har bir a'zo uchun:

- Ism;
- Lavozim;
- Ilmiy daraja yoki kategoriya;
- Ish joyi;
- Telefon;
- Elektron pochta;
- Rasm

ma'lumotlarini ko'rsatadi.

### 4.3. E'lonlar

`/announcements` sahifasi:

- E'lonlar ro'yxatini;
- E'lon rasmi, sarlavhasi va sanasini;
- Ko'rishlar sonini;
- To'liq e'lon sahifasini (`/announcements/:id`);
- Tegishli admin e'lon boshqaruvi modulini

ta'minlaydi.

### 4.4. Nashrlar

`/magazines` sahifasi:

- Jurnal sonlari ro'yxatini;
- Konferensiya to'plamlarini;
- Yil bo'yicha filtr;
- Sarlavha bo'yicha qidiruv;
- Nashr sanasi va ko'rishlar sonini;
- Har bir sonning batafsil sahifasini (`/magazine/:id`);
- Ichidagi maqolalarga o'tishni (`/article/:articleId`)

namoyish qiladi.

### 4.5. Maqola tafsiloti

`/article/:articleId` sahifasi nashr etilgan maqola tafsilotlarini, faylni yoki tegishli ma'lumotlarni ko'rsatadi. Maqola metadata komponentlari, muallif/maqola ma'lumotlari va PDF ko'rish imkoniyati mavjud.

### 4.6. Aloqa

`/contact` sahifasi real vaqt kalendarini, aloqa ma'lumotlarini, ijtimoiy tarmoqlar havolalarini va murojaat formasini taqdim etadi.

Murojaat formasi:

- Ism, email, telefon, mavzu va xabar maydonlarini tekshiradi;
- O'zbekiston telefon raqami formatini tekshiradi;
- Ma'lumotni backend `/murojaat/` endpointiga yuboradi.

## 5. Autentifikatsiya

Platformada quyidagi hisob jarayonlari amalga oshirilgan:

- Ro'yxatdan o'tish;
- Elektron pochta yoki login orqali kirish;
- Google OAuth orqali kirish;
- Parolni unutish;
- Email tasdiqlash;
- Parolni tiklash;
- Access va refresh tokenlarni saqlash;
- Access token muddati tugaganda refresh qilish;
- Logout va local auth storage'ni tozalash;
- Himoyalangan sahifalar uchun foydalanuvchini login sahifasiga yo'naltirish.

Backend profil endpointi user ma'lumotlarini normalizatsiya qilib:

- Ism;
- Familiya;
- Email;
- Telefon;
- Tashkilot;
- Rol

ko'rinishida panelga beradi.

## 6. Foydalanuvchi rollari

### 6.1. MUALLIF

Muallifga berilgan imkoniyatlar:

- Dashboard;
- Shaxsiy maqolalar ro'yxati;
- Maqola yuborish;
- Maqola holatini kuzatish;
- To'lovlar bo'limi;
- Profil;
- Maqola tafsiloti;
- To'lov rekvizitlari;
- Rad etish sababi yoki admin/taqriz izohini ko'rish;
- FAQ / chat kabi yordam komponentlaridan foydalanish.

Muallif maqolani `/send-article` sahifasi orqali yuboradi. Formada bir nechta muallif, rukn, sarlavha, kalit so'zlar, annotatsiya, adabiyotlar ro'yxati va `.doc/.docx` fayl maydonlari bor.

### 6.2. TAQRIZCHI

Taqrizchiga berilgan imkoniyatlar:

- Faqat o'ziga tayinlangan maqolalarni ko'rish;
- Maqola faylini yuklab olish;
- Maqola annotatsiyasini ko'rish;
- Maqola uchun qabul yoki rad qarorini yuborish;
- Qaror uchun izoh matnini kiritish;
- Taqriz monitoringi;
- Profil va sozlamalar bo'limlari.

Taqrizchi uchun muallifning shaxsiy ma'lumotlari yashiriladi.

### 6.3. ADMIN

Admin eng keng huquqqa ega rol:

- Barcha maqolalarni ko'rish;
- Barcha foydalanuvchilarni ko'rish;
- Foydalanuvchi rolini Muallif yoki Taqrizchi qilib o'zgartirish;
- Maqola holatini boshqarish;
- Maqola qo'shish;
- Rukn bo'yicha taqrizchini tayinlash;
- Taqriz jarayonini kuzatish;
- Maqolani to'lovga yuborish;
- Maqolani to'lovsiz qabul qilish;
- Rad etish sababi va muallifga xabar berish;
- Maqolani nashrga tayyor holatga o'tkazish;
- Jurnal sonlarini qo'shish va tahrirlash;
- Muhim sanalarni boshqarish;
- E'lonlarni qo'shish, tahrirlash va o'chirish;
- To'lovlar jadvalini ko'rish.

## 7. Maqola hayotiy sikli

Maqola quyidagi asosiy bosqichlardan o'tadi:

1. **Yuborildi** — muallif maqola va faylni yuboradi.
2. **Admin dastlabki ko'rikdan o'tkazadi** — maqola to'lov bosqichiga yuborilishi yoki rad etilishi mumkin.
3. **To'lov kutilmoqda** — muallifga to'lov rekvizitlari ko'rsatiladi.
4. **To'lov qilindi** — to'lov tasdiqlangach admin maqolani taqrizchiga tayinlaydi.
5. **Tayinlandi** — taqrizchi uchun maqola ochiladi.
6. **Ko'rib chiqilmoqda** — taqrizchi materialni o'rganadi.
7. **Taqriz yuborildi** — taqrizchi qabul yoki rad qarorini beradi.
8. **Ijobiy / salbiy taqriz** — admin taqriz natijasini yakuniy ko'rib chiqadi.
9. **Qabul qilindi**, **rad etildi**, **qayta ko'rib chiqish** yoki **nashr etildi** — yakuniy holat belgilanadi.

Maqola statuslari va davlatlar rollarga mos ravishda `MUALLIF`, `TAQRIZCHI` va `ADMIN` panelida o'z nomlari bilan ko'rsatiladi.

## 8. Panel bo'limlari

Asosiy `/profile` paneli URLdagi `?tab=` parametri orqali ochiladi.

### Muallif bo'limlari

- `?tab=dashboard`
- `?tab=tolovlar`
- `?tab=profile`
- `?tab=settings`

### Taqrizchi bo'limlari

- `?tab=dashboard`
- `?tab=profile`
- `?tab=settings`

### Admin bo'limlari

- `?tab=dashboard`
- `?tab=users`
- `?tab=maqolalar`
- `?tab=maqola-qoshish`
- `?tab=jurnal-sonlar`
- `?tab=jurnal-son-qoshish`
- `?tab=muhim-sanalar`
- `?tab=elonlar`
- `?tab=tolovlar`
- `?tab=profile`
- `?tab=settings`

## 9. Muhim amalga oshirilgan funksiyalar

### Maqola boshqaruvi

- Maqola ro'yxatini yuklash;
- Maqola tafsilotini ko'rish;
- Maqola holatini filtrlash;
- Maqola statuslarini monitoringda ko'rsatish;
- Rukn bo'yicha taqrizchini tayinlash;
- Taqriz natijalarini ko'rish;
- Adminning yakuniy qarorini yuborish;
- Maqola fayllarini yuklab olish;
- Maqolaga rad sababi va admin izohini yozish;
- Maqolani nashr sanasi bilan tahrirlash;
- Maqolani jurnal soniga bog'lashga oid maydonlar bilan boshqarish.

### Jurnal sonlari

- Jurnal sonlari ro'yxatini ko'rsatish;
- Yangi son qo'shish;
- Mavjud sonni tahrirlash;
- Nashr sanasi, son nomeri, tavsif, rasm va PDF maydonlarini boshqarish;
- Konferensiya to'plami ekanini belgilash.

### Muhim sanalar

- Muhim sana ro'yxatini ko'rish;
- Yangi sana qo'shish;
- Mavjud sanani tahrirlash;
- Sanani o'chirish;
- Maqola qabul sanalari kabi ma'lumotlarni asosiy sahifa bilan bog'lash.

### E'lonlar

- E'lonlar ro'yxatini boshqarish;
- Sarlavha, matn, sana, rasm kabi maydonlarni saqlash;
- E'lonni tahrirlash;
- E'lonni o'chirish;
- Ommaviy sahifada e'lon tafsilotini ko'rsatish.

### Foydalanuvchilar

- Foydalanuvchilar ro'yxati;
- Qidiruv;
- Rol bo'yicha filter;
- Taqrizchi va oddiy foydalanuvchi rolini o'zgartirish;
- Foydalanuvchi statistikasi.

### Bildirishnomalar

- Backend `/xabarlar/` endpointi;
- Bildirishnomalar ro'yxati;
- O'qilgan holatga o'tkazish;
- Bildirishnomani o'chirish;
- Maqola statusiga mos avtomatik bildirishnomalar;
- Maqola holati o'zgarganda foydalanuvchini SMSga o'xshash xabar tizimi orqali xabardor qilishga tayyor yordamchi modullar.

## 10. To'lov integratsiyasi

Platformada CLICK to'lov oqimi uchun komponentlar va natijani qayta ishlash mavjud:

- Maqola uchun to'lov bosqichini ochish;
- To'lov rekvizitlari modalini ko'rsatish;
- `pending_payment_article_id` ni session storage'da saqlash;
- Payment callback parametrlarini `?payment_status` va `?payment_id` orqali qabul qilish;
- `/payment-result` sahifasiga yo'naltirish;
- `/v1/tolov/holati/:maqola_id/` orqali to'lov holatini tekshirish;
- Muvaffaqiyatli, bekor qilingan yoki xatolik holatlarini foydalanuvchiga toast orqali bildirish.

## 11. Asosiy sahifa marshrutlari

| Marshrut | Vazifa |
|---|---|
| `/` | Bosh sahifa |
| `/leadership` | Tahririyat |
| `/announcements` | E'lonlar ro'yxati |
| `/announcements/:id` | E'lon tafsiloti |
| `/magazines` | Jurnal sonlari |
| `/magazine/:id` | Jurnal soni tafsiloti |
| `/article/:articleId` | Maqola tafsiloti |
| `/send-article` | Maqola yuborish |
| `/contact` | Aloqa |
| `/login` | Kirish |
| `/register` | Ro'yxatdan o'tish |
| `/forgot-password` | Parolni unutish |
| `/verify-email` | Email tasdiqlash |
| `/reset-password` | Parolni tiklash |
| `/new-password` | Yangi parol |
| `/profile` | Rolga mos panel |
| `/profile/articles/:articleId` | Muallif maqola tafsiloti |
| `/payment-result` | To'lov natijasi |

## 12. Ishga tushirish

### O'rnatish

```powershell
npm install
```

### Development server

```powershell
npm run dev
```

Odatiy Vite manzili: `http://localhost:5173`

### Production build

```powershell
npm run build
npm run preview
```

### Lint tekshiruvi

```powershell
npm run lint
```

## 13. Muammo va cheklovlar

Hozirgi kod darajasida ayrim bo'limlar yoki integratsiyalar to'liq emas:

- **Profilni tahrirlash** interfeysi ko'rsatilgan bo'lsa-da, asosiy tugmalar hozirgi AdminPanel kodida nofaol;
- **Sozlamalar** bo'limida “ishlab chiqilmoqda” holati ko'rsatilgan;
- **SMS yuborish** modulida real SMS API ulanmagan — TODO holatida;
- `SETUP_USERS.md` va `SETUP_ADMIN.md` hujjatlaridagi eski mock/localStorage yo'riqnomalari hozirgi real backend rejasidan farq qilishi mumkin;
- Ayrim API kontraktlarini backend javobiga moslashtirish uchun qayta ishlash to'xtovsiz davom ettirilmoqda;
- Xalqaro indeks bazalari uchun bosh sahifadagi ro'yxat bo'sh turgan va backendga ulanadigan real indekslar borilganda yangilanishi kerak.

## 14. Hujjat maqsadi

Ushbu fayl loyiha uchun texnik va funksional umumiy ma'lumotnoma hisoblanadi. U:

- Platforma nima uchun yaratilganini;
- Hozircha nimalar amalga oshirilganini;
- Har bir rol nimani boshqara olishini;
- Maqola jarayoni qanday ishlashini;
- Qaysi sahifalar mavjudligini;
- Loyihani ishga tushirish tartibini

bir joyda tushunarli ko'rinishda hujjatlashtiradi.
