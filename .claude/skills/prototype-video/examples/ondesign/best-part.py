"""Spotify Best Part, on.design cover: 4:3 GIF. Same take as the Contra one (click "Best part 1:02",
the knob jumps there and plays with the range lit, pause, Previous back to 0:00), framed 4:3 on the
player's lower half. The take script is best-part-contra/record.mjs, unchanged; its box already holds this view.

    OUT=briefs/refs/lab-masters/best-part/ondesign-take1 node .claude/skills/prototype-video/examples/best-part-contra/record.mjs
    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/ondesign/best-part.py [--overwrite]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gif import write_gif, Segment
from edit import Take

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/best-part/ondesign-take1')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/best-part/best-part-ondesign')
t = Take(TAKE)
m = t.marks

# Title, chip (y 565–589), track (y 589–611) and transport (y 638–710), inside the player on every
# side, clear of its rounded bottom corners: 372 × 279 (2.9× at a 1080 width).
V = [(0, 0, 550, 581, 372)]
segments = [
    Segment(0.1, m['end'] - 0.05, shots=V),
    Segment(0.1, 0.7, shots=V, fade_in=0.45),   # the canvas video stays on its paused frame: dissolve back to frame 1
]
print('marks', m)
stills = [('0-start', 0.2)] + [(k, v - 0.1 + 0.4) for k, v in m.items() if k not in ('end',)][:6] + [('9-end', sum(s.length for s in segments) - 0.02)]
write_gif(t, segments, OUT, overwrite='--overwrite' in sys.argv, stills=stills)
