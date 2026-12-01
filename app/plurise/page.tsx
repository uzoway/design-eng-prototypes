import type { Metadata, Viewport } from "next";
import PluriseLab from "./plurise-lab";

export const metadata: Metadata = {
  title: "PLURISE — Research prototype",
  description:
    "A reproducible technical pilot showing how the same passing check can hide different cancellation semantics and downstream UI outcomes.",
  alternates: { canonical: "/plurise" },
};

export const viewport: Viewport = {
  themeColor: "#08090c",
  colorScheme: "dark",
};

export default function PlurisePage() {
  return <PluriseLab />;
}
