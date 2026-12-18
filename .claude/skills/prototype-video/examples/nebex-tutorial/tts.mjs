// Speak every sentence of beats.mjs with macOS `say`, and write narration.json: each sentence's
// audio file, duration and offset inside its beat, and each beat's length. record.mjs times the take
// to it; edit.py lays the audio and the subtitles from it.
//   node .claude/skills/prototype-video/examples/nebex-tutorial/tts.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chapters, VOICE, RATE, GAP, TAIL } from './beats.mjs';

const DIR = process.env.DIR || 'briefs/refs/lab-masters/nebex-tutorial';
const AUDIO = path.join(DIR, 'audio');
fs.mkdirSync(AUDIO, { recursive: true });

const duration = (f) => {
  const out = execFileSync('afinfo', [f]).toString();
  return +out.match(/estimated duration: ([\d.]+)/)[1];
};

const out = { voice: VOICE, rate: RATE, chapters: [] };
let total = 0;
for (const ch of chapters) {
  const beats = [];
  ch.beats.forEach((b, bi) => {
    let t = 0;
    const sentences = b.say.map((text, si) => {
      const file = path.join(AUDIO, `ch${ch.id}-b${String(bi).padStart(2, '0')}-s${si}.aiff`);
      if (!fs.existsSync(file) || process.env.FORCE) execFileSync('say', ['-v', VOICE, '-r', String(RATE), '-o', file, text]);
      const d = duration(file);
      const s = { text, file, at: +t.toFixed(3), dur: +d.toFixed(3) };
      t += d + GAP;
      return s;
    });
    const length = +(t - GAP + TAIL).toFixed(3);
    beats.push({ length, sentences });
    total += length;
  });
  out.chapters.push({ id: ch.id, title: ch.title, beats });
  console.log(`chapter ${ch.id}: ${beats.reduce((a, b) => a + b.length, 0).toFixed(1)}s`);
}
fs.writeFileSync(path.join(DIR, 'narration.json'), JSON.stringify(out, null, 1));
console.log(`total ${(total / 60).toFixed(1)} min → ${path.join(DIR, 'narration.json')}`);
