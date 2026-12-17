// Morph explorations reel (app/morph-explorations/?reel), light, ~10s looping GIF (2026-12-17).
// Five studies in a row morph on their own in a left-to-right wave, no cursor, framed like
// Iconists' "Codex icon animations": white 16:10, icons centred in one row. v2: the icons are 1.35×
// bigger (take1's looked low-res at 1280). v3: real speed first, then a 3× slower replay.
//   node .claude/skills/prototype-video/examples/morph-reel/record.mjs
//
// The page's ?reel mode steps every study once per 2.7s wave, at the real click spring; with Cursor
// on Pointer ↔ Text, all five are back at rest every 2 waves (5.4s). v3 plays that at real speed,
// then replays both waves 3× slower, so it's captured dense (slow 40). ?hold makes it
// wait for window.__startReel() so the wave starts on the 'start' mark.
// Recorded from the static export (npm run build, then out/ served on 4321): dev builds stall mid-take.
import { session } from '../../engine/record.mjs';

const OUT = process.env.OUT || 'briefs/refs/lab-masters/morph-reel/take3';
const W = 960, H = 605; // 16:10, the reference's 1894×1194

const s = await session({
  url: process.env.URL || 'http://127.0.0.1:4321/morph-explorations/?reel&hold',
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
  p.hold(5.4 + 0.6); // one cycle (5.4s) and a little after
  p.mark('end');
});
await s.finish();
