// Festive morphs reel (app/festive-morph/?reel), light, looping (2026-12-19).
// Four icons change in a left-to-right wave and back, no cursor: a gift opens, a bell rings,
// a candle lights and a tree gets its star. White 16:10, one centred row, like the first morph reel.
//   node .claude/skills/prototype-video/examples/festive-reel/record.mjs
//
// The page's ?reel mode starts each icon 0.42s after the one to its left and rests between the
// waves; all four are back at rest after two waves (7.12s). ?hold makes it wait for
// window.__startReel() so the first wave starts on the 'start' mark. Captured dense (slow 40),
// because the edit replays both waves 3× slower at 60fps.
// Recorded from the static export (npm run build, then out/ served on 4321): dev builds stall mid-take.
import { session } from '../../engine/record.mjs';

const OUT = process.env.OUT || 'briefs/refs/lab-masters/festive-morph/take1';
const W = 960, H = 605; // 16:10, the reference's 1894×1194

const s = await session({
  url: process.env.URL || 'http://127.0.0.1:4321/festive-morph/?reel&hold',
  out: OUT,
  viewport: { width: W, height: H },
  dpr: 4,
  slow: 40, // dense: the edit replays the waves 3× slower at 60fps
  theme: 'light',
  start: { x: W + 80, y: H + 80 }, // off-screen, and it never moves
  setup: async (page) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => typeof window.__startReel === 'function');
    await page.waitForTimeout(300);
  },
});

await s.phase((p) => {
  p.hold(0.3);
  p.mark('start');
  p.call((page) => page.evaluate(() => window.__startReel()));
  p.hold(7.12 + 0.6); // one cycle (7.12s) and a little after
  p.mark('end');
});
await s.finish();
