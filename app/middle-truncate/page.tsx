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
const REPO = "https://github.com/uzoway/css-middle-truncate";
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
    codeRepository: REPO,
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
        {/* The code, for people who'd rather read or star the repo than copy from the page. */}
        <a className="mtp-repo" href={REPO}>
          {/* GitHub's mark (Octicons, MIT). */}
          <svg viewBox="0 0 16 16" width="15" height="15" role="img" aria-label="GitHub">
            <path
              fill="currentColor"
              d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"
            />
          </svg>
          uzoway/css-middle-truncate
        </a>
      </header>
      <MiddleTruncateProof />
    </main>
  );
}
