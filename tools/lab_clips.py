"""Lily's animations for the lab: sat on her stool (SEATED), or on her feet. Same pose language as rider_clips.py, starting from an upright stance.

The bench and board are on her right (-X), so she points with her right hand and yaw - looks at the board.
Her left arm carries a clipboard, which the game puts in her hand. She is arrogant and bored: weight on one hip, chin up,
no movement bigger than it has to be.
"""
import math
import rider_clips
from rider_clips import but

SEATED = True        # False puts her back on her feet (also change SEATED in src/lab/LabGuide.js)
SINK = .055          # m from the seat up to her hip joints; the seat is .58 off the floor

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

# ------------------------------------------------------------------ on the stool
# Leaning on both hands, right leg crossed over the left, head tipped. Shoulders up by her ears. Her hips never move: the hands, coat and stool all count on it.
ANKLE = (.14, -.01, .12)
def foot(s, x, y, z): return (x - ANKLE[0] * s, y - ANKLE[1], z - ANKLE[2])
ON_SEAT = (10, 46, 8)
SAT = but(REST, hip=(0, 0, .58 + SINK - .92), hips=(0, 0, 0), spine=(-6, 0, 0), chest=(1, 2, 1), look=(-2, 7, 9),
          gripL=rider_clips.SEAT, gripR=rider_clips.SEAT, curlL=ON_SEAT, curlR=ON_SEAT, eL=(.3, 1, 0), eR=(-.3, 1, 0),      # arms locked straight, shoulders pushed up (prop)
          fL=foot(1, -.035, -.430, .120), tL=(0, -10, 0), kL=(.10, -1, .5), fR=foot(-1, .300, -.470, .385), tR=(16, 30, -8), kR=(.30, -.5, 1))
KICK = lambda k: dict(fR=(.004 * k, -.055 * k, .022 * k), tR=(-12 * k, 0, 0))       # her free foot swings from the knee
ROLL = lambda turn: dict(tR=(26 * math.cos(2 * math.pi * turn) - 4, 30 * math.sin(2 * math.pi * turn), 0))       # ... and rolls at the ankle
S_FREE = dict(gripR=(0, 0, 0), curlR=(12, 14, 0))
S_TALK = but(SAT, **S_FREE, R=(-.15, -.25, -.17), eR=(-.8, .4, -.8), look=(-3, 2, 5), spine=(-3, 0, -1))
S_POINT = but(SAT, **S_FREE, spine=(-3, -6, -2), chest=(2, -12, 3), look=(-1, -40, 5), R=(-.40, -.20, -.10), eR=(-.3, .6, -1))
S_THINK = but(SAT, spine=(2, -3, 0), chest=(5, -6, 2), look=(4, -30, 8), gripR=rider_clips.CHIN, curlR=rider_clips.FIST, eR=(-.45, -.35, -1))
S_PALM = but(SAT, **S_FREE, spine=(4, 0, 0), chest=(8, 0, 4), look=(17, -4, 4), R=(.115, -.225, .120), eR=(-.9, -.2, -.8))
SAT_CLIPS = {
    # Bored: a foot swinging, a long sigh, the head rolling from one side to the other, a glance at whatever you are doing.
    'LabIdle': (216, True, [(0, SAT), (14, P(SAT, **KICK(1))), (28, P(SAT, look=(0, 1, 1))), (42, P(SAT, **KICK(1), look=(0, 2, 1))), (56, P(SAT, look=(-1, 2, 1))),
                            (74, P(SAT, chest=(-5, 0, 0), look=(-10, 0, -3), shrug=(.5, 0, 0))), (92, P(SAT, chest=(4, 0, 0), spine=(3, 0, 0), look=(8, -4, -6), shrug=(-.2, 0, 0))),
                            (112, P(SAT, chest=(1, -4, -6), spine=(1, 0, 1), look=(3, -16, -17))), (128, P(SAT, **KICK(1), chest=(0, -5, -6), look=(2, -34, -15))), (142, P(SAT, chest=(0, -5, -6), look=(2, -40, -14))),
                            (156, P(SAT, **KICK(1), chest=(0, -5, -6), look=(3, -38, -15))), (174, P(SAT, chest=(-1, 1, -1), look=(-7, 4, -3))), (194, P(SAT, look=(-4, 3, 2)))]),
    # Playing with her free foot: rolls it round twice, points and flexes the toes, rolls it back the other way. The game puts this in now and then.
    'LabFidget': (170, False, [(0, SAT)] + [(12 + 4 * i, P(SAT, **ROLL(i / 8), look=(15, 12, -4), chest=(2, 3, 0))) for i in range(17)] +
                              [(f, P(SAT, tR=(t, 0, 0), look=(13, 14, -9), chest=(2, 3, 0))) for f, t in ((84, 28), (90, 28), (97, -26), (102, -26), (109, 26), (114, 26), (121, -10))] +
                              [(126 + 4 * i, P(SAT, **ROLL(-i / 8), look=(9, 10, 2), chest=(1, 2, 0))) for i in range(9)] + [(170, SAT)]),
    # One hand does all the work, and not much of it. The other keeps her propped up.
    'LabTalk': (120, True, [(0, S_TALK), (14, P(S_TALK, R=(-.06, -.02, .05), look=(-2, -3, 4))), (28, P(S_TALK, **KICK(.6), R=(-.02, .01, -.01), look=(1, 0, 2))), (46, P(S_TALK, R=(-.10, .03, .06), chest=(0, -4, 1), look=(-3, -6, -7))),
                            (62, P(S_TALK, R=(-.07, .04, .0), look=(1, -5, -6))), (82, P(S_TALK, **KICK(.6), R=(.05, -.02, .03), look=(-1, 5, 3))), (102, P(S_TALK, R=(.02, .0, -.03), look=(2, 3, 2)))]),
    'LabPoint': (84, True, [(0, S_POINT), (16, P(S_POINT, look=(-3, 12, 2))), (34, P(S_POINT, look=(-5, 40, 1), R=(.02, .0, -.02))), (58, P(S_POINT, look=(-5, 42, 3), R=(.02, 0, -.02))), (72, P(S_POINT, look=(-1, 8, 0)))]),
    'LabThink': (96, True, [(0, S_THINK), (24, P(S_THINK, **KICK(.8), look=(2, -4, 2))), (48, P(S_THINK, look=(-7, 22, -2))), (72, P(S_THINK, **KICK(.8), look=(-7, 25, 0)))]),
    'LabWorry': (84, True, [(0, S_PALM), (16, P(S_PALM, look=(1, 5, 0), R=(.004, 0, 0))), (32, P(S_PALM, look=(0, -5, 0), R=(-.004, 0, 0))), (48, P(S_PALM, look=(2, 4, 0))), (66, P(S_PALM, chest=(-2, 0, 0), look=(-2, 0, 1), shrug=(.3, 0, 0)))]),
    # Sweeps her hair back over her shoulder, chin up, hand back to the seat.
    'LabFlip': (46, False, [(0, SAT), (9, but(P(SAT, look=(9, -8, 5), chest=(3, -4, 0)), **S_FREE, R=(.035, -.150, .150), eR=(-1, -.1, -.4))),
                            (15, but(P(SAT, look=(-2, 6, -4), chest=(-3, 3, -1)), **S_FREE, R=(-.10, -.08, .235), eR=(-1, .3, -.3))),
                            (21, but(P(SAT, look=(-9, 16, -9), chest=(-5, 6, -2)), **S_FREE, R=(-.34, -.02, .150), eR=(-.5, .7, -.7))), (32, but(P(SAT, look=(-6, 10, -4), chest=(-2, 3, 0)), **S_FREE, R=(-.24, -.05, -.20), eR=(-.9, .6, -.3))), (46, SAT)]),
}

def build(rig): rider_clips.build(rig, SAT_CLIPS if SEATED else CLIPS, True, REST)
