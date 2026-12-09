/*
 * The technique, as strings: the page injects exactly these and shows them as code,
 * so what you see working is what you copy. LEAN_CSS is the recipe; each add-on is
 * pure addition on top of it, for one case the lean version doesn't cover.
 */
export const LEAN_CSS = `/* Middle truncation for file names. CSS only. */
.mt {
  --n: attr(data-name);
  display: grid;
  min-width: 0;
  height: 1lh;
  overflow: clip;
  white-space: pre-wrap;
  line-break: anywhere;
}
/* A hidden copy that wraps, and the visible line, share one cell */
.mt::before,
.mt > * {
  grid-area: 1 / 1;
}
.mt::before {
  content: var(--n) / "";
  visibility: hidden;
}
/* Right to left, so the end comes first in reading order but sits on the right */
.mt > * {
  container-type: size;
  direction: rtl;
  text-align: end;
}
/* The end: the whole name, cut from its start by the browser's own ellipsis */
.mt > *::before {
  content: "\\2068" var(--n) "\\2069" / "";
  display: none;
  width: min(12ch, 100%);
  white-space: pre;
  overflow: clip;
  text-overflow: ellipsis;
  vertical-align: top;
}
/* Shown only when the hidden copy wraps, which is when the name overflows */
@container (height > 1lh) {
  .mt > *::before {
    display: inline-block;
  }
}`;

export type AddOn = { id: string; title: string; why: string; css: string };

export const ADD_ONS: AddOn[] = [
  {
    id: "rtl",
    title: "Right-to-left names",
    why: "Arabic and Hebrew names mirror: start on the right, end on the left. Without it they show their start twice when cut.",
    css: `.mt:has([dir]:dir(rtl)) > * {
  direction: ltr;
}`,
  },
  {
    id: "tight",
    title: "Line-height under 1.4",
    why: "Gives glyphs room above and below the clip, so tall letters, accents and emoji aren’t cut at tight line-heights.",
    css: `.mt {
  box-sizing: content-box;
  padding-block: .25em;
  margin-block: -.25em;
}
.mt > * {
  line-height: calc(1lh + 2em);
  margin-block: -1em;
}`,
  },
  {
    id: "dblclick",
    title: "Double-click on names that fit",
    why: "In Chrome and Safari, double-clicking the first word of a name that fits selects nothing. This lays it out as plain text until it’s cut.",
    css: `.mt > * > [dir] {
  display: block;
  text-align: start;
}
@container (height > 1lh) {
  .mt > * > [dir] {
    display: inline;
  }
}`,
  },
  {
    id: "wide-end",
    title: "Wider end for CJK or emoji lists",
    why: "The end is 12ch wide, which holds about 12 Latin characters but only about 8 CJK ones. Set it per list; 12ic holds 12 CJK characters.",
    css: `.cjk-list .mt > *::before {
  width: min(12ic, 100%);
}`,
  },
];

/** Minified length, for the size note on the page. */
export const minifiedLength = (css: string) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>/])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim().length;

export const TECHNIQUE_MARKUP = `<span class="mt" data-name="Q4-board-deck-final-v3.pdf">
  <span><span dir="auto">Q4-board-deck-final-v3.pdf</span></span>
</span>`;

/* Wes Bos's tip, verbatim apart from the class name, for comparison. */
export const WES_CSS = `.wes{max-width:100%;white-space:nowrap;overflow:hidden;display:flex;margin:0}
.wes span{overflow:hidden;flex:0 1 auto}
.wes span:nth-child(1){flex-shrink:1;text-overflow:ellipsis}
.wes span:nth-child(2){min-width:fit-content;flex:1}`;
