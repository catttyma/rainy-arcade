"""The ginger cat on the scooter, in the parts that move: street-cat-body, -head (with eyes, nose, lids), -tail. python tools/blender/run.py street-cat.py
Each part has its own origin, as in src/world/props_cat.js. Masks of the fur: a = white, b = stripes, both = pink skin."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from street_kit import *
S = (-1, 1); rnd = np.random.default_rng(5)
def fur(F, amp, stretch, seed=1):   # locks of fur: ridges that run along the body
    r = np.random.default_rng(seed); g = [np.arange(n) * F.h + F.lo[a] for a, n in enumerate(F.n)]; x, y, z = np.meshgrid(*g, indexing='ij', sparse=True); o = 0
    for _ in range(14): k = r.normal(size=3) * stretch; o = o + np.sin(k[0] * x + k[1] * y + k[2] * z + r.uniform(0, 6))
    F.a = F.a + (amp * o / 3.7).astype(np.float32)

which = sys.argv[-1]
if which in ('body', 'street-cat.py'):
    fresh(); F = Field((-.15, -.02, -.31), (.15, .24, .29), .0029)
    F.limb([(0, .078, .165, .072), (0, .084, .07, .081), (0, .084, -.03, .079), (0, .092, -.105, .07), (.0, .122, -.165, .049), (0, .158, -.192, .038)], .03)
    F.ball((0, .04, .04), (.098, .045, .17), .03); F.ball((0, .075, -.165), (.047, .06, .045), .025)             # belly spread on the seat, chest
    for i in range(9): z = .19 - i * .035; F.ball((0, .148 + .012 * np.sin((z + .1) * 9) - (.03 if i < 1 else 0), z), (.012, .009, .02), .02)   # spine
    for s in S:
        F.ball((s * .066, .066, .135), (.046, .064, .084), .024); F.limb([(s * .098, .1, .08, .004), (s * .108, .05, .062, .005), (s * .1, .02, .08, .003)], .014, True)
        F.limb([(s * .088, .02, .11, .02), (s * .096, .0165, .045, .0175), (s * .092, .0155, .012, .0175)], .008); F.ball((s * .092, .015, .0), (.0185, .0155, .022), .005)
        for j in (-1, 0, 1): F.limb([(s * .092 + j * .0085, .031, -.016, .0022), (s * .092 + j * .009, .006, -.026, .0024)], .003, True)
        F.ball((s * .046, .112, -.1), (.032, .048, .05), .02)                                                           # shoulder
        d = .012 * s; F.limb([(s * .06, .075, -.12, .034), (s * .066, .034, -.1, .024), (s * .046, .02, -.16, .0195), (s * .036, .0185, -.222 - d, .0175)], .012)
        c = A(s * .035, .0175, -.24 - d); F.ball(c, (.0215, .0175, .0235), .007)
        for j in range(4): F.ball(c + A((j - 1.5) * .0095, -.003, -.0175 + abs(j - 1.5) * .003), (.0062, .0095, .009), .0025)
    fur(F, .0011, (170, 150, 34))
    for i in range(26):                                                                                                 # tufts on chest and flank
        a = rnd.uniform(-1, 1); F.limb([(a * .035, .12 - .0 * i, -.195 + .012 * a * a, .008), (a * .042, .075 + rnd.uniform(-.012, .02), -.207 + .02 * a * a, .0015)], .006)
    def m(P, N):
        x, y, z = P.T; w = .012 * np.sin(z * 41) + .008 * np.sin(z * 90 + 1.3) + .006 * np.sin(x * 60)
        white = np.maximum(smooth(.048, .036, y + w * .9 + .1 * smooth(.02, .12, z)), smooth(-.158, -.176, z + w * .5 + .16 * np.clip(y - .13, 0, 1)) * smooth(.175, .155, y + w)); white = np.maximum(white, smooth(-.17, -.19, z) * smooth(.06, .05, y))
        return np.stack([white, smooth(.045, .085, y + w * .6) * (1 - white)], 1)
    K = Kit(); K.field(F, 4600, 0, m, floor=0); K.write('street-cat-body', ao=.05, dark=.8, floor=0)
    look('look-street-cat-body', (20, 90, 160, 200), size=(420, 360), at=(0, .08, 0), wide=.62)

if which in ('head', 'street-cat.py'):
    fresh(); F = Field((-.085, -.065, -.085), (.085, .115, .075), .00155)
    F.ball((0, .004, .006), (.0545, .0465, .05), .01); F.ball((0, .022, -.018), (.036, .026, .028), .014)
    for s in S:
        F.ball((s * .0305, -.012, -.013), (.0265, .0255, .029), .012); F.ball((s * .0115, -.0175, -.0475), (.0148, .0118, .0145), .005)
        F.limb([(s * .012, .024, -.037, .0075), (s * .028, .0235, -.0345, .0065), (s * .04, .015, -.024, .004)], .008)  # brow
        F.ball((s * .0235, .0075, -.0455), (.0125, .0102, .012), .004, True); F.limb([(s * .013, .0015, -.05, .0025), (s * .034, .0125, -.036, .002)], .003, True)
        tip = A(s * .0465, .0775, .0055)                                                                                   # ears: a shell of ridges from the rim down
        for t in np.linspace(0, 1, 13):
            a = lerp(2.5, -.25, t); b = A(s * (.0335 + .0195 * np.cos(a)), .032 - .0145 * t, .0045 + .0155 * np.sin(np.pi * t)); mid = lerp(b, tip, .5) + A(s * (.0035 if t > .5 else -.004) * abs(t - .5) * 2, 0, .004 * np.sin(np.pi * t)); F.limb([(*b, .0056), (*mid, .0034), (*tip, .002)], .0032)
        for j in range(5): F.limb([(s * (.021 + .004 * j), .036, .001 + .001 * j, .0022), (s * (.0295 + .0035 * j), .053 - j * .003, .002, .0007)], .001)   # hair in the ear
        for j in range(3): F.limb([(s * .042, -.008 - j * .009, .002, .013), (s * (.0555 - j * .004), -.018 - j * .009, .014, .003)], .012)    # ruff
    F.limb([(0, .02, -.0375, .0125), (0, .004, -.0495, .0098), (0, -.004, -.0555, .0068)], .008); F.ball((0, -.0315, -.037), (.0145, .0095, .0125), .006)
    F.limb([(0, -.009, -.0635, .0011), (0, -.0215, -.0625, .0014)], .002, True)
    for s in S: F.limb([(0, -.0215, -.0625, .0015), (s * .01, -.0265, -.0565, .0015), (s * .021, -.0235, -.045, .0011)], .002, True)
    F.ball((0, -.02, .035), (.04, .036, .032), .012); fur(F, .00055, (260, 230, 90), 2)
    def m(P, N):
        x, y, z = P.T; X = np.abs(x); w = .002 * np.sin(x * 210) + .0016 * np.sin(y * 300)
        ear = (y > .037) & (X > .018); inn = ear * smooth(-.2, -.6, N[:, 2]) * smooth(.0455, .05, y) * smooth(.076, .068, y)
        muzzle = smooth(1.06, .94, np.hypot(X / .031, (y + .021 + w) / .0195) + (z > -.028) * 9); blaze = smooth(.0062, .0042, X + w + .1 * np.clip(y, 0, 1)) * smooth(.03, .018, y) * (z < -.02)
        white = np.maximum.reduce([muzzle, blaze, smooth(-.027, -.034, y + w)]); return np.stack([np.maximum(white, inn), np.maximum(inn, (1 - white) * (1 - ear * .8))], 1)
    K = Kit(); K.field(F, 5200, 0, m)
    for s in S: K.add(ball((s * .0235, .0075, -.0372), (.0112, .0098, .0104), 20, 14), 1)
    K.add(thin(sub(warp(ball((0, 0, 0), 1, 8, 6), lambda P: P * (.0064, .0042, .0042) * np.stack([1 + .45 * np.clip(P[:, 1], -1, 1), 0 * P[:, 0] + 1, 0 * P[:, 0] + 1], 1) + (0, -.0055, -.0612)), 1), 150), 2)
    for s in S: K.add(ball((s * .0235, 0, -.0375), (.0121, .0106, .0113), 16, 10), 3)
    K.write('street-cat-head', ao=.03, dark=.85); look('look-street-cat-head', (0, 40, 90, 180), size=(420, 420), at=(0, .015, 0), wide=.2)

if which in ('tail', 'street-cat.py'):
    fresh(); C = spline([(0, 0, 0), (.05, -.012, .032), (.1, -.036, .012), (.126, -.055, -.05), (.12, -.072, -.13), (.082, -.0845, -.2), (.055, -.082, -.225)], 60); T = np.linspace(0, 1, 60)
    r = np.random.default_rng(3); K = Kit(); R = .0165 + .0045 * np.sin(T * np.pi) ; R = R * np.sqrt(np.clip(1 - T ** 14, .03, 1)); R[0] = .012
    o = tube([(*c, q) for c, q in zip(C, R)], n=12); warp(o, lambda P: P + r.normal(size=P.shape) * .0006)
    def m(P, N):
        i = np.argmin(((P[:, None] - C[None]) ** 2).sum(2), 1); t = T[i]; return np.stack([0 * t, np.maximum(smooth(-.1, .35, np.sin(t * 46)), smooth(.9, .94, t))], 1)
    K.add(o, 0, m, 180); K.write('street-cat-tail', ao=.03, dark=.6)
