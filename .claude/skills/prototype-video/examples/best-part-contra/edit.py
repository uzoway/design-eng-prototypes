"""Spotify Best Part for Contra: click the "Best part 1:02" chip, the knob jumps there and plays with
the range lit, then pause and Previous back to 0:00. The canvas video stays on the frame it paused on,
so the last half-second dissolves back to the opening frame (everything else already matches).

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/best-part-contra/edit.py [--preview]
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Take, Segment, render, sheet

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/best-part/contra-take1')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/best-part/best-part-contra-10s')
t = Take(TAKE)
m = t.marks

# The player's lower half, artwork to transport, inside the player on every side: 376 wide (2.9×).
V = [(0, 0, 550, 487.5, 376)]
render(t, OUT, aspect='4:5', platforms=('contra',), segments=[
    Segment(0.1, m['end'] - 0.05, shots=V),
    Segment(0.1, 0.7, shots=V, fade_in=0.45),
])
if '--preview' in sys.argv:
    sheet(OUT + '-preview.mp4', every=0.4)
