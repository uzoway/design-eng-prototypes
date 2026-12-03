// Merchant onboarding (app/merchant-onboarding), light, framed 4:3 for the on.design cover (3 Dec 2026).
// Flow A, approved by Uzo: the collapsed card rests at 75% and In review; click it open, tick "Tax
// information (W-9)" so the bar fills to 100% and Status flips to Approved, then untick it (back to 75%,
// In review) and the cursor leaves. No collapse: the prototype's open/collapse morph briefly overlaps and
// scales "Elevated" and "In review" (3 Dec 2026), and Uzo chose to leave it out. The edit dissolves the
// open card back to frame 1 instead.
//   node .claude/skills/prototype-video/examples/ondesign/merchant-onboarding-record.mjs
//
// At 1100×900 the card is x 348–752. Collapsed it's y 402–499; open it's y 242–658 (centred on 450), with
// the W-9 row at y 467–499 and the header's collapse button at y 257–301. A 613-wide 4:3 view (2× at 1200)
// holds the open card and its shadow; the collapsed card sits in the middle of the same frame.
import { session } from '../../engine/record.mjs';

const OUT = process.env.OUT || 'briefs/refs/lab-masters/merchant-onboarding/ondesign-take3';
export const SHOT = { x: 236, y: 214, w: 628, h: 472 }; // room around the 4:3 view, which is picked from the take

const s = await session({
  url: process.env.URL || 'http://localhost:3000/merchant-onboarding/',
  out: OUT,
  dpr: 3,
  slow: 12,
  theme: 'light',
  themeStorage: { 'merchant-theme': null },
  clip: { x: SHOT.x - 4, y: SHOT.y - 4, width: SHOT.w + 8, height: SHOT.h + 8 },
  start: { x: SHOT.x + SHOT.w + 40, y: SHOT.y + SHOT.h + 40 },
  setup: async (page) => {
    await page.evaluate(() => document.fonts.ready);
    // The reviewer avatars come from an image service; wait for them so frame 1 isn't missing faces.
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    await page.waitForTimeout(800);
  },
});
const { page, box, aim, offstage } = s;

// 1. Rest, then in from the bottom-right and click the collapsed card open.
{
  const card = await box(page.locator('[aria-label^="Expand Uzo Retail"]'));
  await s.phase((p) => {
    p.hold(1.1); p.mark('enter');
    p.to(aim(card), { width: card.h }); p.hold(0.4); p.mark('open'); p.click(); p.hold(1.1);
  });
}
// 2. Tick W-9: 4 of 4, 100%, Approved. Hold through the approval flourish (1.4s), then untick it.
{
  const w9 = await box(page.locator('label', { hasText: 'Tax information' }));
  const at = aim(w9, 0.74, 0.62); // the empty right of the row (the label runs to x 733, its text ends ~563): clear of the text, checkbox, bar and Status
  await s.phase((p) => {
    p.mark('toW9'); p.to(at, { width: w9.h }); p.hold(0.4); p.mark('tick'); p.click(); p.hold(1.9);
    p.mark('untick'); p.click(); p.hold(1.1);
  });
}
// 3. Out to the bottom-right and rest on the open card.
await s.phase((p) => {
  p.to(offstage(SHOT, 40), { width: 200, overshoot: false, dur: 0.7 }); p.mark('gone'); p.hold(0.8); p.mark('end');
});
console.log('after', await page.locator('[aria-label="Verification completion"]').getAttribute('aria-valuenow'));
await s.finish();
