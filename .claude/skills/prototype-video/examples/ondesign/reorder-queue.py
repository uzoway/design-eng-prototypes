"""Reorder queue, on.design cover: 4:3 GIF. Same story as the Contra cut: drag APT. from 3rd to 1st, then
back down to 3rd with the keyboard only (focus ring, ArrowDown twice), labelled since a key press can't be
seen. One locked shot on the header and rows 1–5; the card runs off the bottom edge.

    node .claude/skills/prototype-video/examples/ondesign/reorder-queue-record.mjs
    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/ondesign/reorder-queue.py [--overwrite]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gif import write_gif, Segment
from edit import Take

D = 'briefs/refs/lab-masters/reorder-queue'
t = Take(os.environ.get('TAKE', f'{D}/ondesign-take1'))
m = t.marks

# The card is x 324–776 from y 167; row 5 ends at 582 and row 6 starts at 591. 587 wide (2.0× at 1200)
# runs y 148–588, so the card fills three quarters of the width and the edge falls between rows 5 and 6.
SHOT = [(0, 0, 550, 368, 587)]
segments = [
    Segment(0.15, m['kbd'] - 0.05, shots=SHOT),
    # Bottom centre would cover Golden's title; row 5 is empty between its artist text (x ~483) and 3:15 (x ~669).
    Segment(m['kbd'] - 0.05, m['end'] - 0.1, shots=SHOT, label='Keyboard only  ↓ ↓', label_at=(576, 553)),
]
L1 = m['kbd'] - 0.2
o = lambda k, d=0: L1 + m[k] + d - (m['kbd'] - 0.05)
stills = [('0-start', 0.02), ('1-grab', m['grab'] + 0.3 - 0.15), ('2-drag', m['grab'] + 0.8 - 0.15), ('3-dropped', m['dropped'] + 0.5 - 0.15),
          ('4-kbd', o('kbd', 0.6)), ('5-down1', o('down1', 0.5)), ('6-down2', o('down2', 0.6)), ('7-end', sum(s.length for s in segments) - 0.02)]
write_gif(t, segments, f'{D}/reorder-queue-ondesign', overwrite='--overwrite' in sys.argv, stills=stills)
