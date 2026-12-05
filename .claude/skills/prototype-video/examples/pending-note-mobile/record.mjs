// LinkedIn pending-note concept on the phone (app/pending-note/?device&profile), light, ~14s for a
// looping GIF plus an Instagram MP4 (2026-12-05). Recorded in the page's ?device mode (status bar,
// safe areas, drawn iOS keyboard), with real touch and the touch dot.
//   1. Maya's profile at rest, no finger (the poster frame); in from the bottom-right, tap Pending:
//      the sheet rises with "Your note", the 3-week withdraw warning, Cancel / Withdraw;
//   2. tap Edit in the note's footer: the editor slides up (the edit pushes in on the text);
//   3. tap mid-"desgin": the caret snaps to the end of the word, as on iOS; ⌫ ×4 and s-i-g-n as
//      real taps on the drawn keyboard (below the pushed-in frame);
//   4. Save: the editor slides away and "design" lights up on the sheet, with "Edited";
//   5. swipe the sheet down by its grabber, the finger leaves: back to frame 1 exactly (the profile
//      never shows the note), and the edit pulls out to the whole phone.
//   node .claude/skills/prototype-video/examples/pending-note-mobile/record.mjs
import { session } from '../../engine/record.mjs';

const OFF = { x: 440, y: 900 }; // off the glass, bottom right
const s = await session({
  url: process.env.URL || 'http://localhost:3000/pending-note/?device&profile',
  out: process.env.OUT || 'briefs/refs/lab-masters/pending-note/take-mobile',
  pointer: 'touch',
  theme: 'light',
  start: OFF,
  setup: async (page) => {
    await page.evaluate(() => document.fonts.ready);
    // The page draws iOS's caret itself in device mode, so the engine must not draw its own over it.
    await page.evaluate(() => {
      const probe = window.__probe;
      window.__probe = (x, y) => ({ ...probe(x, y), caret: null });
    });
    await page.waitForTimeout(1500);
  },
});
const { page } = s;
const log = (...a) => console.log('  ·', ...a);
const key = (name) => s.rect(`[data-pn-key="${name}"]`);

// 1. At rest, then Pending.
const pending = await s.rect('[data-pn-connect-action]');
await s.phase((p) => {
  p.mark('rest'); p.hold(1.0); p.mark('enter');
  p.to(s.center(pending, 0.55, 0.55), { width: pending.h }); p.hold(0.22);
  p.mark('pending'); p.tap(); p.hold(0.55);
});

// 2. Edit, in the note's footer on the sheet.
const edit = await s.rect('[role=dialog] [data-pn-text-button][data-strong]');
log('edit', edit);
await s.phase((p) => {
  p.to(s.center(edit), { width: 24 }); p.hold(0.18);
  p.mark('edit'); p.tap(); p.hold(0.5); p.mark('editorUp');
  p.hold(1.3); p.mark('read'); // the push in (0.9s) and a beat on "desgin"
});

// 3. Tap in the middle of "desgin" (the caret snaps to its end), then fix it on the keyboard.
const mid = await page.evaluate(() => {
  const input = document.querySelector('[data-pn-field-input]');
  const st = getComputedStyle(input);
  const m = document.createElement('div');
  for (const k of ['font', 'letterSpacing', 'padding', 'width', 'whiteSpace', 'overflowWrap', 'wordBreak', 'lineHeight', 'boxSizing', 'border'])
    m.style[k] = st[k];
  const r = input.getBoundingClientRect();
  Object.assign(m.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', visibility: 'hidden', height: 'auto' });
  const i = input.value.indexOf('desgin') + 3;
  m.append(input.value.slice(0, i));
  const mark = document.createElement('span'); mark.textContent = '​'; m.append(mark, input.value.slice(i));
  document.body.append(m);
  const b = mark.getBoundingClientRect();
  m.remove();
  return { x: b.left, y: b.top + b.height / 2, end: input.value.indexOf('desgin') + 6 };
});
const del = await key('delete');
const keys = Object.fromEntries(await Promise.all(['s', 'i', 'g', 'n'].map(async (k) => [k, await key(k)])));
log('mid desgin', mid, 'delete', del);
await s.phase((p) => {
  p.to(mid, { width: 30 }); p.hold(0.15);
  p.mark('caret'); p.tap(); p.hold(0.42); p.mark('snapped');
  p.to(s.center(del), { width: del.w, dur: 0.38 }); p.hold(0.1); p.mark('typing');
  // tap() holds the finger down 0.1s without moving the clock, so every hold after one is longer than that.
  for (let k = 0; k < 4; k++) { p.tap(); p.hold(0.15 + 0.02 * ((k * 5) % 3)); }
  const legs = [['s', 0.3], ['i', 0.24], ['g', 0.2], ['n', 0.19]];
  for (const [k, dur] of legs) { p.to(s.center(keys[k]), { width: keys[k].w, dur }); p.hold(0.04); p.tap(); p.hold(0.12); }
  p.hold(0.2); p.mark('typed');
});
const caret = await page.evaluate(() => { const a = document.querySelector('[data-pn-field-input]'); return { at: a.selectionStart, word: a.value.slice(a.selectionStart - 6, a.selectionStart) }; });
log('after typing', JSON.stringify(caret), '(snap to', mid.end + ')');

// 4. Save, and the highlight on the sheet. The finger drifts off the sheet while it plays.
const save = await s.rect('[data-pn-editor-save]');
await s.phase((p) => {
  p.to(s.center(save, 0.62, 0.55), { width: save.h }); p.hold(0.18);
  p.mark('save'); p.tap(); p.hold(0.12);
  p.to({ x: 330, y: 470 }, { width: 60, dur: 0.5 });
  p.hold(1.8); p.mark('read2'); // the highlight starts 0.42s after Save and plays 1.75s
});

// 5. Swipe the sheet away by its grabber, and out.
const grab = await s.rect('[data-pn-grabber]');
log('grabber', grab, 'edited', await page.evaluate(() => !!document.querySelector('[role=dialog] [data-pn-edited]')));
await s.phase((p) => {
  p.to({ x: grab.x + grab.w * 0.6, y: grab.y + 10 }, { width: 40 }); p.hold(0.12);
  p.mark('swipe'); p.swipe({ x: grab.x + grab.w * 0.6 + 8, y: grab.y + 230 }, 0.28);
  p.hold(0.25); p.mark('leave'); // the edit pulls out from here, as the finger leaves
  p.to(OFF, { width: 60, dur: 0.5 }); p.mark('gone');
  p.hold(1.2); p.mark('end');
});
log('sheet closed', await page.evaluate(() => !document.querySelector('[role=dialog][aria-label="Pending invitation"]')));
await s.finish();
