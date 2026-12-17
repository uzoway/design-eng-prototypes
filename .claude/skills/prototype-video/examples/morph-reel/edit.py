"""Morph explorations reel: five icons morphing in a left-to-right wave, no cursor, one looping GIF for
LinkedIn and X (2026-12-17). Framed like Iconists' "Codex icon animations" (1894×1194, white, one row).

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/morph-reel/edit.py [--stills | --mp4]

One cycle (8.4s) from the 'start' mark: every study is back at rest, so the loop has no jump.
The GIF is 1280×806 (16:10, the widest X takes) at 33⅓ fps through gifski at quality 100; --mp4 makes
the sharper 1920×1210 60fps video for X.
"""
import os, sys, shutil, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Take, Segment, Renderer, render

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/morph-reel/take2')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/morph-reel/morph-reel')
GW, GH = 1280, 806
CS = 3
CYCLE = 8.4
t = Take(TAKE)
m = t.marks
T0 = m['start']
vw, vh = 960, 605  # the take's viewport
seg = Segment(T0, T0 + CYCLE, shots=[(0, 0, vw / 2, vh / 2, vw)], cursor=False)
rnd = Renderer(t, GW, GH)
def at(T):
    return rnd.frame(seg, T, seg.length)

if '--stills' in sys.argv:
    os.makedirs(OUT + '-stills', exist_ok=True)
    for name, T in [('0-start', 0.0), ('1-morph', 1.05), ('2-wave', 2.2), ('3-rest', 4.0), ('4-end', CYCLE - 0.02)]:
        at(T).convert('RGB').save(f'{OUT}-stills/{name}.png')
    print('stills in', OUT + '-stills'); sys.exit()

if '--mp4' in sys.argv:
    # X plays video far sharper than a GIF: 1920×1210 (16:10), 60fps, H.264, tagged sRGB/BT.709.
    VW, VH, FPS = 1920, 1210, 60
    vr = Renderer(t, VW, VH)
    mp4 = f'{OUT}-x-{VW}-{round(CYCLE)}s.mp4'
    if os.path.exists(mp4) and '--overwrite' not in sys.argv:
        print('! exists, may be delivered:', mp4); sys.exit(1)
    frames = OUT + '-vframes'
    shutil.rmtree(frames, ignore_errors=True); os.makedirs(frames)
    n = int(round(CYCLE * FPS))
    for k in range(n):
        vr.frame(seg, k / FPS, seg.length).convert('RGB').save(f'{frames}/{k:04d}.png', compress_level=1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{frames}/%04d.png',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
                    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', mp4], check=True)
    shutil.rmtree(frames)
    print('wrote', mp4, f'{os.path.getsize(mp4) / 1e6:.2f} MB'); sys.exit()

gif = f'{OUT}-{GW}-{round(CYCLE)}s.gif'
if os.path.exists(gif) and '--overwrite' not in sys.argv:
    print('! exists, may be delivered:', gif); sys.exit(1)
frames = OUT + '-frames'
shutil.rmtree(frames, ignore_errors=True); os.makedirs(frames)
n = int(CYCLE / (CS / 100) + 1e-6)
for k in range(n):
    at(k * CS / 100).convert('RGB').save(f'{frames}/{k:04d}.png', compress_level=1)
subprocess.run(['gifski', '--quiet', '--fps', f'{100 / CS:.4f}', '--quality', '100', '-W', str(GW), '-H', str(GH),
                '-o', gif, *sorted(f'{frames}/{f}' for f in os.listdir(frames))], check=True)
shutil.rmtree(frames)
from PIL import Image
g = Image.open(gif); size = os.path.getsize(gif)
print('wrote', gif, f'{size / 1e6:.2f} MB, {g.n_frames} frames stored ({n} rendered), {GW * GH * g.n_frames / 1e6:.0f}M px')
print('X limits:', 'size ok' if size <= 15e6 else '! over 15 MB', '|', 'frames ok' if g.n_frames <= 350 else '! over 350',
      '|', 'pixels ok' if GW * GH * g.n_frames <= 300e6 else '! over 300M', '|', 'dims ok' if GW <= 1280 and GH <= 1080 else '! too big')
