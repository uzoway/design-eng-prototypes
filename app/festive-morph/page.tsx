import type { Metadata } from "next";
import { FestiveMorph } from "./festive-morph";
import "./festive-morph.css";

const title = "Festive morphs";
const description =
  "Four small icons for the holidays that change when you press them: a gift opens, a bell rings, a candle lights and a tree gets its star. Built with React and Motion.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/festive-morph" },
  /* Not announced yet: keep it out of search until the post goes out. */
  robots: { index: false, follow: true },
};

export default function FestiveMorphPage() {
  return (
    <main data-fm-page>
      <header className="fm-head">
        <h1>Festive morphs</h1>
        <p>Four icons for the holidays. Press one.</p>
      </header>
      <FestiveMorph />
    </main>
  );
}
