import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { MiddleTruncateProof } from "./proof";
import { CORE_CSS } from "./technique";
import { ThemeToggle } from "./theme-toggle";
import "./middle-truncate.css";

// With its optical-size axis, so labels that get heavier keep their width.
const inter = Inter({ subsets: ["latin"], axes: ["opsz"], variable: "--font-mtp", display: "swap" });

/* The system theme before first paint. The site's head script applies a stored theme
   first; this page always opens in the system one (see theme-toggle.tsx). */
const FOLLOW_SYSTEM_SCRIPT = `try{document.documentElement.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){}`;

const title = "Truncate text in the middle with CSS";
const description =
  "A middle ellipsis for long file names with CSS only. No JavaScript and no splitting the string, so the end stays visible and copy, find and screen readers get the whole name.";

/* A page's openGraph and twitter replace the site's rather than merge, so they're complete here. */
const image = {
  url: "/middle-truncate/og.png",
  width: 2400,
  height: 1260,
  alt: "A file list with long names cut in the middle, such as Kemi-and-T…g-budget-v3.xlsx and Kemi-and-…r-venue-call.xlsx, so each name keeps its ending.",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/middle-truncate", types: { "text/markdown": "/middle-truncate.md" } },
  openGraph: {
    title: `${title}, no JavaScript`,
    description,
    type: "article",
    url: "/middle-truncate",
    siteName: "Uzo Okafor",
    locale: "en_US",
    publishedTime: "2026-12-09",
    authors: ["Uzo Okafor"],
    images: [image],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title}, no JavaScript`,
    description,
    creator: "@uzodev",
    images: [image.url],
  },
};

/* What the page is, for search engines and AI answer engines: an article by the site's person,
   with the CSS itself as its code sample. */
const ARTICLE_LD = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  "@id": "https://uzookafor.com/middle-truncate/#article",
  headline: title,
  description,
  url: "https://uzookafor.com/middle-truncate/",
  mainEntityOfPage: "https://uzookafor.com/middle-truncate/",
  image: "https://uzookafor.com/middle-truncate/og.png",
  inLanguage: "en",
  datePublished: "2026-12-09",
  dateModified: "2026-12-10",
  author: { "@type": "Person", "@id": "https://uzookafor.com/#person", name: "Uzo Okafor", url: "https://uzookafor.com" },
  keywords: "CSS, middle ellipsis, truncate text in the middle, text-overflow, file names, container queries",
  isAccessibleForFree: true,
  hasPart: {
    "@type": "SoftwareSourceCode",
    name: "Middle truncation in CSS",
    programmingLanguage: "CSS",
    codeSampleType: "full solution",
    codeRepository: "https://github.com/uzoway/css-middle-truncate",
    license: "https://opensource.org/license/mit",
    text: CORE_CSS,
  },
};

export default function MiddleTruncatePage() {
  return (
    <main data-mtp-page className={inter.variable}>
      {/* The system theme before first paint, over any theme another page stored. */}
      <script dangerouslySetInnerHTML={{ __html: FOLLOW_SYSTEM_SCRIPT }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ARTICLE_LD).replace(/</g, "\\u003c") }}
      />
      {/* Exactly the CSS shown on the page, injected as written. */}
      <style dangerouslySetInnerHTML={{ __html: CORE_CSS }} />
      <header className="mtp-header">
        <div className="mtp-title">
          <h1>Truncate text in the middle, with CSS</h1>
          <ThemeToggle />
        </div>
        <p>
          Long file names usually lose their end first, and the end is often what tells files apart:{" "}
          <code>budget-v3.xlsx</code> or <code>budget-v4-after-venue-call.xlsx</code>. This keeps the end and cuts the
          middle, with CSS only.
        </p>
      </header>
      <MiddleTruncateProof />
    </main>
  );
}
