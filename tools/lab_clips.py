"""Lily's standing animations for the lab. Same pose language as rider_clips.py, starting from an upright stance.

The bench and board are on her right (-X), so she points with her right hand and yaw - looks at the board.
Her left arm carries a clipboard, which the game puts in her hand.
"""
import rider_clips
from rider_clips import but

REST = dict(hip=(0, .005, -.012), hips=(0, 0, 0), spine=(-2, 0, 0), chest=(-1, 0, 0), look=(0, 0, 0), shrug=(0, 0, 0),
            L=(.02, -.235, -.225), R=(-.11, -.05, -.485), eL=(.7, .5, -.9), eR=(-.5, .8, -.2))
def P(base=None, **k):
    """Offsets from a pose, falling back to the lab stance."""
    out = {**REST, **(base or {})}
    for n, v in k.items(): out[n] = tuple(a + b for a, b in zip(out[n], v))
    return out

STAND = but(REST, hip=(.028, .005, -.018), hips=(0, -4, -3), chest=(-1, -2, 4))                                      # weight on one leg
TALK = but(STAND, R=(-.17, -.27, -.17), eR=(-.8, .4, -.8), look=(0, 2, 0))
POINT = but(REST, hip=(-.02, .005, -.02), hips=(0, -10, 2), spine=(0, -8, 0), chest=(2, -10, -3), look=(6, -46, -4), R=(-.44, -.21, -.07), eR=(-.3, .6, -1))
THINK = but(STAND, chest=(4, -8, 2), look=(8, -38, -7), R=(.105, -.190, .052), eR=(-.6, -.1, -1), shrug=(.15, 0, 0))
WORRY = but(REST, hip=(.02, .02, -.02), spine=(-4, 0, 0), chest=(-5, -8, 5), look=(4, -34, 8), shrug=(.9, 0, 0), R=(.045, .035, .250), eR=(-1, -.05, .35))

CLIPS = {
    'LabIdle': (144, True, [(0, STAND), (20, P(STAND, hip=(0, 0, -.004), chest=(-1.5, 0, 0), look=(-1, 4, 2))), (40, P(STAND, look=(0, 6, 3))),
                            (62, P(STAND, hip=(-.05, 0, 0), hips=(0, 4, 6), chest=(1, -4, -7), look=(7, -34, -4), R=(-.02, .02, .01))),
                            (84, P(STAND, hip=(-.052, 0, -.004), hips=(0, 4, 6), chest=(2, -5, -7), look=(8, -38, -5), R=(-.02, .02, .015))),
                            (100, P(STAND, hip=(-.05, 0, 0), hips=(0, 4, 6), chest=(6, 4, -7), look=(20, 14, 2), L=(0, 0, .02))),        # checks her notes
                            (118, P(STAND, hip=(-.05, 0, -.003), hips=(0, 4, 6), chest=(6, 4, -6), look=(21, 12, 2), L=(0, 0, .02))),
                            (132, P(STAND, hip=(-.01, 0, -.006), chest=(0, 0, 0)))]),
    'LabTalk': (96, True, [(0, TALK), (10, P(TALK, R=(-.05, -.04, .08), chest=(1, -3, 0), look=(-3, 0, 3))), (20, P(TALK, R=(.02, .02, -.03), look=(3, -3, 0))),
                           (34, P(TALK, R=(-.11, .02, .10), chest=(-1, -6, 2), look=(-2, -5, -4), shrug=(.25, 0, 0))), (46, P(TALK, R=(-.08, .03, .03), look=(2, -4, -3))),
                           (60, P(TALK, hip=(-.03, 0, 0), R=(.10, -.03, .06), chest=(2, 4, -3), look=(0, 5, 4))), (72, P(TALK, hip=(-.03, 0, -.004), R=(.05, .01, -.03), look=(4, 3, 2)))]),
    'LabPoint': (72, True, [(0, POINT), (12, P(POINT, R=(-.01, -.01, .025), look=(-2, 10, 0))), (30, P(POINT, look=(-4, 34, 4), R=(.01, 0, -.01))), (48, P(POINT, look=(-4, 38, 5), chest=(1, 2, 0))),
                            (60, P(POINT, R=(-.01, -.01, .03)))]),
    'LabThink': (96, True, [(0, THINK), (24, P(THINK, look=(2, -6, -3), chest=(1, 0, 0))), (48, P(THINK, hip=(-.02, 0, 0), look=(-9, 10, 10))), (72, P(THINK, hip=(-.02, 0, -.003), look=(-8, 12, 11)))]),
    'LabWorry': (72, True, [(0, WORRY), (14, P(WORRY, hip=(-.02, 0, 0), look=(0, 6, -4), R=(0, .01, .015))), (36, P(WORRY, hip=(-.03, 0, -.006), look=(-3, 34, -6), chest=(2, 4, -3))), (54, P(WORRY, hip=(-.01, 0, 0), look=(0, 28, -2)))]),
    # Fist pump with a little hop onto her toes.
    'LabCheer': (44, False, [(0, STAND), (6, P(REST, hip=(0, .02, -.07), hips=(6, 0, 0), chest=(8, 10, 0), look=(4, 0, 0), R=(-.02, -.20, .25), L=(.02, 0, -.02))),
                             (12, but(P(REST, hip=(0, -.01, .012), chest=(-9, -10, -6), look=(-9, -10, -5), shrug=(.7, 0, 0)), R=(-.10, -.10, .50), eR=(-1, .1, .1), L=(.10, -.25, -.08))),
                             (18, but(P(REST, hip=(0, .01, -.045), chest=(3, 0, 0), look=(0, -6, 0)), R=(-.17, -.20, .22), eR=(-1, .3, -.6), L=(.05, -.25, -.16))),
                             (24, but(P(REST, hip=(0, -.01, .010), chest=(-8, -8, -5), look=(-8, -4, 5), shrug=(.6, 0, 0)), R=(-.11, -.10, .50), eR=(-1, .1, .1), L=(.10, -.25, -.08))),
                             (32, but(P(REST, chest=(-4, -4, -3), look=(-4, 0, 5)), R=(-.18, -.16, .30), eR=(-1, .3, -.5))), (44, STAND)]),
}

def build(rig): rider_clips.build(rig, CLIPS, True, REST)
