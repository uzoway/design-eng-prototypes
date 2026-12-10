"""Middle truncation in CSS (app/middle-truncate), light, desktop: one looping GIF for LinkedIn and X,
and an MP4 for Instagram (which doesn't play GIFs), from the same renderer (2026-12-10).

One component, so the camera never moves (Packaging 1): the crop is the zoom,
centred on the list (520×650, top at the tile edge, bottom in a row gap). Frame 1 is the list at rest with no cursor; the cursor comes in, drags the edge
out, in and back to 300px, and leaves before the loop restarts.

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/middle-truncate/edit.py [--stills | --mp4]

The GIF is 864×1080 (4:5, the largest portrait size inside X's 1280×1080 GIF cap) at 33⅓ fps
(3 cs a frame), through gifski at quality 100. It shows the same 520 CSS px as the 1080-wide MP4,
so text is the same size on a phone (that depends on the CSS width in view, not the file's pixels);
the legibility check runs against the 1080 frame.
"""
import os, sys, shutil, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Take, Segment, Renderer, check, render

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/middle-truncate/take-v3')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/middle-truncate/drag-the-edge')
GW, GH = 864, 1080
CS = 3   # centiseconds a frame: 33⅓ fps
t = Take(TAKE)
m = t.marks
c = t.clip  # the shot the take captured: 520×650 CSS px around the list
shot = (c['x'] + c['width'] / 2, c['y'] + c['height'] / 2, c['width'])

END = m['end']
segments = [Segment(0, END, shots=[(0, 0, *shot)])]
ok = check(t, segments, 1080)
print(f'shot {shot[2]:.0f} CSS px across: {1080 / shot[2]:.2f}× in the MP4, {GW / shot[2]:.2f}× in the GIF; {END:.2f}s')

rnd = Renderer(t, GW, GH)
def at(T):
    return rnd.frame(segments[0], T, segments[0].length)

if '--stills' in sys.argv:
    os.makedirs(OUT + '-stills', exist_ok=True)
    for name, T in [('0-start', 0.0), ('1-hover', m['down'] - 0.05), ('2-out', m['out'] + 0.5), ('3-mid-in', (m['inStart'] + m['in']) / 2),
                    ('4-in', m['in'] + 0.6), ('5-back', m['back'] + 0.1), ('6-leave', m['leave'] + 0.2), ('7-end', END - 0.02)]:
        at(T).convert('RGB').save(f'{OUT}-stills/{name}.png')
    print('stills in', OUT + '-stills')
    sys.exit()

if '--mp4' in sys.argv:
    render(t, f'{OUT}-{round(END)}s', segments, aspect='4:5', platforms=('instagram',))
    sys.exit()

if not ok:
    print('fix the warnings above'); sys.exit(1)
gif = f'{OUT}-{GW}-{round(END)}s.gif'
if os.path.exists(gif) and '--overwrite' not in sys.argv:
    print('! exists, may be delivered:', gif); sys.exit(1)
frames = OUT + '-frames'
shutil.rmtree(frames, ignore_errors=True); os.makedirs(frames)
n = int(END / (CS / 100) + 1e-6)
for k in range(n):
    at(k * CS / 100).convert('RGB').save(f'{frames}/{k:04d}.png', compress_level=1)
    if k % 100 == 0:
        print(f'  {k}/{n}', flush=True)
subprocess.run(['gifski', '--quiet', '--fps', f'{100 / CS:.4f}', '--quality', '100', '-W', str(GW), '-H', str(GH),
                '-o', gif, *sorted(f'{frames}/{f}' for f in os.listdir(frames))], check=True)
shutil.rmtree(frames)  # the rendered PNGs are only an input to gifski
from PIL import Image
g = Image.open(gif)
size = os.path.getsize(gif)
print('wrote', gif, f'{size / 1e6:.2f} MB, {g.n_frames} frames stored ({n} rendered) at {100 / CS:.2f} fps, {END:.2f}s, '
      f'{GW * GH * g.n_frames / 1e6:.0f}M px')
print('X limits:', 'size ok' if size <= 15e6 else '! over 15 MB', '|', 'frames ok' if g.n_frames <= 350 else '! over 350 frames',
      '|', 'pixels ok' if GW * GH * g.n_frames <= 300e6 else '! over 300M px', '|', 'dimensions ok' if GW <= 1280 and GH <= 1080 else '! too big')
