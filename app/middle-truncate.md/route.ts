import { ADD_ONS, CORE_CSS, TECHNIQUE_MARKUP, minifiedLength } from "../middle-truncate/technique";

export const dynamic = "force-static";

/* The page as plain Markdown, for AI assistants and anyone who wants the recipe without the demo.
   The code comes from the same strings the page injects, so the two can't drift apart. */
export function GET() {
  const fence = (lang: string, code: string) => "```" + lang + "\n" + code + "\n```";
  const md = `# Truncate text in the middle with CSS

By Uzo Okafor. Live demo: https://uzookafor.com/middle-truncate/ Source: https://github.com/uzoway/css-middle-truncate (MIT).

A middle ellipsis for long file names, with CSS only: no JavaScript and no splitting the string. Long file names usually lose their end first, and the end is often what tells files apart: \`budget-v3.xlsx\` or \`budget-v4-after-venue-call.xlsx\`. This keeps the end and cuts the middle, so \`Kemi-and-Tolu-wedding-budget-v3.xlsx\` shows as \`Kemi-and-T…g-budget-v3.xlsx\` when the row is too narrow.

## How it works

Browsers can only cut text at the end. \`text-overflow: ellipsis\` drops whatever comes last, and in a file name that's usually the part you need: the version, the date, the extension.

Here the name stays one piece of text, and CSS works out whether it fits. A hidden copy of the name is turned on its side with \`writing-mode\`, so its height is the name's width. A size container query compares the two: when the box is taller than it is wide, the name is wider than the row.

Only then does the visible line change. It becomes a right-to-left paragraph that starts with another copy of the name and a "…", and \`text-indent\` sets where its first line breaks, so the second line reads start, "…", end. Only that line shows. The end it keeps is about 12 characters wide by default (\`--end\`), and every cut falls between whole characters, so emoji and accents are never split.

Nothing runs in JavaScript and nothing is split, so copy, find in page and screen readers get the whole name, and the "…" only appears when the name doesn't fit.

## Markup

${fence("html", TECHNIQUE_MARKUP)}

The name comes from one variable: once as the text that copy, find and screen readers get, and in \`data-name\` on the outer and inner spans for the CSS to draw from. Each needs its own copy, because Safari 18 reads \`attr()\` from the element that uses it. \`dir="auto"\` keeps each name's own direction.

## CSS

${fence("css", CORE_CSS)}

${minifiedLength(CORE_CSS)} characters minified. The add-ons are also files in the repo.

## Add-ons

Each covers one case the core leaves out. Add only what your list needs.

${ADD_ONS.map((a) => `### ${a.title}\n\n${a.why} +${minifiedLength(a.css)} characters.\n\n${fence("css", a.css)}`).join("\n\n")}

## Browser support

It needs size container queries, the \`lh\` unit and alternative text in \`content\` (the \`/ ""\` after \`attr()\`). By MDN's compatibility data, that means Chrome and Edge 109, Safari 17.4 and Firefox 128 or later. Tested in current Chrome, Firefox and Safari, in Safari 18 on a Mac, and on an iPhone.

## Is there a text-overflow: middle?

Not yet. A middle ellipsis has been discussed by the CSS Working Group since 2019 (https://github.com/w3c/csswg-drafts/issues/3937), and in April 2024 the group resolved to start work on one in CSS Overflow Level 4. The idea is a \`middle\` position for \`text-overflow\`, but the syntax isn't settled and no browser ships it.

Until then, the usual way is to split the name in two, by hand or in JavaScript, and give the first half an ellipsis. This does it without the split.
`;
  return new Response(md, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
