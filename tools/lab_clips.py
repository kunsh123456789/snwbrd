"""Lily's standing animations for the lab. Same pose language as rider_clips.py, starting from an upright stance.

The bench and board are on her right (-X), so she points with her right hand and yaw - looks at the board.
Her left arm carries a clipboard, which the game puts in her hand. She is arrogant and bored: weight on one hip, chin up,
no movement bigger than it has to be.
"""
import rider_clips
from rider_clips import but

REST = dict(hip=(0, .005, -.012), hips=(0, 0, 0), spine=(-2, 0, 0), chest=(-1, 0, 0), look=(0, 0, 0), shrug=(0, 0, 0),
            L=(.02, -.235, -.225), R=(-.11, -.05, -.485), eL=(.7, .5, -.9), eR=(-.5, .8, -.2),
            gripL=(0, 0, 0), gripR=(0, 0, 0), curlL=(0, 0, 0), curlR=(0, 0, 0),
            fL=(0, 0, 0), fR=(0, 0, 0), tL=(0, 0, 0), tR=(0, 0, 0), kL=(0, -1, 0), kR=(0, -1, 0))
def P(base=None, **k):
    """Offsets from a pose, falling back to the lab stance."""
    out = {**REST, **(base or {})}
    for n, v in k.items(): out[n] = tuple(a + b for a, b in zip(out[n], v))
    return out

HIP = dict(gripR=rider_clips.WAIST, curlR=rider_clips.WRAP, eR=(-1, .30, .05))       # holding her waist
FREE = dict(gripR=(0, 0, 0), curlR=(12, 14, 0))                                      # that hand let go again
# Weight on her right leg, that hip out and that shoulder dropped, knees together, chin up.
STAND = but(REST, hip=(-.045, .005, -.020), hips=(-2, 2, 8), spine=(-1, 0, -4), chest=(-2, 0, -8), look=(-3, 2, 7), **HIP,
            fR=(.072, .010, 0), fL=(-.088, -.030, 0), tR=(0, -8, 0), tL=(0, 10, 0), kR=(-.10, -1, 0), kL=(-.55, -1, 0))
TALK = but(STAND, **FREE, R=(-.17, -.24, -.19), eR=(-.8, .4, -.8), look=(-5, 2, 4))
POINT = but(STAND, **FREE, hips=(0, -8, -4), chest=(-1, -9, 3), look=(-1, -40, 5), R=(-.40, -.20, -.13), eR=(-.3, .6, -1))
THINK = but(STAND, chest=(1, -8, -5), look=(4, -34, 7), gripR=rider_clips.CHIN, curlR=rider_clips.FIST, eR=(-.55, -.25, -1))
PALM = but(STAND, **FREE, spine=(3, 0, 1), chest=(6, 0, 5), look=(17, -4, 4), shrug=(.25, 0, 0), R=(.115, -.225, .120), eR=(-.9, -.2, -.8))

CLIPS = {
    # Bored: a long sigh, a droop of the head, a glance at whatever you are doing.
    'LabIdle': (216, True, [(0, STAND), (18, P(STAND, chest=(-4, 0, 0), look=(-9, 6, 2), shrug=(.45, 0, 0), hip=(0, 0, .006))), (32, P(STAND, chest=(4, 0, 0), look=(5, 8, 3), hip=(0, 0, -.010))), (48, P(STAND, look=(0, 10, 2))),
                            (66, P(STAND, chest=(3, 2, 0), spine=(2, 0, 0), look=(15, -6, 4))), (84, P(STAND, chest=(3, 2, 1), spine=(2, 0, 0), look=(16, -9, 8))),
                            (104, P(STAND, chest=(2, 2, 0), spine=(1, 0, 0), look=(12, -4, 5))), (124, STAND), (142, P(STAND, hip=(-.005, 0, -.002), look=(8, -36, 2))), (168, P(STAND, look=(8, -38, 6))),
                            (186, P(STAND, look=(-6, 14, 3), chest=(-1, 2, 0))), (202, P(STAND, look=(-3, 10, 1)))]),
    # One hand does all the work, and not much of it.
    'LabTalk': (120, True, [(0, TALK), (14, P(TALK, R=(-.06, -.02, .05), look=(-2, -3, 4))), (28, P(TALK, R=(-.02, .01, -.01), look=(1, 0, 2))), (46, P(TALK, R=(-.10, .03, .06), chest=(0, -4, 1), look=(-3, -6, -7))),
                            (62, P(TALK, R=(-.07, .04, .0), look=(1, -5, -6))), (82, P(TALK, R=(.05, -.02, .03), look=(-1, 5, 3))), (102, P(TALK, R=(.02, .0, -.03), look=(2, 3, 2)))]),
    'LabPoint': (84, True, [(0, POINT), (16, P(POINT, look=(-3, 12, 2))), (34, P(POINT, look=(-5, 40, 1), R=(.02, .0, -.02))), (58, P(POINT, look=(-5, 42, 3), R=(.02, 0, -.02))), (72, P(POINT, look=(-1, 8, 0)))]),
    'LabThink': (96, True, [(0, THINK), (24, P(THINK, look=(2, -4, 2))), (48, P(THINK, look=(-7, 22, -2))), (72, P(THINK, look=(-7, 25, 0)))]),
    # Hand to her forehead, slowly shaking her head.
    'LabWorry': (84, True, [(0, PALM), (16, P(PALM, look=(1, 5, 0), R=(.004, 0, 0))), (32, P(PALM, look=(0, -5, 0), R=(-.004, 0, 0))), (48, P(PALM, look=(2, 4, 0))), (66, P(PALM, chest=(-2, 0, 0), look=(-2, 0, 1), shrug=(.3, 0, 0)))]),
    # Sweeps her hair back over her shoulder, chin up, hand back to her hip.
    'LabFlip': (46, False, [(0, STAND), (9, but(P(STAND, look=(9, -8, 5), chest=(3, -4, 0)), **FREE, R=(.035, -.150, .150), eR=(-1, -.1, -.4))),
                            (15, but(P(STAND, look=(-2, 6, -4), chest=(-3, 3, -1)), **FREE, R=(-.10, -.08, .235), eR=(-1, .3, -.3))),
                            (21, but(P(STAND, look=(-9, 16, -9), chest=(-5, 6, -2)), **FREE, R=(-.34, -.02, .150), eR=(-.5, .7, -.7))), (32, but(P(STAND, look=(-6, 10, -4), chest=(-2, 3, 0)), **FREE, R=(-.24, -.05, -.20), eR=(-.9, .6, -.3))), (46, STAND)]),
}

def build(rig): rider_clips.build(rig, CLIPS, True, REST)
