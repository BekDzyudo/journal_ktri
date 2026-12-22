import React, { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { JOURNAL, pageTitle } from "../config/journal.js";

export const SITE_URL = (import.meta.env.VITE_SITE_URL || JOURNAL.siteUrl).replace(/\/$/, "");
export const SITE_NAME = JOURNAL.title;

/**
 * Server (Django SSR yoki build-time prerender, yoki index.html) qo'ygan meta-teglar.
 *
 * React 19 + react-helmet-async v3 da Helmet teglarni o'zi boshqarmaydi: ular oddiy React
 * elementlari sifatida <head>ga ko'tariladi va eski (server) teglar bilan birlashtirilmaydi.
 * Server teglari qolsa render qilingan DOM'da ikkitadan <title>, canonical, citation_*
 * bo'lib qoladi, document.title esa birinchi — server — sarlavhasini ko'rsatadi.
 *
 * Shuning uchun React ishga tushishidan oldin (modul yuklanganda) <head>dagi server
 * teglarini eslab qolamiz va sahifaning o'z SEO'si chiqqanda faqat o'shalarni olib tashlaymiz.
 */
const SERVER_TAG_SELECTOR = [
  "title",
  'meta[name="description"]',
  'meta[name="keywords"]',
  'meta[name="robots"]',
  'meta[name="author"]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
  'meta[name^="citation_"]',
  'link[rel="canonical"]',
  'script[type="application/ld+json"]',
].join(",");

let serverTags =
  typeof document !== "undefined" && document.head
    ? Array.from(document.head.querySelectorAll(SERVER_TAG_SELECTOR))
    : [];

function removeServerTags() {
  serverTags.forEach((el) => el.remove());
  serverTags = [];
}

const SEO = ({
  title = SITE_NAME,
  description = JOURNAL.defaultDescription,
  keywords = JOURNAL.keywords.join(", "),
  image = JOURNAL.logo,
  type = "website",
  author = JOURNAL.publisher,
  noindex = false,
  // Server teglarini o'chirish (sahifaning o'z SEO'si uchun). Ma'lumot hali yuklanmagan
  // bo'lsa sahifa SEO'ni umuman chiqarmasin — server teglari yagona to'g'ri manba bo'lib qoladi.
  replaceServerTags = true,
  children,
}) => {
  const location = useLocation();
  // Query parametrlarsiz, oxirida "/" siz kanonik URL
  const path = location.pathname.length > 1 ? location.pathname.replace(/\/+$/, "") : "/";
  const currentUrl = `${SITE_URL}${path}`;

  useEffect(() => {
    if (replaceServerTags) removeServerTags();
  }, [replaceServerTags]);

  const fullTitle = pageTitle(title);

  // Description 160 belgidan oshmasin (Google shu qadar ko'rsatadi)
  const plainDescription = String(description || "").replace(/\s+/g, " ").trim();
  const metaDescription = plainDescription.length > 160
    ? `${plainDescription.slice(0, 157).trimEnd()}...`
    : plainDescription;

  // Ensure image is absolute URL
  const imageUrl = image.startsWith('http') ? image : `${SITE_URL}${image}`;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content={author} />
      {!noindex && <link rel="canonical" href={currentUrl} />}
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="uz_UZ" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={currentUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={imageUrl} />

      {/* Geo Tags - for Uzbekistan */}
      <meta name="geo.region" content="UZ" />
      <meta name="geo.placename" content="Toshkent" />

      {/* Sahifaga xos qo'shimcha teglar (masalan, citation_*, JSON-LD) */}
      {children}
    </Helmet>
  );
};

export default SEO;
