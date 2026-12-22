# SEO: backend, server va Crossref uchun vazifalar

Bu hujjat frontend'dan tashqaridagi qismlar uchun: nginx, Django va Crossref. Frontend qismi
tayyor (`src/config/journal.js`, `scripts/seo-prerender.js`).

Jurnal ma'lumotlarining yagona manbasi — [`src/config/journal.js`](src/config/journal.js).
Backend ham aynan shu qiymatlarni ishlatishi kerak:

| Maydon | Qiymat |
|---|---|
| Rasmiy nom | `O'zbekistonda professional ta'lim` (oddiy apostrof `'`, U+0027) |
| Inglizcha / ruscha | `Professional Education in Uzbekistan` / `Профессиональное образование в Узбекистане` |
| ISSN | `2181-3841` |
| Nashriyot | `Kasbiy ta'limni rivojlantirish instituti` (en: Institute for the Development of Vocational Education) |
| DOI prefiksi | `10.84031` |

---

## 1. nginx (server administratori) — MAJBURIY

Namuna: [`deploy/nginx-seo.conf`](deploy/nginx-seo.conf).

- `/` uchun `dist/prerender/home.html`, `/magazines`, `/announcements`, `/leadership`,
  `/contact` uchun esa `dist/prerender/<nom>.html` berilsin. Hozir hammasiga bitta
  umumiy `index.html` ketyapti va unda canonical, `<h1>` va JSON-LD yo'q.
- Mavjud bo'lmagan URL'lar **404** qaytarsin. Hozir `/nonexistent-xyz`, `/article/abc`
  va shunga o'xshash URL'lar 200 qaytaryapti (soft 404).
- `/api/`, `/media/`, `/article/{id}`, `/magazine/{id}`, `/sitemap-articles.xml` uchun
  Django proxy'lari hozirgidek qoladi.

Shu bandsiz bosh sahifaning server HTML'iga faqat yangi `<title>` va description tushadi.

## 2. Django SSR (`/article/{id}`, `/magazine/{id}`) — MAJBURIY

Hozirgi javob (2026-12-22, `curl https://journal.ktri.uz/article/195`):

```html
<title data-seo-ssr>… | KTRI Ilmiy jurnali</title>
<meta data-seo-ssr name="citation_journal_title" content="KTRI Ilmiy jurnali">
```

Kerakli o'zgarishlar:

1. **`citation_journal_title`** = `O'zbekistonda professional ta'lim`. Qiymat
   `settings.py`da bitta joyda saqlansin (masalan `JOURNAL_TITLE`), shablon yoki view
   ichida qattiq yozilmasin. Imkon bo'lsa `/api/journal-info/` orqali ham berilsin.
2. **`<title>` formati**:
   - maqola: `{Maqola sarlavhasi} | O'zbekistonda professional ta'lim`;
   - son: `O'zbekistonda professional ta'lim, 2026-yil 4-son` (nom bor, qo'shimcha suffiks kerak emas).
3. **`og:site_name`** = `O'zbekistonda professional ta'lim`. Yangi `dist/index.html`da shu
   qiymat bor, Django uni o'zgartirmasa yetarli.
4. **JSON-LD `ScholarlyArticle`** server javobining o'zida bo'lsin: Google Scholar va Bing
   JS'ni har doim ishlatmaydi. Tuzilma
   [`src/components/ArticleCitationMeta.jsx`](src/components/ArticleCitationMeta.jsx) dagi
   bilan bir xil: `headline`, `author[]`, `datePublished` (YYYY-MM-DD), `image`,
   `publisher`, `isPartOf` (PublicationIssue → Periodical, `issn`, `@id: https://journal.ktri.uz/#periodical`),
   `sameAs` va `identifier` (DOI: `https://doi.org/10.84031/...`).
   `<script>` ichida `<` belgisini `\u003c` bilan ekranlash kerak.
5. **Shablon**: Django `dist/index.html`ni shablon sifatida ishlatayotgan bo'lsa, har deploy'dan
   keyin yangi faylni o'qishiga ishonch hosil qiling. Yangi shablonda `<noscript>` ichida endi
   `<h1>` yo'q (sahifada ikkita `<h1>` bo'lmasligi uchun). `<title>`, description, og:type
   teglari va `<div id="root"></div>` formati o'zgarmagan.
6. Ixtiyoriy: `/announcements/{id}` uchun ham xuddi shunday SSR va mavjud bo'lmagan e'lon
   uchun 404. Hozir nginx ularga umumiy `prerender/spa.html`ni beradi.

7. **Bazadagi ma'lumotni bir xillashtirish.** `/api/jurnal-sonlari/` da sonlarning `title` va
   `description` maydonlarida nom `O‘zbekistonda professional ta'lim` / `“O‘zbekistonda
   professional ta’lim”` ko'rinishida (U+2018/U+2019 apostrof) turibdi, 2026-12-22 holatiga
   15 ta joyda. Ular rasmiy yozuvga, ya'ni `O'zbekistonda professional ta'lim` (U+0027) ga
   keltirilsin: admin panel orqali qo'lda yoki bir martalik data migration bilan. Faqat jurnal
   nomi almashtiriladi, boshqa o'zbekcha matndagi `ʻ`/`’` belgilariga tegilmaydi.
   **Imlo xatosi:** `“O‘ZBEBEKISTONDA PROFESSIONAL TA’LIM”` (ortiqcha «BE») quyidagi yozuvlarda bor:
   muhim sanalar id=3, 6, 7 va e'lonlar id=4, 6. Bu matn bosh sahifa hero'sida ko'rinadi. Admin
   panel → «Muhim sanalar» va «E'lonlar» bo'limlarida «O'zbekistonda professional ta'lim» deb tuzatilsin.

`sitemap-articles.xml` allaqachon avtomatik yaratiladi (2026-12-22 holatiga 111 maqola va 18 son). Bu yerda
o'zgarish kerak emas, faqat yangi nashrlar darhol tushishini nazorat qilib turing.

## 3. Crossref — MUHIM

Crossref'ga jurnal nomi xato bilan `KTRI Ilmiy jurnali` deb yuborilgan. Nomni o'zgartirish
uchun Crossref'ga so'rov yuboriladi. Sayt allaqachon faqat rasmiy nomni ishlatadi.
Hozirgi holat:

```
GET https://api.crossref.org/works/10.84031/ktri.2026.4.05
container-title: ["KTRI Ilmiy jurnali"]   ISSN: 2181-3841
```

- Crossref'da jurnal nomini (`<full_title>`) `O'zbekistonda professional ta'lim` ga o'zgartirish
  kerak. Jurnal darajasidagi nom o'zgarishi uchun Crossref support'ga murojaat qilinadi:
  ISSN 2181-3841 va prefiks 10.84031 ko'rsatiladi. Keyingi deposit'larda ham
  `<journal_metadata><full_title>` shu qiymat bilan yuborilsin.
- Mavjud DOI'lar metadata'sini yangi nom bilan qayta deposit qilish (metadata update) tavsiya etiladi.
- Ixtiyoriy: `<abbrev_title>`.

Bu Google Scholar'ning maqolalarni bitta jurnal ostida guruhlashi uchun muhim: Scholar
sahifadagi `citation_journal_title`ni Crossref/DOI ma'lumotlari bilan solishtiradi.
