"""WhatsApp quote reply, on.design cover: 4:3 GIF. The approved take (long-press Ada's message, drag
across "can Tobi crash at yours on Friday", Reply, type, send, tap the quote to jump back, drop the
keyboard), in the iPhone body, pushed in the whole way. A whole phone in a 4:3 frame is too small to
read, so frame 1 is already close on the thread. Like the Contra cut it stops before the tap that drops
the keyboard: the thread drops 336 px in about 0.2s there, too fast for the camera to follow. The end
(keyboard up, one more message) dissolves back to frame 1.

    OUT=briefs/refs/lab-masters/quote-reply/ondesign-take1 node .claude/skills/prototype-video/examples/whatsapp-quote-reply/record.mjs
    ~/.cache/prototype-video/venv/bin/python .claude/skills/prototype-video/examples/ondesign/quote-reply.py [--overwrite]
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gif import write_gif, Segment
from edit import Take, Device

D = 'briefs/refs/lab-masters/quote-reply'
t = Take(os.environ.get('TAKE', f'{D}/ondesign-take1'))
m = t.marks
dev = Device(t)

W = 540      # page px across: 2× at 1080, 405 tall; the phone body (427 with buttons) fits with room
REST = 570   # Today, both earlier bubbles and Ada's whole message, cut above the composer
LIFT = 440   # the emoji bar, the lifted message with the selection pill, Reply and Forward
TYPE = 418   # Ada's message, the quote bar, the composer and the top key row; after send, the reply under Ada's message

START = 0.8  # trims the opening hold: the finger still arrives after about a second
shots = [
    dev.shot(0, 0, 196, REST, W),
    dev.shot(m['lifted'] + 0.02, 0.8, 196, LIFT, W),          # up with the lifted message, before the finger drags
    dev.shot(m['selected'] + 0.35, 0.75, 196, TYPE, W),       # settle before Reply: the flight, typing and jump play under a still camera
]
segments = [
    Segment(START, m['jumped'] + 0.15, shots=shots),             # the highlight has played out; the finger hasn't moved on
    Segment(START - 0.7, START, shots=[shots[0]], fade_in=0.55),   # keyboard up and one more message: dissolve back to frame 1
]
o = lambda k, d=0: m[k] + d - START
stills = [('0-start', 0.02), ('1-lifted', o('lifted', 0.5)), ('2-selected', o('selected', 0.3)), ('3-flown', o('flown', 0.2)),
          ('4-typing', o('send', -0.3)), ('5-sent', o('jump', -0.3)), ('6-jumped', o('jump', 0.5)), ('7-jumped-late', o('jumped', -0.3)),
          ('8-dissolve', o('jumped', 0.15) + 0.3), ('9-end', sum(s.length for s in segments) - 0.02)]
write_gif(dev, segments, f'{D}/quote-reply-ondesign', overwrite='--overwrite' in sys.argv, stills=stills)
