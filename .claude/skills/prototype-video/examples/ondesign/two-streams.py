"""Spotify Two Streams, on.design cover: 4:3 GIF. Same story as the Contra cut: Sirens is playing, play the
new episode and Sirens tucks behind the podcast; hover the held card's artwork, click, and Sirens is back
in front on the same second. One locked shot from the episode card to the mini player. The take ends with
the podcast tucked behind Sirens, which frame 1 doesn't have, so the end dissolves back to frame 1.

    node .claude/skills/prototype-video/examples/ondesign/two-streams-record.mjs
    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/ondesign/two-streams.py [--overwrite]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gif import write_gif, Segment
from edit import Take

D = 'briefs/refs/lab-masters/two-streams'
t = Take(os.environ.get('TAKE', f'{D}/ondesign-take1'))
m = t.marks

# The phone is x 355–745. The episode card starts at y ~302, the mini player ends at 747 and the nav starts
# at 767: 627 wide (1.9× at 1200) runs y 290–760, so the play button and the mini player share one still view.
SHOT = [(0, 0, 550, 525, 627)]
START = 0.8  # trims the opening hold: the cursor still arrives after about half a second
segments = [
    Segment(START, m['end'] - 0.05, shots=SHOT),
    Segment(START - 0.7, START, shots=SHOT, fade_in=0.55),  # podcast tucked behind Sirens → frame 1
]
o = lambda k, d=0: m[k] + d - START
stills = [('0-start', 0.02), ('1-episode', o('episode', 0.4)), ('2-tucked', o('tucked', 0.2)), ('3-hover', o('hover', 0.5)),
          ('4-swap', o('swap', 0.4)), ('5-swapped', o('swapped', 0.1)), ('6-dissolve', o('end', -0.05) + 0.3),
          ('7-end', sum(s.length for s in segments) - 0.02)]
write_gif(t, segments, f'{D}/two-streams-ondesign', overwrite='--overwrite' in sys.argv, stills=stills)
