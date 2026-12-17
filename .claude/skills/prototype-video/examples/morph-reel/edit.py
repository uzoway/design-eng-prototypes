"""Morph explorations reel: five icons morphing in a left-to-right wave, no cursor (2026-12-17).
Framed like Iconists' "Codex icon animations" (1894×1194, white, one row).

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/morph-reel/edit.py [--stills]

v3, the flow Uzo asked for: one full cycle at real speed (the click spring, the wave there and back),
then both waves again 3× slower under a "3× slower" label. The slow part skips the rest between the
waves: the cut is between two identical still frames, so it doesn't show. Every part starts and ends
with all five icons at rest in the same state, so the loop has no jump.

Writes a 1280×806 GIF for LinkedIn (33⅓ fps, gifski quality 100) and a 1920×1210 60fps MP4 for X,
which plays video far sharper than a GIF.
"""
import os, sys, shutil, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Take, Segment, Renderer

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/morph-reel/take3')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/morph-reel/morph-reel-v3')
SLOW = 3
LABEL = '3× slower'
t = Take(TAKE)
T0 = t.marks['start']
VW, VH = 960, 605  # the take's viewport
SHOT = [(0, 0, VW / 2, VH / 2, VW)]
# Measured from take3: the first wave moves 0.61–2.19s after 'start', the second 3.31–4.78s,
# and the cycle is back at rest by 5.4s.
parts = [
    (Segment(T0, T0 + 5.4, shots=SHOT, cursor=False), False),
    (Segment(T0 + 0.45, T0 + 2.45, speed=1 / SLOW, shots=SHOT, cursor=False), True),
    (Segment(T0 + 3.15, T0 + 5.0, speed=1 / SLOW, shots=SHOT, cursor=False), True),
]
TOTAL = sum(seg.length for seg, _ in parts)
slow_from = parts[0][0].length
slow_len = TOTAL - slow_from


def frame(rnd, T):
    """The frame at output time T, with one label across both slow parts (no blink at the cut)."""
    for seg, slow in parts:
        if T < seg.length or seg is parts[-1][0]:
            fr = rnd.frame(seg, min(T, seg.length - 1e-6), seg.length)
            if slow:
                u = T + sum(s.length for s, _ in parts[1:]) - sum(s.length for s, _ in parts[parts.index((seg, slow)):])
                rnd.draw_label(fr, LABEL, max(0, min(1, u / 0.3, (slow_len - u - 0.35) / 0.3)))
            return fr.convert('RGB')
        T -= seg.length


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


print(f'{TOTAL:.2f}s: {slow_from:.1f}s real speed, then {slow_len:.1f}s at {SLOW}× slower')

if '--stills' in sys.argv:
    rnd = Renderer(t, 1280, 806)
    os.makedirs(OUT + '-stills', exist_ok=True)
    for name, T in [('0-start', 0), ('1-real-mid', 1.0), ('2-slow-in', slow_from + 0.5), ('3-slow-mid', slow_from + 2.6),
                    ('4-cut-before', slow_from + parts[1][0].length - 0.02), ('5-cut-after', slow_from + parts[1][0].length + 0.02),
                    ('6-end', TOTAL - 0.02)]:
        frame(rnd, T).save(f'{OUT}-stills/{name}.png')
    print('stills in', OUT + '-stills'); sys.exit()

# LinkedIn: GIF, 33⅓ fps (3 cs a frame).
gif = fresh(f'{OUT}-1280-{round(TOTAL)}s.gif')
n = frames(1280, 806, 100 / 3, OUT + '-frames')
subprocess.run(['gifski', '--quiet', '--fps', f'{100 / 3:.4f}', '--quality', '100', '-W', '1280', '-H', '806', '-o', gif,
                *sorted(f'{OUT}-frames/{f}' for f in os.listdir(OUT + '-frames'))], check=True)
shutil.rmtree(OUT + '-frames')
print('wrote', gif, f'{os.path.getsize(gif) / 1e6:.2f} MB, {n} frames')

# X: MP4, 1920×1210 at 60fps, H.264, tagged BT.709.
mp4 = fresh(f'{OUT}-x-1920-{round(TOTAL)}s.mp4')
frames(1920, 1210, 60, OUT + '-vframes')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '60', '-i', f'{OUT}-vframes/%04d.png',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', mp4], check=True)
shutil.rmtree(OUT + '-vframes')
print('wrote', mp4, f'{os.path.getsize(mp4) / 1e6:.2f} MB')
