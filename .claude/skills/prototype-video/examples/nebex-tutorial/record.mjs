// One take per chapter of the narrated Nebex tutorial, timed to the speech in narration.json.
//   CH=5 node .claude/skills/prototype-video/examples/nebex-tutorial/record.mjs
//
// A tutorial is mostly narration over a page at rest, so the page only runs slowed (ACT) while the
// cursor moves or something animates. Every hold in between runs at slow 1: nothing moves on the page
// then, the cursor is drawn in post anyway, and the take stays a few hundred MB instead of tens of GB.
// Each action phase ends with its own settle hold, so no animation is still running when slow drops to 1.
// Recorded from the production build in the concept's repo (served from disk, no server), so the live
// site's analytics stay clean. Writes take.json plus timeline.json (beat starts, cameras) per chapter.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { session } from '../../engine/record.mjs';
import { chapters } from './beats.mjs';

const DIR = process.env.DIR || 'briefs/refs/lab-masters/nebex-tutorial';
const CH = +process.env.CH;
const ACT = 5;
const VW = 1456, VH = 920;
const OFF = { x: VW + 70, y: VH + 70 }; // off the window, bottom-right

const narration = JSON.parse(fs.readFileSync(path.join(DIR, 'narration.json')));
const ch = chapters.find((c) => c.id === CH);
const spoken = narration.chapters.find((c) => c.id === CH);
if (!ch || !spoken) throw new Error('set CH to a chapter id');

const s = await session({
  url: 'http://127.0.0.1:4195/',
  serve: path.join(os.homedir(), 'Documents/explorations/nebex-within-minutes/dist'),
  out: path.join(DIR, `take-ch${CH}`),
  slow: 1,
  dpr: 2,
  format: 'jpeg',
  viewport: { width: VW, height: VH },
  theme: 'light',
  start: OFF,
  setup: async (page) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(3500); // the opening reveal and the hint
    const dismiss = page.getByRole('button', { name: 'Dismiss the hint' }).locator('visible=true');
    if (await dismiss.count()) { await dismiss.first().click(); await page.waitForTimeout(800); }
    await page.evaluate(() => document.activeElement?.blur());
    await page.mouse.move(OFF.x, OFF.y);
    await page.waitForTimeout(400);
  },
});
const { page } = s;

const row = (name) => page.getByRole('row').filter({ hasText: name }).first();
const dialog = () => page.getByRole('dialog');
function locate(target) {
  const [kind, a, b] = target.split(':');
  switch (kind) {
    case 'orbel': return page.getByRole('banner').getByText('Orbel Systems', { exact: true });
    case 'rowName': return row(a).getByText(a, { exact: true });
    case 'rail': return page.locator('nav').first().getByText(a, { exact: true });
    case 'total': return page.getByText({ now: 'you can bid on now', exception: 'with an export exception', licence: 'needs a licence' }[a], { exact: true }).locator('xpath=..');
    case 'product': return page.getByRole('listitem').filter({ hasText: a }).getByText(a, { exact: true });
    case 'bar': case 'tick': return page.getByRole('img', { name: new RegExp(`^${a}:`) });
    case 'deminimisNote': return page.getByText(/25% de minimis: at or under it/);
    case 'chip': return row(a).getByRole('button', { name: new RegExp(`^${b}`) });
    case 'sort': return page.getByRole('radio', { name: a, exact: true });
    case 'note': return page.getByText(/2 programmes hidden/);
    case 'eu': return page.getByRole('radio', { name: 'European-made', exact: true }).locator('visible=true');
    case 'us': return page.getByRole('radio', { name: 'US-made', exact: true }).locator('visible=true');
    case 'deal': return page.getByRole('button', { name: `Open the deal path for ${a}` });
    case 'handle': return page.getByRole('slider', { name: 'Deal position' });
    case 'ms': return dialog().getByText(a, { exact: true });
    case 'creditsLegend': return dialog().getByText(/Exchange credits · locked/);
    case 'settle': return dialog().getByText(new RegExp(`^${a}`)); // label and sub-label share one span
    case 'finePrint': return dialog().getByText(/Fictional figures/);
    case 'close': return page.getByRole('button', { name: 'Close deal path' });
  }
  throw new Error('unknown target ' + target);
}
const boxOf = async (target) => s.box(locate(target).first());

let offstage = true;
let prevCam = null;
const timeline = { chapter: CH, title: ch.title, beats: [] };
await s.phase((p) => p.hold(0.05)); // starts the capture, so s.vt() counts from frame 0

for (const [bi, beat] of ch.beats.entries()) {
  const said = spoken.beats[bi];
  const B = s.vt();
  timeline.beats.push({ start: +B.toFixed(3), cam: beat.cam, length: said.length });
  const acts = [...(beat.act || [])].map((a, k) => ({ ...a, k })).sort((x, y) => x.at - y.at || x.k - y.k);
  let first = true;
  for (const act of acts) {
    let target = B + said.sentences[act.at].at + (act.lead ?? 0.25);
    if (first && prevCam && prevCam !== beat.cam) target = Math.max(target, B + 1.25); // the camera settles first
    first = false;
    await s.setSlow(1);
    await s.phase((p) => p.hold(Math.max(0.02, target - p.now)));
    let box = null, to = null;
    if (act.do !== 'leave') box = await boxOf(act.target);
    if (act.do === 'drag') {
      const h = await boxOf('handle');
      to = { x: box.x + box.w / 2, y: h.y + h.h / 2 };
      box = h;
    }
    await s.setSlow(ACT);
    await s.phase((p) => {
      if (act.do === 'leave') {
        if (!offstage) { p.to(OFF, { width: 200, overshoot: false, dur: 0.7 }); offstage = true; }
        p.hold(0.1);
      } else if (act.do === 'point') {
        p.to(s.aim(box), { width: box.h }); offstage = false; p.hold(0.5);
      } else if (act.do === 'click') {
        p.to(s.aim(box), { width: box.h }); offstage = false; p.hold(0.35); p.click(); p.hold(act.settle ?? 1.2);
      } else if (act.do === 'drag') {
        p.to(s.center(box), { width: box.h }); offstage = false; p.hold(0.3);
        p.down(); p.drag(to, 1.6); p.up(); p.hold(1.0);
      }
    });
  }
  prevCam = beat.cam;
  const end = B + said.length;
  const last = bi === ch.beats.length - 1;
  await s.setSlow(1);
  await s.phase((p) => p.hold(Math.max(0.2, end - p.now - (last && !offstage ? 1.0 : 0))));
  if (last && !offstage) {
    await s.setSlow(ACT);
    await s.phase((p) => { p.to(OFF, { width: 200, overshoot: false, dur: 0.7 }); p.hold(0.3); });
    offstage = true;
  }
}
await s.setSlow(1);
await s.phase((p) => { p.hold(0.6); p.mark('end'); });
timeline.end = s.take.marks.end;
const state = await page.evaluate(() => ({ totals: document.body.innerText.match(/€[\d.]+[MBk]/g)?.slice(0, 3), dialog: !!document.querySelector('[role=dialog]') }));
console.log(`chapter ${CH} end state`, JSON.stringify(state));
await s.finish();
fs.writeFileSync(path.join(DIR, `take-ch${CH}`, 'timeline.json'), JSON.stringify(timeline, null, 1));
