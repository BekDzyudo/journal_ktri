import React from "react";
import { SITE_URL } from "./SEO";
import { JOURNAL, publisherSchema } from "../config/journal.js";

/**
 * Google Scholar (Highwire Press) citation_* teglari va schema.org ScholarlyArticle.
 * https://scholar.google.com/intl/en/scholar/inclusion.html#indexing
 *
 * SEO komponentining children'i sifatida ishlatiladi (Helmet ichida bo'lishi shart):
 *   <SEO ...>{articleCitationTags({ ... })}</SEO>
 *
 * Jurnal nomi, ISSN va nashriyot faqat src/config/journal.js dan olinadi — .env orqali
 * o'zgartirib bo'lmaydi, aks holda turli build'larda turli nom chiqib qoladi.
 */
const JOURNAL_TITLE = JOURNAL.title;
const JOURNAL_ISSN = JOURNAL.issn;
const PUBLISHER = JOURNAL.publisher;

/** "2026-05-12T..." -> "2026/05/12" (Scholar formati) */
function toCitationDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}/${mm}/${dd}`;
}

/** "2026-05-12T..." -> "2026-05-12" (schema.org ISO 8601) */
function toIsoDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

/** Scholar "Familiya, Ism" formatini afzal ko'radi */
function citationAuthorName(a) {
  if (a?.familiya && a?.ism) return `${a.familiya}, ${a.ism}`;
  return a?.ism_familya || "";
}

/** "12-18" / "12–18" -> ["12", "18"] */
function splitPages(pages) {
  const m = String(pages || "").match(/(\d+)\s*[-–—]\s*(\d+)/);
  return m ? [m[1], m[2]] : [];
}

/** "10.84031/..." yoki "https://doi.org/10.84031/..." -> "10.84031/..." */
function normalizeDoi(doi) {
  const m = String(doi || "").trim().match(/(10\.\d{4,9}\/\S+)$/);
  return m ? m[1] : "";
}

export function articleCitationTags({ title, authors, abstract, keywords, date, issue, pages, pdfUrl, url, doi, image }) {
  const citationDate = toCitationDate(date);
  const isoDate = toIsoDate(date);
  const [firstPage, lastPage] = splitPages(pages);
  const cleanDoi = normalizeDoi(doi);
  const doiUrl = cleanDoi ? `https://doi.org/${cleanDoi}` : "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    "@id": url,
    headline: title.slice(0, 110),
    name: title,
    url,
    mainEntityOfPage: url,
    ...(doiUrl
      ? {
          sameAs: doiUrl,
          identifier: { "@type": "PropertyValue", propertyID: "DOI", value: cleanDoi, url: doiUrl },
        }
      : {}),
    author: authors.map((a) => ({
      "@type": "Person",
      name: a.ism_familya,
      ...(a.tashkilot || a.ish_joyi ? { affiliation: { "@type": "Organization", name: a.tashkilot || a.ish_joyi } } : {}),
    })),
    ...(abstract ? { abstract, description: abstract.slice(0, 300) } : {}),
    ...(keywords.length ? { keywords: keywords.join(", ") } : {}),
    ...(isoDate ? { datePublished: isoDate } : {}),
    image: image || `${SITE_URL}${JOURNAL.logo}`,
    inLanguage: JOURNAL.language,
    publisher: {
      ...publisherSchema(),
      logo: { "@type": "ImageObject", url: `${SITE_URL}${JOURNAL.logo}` },
    },
    isPartOf: {
      "@type": "PublicationIssue",
      ...(issue?.id ? { url: `${SITE_URL}/magazine/${issue.id}` } : {}),
      ...(issue?.issue ? { issueNumber: String(issue.issue) } : {}),
      ...(issue?.year ? { datePublished: String(issue.year) } : {}),
      isPartOf: {
        "@type": "Periodical",
        "@id": `${SITE_URL}/#periodical`,
        name: JOURNAL_TITLE,
        issn: JOURNAL_ISSN,
        publisher: publisherSchema(),
      },
    },
    ...(firstPage ? { pageStart: firstPage, pageEnd: lastPage } : {}),
    ...(pdfUrl ? { encoding: { "@type": "MediaObject", contentUrl: pdfUrl, encodingFormat: "application/pdf" } } : {}),
  };

  return [
    <meta key="c-title" name="citation_title" content={title} />,
    ...authors.map((a, i) => (
      <meta key={`c-author-${i}`} name="citation_author" content={citationAuthorName(a)} />
    )),
    citationDate && <meta key="c-date" name="citation_publication_date" content={citationDate} />,
    <meta key="c-journal" name="citation_journal_title" content={JOURNAL_TITLE} />,
    <meta key="c-publisher" name="citation_publisher" content={PUBLISHER} />,
    <meta key="c-issn" name="citation_issn" content={JOURNAL_ISSN} />,
    issue?.volume && <meta key="c-volume" name="citation_volume" content={String(issue.volume)} />,
    issue?.issue && <meta key="c-issue" name="citation_issue" content={String(issue.issue)} />,
    firstPage && <meta key="c-fp" name="citation_firstpage" content={firstPage} />,
    lastPage && <meta key="c-lp" name="citation_lastpage" content={lastPage} />,
    cleanDoi && <meta key="c-doi" name="citation_doi" content={cleanDoi} />,
    abstract && <meta key="c-abstract" name="citation_abstract" content={abstract} />,
    keywords.length > 0 && <meta key="c-kw" name="citation_keywords" content={keywords.join("; ")} />,
    <meta key="c-lang" name="citation_language" content={JOURNAL.language} />,
    <meta key="c-html" name="citation_abstract_html_url" content={url} />,
    pdfUrl && <meta key="c-pdf" name="citation_pdf_url" content={pdfUrl} />,
    <script key="c-jsonld" type="application/ld+json">{JSON.stringify(jsonLd)}</script>,
  ].filter(Boolean);
}
