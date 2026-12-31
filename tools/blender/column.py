"""The dragon column of the temple: a dragon comes down round the shaft through clouds and raises its head towards the street.
blender -b -P tools/blender/column.py   y = 0 is the top of the foot, the shaft is 4.1 m high; the walk mirrors and scales it."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carve import *
fresh(); H, Q = 4.1, .225; rnd = np.random.default_rng(7)
F = Field((-.6, -.03, -1.02), (.6, H + .03, .5), .0065); S = (-1, 1)
F.put(lambda x, y, z: np.sqrt(x * x + z * z) - Q, (0, H / 2, 0), H / 2 + .1)
P = lambda a, y, r: A(np.sin(a) * r, y, -np.cos(a) * r)            # a = 0 faces the street
# The path: tail near the top, two and a half turns down, then the neck swings out and up at the front.
K = [(-15.2, 3.92, .25), (-14.2, 3.72, .29), (-12.4, 3.42, .3), (-10.6, 3.06, .315), (-8.9, 2.78, .32), (-7.2, 2.4, .33), (-5.5, 2.12, .33), (-3.9, 1.7, .335), (-2.4, 1.34, .34), (-1.25, 1.12, .35), (-.4, 1.17, .385), (.12, 1.38, .425), (.2, 1.6, .45), (.05, 1.76, .5)]
K = np.array(K); n = 150; u = np.linspace(0, len(K) - 1, n)
def spline(u):
    i = min(int(u), len(K) - 2); f = u - i; a, b, c, d = K[max(i - 1, 0)], K[i], K[i + 1], K[min(i + 2, len(K) - 1)]
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
C = np.array([P(*spline(v)) for v in u]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; T = L / L[-1]
rad = .088 * np.minimum(1, .16 + T * 3.2) * (1 - .12 * np.clip((T - .85) / .15, 0, 1))

# Clouds first, so that the dragon lies on them: groups of snail curls with a tail.
for k in range(30):
    y = .36 + (k + .5) / 30 * (H - .6); a = k * 2.399 + rnd.uniform(-.2, .2); q = rnd.uniform(.1, .13); hand = 1 if k % 2 else -1; p = lambda da, dy, r: P(a + hand * da, y + dy, r); m = lambda da: p(da, 0, 1) * (1, 0, 1)
    for da, dy, z, turns, h in ((0, 0, 1, 1.9, hand), (.42, -.045, .72, 1.6, -hand), (-.4, -.055, .66, 1.5, hand), (.12, .09, .6, 1.4, -hand)): F.curl(p(da, dy, Q - .012), m(da), q * z, .42, turns, h, k=.008, deep=.3)
    F.limb([(*p(-.55, -.09, Q), .022), (*p(.1, -.105, Q + .004), .03), (*p(.75, -.085, Q), .02), (*p(1.15, -.04, Q - .008), .003)], .014)
for k in range(13):   # waves at the foot
    a = k / 13 * 2 * np.pi; F.curl(P(a, .07, Q + .015), P(a, 0, 1) * (1, 0, 1), .085, .5, 1.5, 1, k=.008, deep=.3); F.curl(P(a + .24, .16, Q + .004), P(a + .24, 0, 1) * (1, 0, 1), .055, .5, 1.3, -1, k=.008, deep=.3)

# Body with scales: rows that overlap towards the tail, plates under the belly, a fin along the back.
out = np.array([unit(c * (1, 0, 1)) for c in C]); w = np.clip((T - .9) / .1, 0, 1)[:, None]; out = np.array([unit(o) for o in out * (1 - w) + A(0, .25, 1.) * w * -0 + w * A(0, .9, .75)])
for i in range(n - 1):
    a, b = C[i], C[i + 1]; v = b - a; l = np.linalg.norm(v); t = v / l; o = unit(out[i] - t * (out[i] @ t)); s = np.cross(t, o); ra, rb, l0 = rad[i], rad[i + 1], L[i]
    def f(x, y, z, a=a, t=t, o=o, s=s, ra=ra, rb=rb, l=l, l0=l0):
        x, y, z = x - a[0], y - a[1], z - a[2]; m = x * t[0] + y * t[1] + z * t[2]; k = np.clip(m, 0, l); r = ra + (rb - ra) * k / l
        px, py, pz = x - t[0] * k, y - t[1] * k, z - t[2] * k; d = np.sqrt(px * px + py * py + pz * pz); ang = np.arctan2(px * s[0] + py * s[1] + pz * s[2], px * o[0] + py * o[1] + pz * o[2]) / (2 * np.pi)
        c = .07; g = ang * 8; row = (l0 + m) / c; e = 9.
        for h in (0, .5):
            gx = g + h - np.round(g + h); gy = row + h - np.floor(row + h); q = np.sqrt((gx * 1.9) ** 2 + (gy - .1) ** 2); e = np.minimum(e, np.where(q < 1, gy * .55 + q ** 6 * .5, 9.))
        return d - r - .024 * (1 - np.clip(e, 0, 1)) * min(1, ra / .06)
    F.put(f, (a + b) / 2, l / 2 + ra + .01, .0)
    if i % 3 == 0 and 4 < i < n - 5:
        p = a + o * ra * .85; F.limb([(*p, ra * .3), (*(p + o * ra * .75 - t * ra * .75), ra * .06)], .006)
# Tail tuft.
for j in range(5): d = unit(C[0] - C[2]); q = np.cross(d, out[0]); e = C[0] + d * .16 + q * (j - 2) * .045 + out[0] * .01; F.limb([(*C[0], .02), (*((C[0] + e) / 2 + q * (j - 2) * .014), .018), (*e, .003)], .006)

# Four legs with five claws each, holding on to the clouds.
for m, side in ((.36, 1), (.5, -1), (.74, 1), (.84, -1)):
    i = int(np.searchsorted(T, m)); t = unit(C[i + 1] - C[i]); o = out[i]; s = np.cross(t, o) * side; r = rad[i]
    hip, knee = C[i] + s * r * .5, C[i] + s * .15 + o * .055 - t * .05; ang = np.arctan2(knee[0], -knee[2]); foot = P(ang + side * .16, knee[1] + s[1] * .12 + .02, Q + .085); F.limb([(*hip, .056), (*knee, .042), (*foot, .034)], .02)
    F.limb([(*knee, .022), (*(knee - t * .09 + o * .02), .004)], .008); F.ball(foot, (.045, .045, .045), .012); fo = unit(foot * (1, 0, 1)); fu = A(0, 1, 0); fs = np.cross(fu, fo)
    for j in range(5):
        b = np.radians(-100 + j * 62) if j < 4 else np.radians(150); d = fu * np.cos(b) * -1 + fs * np.sin(b); k1 = foot + d * .062 + fo * .018; k2 = foot + d * .112 - fo * .022; F.limb([(*foot, .022), (*k1, .017), (*k2, .004)], .005)

# Head, looking down the street a little to the side.
F.frame(C[-1] + A(0, .035, -.02), turn(9, 6), 1.12)
F.ball((0, .02, .0), (.115, .1, .125), .03); F.limb([(0, .03, -.08, .085), (0, .025, -.2, .066), (0, .03, -.265, .056)], .03); F.ball((0, .055, -.29), (.062, .042, .04), .015)
F.limb([(0, -.075, -.02, .062), (0, -.115, -.15, .046), (0, -.12, -.215, .034)], .02); F.ball((0, -.05, -.18), (.07, .03, .125), .004, True)
F.limb([(0, -.075, -.08, .024), (0, -.085, -.18, .02), (0, -.06, -.245, .008)], .004)
for s in S:
    F.ball((s * .036, .062, -.312), (.024, .024, .026), .006); F.ball((s * .034, .058, -.335), .01, .003, True); F.limb([(s * .05, .02, -.25, .014), (s * .056, -.05, -.262, .003)], .002)
    for j in range(5): F.limb([(s * .058, -.01, -.215 + j * .03, .0095), (s * .06, -.04, -.216 + j * .03, .003)], .001); F.limb([(s * .038, -.098, -.205 + j * .028, .008), (s * .042, -.068, -.206 + j * .028, .003)], .001)
    e = A(s * .068, .085, -.095); d = unit((s * .65, .1, -1)); F.ball(e, .042, .008); F.ball(e + d * .013, .035, 0); F.ball(e + d * .05, .014, .002, True)
    F.limb([(s * .03, .125, -.15, .018), (s * .075, .142, -.1, .026), (s * .125, .16, -.03, .02), (s * .16, .2, .03, .004)], .006); F.curl((s * .11, -.015, -.075), (s, .1, -.35), .045, .6, 1.4, s, deep=.3)
    F.limb([(s * .05, .1, .0, .03), (s * .075, .17, .055, .025), (s * .085, .235, .075, .02), (s * .12, .3, .1, .005)], .008); F.limb([(s * .078, .19, .06, .017), (s * .13, .22, .03, .004)], .006)
    F.ball((s * .135, .06, .03), (.045, .028, .02), .01, R=turn(s * 25, 0, s * 25))
    for j in range(6):    # mane, blown back
        y = .1 - j * .042; F.limb([(s * .08, y, .05, .03), (s * (.15 + .012 * j), y + .012, .085, .024), (s * (.2 + .01 * j), y + .05 - j * .012, .1, .017), (s * (.235 + .008 * j), y + .035 - j * .02, .085, .003)], .006)
    F.limb([(s * .058, .02, -.27, .012), (s * .12, .0, -.3, .01), (s * .165, .045, -.27, .009), (s * .21, .02, -.23, .007), (s * .25, .06, -.2, .003)], .004)
for j in range(5): x = (j - 2) * .026; F.limb([(x, -.14, -.17, .017), (x * 1.5, -.195, -.165, .014), (x * 1.3, -.245 + abs(j - 2) * .015, -.185, .003)], .004)
F.frame()
far = sys.argv[-1] == 'far'; F.finish('column-far' if far else 'column', 8000 if far else 17000, floor=0, back=.06)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'models', 'column-far.blend' if far else 'column.blend'), compress=True)
look('look-column-far' if far else 'look-column', (0, -40, 70), size=(420, 1300), at=(0, 2.05, 0), wide=4.3); look('look-column-far-head' if far else 'look-column-head', (0, -40, 60), size=(700, 700), at=(0, 1.6, 0), wide=1.35)
