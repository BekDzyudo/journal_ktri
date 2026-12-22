/**
 * Build-time SEO prerender (Vite plagini).
 *
 * Nima uchun: sayt React SPA. nginx bosh sahifa va statik sahifalar uchun bitta umumiy
 * index.html ni beradi — JS ishlamaguncha hamma sahifada bir xil <title>, canonical yo'q,
 * <h1> yo'q. Maqola va son sahifalarini Django allaqachon meta-teglar bilan beradi;
 * qolgan ochiq sahifalar uchun shu plagin build vaqtida alohida HTML yasaydi.
 *
 * Natija (`vite build` dan keyin):
 *   dist/prerender/home.html           → "/"
 *   dist/prerender/<sahifa>.html       → "/magazines", "/leadership", ... (STATIC_PAGES)
 *   dist/prerender/spa.html            → login/profil va boshqa ichki SPA marshrutlari
 *   dist/prerender/404.html            → mavjud bo'lmagan URL'lar (status 404 bilan)
 *   dist/sitemap.xml                   → statik sahifalar (maqolalar: backend sitemap-articles.xml)
 *
 * dist/index.html ATAYLAB o'zgartirilmaydi: Django SSR uni shablon sifatida ishlatadi.
 * Qaysi URL qaysi faylni olishi nginx'da belgilanadi — deploy/nginx-seo.conf ga qarang.
 */
import fs from "node:fs";
import path from "node:path";
import {
  JOURNAL,
  STATIC_PAGES,
  pageTitle,
  periodicalSchema,
  websiteSchema,
  absoluteUrl,
} from "../src/config/journal.js";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// JSON-LD ichida "</script>" uchrasa teg yopilib qolmasin
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, "\\u003c");

const NAV_LINKS = [
  ["/", "Bosh sahifa"],
  ["/magazines", "Jurnal sonlari"],
  ["/announcements", "E'lonlar"],
  ["/leadership", "Tahririyat"],
  ["/contact", "Aloqa"],
];

function navHtml() {
  return `<nav><ul>${NAV_LINKS.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("")}</ul></nav>`;
}

function headTags({ siteUrl, title, description, canonicalPath, noindex = false, type = "website", ld = [] }) {
  const url = canonicalPath ? `${siteUrl}${canonicalPath}` : "";
  const image = absoluteUrl(JOURNAL.logo, siteUrl);
  const desc = description.length > 160 ? `${description.slice(0, 157).trimEnd()}...` : description;
  const t = [
    `<title>${esc(title)}</title>`,
    `<meta data-seo-ssr name="description" content="${esc(desc)}">`,
    `<meta data-seo-ssr name="keywords" content="${esc(JOURNAL.keywords.join(", "))}">`,
    `<meta data-seo-ssr name="robots" content="${noindex ? "noindex, follow" : "index, follow, max-image-preview:large"}">`,
    url && `<link data-seo-ssr rel="canonical" href="${esc(url)}">`,
    `<meta data-seo-ssr property="og:type" content="${type}">`,
    `<meta data-seo-ssr property="og:site_name" content="${esc(JOURNAL.title)}">`,
    `<meta data-seo-ssr property="og:locale" content="uz_UZ">`,
    `<meta data-seo-ssr property="og:title" content="${esc(title)}">`,
    `<meta data-seo-ssr property="og:description" content="${esc(desc)}">`,
    url && `<meta data-seo-ssr property="og:url" content="${esc(url)}">`,
    `<meta data-seo-ssr property="og:image" content="${esc(image)}">`,
    `<meta data-seo-ssr name="twitter:card" content="summary_large_image">`,
    `<meta data-seo-ssr name="twitter:title" content="${esc(title)}">`,
    `<meta data-seo-ssr name="twitter:description" content="${esc(desc)}">`,
    ...ld.map((o) => `<script data-seo-ssr type="application/ld+json">${jsonLd(o)}</script>`),
  ];
  return t.filter(Boolean).map((x) => `    ${x}`).join("\n");
}

/** index.html shablonidan sahifaga xos HTML yasaydi */
function renderPage(template, { head, body }) {
  let html = template
    .replace(/<title>[\s\S]*?<\/title>\s*/i, "")
    .replace(/<meta\s+name="description"[^>]*>\s*/gi, "")
    .replace(/<meta\s+property="og:[^"]*"[^>]*>\s*/gi, "");
  if (!html.includes('<div id="root"></div>')) {
    throw new Error('[seo-prerender] index.html da <div id="root"></div> topilmadi');
  }
  html = html.replace("</head>", `${head}\n  </head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  return html;
}

function homeBody() {
  return [
    `<h1>${esc(JOURNAL.title)}</h1>`,
    `<p>${esc(JOURNAL.publisher)} (${esc(JOURNAL.publisherShort)}) tomonidan nashr etiladigan ilmiy jurnal. ISSN ${esc(JOURNAL.issn)}. Mavzusi: kasbiy ta'lim, pedagogika, kadrlar tayyorlash va ta'lim menejmenti.</p>`,
    `<p>${esc(JOURNAL.titleEn)} / ${esc(JOURNAL.titleRu)}</p>`,
    navHtml(),
  ].join("");
}

function pageBody(page) {
  return [`<h1>${esc(page.h1)}</h1>`, `<p>${esc(page.description)}</p>`, navHtml()].join("");
}

function sitemapXml(siteUrl) {
  const urls = Object.values(STATIC_PAGES)
    .map(
      (p) =>
        `  <url>\n    <loc>${esc(`${siteUrl}${p.path}`)}</loc>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<!--
  Avtomatik yaratilgan (scripts/seo-prerender.js) — qo'lda tahrirlamang.
  Statik sahifalar. Maqolalar va jurnal sonlari backend yaratadigan /sitemap-articles.xml da.
-->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function buildPrerenderFiles(distDir, siteUrl = JOURNAL.siteUrl) {
  siteUrl = siteUrl.replace(/\/$/, "");
  const template = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
  const outDir = path.join(distDir, "prerender");
  fs.mkdirSync(outDir, { recursive: true });
  const written = [];
  const write = (name, content) => {
    fs.writeFileSync(path.join(outDir, name), content);
    written.push(`prerender/${name}`);
  };

  for (const [key, page] of Object.entries(STATIC_PAGES)) {
    const isHome = key === "home";
    const title = pageTitle(page.title);
    const head = headTags({
      siteUrl,
      title,
      description: page.description,
      canonicalPath: page.path,
      ld: isHome ? [periodicalSchema(siteUrl), websiteSchema(siteUrl)] : [],
    });
    write(`${key}.html`, renderPage(template, { head, body: isHome ? homeBody() : pageBody(page) }));
  }

  // Ichki SPA marshrutlari (login, profil, e'lon tafsiloti...) — canonical'siz umumiy qobiq
  write(
    "spa.html",
    renderPage(template, {
      head: headTags({ siteUrl, title: JOURNAL.title, description: JOURNAL.defaultDescription }),
      body: "",
    }),
  );

  write(
    "404.html",
    renderPage(template, {
      head: headTags({
        siteUrl,
        title: pageTitle("Sahifa topilmadi"),
        description: JOURNAL.defaultDescription,
        noindex: true,
      }),
      body: `<h1>Sahifa topilmadi</h1><p>Siz qidirgan sahifa mavjud emas yoki ko'chirilgan.</p>${navHtml()}`,
    }),
  );

  fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemapXml(siteUrl));
  written.push("sitemap.xml");
  return written;
}

/** Vite plagini: faqat `vite build` da, bundle yozilgandan keyin ishlaydi */
export default function seoPrerender({ siteUrl } = {}) {
  let outDir = "dist";
  return {
    name: "seo-prerender",
    apply: "build",
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const files = buildPrerenderFiles(outDir, siteUrl || JOURNAL.siteUrl);
      console.log(`[seo-prerender] ${files.length} ta fayl yozildi: ${files.join(", ")}`);
    },
  };
}
