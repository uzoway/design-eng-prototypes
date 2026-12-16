"""Nebex concept, light, 16:9, the whole window, ~9s loop: switch the reaction wheels to European-made,
the totals slide and the rows re-sort, switch back, the cursor leaves. For an email to Nebex's CEO
(2026-12-17): one GIF to put inline (1280×720, 33⅓ fps via gifski, as in pending-note-edit) and one
MP4 (1920×1080, 30fps) to attach. The camera never moves: the toggle (bottom-left), the totals
(top-right) and the rows all change, so the whole window is the subject.

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/nebex-export-swap/edit.py [--stills | --mp4]
"""
import os, sys, shutil, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Take, Segment, Renderer, check, render

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/nebex-export-swap/take')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/nebex-export-swap/nebex-export-swap')
W, H = 1280, 720
CS = 3
t = Take(TAKE)
m = t.marks
win = t.clip
wide = (win['width'] / 2, win['height'] / 2, win['width'])
START, END = 0.0, m['end']
segments = [Segment(START, END, shots=[(0, 0, *wide)])]

rnd = Renderer(t, W, H)
total = segments[0].length
at = lambda T: rnd.frame(segments[0], T, total)

if '--stills' in sys.argv:
    os.makedirs(OUT + '-stills', exist_ok=True)
    for name, T in [('0-start', 0.02), ('1-hover', m['swap'] - 0.1), ('2-mid', m['swap'] + 0.25), ('3-settled', m['settled'] - 0.1),
                    ('4-back-mid', m['back'] + 0.25), ('5-rest', m['leave']), ('6-end', END - 0.02)]:
        at(T - START).convert('RGB').save(f'{OUT}-stills/{name}.png')
    print('stills in', OUT + '-stills', f'({total:.2f}s)')
    sys.exit()

if '--mp4' in sys.argv:
    render(t, f'{OUT}-{round(total)}s', segments, aspect=(1920, 1080), platforms=('linkedin',), force=True)
    sys.exit()

gif = f'{OUT}-{round(total)}s.gif'
if os.path.exists(gif) and '--overwrite' not in sys.argv:
    print('! exists, may be delivered:', gif); sys.exit(1)
frames = OUT + '-frames'
shutil.rmtree(frames, ignore_errors=True); os.makedirs(frames)
n = int(total / (CS / 100) + 1e-6)
for k in range(n):
    at(k * CS / 100).convert('RGB').save(f'{frames}/{k:04d}.png', compress_level=1)
subprocess.run(['gifski', '--quiet', '--fps', f'{100 / CS:.4f}', '--quality', '100', '-W', str(W), '-H', str(H),
                '-o', gif, *sorted(f'{frames}/{f}' for f in os.listdir(frames))], check=True)
shutil.rmtree(frames)
from PIL import Image
g = Image.open(gif)
print('wrote', gif, f'{os.path.getsize(gif) / 1e6:.2f} MB, {g.n_frames} frames stored ({n} rendered), {total:.2f}s')
