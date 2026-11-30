"""WhatsApp voice note for Contra: drag the waveform through the note and the highlight walks the
transcript with it, then back to 0:00 so it loops.

    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/voice-note-contra/edit.py [--preview]
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from edit import Take, Segment, render, sheet

TAKE = os.environ.get('TAKE', 'briefs/refs/lab-masters/voice-note/contra-take1')
OUT = os.environ.get('OUT', 'briefs/refs/lab-masters/voice-note/voice-note-contra-11s')
t = Take(TAKE)
m = t.marks

# The open voice note bubble (y 149–734), waveform to "Show less", centred on the phone across and on
# the bubble down: 480 wide (2.25×) leaves ~7px above and below, clear of the sent bubble over it
# and the hint pill under it.
render(t, OUT, aspect='4:5', platforms=('contra',), segments=[
    Segment(0.1, m['end'] - 0.05, shots=[(0, 0, 550, 442, 480)]),
])
if '--preview' in sys.argv:
    sheet(OUT + '-preview.mp4', every=0.4)
