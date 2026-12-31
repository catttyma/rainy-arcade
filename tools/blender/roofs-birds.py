"""Pigeons of the loft: standing, flying body, one wing (mirrored by the walk). blender -b -P tools/blender/roofs-birds.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from roofskit import *
fresh(); S = (-1, 1); mix = lambda a, b, t: np.asarray(a) + (np.asarray(b) - np.asarray(a)) * np.clip(t, 0, 1)[..., None]; st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
GREY, PALE, DARK, RED = (.135, .155, .195), (.235, .26, .305), (.030, .033, .042), (.46, .095, .07)
def sheen(P, t):   # green and violet, side by side, breaking up towards the breast
    w = .5 + .5 * np.sin(P[:, 1] * 88 - 9.6 + P[:, 2] * 40 + np.abs(P[:, 0]) * 24); return mix((.026, .135, .080), (.135, .046, .125), w)
def eyes(m, x, y, z):
    for s in S:
        R = turn(0, 0, -s * 90); n = R[:, 1]; c = A(s * x, y, z)
        m.lathe([(0, .0030), (.0014, .0029), (.0014, .0020), (0, .0020)], (.004, .004, .005), 8, at=c, R=R); m.lathe([(.0013, .0027), (.0031, .0018), (.0042, .0002)], (.80, .24, .035), 10, at=c, R=R); m.lathe([(.0040, .0008), (.0052, .0007), (.0060, -.0012)], (.44, .40, .36), 10, at=c, R=R)
def beak(m, y, z):
    m.tube(curve([(0, y, z + .008, .0052), (0, y - .0015, z - .006, .0042), (0, y - .0045, z - .0155, .0030), (0, y - .0085, z - .0205, .0009)], 3)[:, :3], lambda t: .0054 * (1 - t) ** .6 + .0008, (.052, .046, .048), 7)
    m.tube([(0, y - .0045, z + .006), (0, y - .0062, z - .007), (0, y - .0082, z - .0155)], [.0040, .0030, .0010], (.040, .036, .038), 6)
    for s in S: m.tube(curve([(s * .0022, y + .0045, z + .008), (s * .0028, y + .0042, z + .001), (s * .0018, y + .0018, z - .0055)], 3), lambda t: .0033 * np.sqrt(max(.03, 1 - (2 * t - .8) ** 2 / 1.5)), (.52, .50, .47), 7)
# --- standing, feet at the origin -------------------------------------------------------------------------------------------------
F = Field((-.075, .04, -.145), (.075, .265, .165), .00165)
F.limb([(0, .096, .125, .014), (0, .101, .085, .031), (0, .110, .040, .046), (0, .121, -.002, .052), (0, .135, -.034, .051), (0, .153, -.056, .0415), (0, .175, -.070, .031), (0, .198, -.079, .0235), (0, .216, -.083, .0185)], .012)
F.ball((0, .122, -.045), (.043, .043, .034), .02); F.ball((0, .2275, -.0875), (.0178, .0185, .0215), .010); F.ball((0, .2235, -.103), (.0118, .0125, .0135), .008)
for s in S: F.limb([(s * .022, .092, .008, .020), (s * .0225, .068, .006, .0115), (s * .0225, .056, .005, .0060)], .012); F.ball((s * .035, .134, .000), (.017, .030, .055), .014, R=turn(0, 18, 0))
def coat(P, N):
    x, y, z = P.T; c = mix(GREY, PALE, .45 * st(.10, .06, y) + .55 * st(.03, .09, z) * (y > .10)); n = st(.142, .165, y - (z + .03) * .55) * st(-.01, -.035, z); c = mix(c, sheen(P, y), n * .95); h = st(.200, .213, y); return mix(c, (.105, .118, .150), h)
m = Model(); m.field(F, 1100, coat); eyes(m, .0163, .2305, -.0955); beak(m, .2245, -.1115)
def prof(x, *k): k = np.array(k); return np.interp(x, k[:, 0], k[:, 1])
sm = lambda x, *k: np.mean([prof(x + d, *k) for d in (-.06, -.03, 0, .03, .06)])
def shield(u, v, lift=0):   # folded wing as a surface: u from the shoulder to the tip, v from the back down
    top = sm(u, (0, .152), (.12, .172), (.33, .166), (.55, .149), (.75, .127), (1, .1035), (1.2, .092)); bot = sm(u, (0, .128), (.12, .107), (.33, .092), (.55, .088), (.75, .092), (1, .0955), (1.2, .088)); X = sm(u, (0, .043), (.12, .058), (.33, .0645), (.55, .058), (.75, .040), (1, .017), (1.2, .006))
    return A(X * sm(v, (-.2, .10), (0, .42), (.25, .80), (.5, 1), (.75, 1.02), (1, .90)) + lift * .9, top + (bot - top) * v + lift * .35, -.056 + .212 * u)
def hue(u, v): c = mix(PALE, GREY, np.array(.25 + .5 * max(0, u - .8))); k = max(st(.445, .465, u) * st(.54, .52, u), st(.63, .65, u) * st(.735, .715, u)) * st(.12, .2, v); return mix(c, DARK, np.array(max(k, st(.80, .90, u))))
def lay(m, s, u0, v0, du, w, dv=0, lo=.0004, hi=.0024, nv=4, tone=1., f=None):   # one feather lying on the shield, its tip a little raised
    V, F, C = [], [], []
    for j in range(nv + 1):
        t = j / nv; e = .5 * w * (np.sqrt(1 - ((t * .96 - .6) / .4) ** 2) if t > .62 else .7 + .3 * t / .62)
        for k in (-1, 0, 1): u, v = u0 + du * t, v0 + dv * t + k * e; V.append(shield(u, v, lo + (hi - lo) * t + .0011 * (1 - k * k)) * (s, 1, 1)); C.append((f or hue)(u, v) * tone * (1 - .16 * (abs(k) == 1)))
    for j in range(nv):
        for k in range(2): a = j * 3 + k; F.append((a, a + 1, a + 4, a + 3)[::-s])
    C = np.array(C); P0 = np.array(V); m.add(V, F, lambda P, N: C[np.argmin(((P[:, None] - P0[None]) ** 2).sum(2), 1)], 85, fix=False)
for s in S:
    m.sheet(lambda u, v: shield(u * .86, v, .0002), 8, 4, (.12, .135, .165)) if s > 0 else m.sheet(lambda u, v: shield((1 - u) * .86, v, .0002) * (-1, 1, 1), 8, 4, (.12, .135, .165))
    for j in range(5): lay(m, s, .62 + .02 * j, .70 - j * .05, .56 - j * .05, .30 - j * .02, -.10, .0004 + j * .0005, .0012 + j * .0006, 5, 1 + .25 * j, lambda u, v: A(*DARK) * 1.15)          # primaries
    for j in range(6): lay(m, s, .45, .97 - j * .155, .33 - .012 * abs(j - 2), .24, .02 * (j - 3) * -.4, .0012, .0036, 7, 1 + .05 * (j % 2))    # secondaries
    for j in range(6): lay(m, s, .29, 1. - j * .165, .27, .24, 0, .0020, .0046, 6, 1 - .06 * (j % 2))                                           # great coverts
    for i in range(3):
        for j in range(5 - (i == 2)): lay(m, s, .205 - i * .09, 1. - (j + .5 * (i % 2)) * .21 - .06 * (i == 2), .165, .27, 0, .0024 + i * .0004, .0052 - i * .0004, 3, .92 + .08 * ((i + j) % 2))
for j in range(5): a = (j - 2) * .085; m.feather((a * .06, .1005 - abs(j - 2) * .0012, .10), (np.sin(a), -.20, np.cos(a)), (0, 1, .2), .092, .026, lambda P, N: mix(mix(GREY, PALE, np.full(len(P), .3)), DARK, st(.160, .166, P[:, 2])), 5, .10, .02, tip=.75)
for s in S:
    m.tube([(s * .0225, .062, .005), (s * .0225, .034, .004), (s * .0222, .008, .005)], [.0042, .0033, .0038], RED, 7)
    for a, l in ((-32, .031), (2, .034), (36, .030), (186, .019)):
        d = A(np.sin(np.radians(a)) * s, 0, -np.cos(np.radians(a))); o = A(s * .0222, .0052, .004); m.tube([o, o + d * l * .45 + A(0, .0004, 0), o + d * l + A(0, -.0022, 0)], [.0034, .0030, .0021], RED, 6); m.tube([o + d * l + A(0, -.0018, 0), o + d * (l + .0065) + A(0, -.0042, 0)], [.0017, .0005], (.05, .04, .04), 5)
stand = m.save('roofs-pigeon', reach=.03, dim=.75, low=.3)
# --- flying: body with tail -------------------------------------------------------------------------------------------------------
F = Field((-.07, -.065, -.23), (.07, .06, .16), .0021)
F.limb([(0, .008, .135, .012), (0, .004, .095, .026), (0, 0, .040, .040), (0, -.003, -.015, .047), (0, -.003, -.060, .046), (0, .003, -.098, .036), (0, .010, -.128, .026), (0, .016, -.150, .020)], .012); F.ball((0, .019, -.168), (.0178, .0180, .0225), .010); F.ball((0, .0155, -.184), (.0118, .0122, .0135), .008)
def coat(P, N): x, y, z = P.T; c = mix(GREY, PALE, .5 * st(.01, .05, z) + .35 * st(0, -.03, y)); c = mix(c, sheen(P[:, [0, 2, 1]], z), st(-.075, -.105, z) * .95); return mix(c, (.105, .118, .150), st(-.146, -.158, z))
m = Model(); m.field(F, 820, coat, soften=3); eyes(m, .0163, .022, -.1745); beak(m, .0165, -.1915)
for j in range(11): a = (j - 5) * .105; m.feather((a * .035, .010 - abs(j - 5) * .0008, .105), (np.sin(a), 0, np.cos(a)), (0, 1, 0), .128 - abs(j - 5) * .0025, .030, lambda P, N: mix(mix(GREY, PALE, np.full(len(P), .35)), DARK, st(.088, .098, np.hypot(P[:, 0], P[:, 2] - .11))), 3, .08, .0, tip=.7)
for s in S: m.tube([(s * .012, -.036, .045), (s * .012, -.031, .085)], [.0052, .0030], RED, 5)
fly = m.save('roofs-pigeon-fly', reach=.03, dim=.5, low=.4)
# --- right wing, spread: shoulder at x .02, wrist at x .145, tip at x .345 -----------------------------------------------------------
m = Model(); up = (0, 1, 0)
bars = lambda P, N: mix(mix(PALE, GREY, st(.05, .15, P[:, 0]) * .6), DARK, np.maximum(st(.040, .046, P[:, 2]) * st(.060, .054, P[:, 2]), st(.012, .018, P[:, 2]) * st(.032, .027, P[:, 2])) * st(.165, .150, P[:, 0]))
for j in range(10):   # primaries, the outermost first and lowest
    t = 1 - j / 9; a = np.radians(12 + 70 * t ** .85); o = A(.150 + .055 * t, .0125 + j * .0004, -.078 + .012 * t); L = .118 + .040 * np.sin(t * 2.4) - .012 * t; m.feather(o, (np.sin(a), 0, np.cos(a)), up, L, .0265 - .004 * t, lambda P, N: mix(GREY, DARK, st(.17, .27, P[:, 0]) * .75 + .45 * st(.02, .06, P[:, 2])), 4, .07, .02, tip=.62, tilt=.10)
for j in range(9): m.feather((.142 - j * .0145, .0165 + j * .0003, -.060), (.16 - j * .025, 0, 1), up, .115 + j * .0012, .027, bars, 7, .07, .03, tip=.7, tilt=.10)
for j in range(9): m.feather((.160 - j * .0165, .0205 + .0002 * j, -.080), (.22 - j * .02, -.02, 1), up, .064, .029, lambda P, N: mix(PALE, GREY, .3 + .4 * st(.1, .18, P[:, 0])), 3, .12, .06, tilt=.08)
for j in range(5): m.feather((.205 - j * .011, .0190, -.074), (.8 - j * .11, -.02, 1), up, .055, .024, mix(GREY, DARK, np.array(.35)), 2, .12, .05, tilt=.08)
m.tube(curve([(.012, .018, -.035), (.06, .0195, -.072), (.105, .0200, -.088), (.150, .0195, -.092), (.190, .0170, -.082), (.215, .014, -.068)], 3), lambda t: .0135 * (1 - t) ** .5 + .0025, lambda P, N: mix(PALE, GREY, st(.08, .18, P[:, 0])), 7, flat=.62, up=up)
wing = m.save('roofs-pigeon-wing', reach=.012, dim=.35, low=.5)
row([stand, fly, wing], .06); keep('roofs-birds'); look('look-roofs-birds', (-35, 20, 180), size=(900, 560), at=(.33, .10, 0), wide=.80)
stand.location = (0, 0, 0); fly.hide_render = wing.hide_render = True; look('look-roofs-birds2', (90, 40, 0), size=(620, 620), at=(0, .135, 0), wide=.36)
