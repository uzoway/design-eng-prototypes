"""Homeview clock for Contra: Numerals → Numerals and ticks (the ticks grow in and push the numerals
toward the middle), a 3× slower replay of that on the card alone, then Ticks and back to Numerals.

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/homeview-clock-contra/edit.py [--preview]
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Take, Segment, render, sheet

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/homeview-clock/contra-take1')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/homeview-clock/homeview-clock-contra-14s')
t = Take(TAKE)
m = t.marks

# Card + picker + Done, 540 wide (2.0×); the replay closes in on the card (440 wide, 2.5×).
WIDE = [(0, 0, 608, 452, 540)]
CLOSE = [(0, 0, 550, 475, 440)]  # top at y 200, under the tabs
n = m['nt']
render(t, OUT, aspect='4:5', platforms=('contra',), segments=[
    Segment(0.1, n + 1.2, shots=WIDE),
    Segment(n - 0.1, n + 1.0, speed=1 / 3, label='3× slower', shots=CLOSE, fade_in=0.15),
    Segment(n + 1.2, m['end'] - 0.05, shots=WIDE, fade_in=0.15),
])
if '--preview' in sys.argv:
    sheet(OUT + '-preview.mp4', every=0.5)
