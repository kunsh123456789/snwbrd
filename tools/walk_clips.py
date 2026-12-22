"""On foot: standing, walking, running and sitting, for the rider and for Lily. Same pose language as rider_clips.py, plus
    fL, fR  (x, y, z)   metres that ankle moves from where it stands
    tL, tR  (pitch,0,0) degrees that foot tips, + is toes down
Clips stay on the spot. WALK and RUN say how far one loop should carry her, so the game can keep her feet from sliding
(the same numbers are in src/resort/Walker.js).
"""
import math
import rider_clips, lab_clips

WALK = dict(frames=24, metres=1.40, stance=.60)
RUN = dict(frames=16, metres=2.90, stance=.32)
FEET = dict(fL=(0, 0, 0), fR=(0, 0, 0), tL=(0, 0, 0), tR=(0, 0, 0))
for k in FEET: rider_clips.LAG[k] = 0

def through(points, u):
    """Smooth curve through (u, value) points that wraps round at 1."""
    p = [(a - 1, v) for a, v in points[-2:]] + points + [(a + 1, v) for a, v in points[:2]]
    for i in range(1, len(p) - 2):
        (t0, a), (t1, b), (t2, c), (t3, d) = p[i - 1:i + 3]
        if t1 <= u <= t2:
            h = t2 - t1; t = (u - t1) / h; m1, m2 = (c - a) * h / (t2 - t0), (d - b) * h / (t3 - t1)
            return b * (2 * t ** 3 - 3 * t * t + 1) + m1 * (t ** 3 - 2 * t * t + t) + c * (3 * t * t - 2 * t ** 3) + m2 * (t ** 3 - t * t)

def foot(u, gait, lift, tilt, reach=0):
    """Ankle position and tip at phase u; it lands at 0 and, while it is down, goes straight back at the speed she moves."""
    u %= 1; s = gait['stance']; far = gait['metres'] * s / 2
    if u < s: y = -far + 2 * far * u / s
    else:
        t = (u - s) / (1 - s); v = 2 * far / s * (1 - s)       # leaves and lands at ground speed, so it never jerks
        y = far * (2 * t ** 3 - 3 * t * t + 1) + v * (t ** 3 - 2 * t * t + t) - far * (3 * t * t - 2 * t ** 3) + v * (t ** 3 - t * t)
    return (0, y + reach, max(0, through(lift, u))), (through(tilt, u), 0, 0)

W_LIFT = [(0, .015), (.08, 0), (.36, 0), (.50, .035), (.60, .095), (.70, .135), (.82, .075), (.93, .035)]
W_TILT = [(0, -20), (.09, 0), (.36, 2), (.50, 20), (.60, 42), (.72, 28), (.85, -4), (.94, -18)]
R_LIFT = [(0, .03), (.07, 0), (.20, .01), (.32, .10), (.45, .33), (.58, .40), (.74, .25), (.90, .09)]
R_TILT = [(0, -6), (.07, 0), (.20, 14), (.32, 48), (.46, 62), (.60, 40), (.76, 4), (.90, -8)]

def gait(which, base, arm, lean, lily=False):
    g, run = (RUN, True) if which == 'run' else (WALK, False)
    n = g['frames']; keys = []
    for i in range(0, n, 2 if n > 20 else 1):
        u = i / n; c, s2 = math.cos(2 * math.pi * u), math.cos(4 * math.pi * (u - (.10 if run else .04)))
        fL, tL = foot(u, g, R_LIFT if run else W_LIFT, R_TILT if run else W_TILT, .02 if run else 0)
        fR, tR = foot(u + .5, g, R_LIFT if run else W_LIFT, R_TILT if run else W_TILT, .02 if run else 0)
        side = math.sin(2 * math.pi * u + .35)                   # + over her left foot
        sway = (.030 if lily else .018) * (.6 if run else 1); tw = 9 if run else 6
        line = 1.0 if not lily else .6                         # she walks as if along a line
        p = dict(base)
        p.update(fL=(-(.02 + .03 * (1 - line)), fL[1], fL[2]), fR=(.02 + .03 * (1 - line), fR[1], fR[2]), tL=tL, tR=tR,
                 hip=(sway * side, -.02 if run else -.005, (-.075 - .034 * s2) if run else (-.036 - .017 * s2)),
                 hips=(lean[0], -tw * c, (5 if lily else 3) * side), spine=(lean[1], tw * .6 * c, -(3 if lily else 1.6) * side),
                 chest=(lean[2], tw * 1.5 * c, -(3 if lily else 1.6) * side), look=((-5 if lily else -1) + (1.2 if run else .7) * s2, 0, 1.2 * side), shrug=(.18 if run else 0, 0, 0))
        p.update(arm(c))
        keys.append((i, p))
    return (n, True, keys)

def arms(run, wide):
    if run: return lambda c: dict(L=(wide - .035 - .05 * -c * .5, -.10 + .20 * c, -.225 + .07 * -c), R=(-wide + .035 - .05 * c * .5, -.10 - .20 * c, -.225 + .07 * c), eL=(.45, 1, -.35), eR=(-.45, 1, -.35))
    return lambda c: dict(L=(wide, .02 + .175 * c, -.465 + .02 * abs(c)), R=(-wide, .02 - .175 * c, -.465 + .02 * abs(c)), eL=(.45, 1, -.2), eR=(-.45, 1, -.2))

STAND = dict(rider_clips.REST, **FEET, hip=(0, .005, -.012), hips=(0, 0, 0), spine=(1, 0, 0), chest=(0, 0, 0), look=(0, 0, 0),
             L=(.115, -.03, -.475), R=(-.115, -.03, -.475), eL=(.5, 1, -.2), eR=(-.5, 1, -.2))
def P(base, **k): return {**base, **{n: tuple(a + b for a, b in zip(base[n], v)) for n, v in k.items()}}
B = rider_clips.but
SIT = B(STAND, hip=(0, .02, 0), hips=(-6, 0, 0), spine=(4, 0, 0), chest=(4, 0, 0), fL=(.01, -.40, .40), fR=(-.01, -.40, .40), tL=(12, 0, 0), tR=(12, 0, 0),
        L=(.05, -.27, -.33), R=(-.05, -.27, -.33), eL=(.8, .6, -.3), eR=(-.8, .6, -.3))
RIDER = {
    # Weight from foot to foot, a look around at the mountains.
    'Stand': (144, True, [(0, STAND), (20, P(STAND, chest=(-2, 0, 0), shrug=(.15, 0, 0))), (40, P(STAND, hip=(.028, 0, -.006), hips=(0, 0, -3), chest=(0, 3, 3), look=(-3, 22, 2))),
                          (62, P(STAND, hip=(.030, 0, -.009), hips=(0, 0, -3), chest=(-1, 4, 3), look=(-6, 30, 3))), (86, P(STAND, hip=(-.02, 0, -.004), hips=(0, 0, 2), look=(0, -8, -1))),
                          (108, P(STAND, hip=(-.028, 0, -.008), hips=(0, 0, 3), chest=(0, -4, -3), look=(-3, -28, -2))), (126, P(STAND, hip=(-.01, 0, -.002), chest=(-1, -1, 0), look=(1, -6, 0)))]),
    'Walk': gait('walk', STAND, arms(False, .125), (2, 1, 1)),
    'Run': gait('run', STAND, arms(True, .10), (7, 5, 3)),
    # On the chairlift: hands on her knees, looking about, feet swinging.
    'Sit': (120, True, [(0, SIT), (30, P(SIT, look=(-4, 34, 2), chest=(0, 6, 0), fL=(0, -.03, .012), fR=(0, .03, .008))), (60, P(SIT, look=(6, 8, 0), fL=(0, .02, .006), fR=(0, -.02, .006))),
                        (90, P(SIT, look=(-4, -30, -2), chest=(0, -6, 0), fL=(0, -.02, .010), fR=(0, .02, .010)))]),
}

# Lily carries her clipboard on her left arm; only the right one swings, loosely. Chin up, hips doing the work.
def lily_arm(run):
    right = arms(run, .13)
    def f(c):
        a = right(c)
        return dict(R=a['R'], eR=a['eR'], L=(.02, -.235 + .008 * c, -.225 + (.012 if run else .006) * abs(c)), eL=(.7, .5, -.9))
    return f
L_REST = dict(lab_clips.REST, **FEET)
LILY = {
    'LabWalk': gait('walk', L_REST, lily_arm(False), (-1, -1, -2), True),
    'LabRun': gait('run', L_REST, lily_arm(True), (5, 3, 1), True),
}
def build(rig, lab): rider_clips.build(rig, LILY if lab else RIDER, True, L_REST if lab else STAND)
