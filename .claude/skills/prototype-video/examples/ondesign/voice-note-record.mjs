// WhatsApp voice note (app/voice-note), dark, framed 4:3 for the on.design cover (3 Dec 2026). Same story as voice-note-contra.
// The transcript is open and parked at 0:00 ("Okay." highlighted). Drag the waveform knob through
// the note and the highlight walks the transcript with it, the words brightening as they pass;
// drag back to 0:00 and they dim again, so the last frame is the first.
// The bubble is too tall for 4:3 at 2×, so the frame holds the waveform and the transcript down to the
// end of the 0:19 paragraph, and the drag stops on "advice." (0:38) so the highlight never leaves it.
//   node .claude/skills/prototype-video/examples/ondesign/voice-note-record.mjs
//
// At 1100×900 the phone is x 355–745, y 60–848. With Read more open the voice note bubble is
// x 369–685, y 149–734 and its waveform x 421–609, y 166–200.
import { session } from '../../engine/record.mjs';

const OUT = process.env.OUT || 'briefs/refs/lab-masters/voice-note/ondesign-take1';
export const SHOT = { x: 234, y: 124, w: 632, h: 472 }; // room around the 4:3 view, which is picked from the take

const s = await session({
  url: process.env.URL || 'http://localhost:3000/voice-note/',
  out: OUT,
  dpr: 3,
  slow: 14,
  theme: 'dark',
  clip: { x: SHOT.x - 4, y: SHOT.y - 4, width: SHOT.w + 8, height: SHOT.h + 8 },
  start: { x: SHOT.x + SHOT.w + 40, y: SHOT.y + SHOT.h + 40 },
  setup: async (page) => {
    // The thread plays its arrival intro first; wait it out, open the transcript, park at 0:00.
    await page.waitForTimeout(7000);
    await page.click('text=Read more');
    await page.waitForTimeout(1500);
    const w = await page.locator('[data-vn-wave]').nth(1).boundingBox();
    await page.mouse.click(w.x + 1, w.y + w.height / 2);
    await page.waitForTimeout(900);
    await page.mouse.move(1099, 899);
    await page.waitForTimeout(600);
  },
});
const { page, box } = s;
const w = await box(page.locator('[data-vn-wave]').nth(1));
const y = w.y + w.h / 2;
const at = (r) => ({ x: w.x + w.w * r, y });
// Setup parks the knob 1px into the wave (0:00, "Okay." lit). Ending the drag back on that exact
// spot keeps the loop seamless: at the very edge the time falls before the first word and nothing is lit.
const park = { x: w.x + 1, y };

// 1. Rest, then in from the bottom-right to the knob at 0:00.
await s.phase((p) => {
  p.hold(1.0); p.mark('enter');
  p.to(park, { width: 12 }); p.hold(0.3);
});
// 2. Drag through the note, hold, then back to the start.
await s.phase((p) => {
  p.mark('down'); p.down(); p.hold(0.15);
  p.drag(at(0.635), 2.6); p.mark('far'); p.hold(0.9);
  p.drag(park, 1.5); p.hold(0.2); p.up(); p.mark('back'); p.hold(0.5);
});
// 3. Out to the bottom-right and rest on the first frame.
await s.phase((p) => {
  p.to({ x: SHOT.x + SHOT.w + 40, y: SHOT.y + SHOT.h + 40 }, { width: 200, overshoot: false, dur: 0.7 });
  p.mark('gone'); p.hold(0.9); p.mark('end');
});
console.log('after', await page.locator('[data-vn-duration]').nth(1).textContent());
await s.finish();
