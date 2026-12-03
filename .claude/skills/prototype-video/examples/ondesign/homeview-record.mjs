// Apple Homeview clock (app/homeview-clock), edit mode, framed 4:3 for the on.design cover (3 Dec 2026).
// Same story as homeview-clock-contra; only the capture box changes: the edit screen inside the bezel (cancel, card, picker, Done), 768×578 CSS px.
// Starts on Numerals. Picking "Numerals and ticks" grows the ticks in and pushes the four numerals
// toward the middle (the hook), then Ticks, then back through Numerals and ticks to Numerals so the
// last frame is the first. Hands frozen at 10:09:30 (`freeze` + `time`; `date` alone means midnight) so the loop seam doesn't jump.
//   node .claude/skills/prototype-video/examples/homeview-clock-contra/record.mjs
//
// At 1100×900 in edit mode the card is x 343–757, y 245–659; the picker thumbs sit at x 793–868,
// the selected one centred on y ~452; Done is x 783–867, y 685–769.
import { session } from '../../engine/record.mjs';

const OUT = process.env.OUT || 'briefs/refs/lab-masters/homeview-clock/ondesign-take4';
export const SHOT = { x: 166, y: 218, w: 768, h: 578 };
const thumb = (label) => `[data-hv-thumb][aria-label="${label}"]`;

const s = await session({
  url: process.env.URL || 'http://localhost:3000/homeview-clock/?freeze&date=2026-12-03&time=10:09:30',
  out: OUT,
  dpr: 3,
  slow: 14,
  clip: { x: SHOT.x - 4, y: SHOT.y - 4, width: SHOT.w + 8, height: SHOT.h + 8 },
  start: { x: SHOT.x + SHOT.w + 40, y: SHOT.y + SHOT.h + 40 },
  setup: async (page) => {
    await page.waitForSelector('[data-hv-customize]');
    await page.waitForTimeout(600);
    await page.click('[data-hv-customize]');
    await page.waitForTimeout(1400);
    await page.click(thumb('Numerals'));
    await page.waitForTimeout(1400);
    await page.mouse.move(1099, 899);
  },
});
const { page, box, aim } = s;
const pick = async (label, markName, after) => {
  const b = await box(page.locator(thumb(label)));
  await s.phase((p) => {
    p.to(aim(b, 0.55, 0.6), { width: b.h }); p.hold(0.35); p.mark(markName); p.click(); p.hold(after);
  });
};

// 1. Rest on Numerals, then in from the bottom-right. The first pick is the hook, captured slower
//    for the replay.
await s.phase((p) => { p.hold(1.0); p.mark('enter'); });
await s.setSlow(30);
await pick('Numerals and ticks', 'nt', 1.6);
await s.setSlow(14);
// 2. Ticks only, then back the way it came.
await pick('Ticks', 'ticks', 1.3);
await pick('Numerals and ticks', 'nt2', 1.1);
await pick('Numerals', 'dial', 0.9);
// 3. Out to the bottom-right and rest on the first frame.
await s.phase((p) => {
  p.to({ x: SHOT.x + SHOT.w + 40, y: SHOT.y + SHOT.h + 40 }, { width: 200, overshoot: false, dur: 0.7 });
  p.mark('gone'); p.hold(0.9); p.mark('end');
});
const after = await page.evaluate(() => document.querySelector('[data-hv-thumb][aria-checked="true"]')?.getAttribute('aria-label'));
console.log('after', after);
await s.finish();
