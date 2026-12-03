"""Cellular status morph, on.design cover: 4:3 GIF from the existing take (cellular-status-morph/record.mjs):
status icons → iPhone Duo glyph, a close 3× slower replay of the bars and battery travelling, then
Reverse back to the status icons. Same framing as the Contra cut; 4:3 only trims empty page above and below.

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/ondesign/cellular-morph.py [--overwrite]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gif import write_gif, Segment
from edit import Take

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/cellular-status-morph/take1')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/cellular-status-morph/cellular-status-morph-ondesign')
t = Take(TAKE)
m = t.marks

# The glyph (x ~156–371, y ~281–372) alone; the dock along the bottom stays out of shot.
GLYPH = [(0, 0, 263, 327, 300)]   # 300 × 225 (3.6× at a 1080 width)
CLOSE = [(0, 0, 263, 327, 262)]
f = m['forward']
segments = [
    Segment(f - 1.0, m['fwdEnd'] + 0.25, shots=GLYPH),
    Segment(f + 1.0, f + 3.2, speed=1 / 3, label='3× slower', shots=CLOSE, fade_in=0.25),
    Segment(m['fwdEnd'] + 0.25, m['revEnd'] + 1.0, shots=GLYPH, fade_in=0.25),
]
total = sum(s.length for s in segments)
stills = [('0-start', 0.1), ('1-mid', 1.4), ('2-glyph', segments[0].length - 0.1), ('3-replay', segments[0].length + 2.5), ('4-end', total - 0.02)]
write_gif(t, segments, OUT, overwrite='--overwrite' in sys.argv, stills=stills)
