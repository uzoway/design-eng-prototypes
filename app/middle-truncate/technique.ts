/*
 * The technique, as strings: the page injects exactly these and shows them as code,
 * so what you see working is what you copy. CORE_CSS is the recipe; each add-on is
 * pure addition on top of it, for one case the core doesn't cover.
 */
export const CORE_CSS = `/* Middle truncation for file names. CSS only. */
.mt {
  display: grid;
  min-width: 0;
  height: 1lh;
  overflow: clip;
  white-space: pre-wrap;
  line-break: anywhere;
}
/* Two hidden copies and the visible line share one cell */
.mt::before,
.mt::after,
.mt > * {
  grid-area: 1 / 1;
}
.mt::before,
.mt::after {
  content: attr(data-name) / "";
  visibility: hidden;
}
/* Gives the row the name's width, like plain text */
.mt::before {
  height: 0;
}
/* Turned on its side, so its height is the name's width */
.mt::after {
  writing-mode: vertical-lr;
  text-orientation: sideways;
  white-space: pre;
  margin-bottom: -.02px; /* a name that fits exactly stays whole */
}
.mt > * {
  container: mt / size;
}
/* Taller than wide: the name is wider than the row. The text becomes a
   right-to-left paragraph: the whole name, "…", then the real text.
   Line 1 stops where the last 12ch begin, so line 2 reads start, "…", end.
   Only line 2 shows, and every cut falls between whole characters. */
@container mt (orientation: portrait) {
  .mt > * > * {
    display: block;
    direction: rtl;
    text-align: end;
    line-height: calc(1lh + 2em);
    margin-top: calc(-1lh - 1em);
    text-indent: calc(
      100cqi - 100cqb + max(1px, min(var(--end, 12ch), 100cqi - 2.5em))
    );
  }
  .mt > * > *::before {
    content: "\\2068" attr(data-name) "\\2069\\2026\\2068" / "";
  }
}`;

export type AddOn = { id: string; title: string; why: string; css: string };

export const ADD_ONS: AddOn[] = [
  {
    id: "rtl",
    title: "Right-to-left names",
    why: "Arabic and Hebrew names start on the right, so the cut mirrors: start on the right, end on the left.",
    css: `@container mt (orientation: portrait) {
  .mt > * > :dir(rtl) {
    direction: ltr;
  }
}`,
  },
  {
    id: "narrow",
    title: "Narrow rows",
    why: "When the row can’t hold the whole end and a little of the start, it shows only the end, so the extension stays whole.",
    css: `.mt > * > * {
  container-type: size;
  height: calc(var(--end, 12ch) + 2.5em);
}
@container (orientation: portrait) {
  .mt > * > *::before {
    content: "\\2068" attr(data-name) "\\2069\\2026\\A" / "";
  }
}`,
  },
  {
    id: "wide-end",
    title: "Wider end for CJK or emoji lists",
    why: "The end is 12ch wide, which holds about 12 Latin characters but only about 8 CJK ones. Set it per list; 12ic holds 12 CJK characters.",
    css: `.cjk-list .mt {
  --end: 12ic;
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
}`,
  },
];

/** Minified length, for the size note on the page. */
export const minifiedLength = (css: string) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>/])\s*/g, "$1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/;}/g, "}")
    .trim().length;

export const TECHNIQUE_MARKUP = `<span class="mt" data-name="budget-v3.xlsx">
  <span>
    <span dir="auto" data-name="budget-v3.xlsx">budget-v3.xlsx</span>
  </span>
</span>`;
