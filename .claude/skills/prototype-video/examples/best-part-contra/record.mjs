// Spotify Best Part (app/best-part). For Contra, Mon 7 Dec 2026.
// Paused at 0:00 with the best part marked on the scrubber. Click the "Best part 1:02" chip: the
// knob jumps to 1:02, it plays and the marked range lights up. Pause, then Previous back to 0:00,
// so the player ends where it started. (The canvas video stays on the frame it paused on rather
// than the poster, so edit.py dissolves the artwork back to the first frame.)
//   node .claude/skills/prototype-video/examples/best-part-contra/record.mjs
//
// At 1100×900 the player is x 354–746, y 109–729: chip x 464–543, y 565–589; track x 374–726,
// y 589–611; transport y 638–710 with Play/Pause at x 514–586.
import { session } from '../../engine/record.mjs';

const OUT = process.env.OUT || 'briefs/refs/lab-masters/best-part/contra-take1';
// Inside the player on every side, so none of the page's light background shows.
export const SHOT = { x: 360, y: 250, w: 380, h: 475 };

const s = await session({
  url: process.env.URL || 'http://localhost:3000/best-part/',
  out: OUT,
  dpr: 3,
  slow: 14,
  clip: { x: SHOT.x - 4, y: SHOT.y - 4, width: SHOT.w + 8, height: SHOT.h + 4 },
  // In from the right at the chip's height: coming up from below crosses the track, whose hover
  // time tooltip would sit over the chip just before the click.
  start: { x: SHOT.x + SHOT.w + 40, y: 560 },
  setup: async (page) => {
    await page.waitForSelector('[data-bp-best-action]');
    await page.waitForTimeout(2500);
  },
});
const { page, box, aim } = s;
const chip = await box(page.locator('[data-bp-best-action]'));
const play = await box(page.locator('[data-bp-play]'));
const prev = await box(page.getByRole('button', { name: 'Previous' }));

// Media can't play slower than 1/16, so the stretch where the song (and its canvas video) plays runs
// at slow 16; the rest runs at 30 to keep the capture rate up.
// 1. Rest at 0:00, then in from the right to the chip.
await s.setSlow(30);
await s.phase((p) => {
  p.hold(1.0); p.mark('enter');
  p.to(aim(chip, 0.45, 0.6), { width: chip.h }); p.hold(0.45);
});
// 2. Click it, let it play from 1:02, then pause.
await s.setSlow(16);
await s.phase((p) => {
  p.mark('jump'); p.click(); p.hold(2.6);
  p.to(aim(play, 0.55, 0.6), { width: play.h }); p.hold(0.3); p.mark('pause'); p.click(); p.hold(0.3);
});
// 3. Previous, back to 0:00.
await s.setSlow(30);
await s.phase((p) => {
  p.hold(0.3);
  p.to(aim(prev, 0.55, 0.6), { width: prev.h }); p.hold(0.3); p.mark('restart'); p.click(); p.hold(0.6);
});
// 4. Out to the bottom-right and rest.
await s.phase((p) => {
  p.to({ x: SHOT.x + SHOT.w + 40, y: SHOT.y + SHOT.h + 40 }, { width: 200, overshoot: false, dur: 0.7 });
  p.mark('gone'); p.hold(0.9); p.mark('end');
});
const after = await page.evaluate(() => ({
  time: document.querySelector('[data-bp-times]')?.textContent,
  playing: document.querySelector('[data-bp-player]')?.getAttribute('data-playing'),
}));
console.log('after', JSON.stringify(after));
await s.finish();
