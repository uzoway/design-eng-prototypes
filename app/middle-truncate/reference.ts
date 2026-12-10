/*
 * The JS reference: the same rule as the CSS, worked out with canvas measureText.
 * - The name fits: show it whole.
 * - Otherwise the end is the shortest ending at least min(12ch, width - 2.5em) wide,
 *   then "…", then the longest beginning that fits what is left of the row.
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

  // The end is 12ch as the page resolves it: CSS ch isn't always canvas's "0".
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;visibility:hidden;display:block;width:var(--end,12ch)";
  el.appendChild(probe);
  const end = probe.getBoundingClientRect().width;
  probe.remove();

  const g = graphemes(name);
  const em = parseFloat(style.fontSize);
  const least = Math.max(1, Math.min(end, width - 2.5 * em));
  let tail = 1;
  while (tail < g.length && measure(g.slice(g.length - tail).join("")) < least - TOLERANCE) tail++;
  const room = width - measure(g.slice(g.length - tail).join("")) - measure("…");
  let head = 0;
  while (head < g.length - tail && measure(g.slice(0, head + 1).join("")) <= room + TOLERANCE) head++;

  return { fits: false, head: g.slice(0, head).join(""), tail: g.slice(g.length - tail).join("") };
}
