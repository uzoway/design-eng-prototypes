/*
 * The technique, as one string: the page injects exactly this and shows it as code,
 * so what you see working is what you copy.
 */
export const TECHNIQUE_CSS = `/* Middle truncation for file names. CSS only. */
.mt {
  --n: attr(data-name);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-width: 0;
  box-sizing: content-box;
  height: 1lh;
  padding-block: .25em;
  margin-block: -.25em;
  overflow: clip;
  white-space: pre-wrap;
  line-break: anywhere;
}
/* A hidden copy that wraps: the cell is taller than a line only when the name overflows */
.mt::before {
  content: var(--n) / "";
  grid-area: 1 / 1;
  visibility: hidden;
}
/* The visible line: right to left, so the end comes first in reading order but sits on the right */
.mt > span {
  grid-area: 1 / 1;
  container-type: size;
  line-height: calc(1lh + 2em);
  margin-block: -1em;
  direction: rtl;
  text-align: end;
}
/* Right-to-left names mirror: start on the right, end on the left */
.mt:has([dir]:dir(rtl)) > span {
  direction: ltr;
}
/* A name that fits is plain text */
.mt > span > [dir] {
  display: block;
  text-align: start;
}
/* The end: the whole name, cut from its start by the browser's own ellipsis */
.mt > span::before {
  content: "\\2068" var(--n) "\\2069" / "";
  display: none;
  width: min(var(--mt-tail, 12ch), 100%);
  white-space: pre;
  overflow: clip;
  text-overflow: ellipsis;
  vertical-align: top;
}
/* Only when the name overflows */
@container (height > 1lh) {
  .mt > span::before {
    display: inline-block;
  }
  .mt > span > [dir] {
    display: inline;
  }
}`;

export const TECHNIQUE_MARKUP = `<span class="mt" data-name="Q4-board-deck-final-v3.pdf">
  <span><span dir="auto">Q4-board-deck-final-v3.pdf</span></span>
</span>`;

/* Wes Bos's tip, verbatim apart from the class name, for comparison. */
export const WES_CSS = `.wes{max-width:100%;white-space:nowrap;overflow:hidden;display:flex;margin:0}
.wes span{overflow:hidden;flex:0 1 auto}
.wes span:nth-child(1){flex-shrink:1;text-overflow:ellipsis}
.wes span:nth-child(2){min-width:fit-content;flex:1}`;
