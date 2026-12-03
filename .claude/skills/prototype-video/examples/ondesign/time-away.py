"""GitHub Time away, on.design cover: 4:3 GIF. Same story as the Contra cut (drag the quiet weeks,
Job hunting, Mark as away, hover a day for its note, Remove so it loops).

4:3 can't hold the graph and the panel at reading size without cutting the card's words at the
edge, so it opens on the whole contribution card (GitHub at a glance), pushes in on the panel for
the pick, and steps back out while the cursor heads for Mark as away, so the wave and the new
heading play under a still camera, then the hover and Remove.

    node .claude/skills/prototype-video/examples/ondesign/time-away-record.mjs
    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/ondesign/time-away.py [--overwrite]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gif import write_gif, Segment
from edit import Take

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/time-away/ondesign-take3')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/time-away/time-away-ondesign')
t = Take(TAKE)
m = t.marks

CARD = (478, 457, 800)   # header, graph and activity overview: 800 × 600 (1.35× at a 1080 width)
PANEL = (278, 551, 470)  # the Mark as away panel (x 102–454, y 390–711): 470 × 352 (2.3×); its right edge stops short of "100% Commits" (x 520)
shots = [(0, 0, *CARD), (m['toChip'] - 0.05, 0.9, *PANEL), (m['chip'] + 0.6, 0.9, *CARD)]
segments = [Segment(0.1, m['end'] - 0.05, shots=shots)]
stills = [(n, m[k] - 0.1 + d) for n, k, d in [('0-start', 'enter', -0.8), ('1-dragged', 'dragged', 0.3), ('2-chip', 'chip', 0.5),
          ('3-marked', 'marked', 0.8), ('4-hover', 'hovered', 0), ('5-remove', 'remove', 0), ('6-end', 'end', -0.06)]]
write_gif(t, segments, OUT, overwrite='--overwrite' in sys.argv, stills=stills)
