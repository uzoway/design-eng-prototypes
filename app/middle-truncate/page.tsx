import type { Metadata } from "next";
import { MiddleTruncateProof } from "./proof";
import { CORE_CSS } from "./technique";
import "./middle-truncate.css";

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
    <main data-mtp-page>
      {/* Exactly the CSS shown on the page, injected as written. */}
      <style dangerouslySetInnerHTML={{ __html: CORE_CSS }} />
      <header className="mtp-header">
        <h1>Middle truncation, in CSS</h1>
        <p>
          Long file names usually lose their end first, and the end is often what tells files apart:{" "}
          <code>final-v3.pdf</code> or <code>final-v4-notes.pdf</code>. This keeps the end and cuts the middle, with
          CSS only.
        </p>
      </header>
      <MiddleTruncateProof />
    </main>
  );
}
