"""Festive morphs reel: four icons changing in a left-to-right wave, no cursor (2026-12-19).

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/festive-reel/edit.py [--stills | --mp4 | --gif]

One full cycle at real speed (the wave there and back), then both waves again SLOW× slower under a
label. The slow part skips most of the rest between the waves. The lit candle's flame sways through
that rest, so the cut is a short crossfade rather than a hard cut. Every part starts and ends with
all four icons at rest, so the loop has no jump.

--mp4 writes 1920×1210 at 60fps for X; --gif writes 1280×806 at 33⅓ fps for LinkedIn.
"""
import os, sys, shutil, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Take, Segment, Renderer
from PIL import Image

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/festive-morph/take1')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/festive-morph/festive-reel-review')
SLOW = float(os.environ.get('SLOW', 3))
LABEL = f'{SLOW:g}× slower'
FADE = 0.3
t = Take(TAKE)
T0 = t.marks['start']
VW, VH = 960, 605  # the take's viewport
SHOT = [(0, 0, VW / 2, VH / 2, VW)]
# Measured from take1: the first wave moves 0.61–2.61s after 'start', the second 4.17–5.67s,
# and the cycle is back at rest at 7.12s.
REAL = Segment(T0, T0 + 7.12, shots=SHOT, cursor=False)
SLOW_A = Segment(T0 + 0.5, T0 + 2.85, speed=1 / SLOW, shots=SHOT, cursor=False)
SLOW_B = Segment(T0 + 4.05, T0 + 6.0, speed=1 / SLOW, shots=SHOT, cursor=False)
parts = [REAL, SLOW_A, SLOW_B]
TOTAL = sum(seg.length for seg in parts)
slow_from, slow_len = REAL.length, SLOW_A.length + SLOW_B.length


def frame(rnd, T):
    """The frame at output time T. One label spans both slow parts, and B fades in over the end of A."""
    if T < REAL.length:
        return rnd.frame(REAL, T, REAL.length).convert('RGB')
    u = T - slow_from
    if u < SLOW_A.length:
        fr = rnd.frame(SLOW_A, u, SLOW_A.length)
    else:
        v = min(u - SLOW_A.length, SLOW_B.length - 1e-6)
        fr = rnd.frame(SLOW_B, v, SLOW_B.length)
        if v < FADE:
            last = rnd.frame(SLOW_A, SLOW_A.length - 1e-6, SLOW_A.length)
            fr = Image.blend(last, fr, v / FADE)
    rnd.draw_label(fr, LABEL, max(0, min(1, u / 0.3, (slow_len - u - 0.35) / 0.3)))
    return fr.convert('RGB')


def frames(W, H, fps, folder):
    rnd = Renderer(t, W, H)
    shutil.rmtree(folder, ignore_errors=True); os.makedirs(folder)
    n = int(round(TOTAL * fps))
    for k in range(n):
        frame(rnd, k / fps).save(f'{folder}/{k:04d}.png', compress_level=1)
    return n


def fresh(path):
    if os.path.exists(path) and '--overwrite' not in sys.argv:
        print('! exists, may be delivered:', path); sys.exit(1)
    return path


print(f'{TOTAL:.2f}s: {slow_from:.1f}s real speed, then {slow_len:.1f}s at {SLOW:g}× slower')

if '--stills' in sys.argv:
    rnd = Renderer(t, 1280, 806)
    os.makedirs(OUT + '-stills', exist_ok=True)
    for name, T in [('0-start', 0), ('1-real-wave', 1.5), ('2-real-rest', 3.4), ('3-slow', slow_from + 3.0), ('4-end', TOTAL - 0.02)]:
        frame(rnd, T).save(f'{OUT}-stills/{name}.png')
    print('stills in', OUT + '-stills'); sys.exit()

if '--gif' in sys.argv:
    gif = fresh(f'{OUT}-1280-{round(TOTAL)}s.gif')
    n = frames(1280, 806, 100 / 3, OUT + '-frames')
    subprocess.run(['gifski', '--quiet', '--fps', f'{100 / 3:.4f}', '--quality', '100', '-W', '1280', '-H', '806', '-o', gif,
                    *sorted(f'{OUT}-frames/{f}' for f in os.listdir(OUT + '-frames'))], check=True)
    shutil.rmtree(OUT + '-frames')
    print('wrote', gif, f'{os.path.getsize(gif) / 1e6:.2f} MB, {n} frames')

if '--mp4' in sys.argv:
    mp4 = fresh(f'{OUT}-x-1920-{round(TOTAL)}s.mp4')
    frames(1920, 1210, 60, OUT + '-vframes')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '60', '-i', f'{OUT}-vframes/%04d.png',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
                    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', mp4], check=True)
    shutil.rmtree(OUT + '-vframes')
    print('wrote', mp4, f'{os.path.getsize(mp4) / 1e6:.2f} MB')
