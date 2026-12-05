"""LinkedIn pending-note concept on the phone: one looping GIF for LinkedIn and X, and the same cut as
an Instagram MP4 (Uzo, 2026-12-05). Start from examples/pending-note-edit for the GIF recipe.

The phone sits in the iPhone body (Device). The camera opens on the whole phone (Pending and the
sheet read at that size), pushes in on the editor's text once the editor has landed (the keyboard
sits just below that frame, so the taps on it are off-frame and you watch the word change), follows
the editor down to the sheet after Save, holds still on the highlight, and pulls back out to the
whole phone once the finger has left. The profile never shows the note, so the last frame is frame 1.

X's GIF limits: ≤1280×1080, ≤350 frames, ≤15 MB, width × height × frames ≤300M. At 864×1080 the
pixel cap allows 321 frames, at 800×1000 the 350-frame cap binds. gifski merges identical frames,
but the finger, the camera, the highlight fade and the caret keep most frames unique (take 1 at
16.6s stored 374). Take 2 (14.8s) stored 343 frames but came to 325M px at 864×1080, so the approved
GIF is 800×1000 (274M px, 11.4 MB) and that is the default; SIZE=864x1080 only for a take under ~14s.

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/pending-note-mobile/edit.py [--stills | --mp4]
"""
import os, sys, shutil, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Take, Device, Segment, Renderer, check, render
from PIL import Image

D = 'briefs/refs/lab-masters/pending-note'
TAKE = os.environ.get('TAKE', f'{D}/take-mobile')
W, H = (int(v) for v in os.environ.get('SIZE', '800x1000').split('x'))
CS = 3  # centiseconds a frame: 33⅓ fps
t = Take(TAKE)
m = t.marks
dev = Device(t)

CX = 196.5   # the screen's centre
# Page px across: the whole screen width and a sliver of the band. ≥2× in the GIF at either size
# (420 → 2.06× at 864 wide, 400 → 2.0× at 800), 2.6–2.7× in the MP4.
VIEW = 420 if W >= 864 else 400
TEXT = 266   # centre y: "Edit note" header down to Save (y 3–529); the keyboard starts at 516
SHEET = 590  # centre y: the sheet from above its top edge to the home indicator (y 327–852)

END = m['leave'] + 1.0 + 0.3
shots = [
    dev.whole(0),
    dev.shot(m['editorUp'], 0.9, CX, TEXT, VIEW),        # in once the editor has landed
    dev.shot(m['save'] + 0.08, 0.55, CX, SHEET, VIEW),   # down with the editor as it slides away
    dev.whole(m['leave'], 1.0),                          # out as the finger leaves (it's off the glass in 0.5s)
]
segments = [Segment(0, END, shots=shots)]
total = END
secs = round(total)

if '--mp4' in sys.argv:
    # The whole-phone opening holds ~4s under the 2× reading floor: Pending and the sheet are read at
    # that size by design (Uzo's flow), so the check is forced for this cut.
    render(dev, f'{D}/edit-a-note-mobile-1080-{secs}s', segments, aspect=(1080, 1350), platforms=('instagram',), force=True)
    sys.exit()

rnd = Renderer(dev, W, H)
at = lambda T: rnd.frame(segments[0], T, total)

if '--stills' in sys.argv:
    os.makedirs(f'{D}/mobile-stills', exist_ok=True)
    for name, T in [('0-rest', 0.5), ('1-sheet', m['edit'] - 0.1), ('2-editor', m['read']), ('3-caret', m['snapped'] - 0.05),
                    ('4-typing', m['typing'] + 1.2), ('5-typed', m['typed'] - 0.05), ('6-high', m['save'] + 1.0),
                    ('7-read', m['read2'] - 0.1), ('8-swipe', m['swipe'] + 0.5), ('9-end', END - 0.02)]:
        at(T).convert('RGB').save(f'{D}/mobile-stills/{name}.png')
    print('stills', f'({total:.2f}s)'); sys.exit()

check(dev, segments, W)
gif = f'{D}/edit-a-note-mobile-{W}-{secs}s.gif'
if os.path.exists(gif) and '--overwrite' not in sys.argv:
    print('! exists:', gif); sys.exit(1)
frames = f'{D}/mobile-frames'
shutil.rmtree(frames, ignore_errors=True); os.makedirs(frames)
n = int(total / (CS / 100) + 1e-6)
for k in range(n):
    at(k * CS / 100).convert('RGB').save(f'{frames}/{k:04d}.png', compress_level=1)
    if k % 100 == 0: print(f'  {k}/{n}', flush=True)
subprocess.run(['gifski', '--quiet', '--fps', f'{100 / CS:.4f}', '--quality', '100', '-W', str(W), '-H', str(H),
                '-o', gif, *sorted(f'{frames}/{f}' for f in os.listdir(frames))], check=True)
shutil.rmtree(frames)
g = Image.open(gif); mb = os.path.getsize(gif) / 1e6; px = W * H * g.n_frames
print(f'wrote {gif}: {W}x{H}, {g.n_frames} frames stored ({n} rendered), {mb:.2f} MB, {px / 1e6:.0f}M px, {total:.2f}s')
for ok, what in [(W <= 1280 and H <= 1080, 'size ≤1280×1080'), (g.n_frames <= 350, 'frames ≤350'),
                 (mb <= 15, 'file ≤15 MB'), (px <= 300e6, 'w×h×frames ≤300M')]:
    print('  ok ' if ok else '  !! ', what)
