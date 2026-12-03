"""Homeview clock, on.design cover: 4:3 GIF. Same cut as the Contra one (Numerals → Numerals and ticks,
a 3× slower replay on the card, then Ticks and back to Numerals), framed 4:3.

    node .claude/skills/prototype-video/examples/ondesign/homeview-record.mjs
    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/ondesign/homeview.py [--overwrite]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gif import write_gif, Segment
from edit import Take

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/homeview-clock/ondesign-take4')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/homeview-clock/homeview-clock-ondesign')
t = Take(TAKE)
m = t.marks

# The edit screen: cancel, card (x 343–757, y 245–659), picker (x 793–868) and Done (x 783–867, y 685–769), 740 wide, 555 tall.
# Cropping Done out leaves a blue half-circle at the bottom edge; any wider and the screen's rounded corners show the bezel.
WIDE = [(0, 0, 550, 500, 740)]
# The replay closes in on the card: 500 wide, 375 tall, so the numerals fill it.
CLOSE = [(0, 0, 550, 452, 500)]
n = m['nt']
segments = [
    Segment(0.1, n + 1.2, shots=WIDE),
    Segment(n - 0.1, n + 1.0, speed=1 / 3, label='3× slower', shots=CLOSE, fade_in=0.15),
    Segment(n + 1.2, m['end'] - 0.05, shots=WIDE, fade_in=0.15),
]
a = n + 1.3
stills = [('0-start', 0.2), ('1-hover', n - 0.15), ('2-payoff', n + 0.9), ('3-replay', a + 1.6), ('4-ticks', a + 3.1 - n + m['ticks'] - 1.2 + 0.5),
          ('5-end', sum(s.length for s in segments) - 0.02)]
write_gif(t, segments, OUT, overwrite='--overwrite' in sys.argv, stills=stills)
