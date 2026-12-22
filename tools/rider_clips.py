"""Body animation clips for the sheet rider, authored as poses over time and baked onto the skeleton.

Every clip is a list of keys (time in frames, pose). A pose only names what differs from the riding stance:
    hip    (x, y, z)            metres the hips move
    hips, spine, chest          (pitch, yaw, roll) degrees, added going up the body
    look   (pitch, yaw, roll)   degrees the head turns from its riding direction, whatever the body does
    L, R   (x, y, z)            where the wrist sits, measured from that shoulder
    eL, eR (x, y, z)            which way that elbow points
    shrug                       metres-ish, both shoulders up
    gripL, gripR (waist, chin, seat)  0..1, that hand takes hold of her waist, rests at her chin, or leans on what she sits on (see HOLDS), instead of hanging at L or R
    curlL, curlR (a, b, thumb)  degrees the fingers bend at the knuckles and half way, and the thumb
    kL, kR (x, y, z)            on foot: which way that knee points
Axes: she faces -Y, +X is the nose of the board (her left), +Z up. pitch + folds forward, yaw + turns to the nose,
roll + tips toward the nose. Channels in LAG trail the hips a little, so the motion runs up through the body.
"""
import bpy, math
from mathutils import Matrix, Quaternion, Vector

FPS = 24
REST = dict(hip=(0, 0, 0), hips=(0, 0, 0), spine=(0, 0, 0), chest=(0, 0, 0), look=(0, 0, 0), shrug=(0, 0, 0),
            L=(.397, -.200, -.214), R=(-.137, -.349, -.321), eL=(.2, .35, -1), eR=(-.5, .35, -1))
REST.update(gripL=(0, 0, 0), gripR=(0, 0, 0), curlL=(0, 0, 0), curlR=(0, 0, 0))
LAG = dict(gripL=0, gripR=0, curlL=0, curlR=0, kL=0, kR=0, hip=0, hips=0, spine=.5, chest=1, shrug=1, look=1.5, L=2, R=2, eL=2, eR=2)

# What a hand can hold on to, for her left one: a body part it stays fixed to, where the wrist goes, the way the fingers point
# and the way the back of the hand faces (all as she stands in the bind pose).
HOLDS = [('spine', Vector((.172, .000, 1.122)), Vector((-.50, -.84, -.20)), Vector((.85, -.52, .05))),
         ('head', Vector((.098, -.172, 1.522)), Vector((-.62, .10, .78)), Vector((.45, -.80, .40))),
         ('hips', Vector((.236, -.030, .912)), Vector((.74, -.66, -.12)), Vector((.10, -.02, 1)))]
HEAD_Z = 1.585
WAIST, CHIN, SEAT = (1, 0, 0), (0, 1, 0), (0, 0, 1)
WRAP, FIST, LIMP = (34, 40, 18), (48, 62, 10), (16, 24, 6)
POISE = dict(gripL=WAIST, curlL=WRAP, eL=(1, .30, .05), gripR=(0, 0, 0), curlR=LIMP, R=(-.085, -.045, -.485), eR=(-.45, 1, -.2))       # one hand holding her waist, the other just dangling
CRUISE = dict(hip=(0, .01, -.02), spine=(3, 0, 0))
IDLE = dict(hip=(0, -.015, .11), hips=(-4, 0, 0), spine=(-5, 0, 0), chest=(-3, -6, 0), L=(.13, -.10, -.46), R=(-.12, -.08, -.47), eL=(.6, .8, -.3), eR=(-.6, .8, -.3))
TOE = dict(hip=(.02, -.085, -.075), hips=(-7, 4, 0), spine=(-5, 4, 0), chest=(4, 10, -4), look=(4, 4, 0),
           L=(.36, -.37, -.10), R=(-.40, .16, .06), eL=(.3, .3, -1), eR=(-.3, .8, -.5))
HEEL = dict(hip=(0, .10, -.13), hips=(13, 0, 0), spine=(11, 5, 0), chest=(6, 12, 3), look=(2, 6, 0),
            L=(.33, -.40, .03), R=(-.36, .10, -.27), eL=(.5, .2, -1), eR=(-.4, .9, -.2))
TUCK = dict(hip=(0, .075, -.20), hips=(20, 4, 0), spine=(18, 6, 0), chest=(14, 8, 0), look=(4, 5, 0),
            L=(.10, -.37, -.10), R=(.10, -.40, .02), eL=(.5, .3, -1), eR=(-.9, .3, -.4))
TUCK_TOE = dict(hip=(.03, -.05, -.20), hips=(4, 6, 0), spine=(10, 7, 0), chest=(12, 14, -5), look=(-2, 8, 0),
                L=(.17, -.33, -.37), R=(-.33, .36, .12), eL=(.8, .1, -.6), eR=(-.4, .4, .7))
TUCK_HEEL = dict(hip=(0, .15, -.265), hips=(25, 2, 0), spine=(20, 6, 0), chest=(12, 14, 3), look=(0, 10, 0),
                 L=(.22, -.43, -.05), R=(-.42, .12, .04), eL=(.8, .1, -.5), eR=(-.3, .8, .5))
BRAKE = dict(hip=(-.02, .115, -.15), hips=(12, 0, 0), spine=(10, 0, 0), chest=(8, -4, 0), look=(-2, 0, 0), shrug=(.4, 0, 0),
             L=(.42, -.29, .02), R=(-.41, -.29, .05), eL=(.4, .5, -.9), eR=(-.4, .5, -.9))
AIR = dict(hip=(0, .04, -.17), hips=(12, 0, 0), spine=(8, 0, 0), chest=(-2, 0, 0), look=(5, 0, 0),
           L=(.43, -.10, .20), R=(-.43, -.10, .22), eL=(.3, .6, -.9), eR=(-.3, .6, -.9))
GRAB = dict(hip=(.02, .06, -.29), hips=(26, -8, -4), spine=(22, -14, -6), chest=(16, -16, -6), look=(-4, 8, 0),
            R=(.13, -.12, -.45), eR=(-1, -.2, -.1), L=(.33, .22, .33), eL=(.2, 1, -.3))
BACK_GRAB = dict(hip=(-.15, .04, -.29), hips=(16, 4, -14), spine=(14, 6, -12), chest=(10, 8, -10), look=(0, 28, 4),
                 R=(-.09, .03, -.41), eR=(-.6, .8, .2), L=(.35, .08, .38), eL=(.3, .9, -.3))
SPIN = dict(hip=(0, .03, -.14), hips=(6, 12, 0), spine=(4, 16, 0), chest=(2, 20, 0), look=(4, 38, 0),
            L=(.16, -.02, -.30), R=(.20, -.34, -.04), eL=(.7, .8, -.2), eR=(-.7, -.2, -.6))

TITLE_AIR = dict(hip=(.03, .33, -.36), hips=(-32, 0, 0), spine=(14, -4, 0), chest=(20, -8, 4), look=(-8, -104, 8), shrug=(.8, 0, 0),
                 fL=(0, 0, 0), fR=(0, 0, 0), tL=(0, 0, 0), tR=(0, 0, 0), kL=(.15, -.5, 1), kR=(-.1, -.5, 1),     # knees up in front of her
                 L=(-.02, -.09, -.54), eL=(.8, .6, -.1), curlL=(12, 16, 4), R=(.08, -.13, .37), eR=(-.55, 1, .2), curlR=(12, 14, 4))

def plus(base, **k):
    """A pose offset from another: tuples add up."""
    out = dict(base)
    for n, v in k.items(): out[n] = tuple(a + b for a, b in zip(out.get(n, REST[n]), v))
    return out
def but(base, **k): return {**base, **k}
def shake(base, i, a):
    s = 1 if i % 2 else -1
    return plus(base, hip=(0, .006 * a * s, .010 * a * (1 if i % 4 < 2 else -1)), chest=(1.2 * a * s, 0, 1.0 * a * s), L=(0, .012 * a, .022 * a * s), R=(0, -.012 * a, -.022 * a * s), look=(.7 * a * s, 0, 0))
def yaw_flip(p):
    """The same spin wound up the other way: arms trade jobs."""
    f = lambda v: (-v[0], v[1], v[2]); r = lambda v: (v[0], -v[1], -v[2])
    return {**{k: r(p[k]) for k in ('hips', 'spine', 'chest', 'look')}, 'hip': f(p['hip']), 'L': f(p['R']), 'R': f(p['L']), 'eL': f(p['eR']), 'eR': f(p['eL'])}

FRONT_GRAB = but(yaw_flip(BACK_GRAB), L=(.04, -.02, -.44))    # the riding stance isn't symmetrical, so this hand is aimed on its own

CLIPS = {  # name: (frames, loops, keys)
    # Riding along: knees soak up the snow, arms float a beat behind.
    'Cruise': (48, True, [(0, CRUISE), (12, plus(CRUISE, hip=(.008, 0, -.022), chest=(2, 2, 1), L=(0, 0, .035), R=(-.02, 0, .03), look=(-1, 0, 0))),
                          (24, plus(CRUISE, hip=(0, 0, .004), L=(.01, .02, -.01), R=(-.03, .02, -.01))),
                          (36, plus(CRUISE, hip=(-.010, 0, -.026), chest=(2, -3, -1), L=(0, .02, .05), R=(-.01, 0, .045), look=(-1, -3, 0)))]),
    # Pushing along on the flat. The back foot's own path is worked out in the game (RiderPose.js); it is on the snow for the first half.
    'Push': (20, True, [(0, but(plus(CRUISE, hip=(.035, -.045, -.085), hips=(8, 16, 0), spine=(6, 8, 0), chest=(6, 12, 2), look=(2, 6, 0)), L=(.10, .16, -.36), R=(-.02, -.40, -.16), eL=(.6, .9, -.3), eR=(-.7, .3, -.7))),
                        (5, but(plus(CRUISE, hip=(.055, -.05, -.115), hips=(12, 14, 0), spine=(8, 6, 0), chest=(6, 4, 2), look=(0, 6, 0)), L=(.20, -.02, -.42), R=(-.12, -.22, -.38), eL=(.6, .7, -.5), eR=(-.7, .6, -.6))),
                        (10, but(plus(CRUISE, hip=(.085, -.03, -.045), hips=(13, 6, 2), spine=(7, -2, 0), chest=(3, -10, 0), look=(-3, 6, 0)), L=(.26, -.36, -.14), R=(-.16, .20, -.36), eL=(.5, .3, -.9), eR=(-.6, .9, -.3))),
                        (15, but(plus(CRUISE, hip=(.045, -.02, -.030), hips=(6, 8, 0), spine=(4, 3, 0), chest=(3, 0, 0), look=(-1, 6, 0)), L=(.24, -.14, -.36), R=(-.14, -.04, -.40), eL=(.6, .6, -.6), eR=(-.7, .7, -.5)))]),
    # Standing still, bored: a hand on her waist and one dangling all the while, a slow look both ways, then a long sigh that leaves her slumped.
    'Idle': (168, True, [(0, but(plus(IDLE, look=(3, 0, -5)), **POISE)), (16, but(plus(IDLE, hip=(.02, 0, -.004), chest=(1.5, 0, 0), look=(3, 0, -5)), **POISE)),
                         (34, but(plus(IDLE, hip=(.045, 0, -.008), hips=(0, 0, -5), chest=(0, 6, 7), look=(0, 7, -5)), **POISE)),
                         (58, but(plus(IDLE, hip=(.047, 0, -.012), hips=(0, 0, -5), chest=(1, 9, 7), look=(-2, 14, -4)), **POISE)),
                         (76, but(plus(IDLE, hip=(.045, 0, -.008), hips=(0, 0, -5), chest=(0, -4, 7), look=(1, -16, -5)), **POISE)),
                         (98, but(plus(IDLE, hip=(.043, 0, -.012), hips=(0, 0, -5), chest=(1, -6, 6), look=(-1, -19, -7)), **POISE)),
                         (116, but(plus(IDLE, hip=(.01, 0, .004), chest=(-8, 0, 0), look=(-8, -4, -6), shrug=(.9, 0, 0)), **POISE)),
                         (126, but(plus(IDLE, hip=(.01, 0, .004), chest=(-8, 0, 0), look=(-9, -2, -7), shrug=(.95, 0, 0)), **POISE)),
                         (142, but(plus(IDLE, hip=(-.02, 0, -.030), hips=(3, 0, 2), spine=(4, 0, 0), chest=(7, 0, -3), look=(12, 0, -7), shrug=(-.2, 0, 0)), **POISE)),
                         (156, but(plus(IDLE, hip=(-.02, 0, -.022), hips=(2, 0, 2), spine=(3, 0, 0), chest=(5, 0, -3), look=(7, 0, -8)), **POISE))]),
    # Toe side: hips driven over the toes, front hand reaching for the snow, back arm flung up behind.
    'CarveToe': (40, True, [(0, TOE), (13, plus(TOE, hip=(0, -.008, -.024), L=(.01, -.01, -.045), R=(0, .02, .04), chest=(2, 0, -2))),
                            (27, plus(TOE, hip=(.006, 0, .006), L=(0, .01, .02), R=(-.01, 0, -.03), look=(-2, 2, 0)))]),
    # Heel side: sat into a chair, chest over the knees, front arm out for balance, back hand trailing at the snow.
    'CarveHeel': (40, True, [(0, HEEL), (13, plus(HEEL, hip=(0, .01, -.022), L=(0, -.01, .05), R=(0, .02, -.04), chest=(2, 0, 2))),
                             (27, plus(HEEL, hip=(0, 0, .008), L=(.01, 0, -.02), R=(-.01, 0, .03), look=(-2, 2, 0)))]),
    # Tuck: folded small, hands together in front, humming with speed.
    'Tuck': (24, True, [(3 * i, shake(TUCK, i, .55)) for i in range(8)]),
    # Tucked carves. Toe: front glove skimming the snow, back arm swept behind like a racer.
    'TuckToe': (24, True, [(3 * i, shake(plus(TUCK_TOE, hip=(0, 0, -.012 * (i % 8 < 4)), R=(0, .02 * (i % 8 < 4), .03 * (i % 8 < 4))), i, .45)) for i in range(8)]),
    # Heel: sat right down, front hand leading out over the knee, back arm low and wide behind. The hands stay
    # high enough to clear the knees, which move as she leans (the legs are re-solved in the game).
    'TuckHeel': (24, True, [(3 * i, shake(plus(TUCK_HEEL, hip=(0, 0, -.012 * (i % 8 < 4)), R=(0, .02 * (i % 8 < 4), -.03 * (i % 8 < 4))), i, .45)) for i in range(8)]),
    # Hockey stop: sat right back against it, arms thrown wide, juddering.
    'Brake': (16, True, [(2 * i, shake(BRAKE, i, 1.0)) for i in range(8)]),
    # In the air: knees up, arms out and circling for balance.
    'Air': (36, True, [(0, AIR), (9, plus(AIR, L=(-.02, -.12, .06), R=(.02, .10, -.10), chest=(0, 4, 3), hip=(0, 0, .012))),
                       (18, plus(AIR, L=(-.02, .02, -.12), R=(.02, -.10, .06), chest=(2, 0, -2))),
                       (27, plus(AIR, L=(0, .12, -.03), R=(0, .02, .10), chest=(0, -4, -3), hip=(0, 0, .012)))]),
    # Tuck held in the air: back hand grabs the toe edge, front arm thrown up behind.
    'Grab': (32, True, [(0, GRAB), (16, plus(GRAB, hip=(0, 0, -.012), L=(-.03, .03, .05), chest=(0, -4, 0), look=(-4, 5, 5)))]),
    # Grabbing through a spin: edge by the back foot while looking over the nose, or by the front foot looking over the tail.
    'GrabOpen': (24, True, [(0, BACK_GRAB), (12, plus(BACK_GRAB, hip=(0, 0, -.012), L=(-.03, .04, .04), look=(-3, 5, 0)))]),
    'GrabClosed': (24, True, [(0, FRONT_GRAB), (12, plus(FRONT_GRAB, hip=(0, 0, -.012), R=(.03, .04, .04), look=(-3, -5, 0)))]),
    # Spinning, wound up with the head leading. Open = turning to the nose side, Closed = the other way.
    'SpinOpen': (20, True, [(0, SPIN), (10, plus(SPIN, hip=(0, 0, -.012), chest=(0, 5, 0), look=(0, 6, 0)))]),
    'SpinClosed': (20, True, [(0, yaw_flip(SPIN)), (10, yaw_flip(plus(SPIN, hip=(0, 0, -.012), chest=(0, 5, 0), look=(0, 6, 0))))]),
    # For the title screen: thrown right back over the heel edge, front hand trailing down at it, back arm up over her head.
    'TitleAir': (96, True, [(0, TITLE_AIR), (24, plus(TITLE_AIR, hip=(0, 0, -.012), L=(0, .02, .02), R=(0, -.02, .015), look=(-1, 2, 1))), (48, plus(TITLE_AIR, hip=(0, .008, 0), chest=(-2, 0, 1), R=(.01, .01, -.01))),
                            (72, plus(TITLE_AIR, hip=(0, 0, .010), L=(0, -.01, .015), R=(0, .01, .01), look=(1, -2, 0)))]),
    # One-shots.
    'Pop': (12, False, [(0, dict(hip=(0, .01, .02), L=(.34, .02, -.12), R=(-.30, .02, -.12))),
                        (3, dict(hip=(0, -.03, .11), hips=(-6, 0, 0), spine=(-8, 0, 0), chest=(-10, 0, 0), look=(-10, 0, 0), shrug=(.8, 0, 0), L=(.30, -.14, .40), R=(-.28, -.14, .42), eL=(.6, .6, -.4), eR=(-.6, .6, -.4))),
                        (7, dict(hip=(0, 0, .02), hips=(2, 0, 0), chest=(-6, 0, 0), look=(-4, 0, 0), L=(.40, -.10, .30), R=(-.40, -.10, .32), eL=(.4, .6, -.6), eR=(-.4, .6, -.6))), (12, AIR)]),
    'Land': (18, False, [(0, dict(hip=(0, .03, -.08), L=(.44, -.12, .16), R=(-.44, -.12, .18), eL=(.4, .6, -.6), eR=(-.4, .6, -.6))),
                         (4, dict(hip=(0, .09, -.27), hips=(20, 0, 0), spine=(18, 0, 0), chest=(12, 0, 0), look=(10, 0, 0), L=(.42, -.24, -.16), R=(-.40, -.28, -.18))),
                         (7, dict(hip=(0, .08, -.245), hips=(18, 0, 0), spine=(16, 0, 0), chest=(9, 0, 0), look=(2, 0, 0), L=(.44, -.18, .04), R=(-.42, -.20, .02))),
                         (12, dict(hip=(0, .01, .015), hips=(-2, 0, 0), chest=(-4, 0, 0), look=(-3, 0, 0), L=(.42, -.18, .02), R=(-.30, -.28, -.08))), (18, CRUISE)]),
    # A clean spin: wind up, punch the sky twice, open palms, settle.
    'Celebrate': (52, False, [(0, CRUISE), (5, dict(hip=(0, .03, -.10), hips=(8, 0, 0), chest=(8, -14, 0), look=(4, 0, 0), R=(-.16, -.22, -.16), eR=(-.5, .7, -.8), L=(.30, -.22, -.26))),
                              (10, dict(hip=(0, -.03, .06), hips=(-6, 0, 0), spine=(-5, 0, 3), chest=(-9, 12, 8), look=(-10, -6, 4), shrug=(.5, 0, 0), R=(-.05, -.12, .51), eR=(-1, .2, 0), L=(.26, -.18, -.30), eL=(1, .6, -.2))),
                              (17, dict(hip=(0, .02, -.06), hips=(5, 0, 0), chest=(5, -10, 0), look=(2, -4, 0), R=(-.20, -.24, .10), eR=(-.7, .3, -1), L=(.24, -.20, -.22), eL=(1, .5, -.3))),
                              (22, dict(hip=(0, -.03, .075), hips=(-7, 0, 0), spine=(-6, 0, 0), chest=(-12, 4, 0), look=(-13, -8, -5), shrug=(.8, 0, 0), R=(-.20, -.10, .48), eR=(-1, .2, 0), L=(.20, -.10, .48), eL=(1, .2, 0))),
                              (34, dict(hip=(0, -.02, .05), hips=(-6, 0, 0), spine=(-5, 0, 0), chest=(-10, -4, 0), look=(-11, -14, 5), shrug=(.5, 0, 0), R=(-.29, -.08, .42), eR=(-1, .3, -.2), L=(.29, -.08, .42), eL=(1, .3, -.2))),
                              (52, CRUISE)]),
    # A bad landing: thrown over the nose, then back, arms windmilling until she catches it.
    'Wobble': (44, False, [(0, dict(hip=(0, .05, -.14), hips=(10, 0, 0), L=(.40, -.10, .20), R=(-.40, -.20, .0))),
                           (6, dict(hip=(.10, -.04, -.10), hips=(10, 0, 12), spine=(12, -8, 8), chest=(12, -14, 6), look=(10, 0, -4), shrug=(.8, 0, 0), L=(.34, .22, .22), eL=(.2, 1, 0), R=(-.40, .02, .28), eR=(-.3, .8, -.4))),
                           (13, dict(hip=(-.09, .10, -.16), hips=(-8, 0, -12), spine=(-10, 6, -8), chest=(-8, 10, -8), look=(8, 0, 6), shrug=(1, 0, 0), L=(.22, -.36, .28), eL=(1, .2, -.3), R=(-.28, -.34, .22), eR=(-1, .2, -.3))),
                           (20, dict(hip=(.06, -.03, -.13), hips=(9, 0, 8), spine=(9, -6, 6), chest=(8, -8, 4), look=(4, 0, -3), shrug=(.7, 0, 0), L=(.42, .14, -.10), eL=(.2, 1, 0), R=(-.36, -.02, .33), eR=(-.4, .8, -.3))),
                           (28, dict(hip=(-.035, .06, -.14), hips=(4, 0, -5), spine=(2, 3, -4), chest=(0, 4, -3), look=(2, 0, 2), shrug=(.3, 0, 0), L=(.40, -.24, .14), R=(-.40, -.26, .10))),
                           (35, plus(CRUISE, hip=(.01, .02, -.07), L=(.02, 0, .10), R=(-.16, .08, .16))), (44, CRUISE)]),
}

# ------------------------------------------------------------------ baking
def rot(p, y, r):  # yaw outermost, so a turned chest still folds the way it faces
    return Quaternion((0, 0, 1), math.radians(y)) @ Quaternion((0, 1, 0), math.radians(r)) @ Quaternion((1, 0, 0), math.radians(p))

class Skeleton:
    """Minimal forward kinematics on armature-space matrices, so nothing waits on scene updates."""
    def __init__(self, rig, bones):
        self.order = [b.name for b in rig.data.bones if b.name in bones]
        self.parent = {b.name: b.parent.name if b.parent else None for b in rig.data.bones}
        self.rest = {b.name: b.matrix_local.copy() for b in rig.data.bones}
        self.len = {b.name: b.length for b in rig.data.bones}
        self.base = {n: rig.pose.bones[n].matrix_basis.copy() for n in self.order}
    def reset(self): self.basis = {n: m.copy() for n, m in self.base.items()}
    def above(self, n):
        p = self.parent[n]
        return self.m(p) @ self.rest[p].inverted() @ self.rest[n] if p else self.rest[n]
    def m(self, n): return self.above(n) @ self.basis[n]
    def head(self, n): return self.m(n).to_translation()
    def tail(self, n): return self.m(n) @ Vector((0, self.len[n], 0))
    def put(self, n, m): self.basis[n] = self.above(n).inverted() @ m
    def turn(self, n, q):
        m = self.m(n); h = Matrix.Translation(m.to_translation()); self.put(n, h @ q.to_matrix().to_4x4() @ h.inverted() @ m)
    def aim(self, n, at):
        self.turn(n, (self.tail(n) - self.head(n)).rotation_difference(at - self.head(n)))
    def reach(self, a, b, at, pole):
        """Two-bone IK: point bones a, b so b's tail lands on `at`, bending toward `pole`."""
        h = self.head(a); l1, l2 = self.len[a], self.len[b]; d = at - h; u = d.normalized()
        d = min(max(d.length, abs(l1 - l2) + .01), (l1 + l2) * .995); x = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
        pole = (pole - u * pole.dot(u)).normalized()
        self.aim(a, h + u * x + pole * math.sqrt(max(0, l1 * l1 - x * x))); self.aim(b, h + u * d)

def sample(keys, n, loop, ch, f, REST=REST):
    """Smooth value of one channel at frame f (Catmull-Rom through the keys, wrapping round for loops)."""
    pts = [(t, Vector(p.get(ch, REST.get(ch)))) for t, p in keys]
    if loop:
        f %= n; pts = [(t - n, v) for t, v in pts[-2:]] + pts + [(t + n, v) for t, v in pts[:2]]
    else:
        f = max(0, min(n, f)); pts = [(pts[0][0] - 1, pts[0][1])] + pts + [(pts[-1][0] + 1, pts[-1][1])]
    for i in range(1, len(pts) - 2):
        (t0, p0), (t1, p1), (t2, p2), (t3, p3) = pts[i - 1:i + 3]
        if t1 <= f <= t2:
            h = t2 - t1; t = (f - t1) / h; m1, m2 = (p2 - p0) * (h / (t2 - t0)), (p3 - p1) * (h / (t3 - t1))
            return p1 * (2 * t ** 3 - 3 * t * t + 1) + m1 * (t ** 3 - 2 * t * t + t) + p2 * (3 * t * t - 2 * t ** 3) + m2 * (t ** 3 - t * t)

def hold(sk, s, k):
    """The wrist and the turn of the hand for hold k, wherever the body now is."""
    bone, at, along, back = HOLDS[k]; at = at + Vector((0, 0, sk.rest['head'].to_translation().z - HEAD_Z)) if bone == 'head' else at    # her head sits lower in the lab
    g = 1 if s == 'L' else -1; f = lambda v: Vector((g * v.x, v.y, v.z))
    d = along.normalized(); n = (back - d * back.dot(d)).normalized()
    frame = lambda d, n: Matrix((f(d), f(d.cross(n)), f(n))).transposed()
    a, b = Vector((.93, 0, -.42)).normalized(), Vector((.42, 0, .93)).normalized()
    turn = frame(d, n) @ frame(a, b).inverted(); body = sk.m(bone) @ sk.rest[bone].inverted()
    return body @ f(at), body.to_quaternion() @ turn.to_quaternion() @ sk.rest[f'hand.{s}'].to_quaternion()

def build(rig, clips=None, standing=False, defaults=None):
    """Bake every clip as an action on the rig, each on its own muted NLA track so all of them export.
    `standing` starts from the upright bind pose instead of the riding stance; `defaults` is its resting pose."""
    clips, REST = clips or CLIPS, defaults or globals()['REST']
    ride = rig.animation_data.action
    bpy.context.scene.frame_set(1)
    used = ['root', 'hips', 'spine', 'chest', 'neck', 'head'] + [f'{b}.{s}' for s in 'LR' for b in ('shoulder', 'upper_arm', 'forearm', 'hand', 'fingers', 'tips', 'thumb', 'thigh', 'shin', 'foot')]
    sk = Skeleton(rig, used)
    if standing: sk.base = {n: Matrix() for n in sk.base}
    sk.reset()
    head0 = sk.m('head').to_quaternion(); neck0 = sk.m('neck').to_quaternion()
    legs = {s: (sk.tail(f'shin.{s}'), Vector((0, -1, 0)) if standing else sk.head(f'shin.{s}') - sk.head(f'thigh.{s}'), sk.m(f'foot.{s}').to_quaternion()) for s in 'LR'}

    def prop(s, wrist, w):
        """Leaning on that hand: the arm locks straight, which pushes the shoulder up as far as it needs to go."""
        full = (sk.len[f'upper_arm.{s}'] + sk.len[f'forearm.{s}']) * .998; g = -1 if s == 'L' else 1; b = f'shoulder.{s}'; m = sk.basis[b].copy(); lo, hi = 0, 42
        for _ in range(12):
            mid = (lo + hi) / 2; sk.basis[b] = m.copy(); sk.turn(b, Quaternion((0, 1, 0), math.radians(mid * g)))
            if (sk.head(f'upper_arm.{s}') - wrist).length < full: lo = mid
            else: hi = mid
        sk.basis[b] = m.copy(); sk.turn(b, Quaternion((0, 1, 0), math.radians(lo * g * w)))

    def pose(p):
        sk.reset()
        m = sk.m('hips'); sk.put('hips', Matrix.Translation(p['hip']) @ m)
        for b in ('hips', 'spine', 'chest'): sk.turn(b, rot(*p[b]))
        for s, g in (('L', -1), ('R', 1)): sk.turn(f'shoulder.{s}', Quaternion((0, 1, 0), math.radians(16 * g * p['shrug'][0])))
        want = rot(*p['look'])
        def face(b, q0, share):  # turn toward the wanted absolute direction, sharing the bend between neck and head
            m = sk.m(b); cur = m.to_quaternion(); sk.turn(b, Quaternion().slerp((want @ q0) @ cur.inverted(), share))
        face('neck', neck0, .5); face('head', head0, 1)
        for s in 'LR':
            at, held = sk.head(f'upper_arm.{s}') + p[s], [(max(0, min(1, w)), *hold(sk, s, k)) for k, w in enumerate(p['grip' + s]) if w > .001]
            for k, (w, wrist, _) in enumerate(held):
                if p['grip' + s][2] > .001 and k == len(held) - 1: prop(s, wrist, w)
                at = at.lerp(wrist, w)
            sk.reach(f'upper_arm.{s}', f'forearm.{s}', at, p['e' + s])
            for w, _, q in held:
                m = sk.m(f'hand.{s}'); sk.put(f'hand.{s}', Matrix.LocRotScale(m.to_translation(), m.to_quaternion().slerp(q, w), None))
            g = 1 if s == 'L' else -1
            for b, a in zip(('fingers', 'tips', 'thumb'), p['curl' + s]):     # they close toward the palm
                axis = (sk.m(f'hand.{s}') @ sk.rest[f'hand.{s}'].inverted()).to_quaternion() @ Vector((0, 1, 0))
                sk.turn(f'{b}.{s}', Quaternion(axis, math.radians(a * g)))
        for s, (ankle, knee, q) in legs.items():
            if 'f' + s in p: ankle, q, knee = ankle + p['f' + s], rot(*p['t' + s]) @ q, p.get('k' + s, knee)   # on foot (walk_clips.py): this foot steps
            sk.reach(f'thigh.{s}', f'shin.{s}', ankle, knee)
            m = sk.m(f'foot.{s}'); sk.put(f'foot.{s}', Matrix.Translation(m.to_translation()) @ q.to_matrix().to_4x4())

    ad = rig.animation_data
    for name, (n, loop, keys) in clips.items():
        old = bpy.data.actions.get(name)
        if old: bpy.data.actions.remove(old)
        act = bpy.data.actions.new(name); act.use_fake_user = True; ad.action = act; last = {}
        for f in list(range(0, n, 2 if loop and n > 24 else 1)) + [n]:
            pose({ch: sample(keys, n, loop, ch, f - (LAG.get(ch, 0) if loop or 0 < f < n else 0), REST) for ch in [*REST, *(c for c in keys[0][1] if c not in REST)]})
            for b in used[1:]:
                pb = rig.pose.bones[b]; loc, q, _ = sk.basis[b].decompose()
                if b in last and last[b].dot(q) < 0: q.negate()
                last[b] = q.copy(); pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=f + 1, group=b)
                if b == 'hips': pb.location = loc; pb.keyframe_insert('location', frame=f + 1, group=b)
        for layer in act.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for c in bag.fcurves:
                        for k in c.keyframe_points: k.interpolation = 'LINEAR'
        act.use_cyclic = loop
        act.use_frame_range = True; act.frame_start, act.frame_end = 1, n + 1
        ad.action = None
        t = ad.nla_tracks.new(); t.name = name; s = t.strips.new(name, 1, act); t.mute = True
    ad.action = ride
    bpy.context.scene.frame_set(1)

