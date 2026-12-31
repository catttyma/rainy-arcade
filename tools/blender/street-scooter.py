"""Bodywork of the two scooters. python tools/blender/run.py "street-scooter.py sport full" ... (full, mid, lo, far)
Every panel is laid on the skin it belongs to with rolled edges, over a dark liner that shows in the joints; running gear, bars and lamps' wiring
stay in src/world/props_scooter.js. Parts: 0 body 1 trim 2 satin 3 black 4 seat 5 lens 6 amber 7 red 8 chrome 9 reflector 10 piping 11 running light"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from street_kit import *
kind, level = sys.argv[-2:]; Q = dict(full=1., mid=.61, lo=.37, far=.27)[level]; FINE = Q > .6; FAR = Q < .3; MID = Q < .9; fresh(); K = Kit(); pi = np.pi; clamp = lambda x, a=0., b=1.: min(b, max(a, x)); RW, FZ, RZ = .232, -.655, .61
G = lambda n, m=1: max(m, int(round(n * Q)))
def track(rows):                                  # monotone cubic, as track() of props_lib.js
    R = np.array(rows, float); t, V = R[:, 0], R[:, 1:]; h = np.diff(t)[:, None]; d = np.diff(V, axis=0) / h; m = np.vstack([d[:1], np.where(d[:-1] * d[1:] <= 0, 0, 2 * d[:-1] * d[1:] / (d[:-1] + d[1:] + 1e-12 * (d[:-1] + d[1:] == 0))), d[-1:]])
    def f(x):
        x = clamp(x, t[0], t[-1]); i = min(max(int(np.searchsorted(t, x, 'right')) - 1, 0), len(t) - 2); H = t[i + 1] - t[i]; s = (x - t[i]) / H; return (2 * s ** 3 - 3 * s * s + 1) * V[i] + (s ** 3 - 2 * s * s + s) * H * m[i] + (3 * s * s - 2 * s ** 3) * V[i + 1] + (s ** 3 - s * s) * H * m[i + 1]
    return f
pw = lambda x, e: np.sign(x) * abs(x) ** e

class Skin:
    def __init__(self, f, out): # out(p) -> a direction that points outwards there
        self.f = lambda u, v: np.asarray(f(u, v), float); self.out = out
    def normal(self, u, v, d=2e-3):
        n = np.cross(self.f(u + d, v) - self.f(u - d, v), self.f(u, v + d) - self.f(u, v - d)); n = n / (np.linalg.norm(n) + 1e-12); return n if n @ np.asarray(self.out(self.f(u, v))) >= 0 else -n
    def at(self, u, v, h=0.): return self.f(u, v) + self.normal(u, v) * h
    def sheet(self, part, nu, nv, h=0., u=(0, 1), v=(0, 1), loop=False, **k): return self.lay(part, lambda s, t: (lerp(*u, s), lerp(*v, t)), nu, nv, h, roll=0, **k)
    # Panel over map(s, t) -> (u, v), raised by h (number or function of s, t), its border rolled `roll` metres down.
    def lay(self, part, mp, nu, nv, h=.003, roll=.007, lines=(), sharp=48, edge=.0035, taper=False):
        L = lambda a, b: sum(np.linalg.norm(self.f(*mp(*lerp(np.array(a), np.array(b), (i + 1) / 6))) - self.f(*mp(*lerp(np.array(a), np.array(b), i / 6)))) for i in range(6)) + 1e-6
        eu, ev = min(.2, edge / L((0, .5), (1, .5))), min(.2, edge / L((.5, 0), (.5, 1)))
        def steps(n, e, extra=()):
            if not roll or FAR and Q: a = list(np.linspace(0, 1, G(n) + 1))
            else: a = [0, e] + ([2.6 * e] if FINE else []) + list(np.linspace(e, 1 - e, G(n) + 1)[1:-1]) + ([1 - 2.6 * e] if FINE else []) + [1 - e, 1]
            for x in extra: a[int(np.argmin(np.abs(np.array(a[1:-1]) - x))) + 1] = x
            return sorted(set(round(x, 5) for x in a))
        us, vs = steps(nu, eu, lines), steps(nv, ev); H = h if callable(h) else (lambda s, t: h)
        def f(s, t):
            u, v = mp(s, t); g = H(s, t)
            if roll and not FAR:
                q = min(min(s, 1 - s) / eu, min(t, 1 - t) / ev); g = lerp(-roll, g - .0012, min(q, 1)) if q < 1 else g - .0012 * clamp((2.6 - q) / 1.6) if FINE else g
            return self.at(u, v, g)
        P = np.array([[f(s, t) for s in us] for t in vs]); n, m = len(us), len(vs); F = []; mid = self.normal(*mp(.5, .5))
        c = np.cross(P[m // 2, n // 2 + 1 if n > 2 else 1] - P[m // 2, n // 2 if n > 2 else 0], P[m // 2 + 1 if m > 2 else 1, n // 2 if n > 2 else 0] - P[m // 2 if m > 2 else 0, n // 2 if n > 2 else 0]); flip = c @ self.normal(*mp(us[n // 2 if n > 2 else 0], vs[m // 2 if m > 2 else 0])) < 0
        for j in range(m - 1):
            for i in range(n - 1): a = (j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i); F.append(a[::-1] if flip else a)
        return K.add(tidy(obj(P.reshape(-1, 3), F), 2e-5, False), part, None, sharp)
def strip(lo, hi):                                # map between two polylines [(u, v), ...] with as many points
    lo, hi = np.array(lo, float), np.array(hi, float); c = np.linspace(0, 1, len(lo)); P = lambda L, s: np.array([np.interp(s, c, L[:, 0]), np.interp(s, c, L[:, 1])]); return lambda s, t: tuple(lerp(P(lo, s), P(hi, s), t))
knots = lambda n: tuple(np.linspace(0, 1, n)[1:-1])
def curved(lo, hi, seg=17): f = lambda L: spline([(*p, 0) for p in L], seg)[:, :2]; return strip(f(lo), f(hi))
def hull(rows, e, low=None):
    k = track(rows); a, b = rows[0][0], rows[-1][0]; low = low or e
    def f(u, v): z = lerp(a, b, clamp(v)); w, t, y, l = k(z); s = np.sin(u * TAU); return (w * pw(np.cos(u * TAU), e if s > 0 else low), y + (t - y) * pw(s, e) if s > 0 else y - (y - l) * pw(-s, low), z)
    o = Skin(f, lambda p: (p[0], (p[1] - k(p[2])[2]) * 1.3, 0)); o.k = k; return o
def shell(sk, part, nu, nv, h=0., ends=True):     # whole closed hull
    g = grid(lambda u, v: sk.at(u, clamp(v, .002, .998), h) if h else sk.f(u, v), G(nu, 8), G(nv, 5), True, ends); K.add(g, part, None, 48); return g
def bar(pts, r, part, n=8, seg=None, sharp=180, **k): return K.add(tube(pts, r, max(4, G(n) if n > 5 else n - (not FINE))), part, None, sharp) if not seg else K.add(tube(pts, r, max(3, G(n)), max(4, G(seg))), part, None, sharp)
def disc(p, n, prof, part, m=16): return K.add(lathe(prof, max(6, G(m)), p, aim(n)), part, None, 42)

# A saddle: padded top panels with a sewn-in groove between them and the skirt, a welt round the lower edge.
def saddle(rows, split, ribs, skirt=.028):
    S = hull(rows, .62); lin = S.lay(3, lambda s, t: (lerp(-.03, .53, s), t), 12, 18, -.004, 0); groove = .006 if not FAR else 0; pleat = lambda t, a, b: .0032 * abs(np.sin(clamp((t - a) / (b - a)) * ribs * pi)) if a < t < b else .0032
    lim = [(.004, .996), (.0, split - .006), (split + .006, 1)]
    for a, b, rb in ((.012, split - .004, 0), (split + .004, .985, ribs)):
        S.lay(4, lambda s, t, a=a, b=b: (lerp(.135, .365, s), lerp(a, b, t)), 9, 13 if not rb else rb * 4, (lambda s, t: .0035 + .0025 * np.sin(pi * s)) if not rb or not FINE else (lambda s, t, rb=rb: .003 + .0042 * abs(np.sin(clamp((t - .12) / .76) * rb * pi)) * np.sin(pi * s) ** .4), groove, sharp=60, edge=.005)
    for s_ in (0, 1): S.lay(4, lambda s, t, s_=s_: ((lambda u: .5 - u if s_ else u)(lerp(-.012, .131, s)), lerp(.004, .99, t)), 5, 24, .003, groove, sharp=60, edge=.005)
    e = [S.at(u % 1, v, .003) for u, v in [(-.014, x) for x in np.linspace(.02, .985, 14)] + [(.514, x) for x in np.linspace(.985, .02, 14)]]; bar(e, .0042, 10, 5, 34)

if kind == 'sport':
    def fender(u, v): a = lerp(-.12, 2.45, v); b = lerp(-1.75, 1.75, u); end = smooth(0, .16, v) * smooth(1, .9, v); w = lerp(.03, .076, end); r = RW + .012 + .03 * np.cos(b) * lerp(.4, 1, end) - (max(0, abs(b) - 1.2)) * .06 + .006 * np.exp(-(b / .16) ** 2) * end; return (w * np.sin(clamp(b, -1.57, 1.57)), RW + np.sin(a) * r, FZ - np.cos(a) * r)
    F = Skin(fender, lambda p: (p[0], p[1] - RW, p[2] - FZ)); F.lay(0, lambda s, t: (s, t), 14, 20, 0, .003, sharp=70)
    for s_ in (-1, 1): F.lay(1, strip([(.5 + s_ * .13, .12), (.5 + s_ * .15, .5)], [(.5 + s_ * .36, .2), (.5 + s_ * .3, .56)]), 8, 3, .007, .004)
    k = track([[.27, .1, -.37, -.3], [.36, .19, -.41, -.3], [.5, .24, -.475, -.325], [.62, .252, -.6, -.35], [.7, .242, -.665, -.37], [.79, .212, -.645, -.385], [.88, .165, -.565, -.405], [.96, .1, -.49, -.42]]); Y = lambda v: lerp(.27, .96, clamp(v))
    def nose(u, v): y = Y(v); w, f, b = k(y); a = (clamp(u) - .5) * pi; return (w * np.sin(a) * (1 - .06 * np.sin(a * 2) ** 2), y, b - (b - f) * abs(np.cos(a)) ** lerp(.72, 1.25, smooth(.1, .6, v)))
    N = Skin(nose, lambda p: (p[0], 0, p[2] + .36)); N.sheet(3, 16, 12, -.006); half = lambda s_, L: [(.5 + s_ * u, v) for u, v in L]
    for s_ in (-1, 1):
        N.lay(0, strip(half(s_, [(.1, .03), (.3, .03), (.496, .03)]), half(s_, [(.083, .438), (.27, .53), (.496, .588)])), 10, 9, lambda s, t: .002 + .006 * smooth(.30, .5, t) * smooth(1, .75, t) * smooth(0, .3, s) * smooth(1, .7, s))
        N.lay(5, strip(half(s_, [(.018, .49), (.13, .53), (.25, .578), (.292, .604)]), half(s_, [(.03, .612), (.11, .648), (.21, .70), (.297, .728)])), 9, 4, lambda s, t: .001 + .009 * np.sin(pi * s) ** .6 * np.sin(pi * t) ** .8, .007)
        if not FAR:
            for i, (u, v, r) in enumerate(((.085, .574, .0145), (.158, .607, .0165), (.228, .646, .0125))): o = N.normal(.5 + s_ * u, v); disc(N.at(.5 + s_ * u, v, .0055), o, [(r * 1.18, -.004), (r * 1.18, .004), (r, .0055), (r * .8, .0045), (0, .0085)], 9, 9 if MID else 14)
        N.lay(11, strip(half(s_, [(.03, .624), (.12, .662), (.21, .712), (.3, .74)]), half(s_, [(.031, .636), (.12, .674), (.21, .725), (.3, .755)])), 9, 1, .004, .005, edge=.002)
        N.lay(6, strip(half(s_, [(.303, .604), (.42, .632)]), half(s_, [(.31, .722), (.392, .694)])), 5, 3, lambda s, t: .002 + .008 * np.sin(pi * s) * np.sin(pi * t), .006)
        N.lay(0, strip(half(s_, [(0, .648), (.1, .685), (.2, .733), (.305, .765), (.4, .715), (.432, .642), (.496, .6)]), half(s_, [(0, .985), (.083, .985), (.166, .985), (.25, .985), (.33, .985), (.41, .985), (.496, .985)])), 14, 10, lambda s, t: .002 + .005 * np.exp(-((s - .28) / .1) ** 2) * smooth(0, .3, t) * smooth(1, .5, t), lines=knots(7))
        N.lay(1, strip(half(s_, [(.13, .16), (.32, .2), (.47, .33)]), half(s_, [(.115, .30), (.31, .34), (.47, .40)])), 8, 3, lambda s, t: .013 - .003 * t, .006)
    louvre = 5; N.lay(3, strip([(.41, .04), (.5, .04), (.59, .04)], [(.427, .43), (.5, .462), (.573, .43)]), 8, louvre * (4 if FINE else 2), lambda s, t: -.004 + .012 * ((t * louvre) % 1), .008)
    o = N.normal(.5, .73); disc(N.at(.5, .73, .002), o, [(.0135, -.004), (.0135, .002), (.011, .0035), (0, .0045)], 8, 18)
    def inside(u, v): y = Y(v); w, _, b = k(y); x = clamp(u) * 2 - 1; return (w * x * .985, y, b + .004 - .035 * (1 - x * x) * (1 - clamp(v)) + .012 * np.cos(x * 9) * smooth(.1, .3, v) * smooth(1, .8, v))
    I = Skin(inside, lambda p: (0, 0, 1)); I.sheet(3, 10, 8, -.006)
    I.lay(2, strip([(.012, .02), (.5, .02), (.988, .02)], [(.012, .3), (.5, .3), (.988, .3)]), 12, 5, .002); I.lay(2, strip([(.012, .318), (.03, .5), (.05, .7), (.08, .985)], [(.49, .318), (.49, .5), (.49, .7), (.49, .985)]), 11, 6, .002)
    I.lay(3, strip([(.52, .335), (.96, .335)], [(.53, .69), (.93, .69)]), 8, 7, lambda s, t: .007 + .004 * np.sin(pi * t), .008); I.lay(2, strip([(.505, .71), (.95, .71)], [(.505, .985), (.90, .985)]), 8, 4, .002)
    I.lay(8, strip([(.69, .62), (.78, .62)], [(.69, .65), (.78, .65)]), 3, 1, .017, .008, edge=.002)
    bar([N.f(0, v) + (0, 0, .002) for v in np.linspace(.0, 1, 12)], .005, 3, 5, 16); bar([N.f(1, v) + (0, 0, .002) for v in np.linspace(.0, 1, 12)], .005, 3, 5, 16)
    B = hull([[.075, .1, .66, .5, .33], [.12, .155, .7, .5, .31], [.28, .188, .712, .53, .33], [.45, .194, .722, .6, .43], [.6, .178, .752, .665, .515], [.76, .142, .795, .735, .625], [.88, .094, .826, .782, .715], [.97, .034, .84, .815, .785]], .66, 1.35); shell(B, 3, 16, 12, -.007)
    for s_ in (0, 1):
        m = lambda L: [(.5 - u if s_ else u, v) for u, v in L]
        B.lay(0, curved(m([(-.022, .1), (-.03, .3), (-.012, .5), (.004, .7), (.012, .85)]), m([(.17, .1), (.17, .3), (.17, .5), (.17, .7), (.17, .85)])), 18, 8, lambda s, t: .002 + .007 * np.exp(-((t - .28) / .09) ** 2) * smooth(0, .2, s) * smooth(1, .7, s))
        B.lay(2, curved(m([(-.2, .1), (-.18, .26), (-.13, .44), (-.1, .56)]), m([(-.034, .1), (-.042, .28), (-.026, .46), (-.012, .60)])), 12, 6, .002)
        if not FAR:
            for i in range(4): B.lay(3, strip(m([(-.128 + i * .02, .17 + i * .022), (-.108 + i * .016, .36 + i * .03)]), m([(-.118 + i * .02, .17 + i * .022), (-.1 + i * .016, .36 + i * .03)])), 5, 1, .0075, .006, edge=.002)
        B.lay(0, curved(m([(-.095, .585), (-.125, .74), (-.2, .9), (-.24, .985)]), m([(-.004, .625), (.005, .74), (.012, .85), (.02, .985)])), 10, 7, .002)
        B.lay(1, curved(m([(.048, .13), (.06, .45), (.05, .8)]), m([(.066, .13), (.076, .45), (.056, .8)])), 14, 1, .0095, .006, edge=.0025)
        B.lay(6, strip(m([(.022, .868), (.03, .975)]), m([(.13, .868), (.11, .975)])), 4, 4, .006, .006)
    B.lay(2, strip([(.46, .004), (.04, .004)], [(.46, .088), (.04, .088)]), 10, 3, .003); B.lay(2, strip([(.56, .004), (.94, .004)], [(.56, .088), (.94, .088)]), 10, 3, .003)
    T = hull([[0, .09, .028, 0, -.026], [.03, .1, .03, 0, -.03], [.052, .075, .02, 0, -.02], [.06, .03, .008, 0, -.008]], .6); K.add(move(K.parts.pop()[0], (0, .782, .925)) if 0 else move(grid(T.f, G(24, 8), G(7, 2), True, True), (0, .782, .925)), 7, None, 48)
    if not FAR:
        for y in (.774, .79): K.add(box((0, y, .9845), (.12, .0045, .004)), 3)
    saddle([[.04, .05, .735, .715, .69], [.08, .112, .766, .726, .695], [.2, .148, .768, .732, .7], [.35, .16, .77, .737, .705], [.41, .152, .806, .752, .712], [.48, .142, .834, .77, .725], [.62, .122, .848, .802, .755], [.76, .09, .86, .828, .79], [.83, .045, .854, .836, .81]], .475, 6)
else:
    def fender(u, v):
        a = lerp(-.1, 2.6, v); b = lerp(-2.0, 2.0, u); end = np.sqrt(max(0, np.sin(clamp(v * 1.0, .035, .985) * pi))); w = .094 * lerp(.42, 1, end); r = RW + .02 + .05 * np.cos(b) * end - max(0, abs(b) - 1.57) * .16 + .005 * np.exp(-(b / .12) ** 2) * end; return (w * np.sin(clamp(b, -1.57, 1.57)), RW + np.sin(a) * r, FZ - np.cos(a) * r)
    F = Skin(fender, lambda p: (p[0], p[1] - RW, p[2] - FZ)); F.lay(0, lambda s, t: (s, t), 16, 22, 0, .0, sharp=70); bar([F.at(u, v, 0) for u, v in [(0, x) for x in np.linspace(0, 1, 12)] + [(x, 1) for x in (.25, .5, .75)] + [(1, x) for x in np.linspace(1, 0, 12)] + [(x, 0) for x in (.75, .5, .25, 0)]], .0045, 8, 5, 40)
    F.lay(8, strip([(.482, .2), (.482, .5)], [(.518, .2), (.518, .5)]), 9, 2, lambda s, t: .002 + .012 * np.sin(pi * s) ** .7, .004, edge=.002)
    k = track([[.27, .16, -.335, -.3], [.36, .218, -.375, -.31], [.5, .232, -.5, -.335], [.62, .232, -.578, -.355], [.74, .222, -.585, -.375], [.84, .192, -.553, -.395], [.91, .14, -.512, -.408], [.96, .08, -.485, -.414], [.99, .05, -.475, -.417]]); Y = lambda v: lerp(.27, .99, clamp(v))
    # A pressed leg shield: thin wings, the fork and lock in the swelling along the middle.
    def shield(u, v): y = Y(v); w, f, b = k(y); x = clamp(u) * 2 - 1; q = np.sin(x * pi / 2) if v < 2 else x; return (w * q, y, b - (b - f) * (.24 * max(0, 1 - q * q) ** .5 + .76 * np.exp(-(q / .58) ** 4) * (1 - q ** 8)))
    N = Skin(shield, lambda p: (p[0] * .3, 0, -1)); N.lay(0, lambda s, t: (s, t), 26, 18, 0, 0, sharp=70)
    N.lay(0, curved([(.435, .3), (.425, .5), (.44, .7), (.47, .93)], [(.565, .3), (.575, .5), (.56, .7), (.53, .93)]), 14, 8, .012, .014, edge=.006)       # horn cover
    if not FAR:
        for i in range(6): N.lay(3, strip([(.458 + .001 * i, .47 + i * .032)] * 1 + [(.542 - .001 * i, .47 + i * .032)], [(.458 + .001 * i, .484 + i * .032), (.542 - .001 * i, .484 + i * .032)]), 5, 1, .0135, .005, edge=.002)
        N.lay(8, strip([(.476, .735), (.524, .735)], [(.48, .79), (.52, .79)]), 5, 3, lambda s, t: .0145 + .003 * np.sin(pi * s), .006, edge=.003)
    for s_ in (-1, 1):
        u, v = .5 + s_ * .29, .56; o = unit(N.normal(u, v) + A(0, 0, -.6)); p = N.at(u, v, .004); disc(p, o, [(.036, -.02), (.036, .004), (.033, .01), (.029, .011)], 8, 20); disc(p, o, [(.03, .006), (.0285, .014), (.02, .0195), (0, .022)], 6, 18)
    def inside(u, v): y = Y(v); w, _, b = k(y); x = clamp(u) * 2 - 1; return (w * np.sin(x * pi / 2) * .995, y, b + .004 - .028 * (1 - x * x) * (1 - clamp(v)) + .004 * np.cos(x * pi))
    I = Skin(inside, lambda p: (0, 0, 1)); I.lay(0, lambda s, t: (s, t), 18, 14, 0, 0, sharp=70)
    I.lay(3, curved([(.1, .015), (.5, .015), (.9, .015)], [(.16, .27), (.5, .285), (.84, .27)]), 12, 5, .004, 0)
    I.lay(0, curved([(.235, .36), (.5, .35), (.765, .36)], [(.255, .67), (.5, .68), (.745, .67)]), 12, 8, lambda s, t: .036 + .006 * np.sin(pi * s) ** .5 * np.sin(pi * t) ** .5, .042, edge=.009); 
    if not FAR: I.lay(3, curved([(.27, .395), (.5, .385), (.73, .395)], [(.285, .637), (.5, .647), (.715, .637)]), 10, 2, .0405, .006, edge=.002); I.lay(0, curved([(.278, .403), (.5, .393), (.722, .403)], [(.292, .629), (.5, .639), (.708, .629)]), 10, 6, .0435, .005, edge=.003)
    p = I.at(.5, .6, .045); disc(p, (0, .05, 1), [(.0125, -.006), (.0125, .003), (.01, .0055), (0, .006)], 8, 14); p = I.at(.5, .78, .0); disc(p, (0, .05, 1), [(.02, -.006), (.02, .006), (.016, .010), (0, .009)], 8, 18); K.add(box(p + A(0, 0, .012), (.004, .022, .012), .0015, 1), 3)
    e = [N.f(0, v) for v in np.linspace(0, 1, 14)] + [N.f(u, 1) for u in (.25, .5, .75)] + [N.f(1, v) for v in np.linspace(1, 0, 14)]; bar([p + A(0, 0, .002) for p in e], .0068, 8, 6, 46)
    C = hull([[.07, .09, .66, .52, .33], [.12, .13, .705, .54, .32], [.4, .15, .722, .59, .4], [.65, .142, .738, .63, .51], [.84, .112, .742, .66, .56], [.94, .07, .73, .665, .585], [.985, .022, .705, .665, .62]], .7, 1.05); shell(C, 0, 22, 14)
    for s_ in (-1, 1):                            # cowls: drop-shaped, a pressed line above the louvres, held by a chrome strip
        def pod(u, v, s_=s_): a = u * TAU; r = np.sin(clamp(v) * pi / 2); x = np.cos(clamp(v) * pi / 2); c = np.cos(a); z = .525 + .345 * c * r ** .8 * (1. if c > 0 else .97); y = .565 + (.128 + .02 * c) * np.sin(a) * r ** .8 + .05 * c * r; return (s_ * (.116 + .08 * x ** .5), y, z)
        P = Skin(pod, lambda p, s_=s_: (s_ * .4, (p[1] - .565) * 4, (p[2] - .525) * 1.2)); n = G(34, 12); g = grid(lambda u, v: P.at(u, clamp(v, .004, 1), .006 * np.exp(-((v - .56) / .05) ** 2) * smooth(-.35, .2, np.sin(u * TAU)) * FINE), n, G(13, 4), True); K.add(g, 0, None, 60)
        c = [P.at(.5 - s_ * 0 + x, .985, .001) for x in np.linspace(.03, .47, 13)]; bar(c, .005, 8, 5, 24)
        if not FAR:
            for i in range(5): w = .1 - .009 * i; P.lay(3, strip([(.5 - w, .3 + i * .083), (.5 + w * .72, .3 + i * .083)], [(.5 - w, .335 + i * .083), (.5 + w * .72, .335 + i * .083)]), 6, 1, .001, .0, edge=.002); P.lay(0, strip([(.5 - w, .33 + i * .083), (.5 + w * .72, .33 + i * .083)], [(.5 - w, .372 + i * .083), (.5 + w * .72, .372 + i * .083)]), 6, 2, lambda s, t: .001 + .007 * (1 - t) * np.sin(pi * s) ** .4, 0)
    saddle([[.05, .045, .735, .718, .7], [.09, .112, .77, .73, .7], [.24, .15, .786, .74, .704], [.4, .155, .788, .746, .708], [.49, .15, .808, .752, .712], [.62, .14, .817, .76, .72], [.72, .11, .808, .762, .73], [.765, .05, .79, .764, .745]], .5, 5)
    hk = track([[0, .066], [.15, .079], [.5, .074], [.85, .046], [1, .004]]); K.add(grid(lambda u, v: (hk(v)[0] * 1.12 * np.cos(u * TAU), 1.035 + hk(v)[0] * np.sin(u * TAU) + v * .006, -.565 + v * .2), G(28, 10), G(12, 5), True), 0, None, 70)
    K.add(move(warp(lathe([(.066, -.004), (.079, -.002), (.0815, .006), (.079, .014), (.071, .018), (.068, .013)], G(32, 12)), lambda P: P * (1.1, 1, 1)), (0, 1.035, -.562), np.array([[1, 0, 0], [0, 0, 1], [0, -1., 0]])), 8, None, 60)
    K.add(grid(lambda u, v: (.0755 * np.cos(u * TAU) * v, 1.035 + .0685 * np.sin(u * TAU) * v, -.5925 + .018 * v * v + (.0016 * abs(np.sin(v * np.cos(u * TAU) * 14)) if FINE else 0)), G(28, 10), G(8, 2), True), 5, None, 60); b = K.parts[-1][0]; bm = bmesh.new(); bm.from_mesh(b.data); [bmesh.ops.reverse_faces(bm, faces=[f]) for f in bm.faces if f.normal.y < 0 and 0]; bm.to_mesh(b.data); bm.free()
if level == 'far' or level == 'lo': K.write(f'street-{kind}-{level}', ao=.1, dark=.7)
else: K.write(f'street-{kind}-{level}', ao=.1, dark=.8)
