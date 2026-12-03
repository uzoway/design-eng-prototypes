// GitHub Time away (app/time-away), light, framed 4:3 for the on.design cover (3 Dec 2026). Same story as time-away-contra.
// Locked on the part that changes: the graph's Dec–Apr weeks and the "Mark as away" panel under
// them. Drag across the empty Jan–Feb weeks, pick Job hunting, Mark as away, hover a day for its
// note, then open it again and Remove, so the last frame is the first.
//   node .claude/skills/prototype-video/examples/time-away-contra/record.mjs
//
// At 1100×900 the graph starts at x 102 and the panel opens at x 102–454, y 390–711.
// A 400-wide view (2.7×) at (280, 467) holds both.
import { session } from '../../engine/record.mjs';

const OUT = process.env.OUT || 'briefs/refs/lab-masters/time-away/ondesign-take3';
export const SHOT = { x: 30, y: 150, w: 856, h: 642 }; // the whole contribution card (x 103–852, y 254–680) with its header, plus room left of the panel for its close-up
const DAY = { start: 20464, end: 20505, hover: 20478, open: 20485 }; // Jan 11 → Feb 21

const s = await session({
  url: process.env.URL || 'http://localhost:3000/time-away/',
  out: OUT,
  dpr: 3,
  slow: 12,
  theme: 'light',
  themeStorage: { 'merchant-theme': null },
  clip: { x: SHOT.x - 4, y: SHOT.y - 4, width: SHOT.w + 8, height: SHOT.h + 8 },
  start: { x: SHOT.x + SHOT.w + 40, y: SHOT.y + SHOT.h + 40 },
  setup: (page) => page.waitForSelector(`td[data-day="${DAY.end}"]`),
});
const { page, rect, box, center, aim } = s;
const day = (d) => rect(`td[data-day="${d}"]`);
const R = { start: await day(DAY.start), end: await day(DAY.end), hover: await day(DAY.hover), open: await day(DAY.open) };

// 1. Rest, then in from the bottom-right and drag across the quiet weeks.
await s.phase((p) => {
  p.hold(1.1); p.mark('enter');
  p.to(center(R.start), { width: 10 }); p.hold(0.35); p.mark('down'); p.down(); p.hold(0.12);
  p.drag(center(R.end), 1.2); p.hold(0.3); p.up(); p.mark('dragged'); p.hold(0.7);
});
// 2. Job hunting, then Mark as away.
{
  const chip = await box(page.locator('.ta-chips button', { hasText: 'Job hunting' }));
  await s.phase((p) => {
    p.mark('toChip'); p.to(aim(chip, 0.7, 0.8), { width: chip.h }); p.hold(0.4); p.mark('chip'); p.click(); p.hold(0.6);
  });
  const mark = await box(page.getByRole('button', { name: 'Mark as away' }));
  await s.phase((p) => {
    p.to(aim(mark, 0.8, 0.85), { width: mark.h }); p.hold(0.4); p.mark('mark'); p.click(); p.hold(1.1); p.mark('marked');
  });
}
// 3. Hover a day: its note.
await s.phase((p) => { p.mark('toHover'); p.to(center(R.hover), { width: 10 }); p.hold(1.6); p.mark('hovered'); });
// 4. Open the range again and Remove it.
await s.phase((p) => { p.to(center(R.open), { width: 10 }); p.hold(0.3); p.mark('open'); p.click(); p.hold(0.7); });
{
  const remove = await box(page.getByRole('button', { name: 'Remove' }));
  await s.phase((p) => {
    p.to(aim(remove, 0.8, 0.85), { width: remove.h }); p.hold(0.4); p.mark('remove'); p.click(); p.hold(0.8);
    p.to({ x: SHOT.x + SHOT.w + 40, y: remove.y + 30 }, { width: 200, overshoot: false, dur: 0.7 }); p.mark('gone'); p.hold(0.9); p.mark('end');
  });
}
const after = await page.evaluate(() => ({ away: document.querySelectorAll('.ta-day[data-away], td[data-away]').length, dialog: !!document.querySelector('[role=dialog]') }));
console.log('after', JSON.stringify(after));
await s.finish();
