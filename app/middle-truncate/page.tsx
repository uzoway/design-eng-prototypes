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

const description =
  "Truncate long file names in the middle with CSS only: no JavaScript, the name stays one piece of text, and the ellipsis only appears when it doesn't fit.";

export const metadata: Metadata = {
  title: "Middle truncation in CSS",
  description,
  alternates: { canonical: "/middle-truncate" },
  // Unlisted until the write-up is out.
  robots: { index: false, follow: false },
};

export default function MiddleTruncatePage() {
  return (
    <main data-mtp-page className={inter.variable}>
      {/* The system theme before first paint, over any theme another page stored. */}
      <script dangerouslySetInnerHTML={{ __html: FOLLOW_SYSTEM_SCRIPT }} />
      {/* Exactly the CSS shown on the page, injected as written. */}
      <style dangerouslySetInnerHTML={{ __html: CORE_CSS }} />
      <header className="mtp-header">
        <div className="mtp-title">
          <h1>Middle truncation, in CSS</h1>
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
