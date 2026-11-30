"""GitHub Time away for Contra: drag across the quiet weeks, Job hunting, Mark as away, hover a day
for its note, then Remove so it loops.

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/time-away-contra/edit.py [--preview]
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Take, Segment, render, sheet

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/time-away/contra-take1')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/time-away/time-away-contra-16s')
t = Take(TAKE)
m = t.marks

# The graph's Dec–Apr weeks and the panel under them, locked (2.7×).
render(t, OUT, aspect='4:5', platforms=('contra',), segments=[
    Segment(0.1, m['end'] - 0.05, shots=[(0, 0, 280, 467, 400)]),
])
if '--preview' in sys.argv:
    sheet(OUT + '-preview.mp4', every=0.6)
