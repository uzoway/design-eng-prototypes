// Nebex concept "Within minutes" (nebex.uzookafor.com), light, 16:9, the whole window: switch the
// reaction wheels to European-made, the totals slide (€88.9M / €3.4M / €2.9M → €95.2M / €0 / €0)
// and the rows re-sort; then back to US-made so the loop closes. For an email to Nebex's CEO,
// 2026-12-17. Recorded from the production build served locally (vite preview on :4195) so the
// live site's analytics stay clean.
//   node .claude/skills/prototype-video/examples/nebex-export-swap/record.mjs
// The hint ("Try: European-made wheels ×") is dismissed off camera so the first and last frames match.
import { session } from '../../engine/record.mjs';

const OUT = process.env.OUT || 'briefs/refs/lab-masters/nebex-export-swap/take';

const s = await session({
  url: process.env.URL || 'http://127.0.0.1:4195/',
  out: OUT,
  slow: 14,
  dpr: 2,
  viewport: { width: 1456, height: 819 },
  theme: 'light',
  start: { x: 1520, y: 880 }, // off the window, bottom-right
  setup: async (page) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(3500); // the opening reveal and the hint
    const dismiss = page.getByRole('button', { name: 'Dismiss the hint' }).locator('visible=true');
    if (await dismiss.count()) { await dismiss.first().click(); await page.waitForTimeout(800); }
    await page.evaluate(() => document.activeElement?.blur());
    await page.mouse.move(1455, 818);
    await page.waitForTimeout(400);
  },
});
const { page, box } = s;
const radio = (name) => box(page.getByRole('radio', { name, exact: true }).locator('visible=true').first());
const eu = await radio('European-made');
const us = await radio('US-made');
console.log('eu', JSON.stringify(eu), 'us', JSON.stringify(us));

await s.phase((p) => {
  p.hold(1.2); p.mark('enter');
  p.to(s.aim(eu), { width: eu.h });
  p.hold(0.45); p.mark('swap'); p.click();
  p.hold(2.8); p.mark('settled');
  p.to(s.aim(us), { width: us.h });
  p.hold(0.4); p.mark('back'); p.click();
  p.hold(1.6); p.mark('leave');
  p.to({ x: 1520, y: 880 }, { width: 200, overshoot: false, dur: 0.6 }); p.mark('gone');
  p.hold(1.0); p.mark('end');
});

const after = await page.evaluate(() => document.body.innerText.match(/€[\d.]+[MBk]/g)?.slice(0, 3));
console.log('after (should be back at 88.9M / 3.4M / 2.9M)', JSON.stringify(after));
await s.finish();
