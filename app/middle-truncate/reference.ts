/*
 * The JS reference: the same rule as the CSS, worked out with canvas measureText.
 * - The name fits: show it whole.
 * - Otherwise the end gets a box of min(12ch, width) holding "…" plus the longest end that fits,
 *   and the start gets the longest beginning that fits the rest.
 * It exists to check the CSS, not to be used: the CSS needs none of this.
 */

export type ReferenceResult = { fits: boolean; head: string; tail: string };

const segmenter = typeof Intl !== "undefined" ? new Intl.Segmenter() : null;
let canvas: HTMLCanvasElement | null = null;

// Layout rounds to 1/64px; canvas doesn't.
const TOLERANCE = 0.125;

export function graphemes(text: string): string[] {
  return segmenter ? [...segmenter.segment(text)].map((s) => s.segment) : [...text];
}

export function referenceTruncate(name: string, width: number, el: HTMLElement): ReferenceResult {
  const style = getComputedStyle(el);
  canvas ??= document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return { fits: true, head: name, tail: "" };
  ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  if ("letterSpacing" in ctx) {
    ctx.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
  }
  const measure = (t: string) => ctx.measureText(t).width;

  if (measure(name) <= width + TOLERANCE) return { fits: true, head: name, tail: "" };

  // The end box is 12ch as the page resolves it: CSS ch isn't always canvas's "0".
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;visibility:hidden;display:block;width:var(--mt-tail,12ch)";
  el.appendChild(probe);
  const budget = probe.getBoundingClientRect().width;
  probe.remove();

  const g = graphemes(name);
  const tailBox = Math.min(budget, width);
  const ellipsis = measure("…");
  let tail = 0;
  while (tail < g.length && measure(g.slice(g.length - tail - 1).join("")) + ellipsis <= tailBox + TOLERANCE) tail++;
  let head = 0;
  const room = width - tailBox;
  while (head < g.length && measure(g.slice(0, head + 1).join("")) <= room + TOLERANCE) head++;

  return { fits: false, head: g.slice(0, head).join(""), tail: g.slice(g.length - tail).join("") };
}
