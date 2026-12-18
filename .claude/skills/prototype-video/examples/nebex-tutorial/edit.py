"""The narrated Nebex tutorial, 16:9 1920×1080 at 30fps: one render per chapter, Daniel's speech laid
at the times record.mjs logged, then every chapter joined into one MP4 with chapter markers. Captions are drawn into
the picture: FFmpeg can't write QuickTime's chapter track and a subtitle track into one MP4 (the
chapter track comes out broken), and burned-in captions show in every player. For Uzo's own study.

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/nebex-tutorial/edit.py chapter 3 [--preview]
    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/nebex-tutorial/edit.py join

Camera presets are page CSS px (centre x, centre y, view width) on the 1456×920 window at dpr 2.
Close-ups are 960 wide (2.0×); the table needs its buyer names in view, so it sits at 1150 (1.67×),
which reads fine full-screen on a laptop. The page's wide shot is 1.32×, an overview between close-ups.
"""
import os, sys, json, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
import edit
from edit import Take, Segment, render

DIR = os.environ.get('DIR', 'briefs/refs/lab-masters/nebex-tutorial')
NAME = 'nebex-within-minutes-tutorial'
edit.MASTER_FPS = 30  # one output fps; nothing here is slowed down for a replay

CAMS = {
    'wide': (728, 460, 1456),
    'top': (881, 300, 1150),
    'orbel': (881, 300, 1150),
    'rail': (480, 300, 960),
    'products': (480, 592, 960),
    'tableTop': (881, 440, 1150),
    'tableBottom': (881, 590, 1150),
    'note': (881, 590, 1150),
    'drawerTop': (976, 290, 960),
    'drawerBottom': (976, 560, 960),
}
MOVE = 1.0  # camera move between beats, s
TITLE = 3.6  # chapter title pill, s

narration = json.load(open(os.path.join(DIR, 'narration.json')))
SUB = [('O B A D C S', 'OB-ADCS'), ('O B six', 'OB-6'), ('O B S', 'OB-S'), ('C D R', 'CDR'), ('S T A', 'STA'),
       ('B I S', 'BIS'), ('Tej-paul', 'Tejpaul'), ('C E O', 'CEO'), ('E O ', 'EO '), ('sat search', 'satsearch')]


def subtitle(text):
    for a, b in SUB:
        text = text.replace(a, b)
    return text


def cues(beats, said):
    """Caption cues in chapter time: each sentence split into chunks of at most ~14 words, at clause
    breaks where it can, each shown for its share of the sentence's spoken length (by characters)."""
    out = []
    for b, sb in zip(beats, said['beats']):
        for s in sb['sentences']:
            words, chunks, cur = subtitle(s['text']).split(), [], []
            for w in words:
                cur.append(w)
                if len(cur) >= 14 or (len(cur) >= 7 and w[-1] in ',.:;?'):
                    chunks.append(' '.join(cur)); cur = []
            if cur:
                if chunks and len(cur) < 4:
                    chunks[-1] += ' ' + ' '.join(cur)
                else:
                    chunks.append(' '.join(cur))
            total = sum(len(c) for c in chunks)
            at = b['start'] + s['at']
            for c in chunks:
                d = s['dur'] * len(c) / total
                out.append((at, at + d, c)); at += d
    return out


CAPTION = {'cues': [], 'title': ''}
_frame = edit.Renderer.frame


def frame(self, seg, local, out_len):
    """The engine's frame, plus the chapter title (top left, first TITLE s) and the caption."""
    fr = _frame(self, seg, local, out_len)
    t = seg.start + local * seg.speed
    from PIL import Image, ImageDraw, ImageFont
    layer = Image.new('RGBA', fr.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    if t < TITLE:
        a = min(1, t / 0.3, (TITLE - t) / 0.4)
        f = ImageFont.truetype(self.font_path, 40)
        l, tp, r, bt = d.textbbox((0, 0), CAPTION['title'], font=f)
        x0, y0, px, py = 48, 44, 30, 18
        d.rounded_rectangle([x0, y0, x0 + r - l + 2 * px, y0 + bt - tp + 2 * py], radius=(bt - tp + 2 * py) // 2,
                            fill=(24, 24, 27, round(230 * a)))
        d.text((x0 + px - l, y0 + py - tp), CAPTION['title'], font=f, fill=(255, 255, 255, round(255 * a)))
    cue = next((c for c in CAPTION['cues'] if c[0] <= t < c[1] + 0.12), None)
    if cue:
        f = ImageFont.truetype(self.font_path, 38)
        words, lines, cur = cue[2].split(), [], ''
        for w in words:
            nxt = (cur + ' ' + w).strip()
            if d.textlength(nxt, font=f) > 1300 and cur:
                lines.append(cur); cur = w
            else:
                cur = nxt
        lines.append(cur)
        lh = 52
        widths = [d.textlength(x, font=f) for x in lines]
        bw, bh = max(widths) + 56, lh * len(lines) + 28
        x0, y0 = (self.W - bw) / 2, self.H - 56 - bh
        d.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=14, fill=(18, 18, 20, 240))
        for i, x in enumerate(lines):
            d.text(((self.W - widths[i]) / 2, y0 + 14 + i * lh + 4), x, font=f, fill=(255, 255, 255, 255))
    fr.alpha_composite(layer)
    return fr


edit.Renderer.frame = frame


def chapter(n):
    take_dir = os.path.join(DIR, f'take-ch{n}')
    t = Take(take_dir)
    tl = json.load(open(os.path.join(take_dir, 'timeline.json')))
    said = next(c for c in narration['chapters'] if c['id'] == n)
    shots, cam = [], None
    for b in tl['beats']:
        if b['cam'] != cam:
            shots.append((0, 0, *CAMS[b['cam']]) if cam is None else (b['start'], MOVE, *CAMS[b['cam']]))
            cam = b['cam']
    end = tl['end']
    segments = [Segment(0, end, shots=shots)]
    CAPTION['cues'] = cues(tl['beats'], said)
    CAPTION['title'] = f"{n}  ·  {tl['title']}"
    out = os.path.join(DIR, f'ch{n}')
    preview = '--preview' in sys.argv
    render(t, out, segments, aspect=(1920, 1080), platforms=('linkedin',), force=True)
    video = f'{out}-preview.mp4' if preview else f'{out}-linkedin.mp4'

    # Speech: every sentence at its beat's logged start plus its offset in the beat.
    inputs, filters, srt = [], [], []
    for b, sb in zip(tl['beats'], said['beats']):
        for s in sb['sentences']:
            at = b['start'] + s['at']
            k = len(inputs) // 2
            inputs += ['-i', s['file']]
            filters.append(f'[{k}:a]aresample=48000,adelay={round(at * 1000)}:all=1[a{k}]')
            srt.append((at, at + s['dur'], subtitle(s['text'])))
    mix = ''.join(f'[a{k}]' for k in range(len(filters))) + f'amix=inputs={len(filters)}:normalize=0:duration=longest,apad,atrim=0:{end:.3f}[mix]'
    audio = f'{out}-speech.m4a'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(filters + [mix]), '-map', '[mix]',
                    '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '1', audio], check=True)
    final = f'{out}{"-preview" if preview else ""}-voiced.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', audio, '-map', '0:v', '-map', '1:a', '-c', 'copy',
                    '-shortest', '-movflags', '+faststart', final], check=True)
    json.dump({'srt': srt, 'title': tl['title'], 'duration': float(probe(final))}, open(f'{out}-meta.json', 'w'), indent=1)
    print('wrote', final, f'{probe(final):.1f}s')


def probe(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                capture_output=True, text=True).stdout)


def stamp(t):
    ms = round(t * 1000)
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


def join():
    ids = [c['id'] for c in narration['chapters']]
    files = [os.path.join(DIR, f'ch{n}-voiced.mp4') for n in ids]
    lst = os.path.join(DIR, 'concat.txt')
    open(lst, 'w').write(''.join(f"file '{os.path.abspath(f)}'\n" for f in files))
    srt, meta, offset, i = [], [';FFMETADATA1\n'], 0.0, 1
    for n, f in zip(ids, files):
        m = json.load(open(os.path.join(DIR, f'ch{n}-meta.json')))
        d = probe(f)
        meta.append(f'[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(offset * 1000)}\nEND={round((offset + d) * 1000)}\n'
                     f"title={n}. {m['title']}\n")
        for a, b, text in m['srt']:
            srt.append(f'{i}\n{stamp(offset + a)} --> {stamp(offset + b)}\n{text}\n')
            i += 1
        offset += d
    open(os.path.join(DIR, 'subs.srt'), 'w').write('\n'.join(srt))
    open(os.path.join(DIR, 'chapters.txt'), 'w').write(''.join(meta))
    out = os.path.join(DIR, f'{NAME}-{round(offset / 60)}min.mp4')
    if os.path.exists(out) and '--overwrite' not in sys.argv:
        print('! exists:', out); sys.exit(1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst,
                    '-i', os.path.join(DIR, 'chapters.txt'), '-map', '0:v', '-map', '0:a', '-map_metadata', '1',
                    '-map_chapters', '1', '-c', 'copy', '-movflags', '+faststart', out], check=True)
    print('wrote', out, f'{offset / 60:.1f} min, {os.path.getsize(out) / 1e6:.0f} MB')


if __name__ == '__main__':
    if sys.argv[1] == 'chapter':
        chapter(int(sys.argv[2]))
    elif sys.argv[1] == 'join':
        join()
