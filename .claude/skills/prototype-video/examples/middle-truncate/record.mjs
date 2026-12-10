// Middle truncation in CSS (app/middle-truncate), light, desktop, ~9s for a looping GIF (2026-12-10).
// One component and one gesture: the file list's edge, dragged out until every name fits, in until
// only the starts give way, and back to where it began.
//   1. the list at rest at 300px, names cut in the middle, no cursor (the poster frame);
//   2. the cursor comes in from the bottom-right and rests on the edge until its bar darkens;
//   3. press and drag out to 478px, the narrowest width where every name fits: every "…" goes;
//   4. drag in to 170px: the starts shrink while v3.xlsx, venue-call.xlsx and (2).docx stay put;
//   5. back to exactly 300px, release, and the cursor leaves the frame, so the loop has no jump.
//   node .claude/skills/prototype-video/examples/middle-truncate/record.mjs
//
// Recorded from the static export (out/), not next dev: dev builds stall mid-take. The list is centred,
// so its edge moves half as far as the list grows and the page doubles the pointer's travel: the
// pointer moves (w − 300) / 2 to reach width w, and the edge stays under it.
import { session } from '../../engine/record.mjs';

const OUT = process.env.OUT || 'briefs/refs/lab-masters/middle-truncate/take-v3';
// The shot: 520×650 CSS px at 4:5 (2.08× in a 1080 frame; the names are 14px, so 29px on screen),
// centred on the list. Top at the tile's top edge, bottom in the gap between the Hebrew row and the
// last one (y 902), so no text is cut at rest. Wide enough for the list at 478px plus its handle and
// the resize cursor (its arrow tips reach 808 of 810).
const SHOT = { x: 290, y: 252, width: 520, height: 650 };

const s = await session({
  url: process.env.URL || 'http://localhost:4321/middle-truncate/',
  out: OUT,
  slow: 10,
  dpr: 3,
  viewport: { width: 1100, height: 1100 },
  clip: SHOT,
  theme: 'light',
  start: { x: SHOT.x + SHOT.width + 60, y: SHOT.y + SHOT.height + 60 },
  setup: async (page) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  },
});
const { page, box } = s;
const stage = await box(page.locator('.mtp-stage'));
const handle = await box(page.locator('.mtp-handle'));
if (Math.round(stage.w) !== 300) throw new Error(`list starts at ${stage.w}px, expected 300`);
// The visible bar: 3×28 in the middle of the handle's full-height strip.
const bar = { x: handle.x + handle.w / 2, y: handle.y + handle.h / 2 };
// Where the press lands, a touch right of and below the bar's centre; every drag target is measured
// from here, so coming back to it puts the list at exactly 300px again.
const press = { x: bar.x + 1, y: bar.y + 4 };
const at = (w, dy = 0) => ({ x: press.x + (w - 300) / 2, y: press.y + dy });

await s.phase((p) => {
  p.hold(1.0); p.mark('enter');
  p.to(press, { width: 16 });
  p.hold(0.5); p.mark('down'); p.down();
  p.hold(0.15);
  p.mark('outStart'); p.drag(at(478, -4), 1.35); p.mark('out');
  p.hold(0.85);
  p.mark('inStart'); p.drag(at(170, -1), 1.55); p.mark('in');
  p.hold(0.9);
  p.mark('backStart'); p.drag(at(300), 1.05); p.mark('back');
  p.hold(0.2); p.up(); p.mark('up');
  p.hold(0.35); p.mark('leave');
  p.to(s.offstage({ x: SHOT.x, y: SHOT.y, w: SHOT.width, h: SHOT.height }, 60), { width: 40, overshoot: false }); p.mark('gone');
  p.hold(0.9); p.mark('end');
});

const after = await page.evaluate(() => ({
  width: document.querySelector('.mtp-stage').getBoundingClientRect().width,
  dragging: !!document.querySelector('.mtp-tile[data-dragging]'),
}));
console.log('stage', JSON.stringify(stage), 'after', JSON.stringify(after), '(should be 300, not dragging)');
await s.finish();
