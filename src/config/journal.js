/**
 * Jurnal haqidagi rasmiy ma'lumotlar — YAGONA MANBA.
 *
 * Bu fayl ham brauzer kodida (SEO, citation_* teglar, JSON-LD), ham build vaqtida
 * Node'da (scripts/seo-prerender.js — bosh sahifa va statik sahifalarning server HTML'i,
 * sitemap.xml) ishlatiladi. Shuning uchun bu yerda faqat oddiy JS bo'lsin (JSX/import.meta yo'q).
 *
 * Nom o'zgarsa — faqat shu yerda o'zgartiring. Backend (Django SSR) ham aynan shu
 * qiymatlarni ishlatishi kerak (SEO_BACKEND_TODO.md ga qarang).
 */

export const JOURNAL = {
  siteUrl: "https://journal.ktri.uz",

  // Rasmiy nom (OAV guvohnomasi). Standart apostrof ' (U+0027) ishlatiladi.
  title: "O'zbekistonda professional ta'lim",
  titleEn: "Professional Education in Uzbekistan",
  titleRu: "Профессиональное образование в Узбекистане",
  // Qidiruvda uchraydigan yozilish variantlari (faqat alternateName/keywords uchun)
  titleVariants: ["O‘zbekistonda professional ta’lim", "Ozbekistonda professional talim"],

  issn: "2181-3841",
  doiPrefix: "10.84031",

  publisher: "Kasbiy ta'limni rivojlantirish instituti",
  publisherEn: "Institute for the Development of Vocational Education",
  publisherShort: "KTRI",
  publisherUrl: "https://ktri.uz",

  language: "uz",
  languages: ["uz", "ru", "en"],
  logo: "/new_logo_blue_2026.png",

  homeTitle: "O'zbekistonda professional ta'lim — ilmiy jurnal | KTRI",
  homeDescription:
    "«O'zbekistonda professional ta'lim» ilmiy jurnali, ISSN 2181-3841. Muassis: Kasbiy ta'limni rivojlantirish instituti. Kasbiy ta'lim va pedagogika.",
  defaultDescription:
    "«O'zbekistonda professional ta'lim» ilmiy jurnali (ISSN 2181-3841): kasbiy ta'lim va pedagogika bo'yicha ilmiy maqolalar, jurnal sonlari va e'lonlar.",
  keywords: [
    "O'zbekistonda professional ta'lim",
    "O‘zbekistonda professional ta’lim",
    "Ozbekistonda professional talim",
    "Professional Education in Uzbekistan",
    "Профессиональное образование в Узбекистане",
    "ilmiy jurnal",
    "kasbiy ta'lim",
    "pedagogika",
    "KTRI",
    "ISSN 2181-3841",
  ],
};

/**
 * Statik ochiq sahifalar: React (Helmet) va build-time prerender (server HTML) ikkalasi
 * shu qiymatlarni ishlatadi, sitemap.xml ham shu ro'yxatdan yasaladi.
 * Dinamik sahifalar (/article/{id}, /magazine/{id}) backend sitemap-articles.xml da.
 */
export const STATIC_PAGES = {
  home: {
    path: "/",
    title: JOURNAL.homeTitle,
    description: JOURNAL.homeDescription,
    h1: JOURNAL.title,
    changefreq: "weekly",
    priority: "1.0",
  },
  magazines: {
    path: "/magazines",
    title: "Jurnal sonlari",
    description:
      "«O'zbekistonda professional ta'lim» ilmiy jurnalining barcha sonlari va konferensiya to'plamlari: kasbiy ta'lim va pedagogika bo'yicha maqolalar. ISSN 2181-3841.",
    h1: "Jurnal sonlari",
    changefreq: "weekly",
    priority: "0.9",
  },
  announcements: {
    path: "/announcements",
    title: "E'lonlar",
    description:
      "«O'zbekistonda professional ta'lim» ilmiy jurnali e'lonlari: maqola qabuli, konferensiyalar va muhim sanalar.",
    h1: "E'lonlar",
    changefreq: "weekly",
    priority: "0.6",
  },
  leadership: {
    path: "/leadership",
    title: "Tahririyat",
    description:
      "«O'zbekistonda professional ta'lim» jurnali tahririyati: bosh muharrir, muharrir o'rinbosari va tahririyat hay'ati a'zolari.",
    h1: "Tahririyat",
    changefreq: "monthly",
    priority: "0.5",
  },
  contact: {
    path: "/contact",
    title: "Aloqa",
    description:
      "«O'zbekistonda professional ta'lim» jurnali tahririyati bilan bog'lanish: telefon, email, manzil va onlayn murojaat formasi.",
    h1: "Aloqa",
    changefreq: "monthly",
    priority: "0.4",
  },
};

/** Sarlavhada jurnal nomi bo'lmasa, oxiriga " | {jurnal nomi}" qo'shiladi */
export function pageTitle(title) {
  const t = String(title || "").trim();
  if (!t) return JOURNAL.title;
  const norm = (x) => normalizeApostrophes(x).toLowerCase();
  if (norm(t).includes(norm(JOURNAL.title))) return t;
  return `${t} | ${JOURNAL.title}`;
}

/** Apostrof variantlarini (‘ ’ ʻ ʼ `) standart ' ga keltiradi — nomlarni solishtirish uchun */
export function normalizeApostrophes(s) {
  return String(s || "").replace(/[‘’ʻʼ`´]/g, "'");
}

export function absoluteUrl(path, siteUrl = JOURNAL.siteUrl) {
  if (!path) return siteUrl;
  if (/^https?:\/\//i.test(path)) return path;
  return `${siteUrl.replace(/\/$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
}

/** schema.org Periodical — jurnalning o'zi */
export function periodicalSchema(siteUrl = JOURNAL.siteUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "Periodical",
    "@id": `${siteUrl}/#periodical`,
    name: JOURNAL.title,
    alternateName: [JOURNAL.titleEn, JOURNAL.titleRu, ...JOURNAL.titleVariants],
    issn: JOURNAL.issn,
    url: `${siteUrl}/`,
    image: absoluteUrl(JOURNAL.logo, siteUrl),
    inLanguage: JOURNAL.languages,
    about: ["Kasbiy ta'lim", "Pedagogika"],
    publisher: publisherSchema(),
  };
}

export function publisherSchema() {
  return {
    "@type": "Organization",
    name: JOURNAL.publisher,
    alternateName: [JOURNAL.publisherEn, JOURNAL.publisherShort],
    url: JOURNAL.publisherUrl,
  };
}

/** schema.org WebSite — Google natijalaridagi "sayt nomi" uchun */
export function websiteSchema(siteUrl = JOURNAL.siteUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: JOURNAL.title,
    alternateName: [JOURNAL.titleEn, JOURNAL.titleRu],
    url: `${siteUrl}/`,
    inLanguage: JOURNAL.language,
    publisher: publisherSchema(),
  };
}
