"""on.design covers: one looping 4:3 GIF per prototype (Uzo, 2026-12-03).

on.design's free tier takes JPG, PNG, GIF or WebP up to 10 MB (video needs Pro), and the gallery
crops every cover to 4:3. A GIF uploaded there is stored as a video and autoplays in the grid.
So each cover is a 1440×1080 GIF from the same renderer as the MP4s (real cursor, drawn caret,
frames at exact real-speed times), written by gifski at 33⅓ fps (3 cs a frame). If the file
comes out over the cap, it steps down to 1200×900 and then lowers gifski's quality (q70 at 1200 kept text sharper than q85 at 1024 on the quote reply).

Legibility at 4:3: a 4:3 frame shows on a phone at the same width as a 4:5 one, so the 2× floor
is the same CSS view width as at 4:5 (≤540 px for 2×, ≤490 for 2.2×), but the view is only
0.75 of that tall. Frame the part that changes.
"""
import os, sys, shutil, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Segment, Renderer, smootherstep
from PIL import Image

CAP_MB = 9.5   # on.design's limit is 10 MB; keep a margin
CS = 3         # centiseconds a frame: 33⅓ fps


def write_gif(take, segments, out, overwrite=False, stills=()):
    total = sum(sg.length for sg in segments)
    gif = f'{out}-{round(total)}s.gif'
    if os.path.exists(gif) and not overwrite:
        print('! exists, may be delivered:', gif); sys.exit(1)
    for W, H, q in [(1440, 1080, 100), (1200, 900, 100), (1200, 900, 85), (1200, 900, 70), (1024, 768, 85)]:
        _render(take, segments, gif, W, H, q, stills)
        mb = os.path.getsize(gif) / 1e6
        from PIL import Image
        n = Image.open(gif).n_frames
        print(f'  {W}×{H} q{q}: {mb:.2f} MB, {n} frames stored, {total:.2f}s')
        if mb <= CAP_MB:
            return gif
        stills = ()  # stills only once
    print('! still over the cap at the smallest size'); return gif


def _render(take, segments, gif, W, H, quality, stills):
    rnd = Renderer(take, W, H)
    bounds, acc = [], 0
    for sg in segments:
        bounds.append(acc); acc += sg.length
    total = acc

    def at(T):
        i = max(k for k, b in enumerate(bounds) if b <= T + 1e-9)
        sg, local = segments[i], T - bounds[i]
        fr = rnd.frame(sg, local, sg.length)
        if i > 0 and sg.fade_in and local < sg.fade_in:  # the crossfade, as render() does it
            prev = segments[i - 1]
            fr = Image.blend(rnd.frame(prev, prev.length + local, prev.length), fr, smootherstep(local / sg.fade_in))
        return fr

    base = gif[:-4]
    if stills:
        os.makedirs(base + '-stills', exist_ok=True)
        for name, T in stills:
            at(min(max(T, 0), total - 0.01)).convert('RGB').save(f'{base}-stills/{name}.png')
    frames = base + '-frames'
    shutil.rmtree(frames, ignore_errors=True); os.makedirs(frames)
    n = int(total / (CS / 100) + 1e-6)
    for k in range(n):
        at(k * CS / 100).convert('RGB').save(f'{frames}/{k:04d}.png', compress_level=1)
    subprocess.run(['gifski', '--quiet', '--fps', f'{100 / CS:.4f}', '--quality', str(quality), '-W', str(W), '-H', str(H),
                    '-o', gif, *sorted(f'{frames}/{f}' for f in os.listdir(frames))], check=True)
    shutil.rmtree(frames)
