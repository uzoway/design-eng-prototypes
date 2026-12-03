"""Photo pager, on.design cover: 4:3 GIF. The same take as the Contra cut, recorded in an 800-wide viewport so
a 4:3 view holds the photo and the pager with black either side. One locked shot. All of it came to 11.7 MB
at the smallest size (photos and parallax are hard on GIF), so this keeps 1 → 2, dissolves on photo 2 at
rest to the swipe back to 1, then the rubber band past the first photo. The 3 and the peek are left out.

    node .claude/skills/prototype-video/examples/ondesign/photo-pager-record.mjs
    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/ondesign/photo-pager.py [--overwrite]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gif import write_gif, Segment
from edit import Take

D = 'briefs/refs/lab-masters/photo-pager'
t = Take(os.environ.get('TAKE', f'{D}/ondesign-take1'))
m = t.marks

# The photo is x 230–570, y 168–648, and the "1 of 8" pager ends near y 712: 784 wide (the whole clip
# less 2px a side) centres all of it with equal room above and below.
SHOT = [(0, 0, 400, 440, 784)]
A = m['swipe2'] - 0.45  # photo 2 at rest; the outgoing side plays on through the 0.35s dissolve, still before the swipe
B = m['back2'] - 0.4    # photo 2 at rest, the finger on the left (photo 3 → 2 settled ~1s before)
segments = [Segment(0.1, A, shots=SHOT),
            Segment(B, m['end'] - 0.05, shots=SHOT, fade_in=0.35)]
L1 = A - 0.1
o = lambda k, d=0: L1 + m[k] + d - B
stills = [('0-start', 0.02), ('1-swipe1', m['swipe1'] + 0.25 - 0.1), ('2-dissolve', L1 + 0.15), ('3-back2', o('back2', 0.2)),
          ('4-band', o('release', -0.2)), ('5-release', o('release', 0.25)), ('6-end', sum(s.length for s in segments) - 0.02)]
write_gif(t, segments, f'{D}/photo-pager-ondesign', overwrite='--overwrite' in sys.argv, stills=stills)
