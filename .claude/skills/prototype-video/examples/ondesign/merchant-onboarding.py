"""Merchant onboarding, on.design cover: 4:3 GIF. Flow A: click the collapsed card open, tick Tax information
(W-9) so the bar fills to 100% and Status flips to Approved, then untick it. One locked shot. No collapse (the
prototype's morph briefly overlaps "Elevated" and "In review"; Uzo chose to leave it out), so the open card
dissolves back to frame 1.

    node .claude/skills/prototype-video/examples/ondesign/merchant-onboarding-record.mjs
    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/ondesign/merchant-onboarding.py [--overwrite]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gif import write_gif, Segment
from edit import Take

D = 'briefs/refs/lab-masters/merchant-onboarding'
t = Take(os.environ.get('TAKE', f'{D}/ondesign-take3'))
m = t.marks

# The open card is x 348–752, y 242–658: 613 wide (2× at 1200) gives it even room above and below for its
# shadow, and the collapsed card (y 402–499) sits in the middle of the same frame.
SHOT = [(0, 0, 550, 450, 613)]
START = 0.8  # trims the opening hold: the cursor still arrives after about a third of a second
segments = [
    Segment(START, m['end'] - 0.05, shots=SHOT),
    Segment(START - 0.7, START, shots=SHOT, fade_in=0.55),  # open card, cursor gone → the collapsed card of frame 1
]
o = lambda k, d=0: m[k] + d - START
stills = [('0-start', 0.02), ('1-hover', o('open', -0.1)), ('2-opening', o('open', 0.3)), ('3-open', o('tick', -0.2)),
          ('4-ticked', o('tick', 0.4)), ('5-approved', o('untick', -0.2)), ('6-unticked', o('untick', 0.5)),
          ('7-dissolve', o('end', -0.05) + 0.25), ('8-end', sum(s.length for s in segments) - 0.02)]
write_gif(t, segments, f'{D}/merchant-onboarding-ondesign', overwrite='--overwrite' in sys.argv, stills=stills)
