"""WhatsApp voice note, on.design cover: 4:3 GIF. Drag the waveform and the highlight walks the transcript
with it, the words brightening as they pass, then back to 0:00 so it loops. One locked shot: the
waveform down to the end of the 0:19 paragraph, and the drag stops on its last word ("advice.").

    node .claude/skills/prototype-video/examples/ondesign/voice-note-record.mjs
    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/ondesign/voice-note.py [--overwrite]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gif import write_gif, Segment
from edit import Take

D = 'briefs/refs/lab-masters/voice-note'
t = Take(os.environ.get('TAKE', f'{D}/ondesign-take1'))
m = t.marks

# The bubble is x 369–685; its top is y 149, and the 0:19 paragraph ends at 543 with the 0:39 one from 554.
# 544 wide (2.2× at 1200) runs y 141–549, so the bottom edge falls in the gap between paragraphs.
SHOT = [(0, 0, 527, 345, 544)]
segments = [Segment(0.1, m['end'] - 0.05, shots=SHOT)]
o = lambda k, d=0: m[k] + d - 0.1
stills = [('0-start', 0.02), ('1-down', o('down', 0.1)), ('2-mid', o('down', 1.4)), ('3-far', o('far', 0.3)),
          ('4-back', o('back', 0.2)), ('5-end', sum(s.length for s in segments) - 0.02)]
write_gif(t, segments, f'{D}/voice-note-ondesign', overwrite='--overwrite' in sys.argv, stills=stills)
