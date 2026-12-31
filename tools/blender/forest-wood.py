"""Wood of the halt: foot0..2 (feet of the near cedars, y 0 = the ground, up to 2.4 m), young (the cedar in the platform, up to 3 m),
fallen (the giant log by the brook, lying along y), log0/log1 (3.4 m, .21 m thick, upright), stump0/stump1 (.55 m thick, .5 m high)."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forest_kit import *
fresh(); what = [a for a in sys.argv[sys.argv.index('--') + 1:]]; D = np.pi / 180
def dice(seed):   # random() of src/kit.js
    s = [seed & 0xffffffff]
    def r():
        M = 0xffffffff; s[0] = (s[0] + 0x6d2b79f5) & M; q = s[0]; t = ((q ^ q >> 15) * (1 | q)) & M; t ^= (t + (((t ^ t >> 7) * (61 | t)) & M)) & M; return ((t ^ t >> 14) & M) / 4294967296
    return r
def around(p, L, m=.3): lo, hi = L.box(m); return np.nonzero(((p > lo) & (p < hi)).all(1))[0]
# A stem with roots: rad(a, h), mid(h); furrows n round the stem.
class Tree:
    def __init__(s, rad, mid, roots, n, deep, k=.12, seed=1, burls=(), long=.8): s.rad, s.mid, s.roots, s.n, s.deep, s.k, s.seed, s.burls, s.long = rad, mid, roots, n, deep, k, seed, burls, long
    def stem(s, p): h = p[:, 1]; cx, cz = s.mid(h); x, z = p[:, 0] - cx, p[:, 2] - cz; a = np.arctan2(z, x); return np.sqrt(x * x + z * z) - s.rad(a, h), a, h
    def body(s, p):
        d = s.stem(p)[0].astype(F4)
        for L in s.roots: i = around(p, L, s.k * 2); d[i] = smin(d[i], L.at(p[i]), s.k)
        for c, q in s.burls: v = p - np.array(c, F4); d = smin(d, np.sqrt((v * v).sum(1)) - q * (1 + .22 * noise3(v * (1.6 / q) + 9 + q * 31) + .12 * noise3(v * (3.6 / q))), q * .5)
        return d
    def furrow(s, p):
        d, a, h = s.stem(p); e = s.k * .3; w = np.exp(-np.clip(d, 0, 1) / e); t = w * bark(a / TAU + .75 + h * .02, h, s.n, s.seed, s.long); g = w
        for L in s.roots: i = around(p, L, s.k * 2); d, u, v = L.at(p[i], True); w = np.exp(-np.clip(d, 0, 1) / e); t[i] += w * bark(u, v, L.n, L.seed, s.long * .8); g[i] += w
        return t / (g + 1e-6)
    def S(s, p):
        d = s.body(p); m = s.deep * 2.2; i = np.nonzero(np.abs(d) < m)[0]; q = p[i]; d[i] += s.deep * (s.furrow(q) - .12 * noise3(q * 7, 3)) * (1 - smooth(m * .6, m, np.abs(d[i]))); return d
def pictures(name, at, wide, views=(20, 110, 200), size=(560, 640)): look('bl-forest-look-' + name[7:], name, views, size=size, at=at, wide=wide)

for w in what:
    if 'foot' in w:
        v = int(w[-1]); r = dice(90 + v * 7); H, R, ph = 30, .46, r() * 9; lean = [r() - .5, r() - .5]; g = np.random.default_rng(40 + v)
        mid = lambda h: tuple(lean[i] * (np.maximum(0, h) / H) ** 1.5 + .05 * f(h * k + ph) for i, (f, k) in enumerate(((np.sin, .5), (np.cos, .43))))
        rad = lambda a, h: R * (1 - np.maximum(0, h) / H * .86) * (1 + .045 * np.sin(a * 5 + ph + h * .12) + .03 * np.sin(a * 9 - ph)) + .05 * np.exp(-np.maximum(0, h) * 1.6)
        roots = []; m = 6 + v % 2
        for i in range(m):
            a = (i + g.uniform(-.28, .28)) / m * TAU + v; s = g.uniform(-.45, .45); big = g.uniform(.75, 1.25); c, L = lambda q, t: (np.cos(a + s * t) * q, np.sin(a + s * t) * q), g.uniform(.95, 1.35); K = []
            for q, h, e in ((.30, .95 * big + .3, .09), (.36, .55 * big + .1, .13 * big), (.47, .24, .15 * big), (.66, .04, .13 * big), (.66 + (L - .66) * .5, -.14, .105 * big), (L, -.42, .06)): x, z = c(q, max(0, q - .4)); K.append((x, h, z, e))
            roots.append(Limb(spline(K, 12), 8, 20 + i))
        t = Tree(rad, mid, roots, 19, .042, .13, 5 + v, [((.44, 1.5, .1), .15)] if v == 1 else [((-.2, 1.9, .42), .13)] if v == 2 else [])
        carve('forest-' + w, t.S, (-1.45, -.62, -1.45), (1.45, 2.42, 1.45), .02, 600 if w[0] == 'l' else 1650, t.body, keep=lambda p: .25 + .5 * smooth(.9, 1.7, p[:, 1]) + .6 * smooth(-.1, -.3, p[:, 1]), small=.8, wide=(.06, .15, .3)); pictures('forest-' + w, (0, .9, 0), 3.2)
    if w == 'young':
        H = 13.5; mid = lambda h: (.12 * np.sin(h * .5), .08 * np.sin(h * .4 + 1) - .08 * np.sin(1)); rad = lambda a, h: .36 * (1 - np.maximum(0, h) / H * .93) * (1 + .06 * np.sin(a * 5 + 1) + .03 * np.sin(a * 8 + h * .6)); roots = []
        # Out of the hole, over the broken ends of the planks and down between them; one goes over the edge of the platform.
        for i, (a, L, q, s) in enumerate(((.35, 1.95, .12, .5), (1.25, 1.35, .09, -.4), (2.2, 1.8, .115, .45), (2.95, 1.2, .08, -.5), (3.7, 1.75, .12, .4), (5.55, 1.5, .10, -.45))):
            K = []; P = lambda r, h, e, t: K.append((np.cos(a + s * t) * r, h, np.sin(a + s * t) * r, e)); P(.2, .95, q * .7, 0); P(.27, .5, q * 1.05, 0); P(.42, .2, q * 1.15, 0)
            for j in range(1, 9): t = j / 8; r = .42 + L * t; P(r, (.10 + .035 * np.sin(j * 1.9 + a)) * (1 - t ** 3) - .16 * t ** 4 + q * .35 * (1 - t), q * (1 - t * .72), t + .05 * np.sin(j * 2.1))
            roots.append(Limb(spline(K, 24), 7, 60 + i))
            if i in (0, 2, 4): b = K[6]; e = [(b[0], b[1], b[2], b[3] * .8)]; f = a - s * 1.1; [e.append((b[0] + np.cos(f) * .2 * j, .07 - .035 * j, b[2] + np.sin(f) * .2 * j, b[3] * .7 * (1 - j * .2))) for j in range(1, 5)]; roots.append(Limb(spline(e, 8), 6, 80 + i))
        roots.append(Limb(spline([(.02, 1.05, -.18, .08), (.03, .55, -.27, .125), (.05, .2, -.45, .135), (.12, .10, -.85, .12), (.02, .09, -1.35, .105), (.14, .10, -1.85, .095), (.08, .08, -2.24, .09), (.10, -.06, -2.45, .085), (.02, -.35, -2.50, .07), (.09, -.65, -2.5, .055), (.04, -.98, -2.48, .035)], 34), 7, 70))
        roots.append(Limb(spline([(.13, .10, -1.35, .07), (.3, .06, -1.6, .06), (.42, .07, -1.95, .055), (.52, .06, -2.25, .05), (.55, -.1, -2.47, .045), (.62, -.5, -2.5, .03), (.58, -.8, -2.5, .02)], 18), 5, 71))
        t = Tree(rad, mid, roots, 15, .036, .11, 9, [((.25, 1.35, .22), .13), ((-.3, 2.2, .05), .11)], .7)
        carve('forest-young', t.S, (-2.7, -1.1, -2.75), (2.7, 3.02, 2.6), .019, 10200, t.body, keep=lambda p: .1 + .6 * smooth(1.6, 2.5, p[:, 1]) + .5 * smooth(-.05, -.2, p[:, 1]) * (p[:, 2] > -2.3), small=.8, wide=(.06, .15, .35)); save('forest-young'); pictures('forest-young', (0, .5, 0), 5.2)
    if w[:3] == 'log':
        v = int(w[3]); L = 3.4; g = 2.2 + v * 3; mid = lambda h: (.02 * np.sin(h * 1.3 + g), .02 * np.cos(h * 1.1 + g)); rad = lambda a, h: .205 * (1 - .06 * h / L) * (1 + .05 * np.sin(2 * a + g) + .03 * np.sin(5 * a + g + h * .5)); t = Tree(rad, mid, [], 11, .018, .05, 12 + v, [((.2 * np.cos(g), 1.2, .2 * np.sin(g)), .07), ((-.19, 2.5, .05), .055)], .8)
        # Sawn ends: the bark stands round the wood like a collar, chipped here and there.
        def end(p): d, a, h = t.stem(p); rim = smooth(-.026, -.016, d); return np.maximum(-p[:, 1] + .012 * (1 - rim) + .015 * rim * (ring(a / TAU * 9, h * 0, 9, 4 + v) > .72), p[:, 1] - L + .012 * (1 - rim)) - .004 * noise3(np.c_[p[:, 0] * 14, p[:, 1] * 0, p[:, 2] * 2.5], 2)
        S = lambda p: smax(t.S(p), end(p), .006)
        def cut(p, N): return (np.abs(N[:, 1]) > .6) * (t.stem(p)[0] < -.014)
        carve('forest-' + w, S, (-.3, -.04, -.3), (.3, L + .04, .3), .011, 900, t.body, cut=cut, bare=lambda p: ring(np.arctan2(p[:, 2], p[:, 0]) / TAU * 4, p[:, 1] * .8, 4, 6 + v) > .86, open_ends=False, keep=lambda p: .2 + .4 * smooth(.05, .3, p[:, 1]) * smooth(L - .05, L - .3, p[:, 1]), small=.5, wide=(.04, .1)); pictures('forest-' + w, (0, 0, 0), 1.0, (20, 110)); pictures('forest-' + w, (0, 1.7, 0), 3.7, (20, 110))
    if w[:5] == 'stump':
        v = int(w[5]); g = np.random.default_rng(8 + v); R, T = .5, .5; mid = lambda h: (0 * h, 0 * h); rad = lambda a, h: R * (1 - .10 * h) * (1 + .05 * np.sin(3 * a + v * 2) + .04 * np.sin(5 * a + 1)); roots = []
        for i in range(6): a = (i + g.uniform(-.3, .3)) / 6 * TAU; s = g.uniform(-.4, .4); q = g.uniform(.8, 1.25); K = [(np.cos(a + s * max(0, r - .5)) * r, h, np.sin(a + s * max(0, r - .5)) * r, e * q) for r, h, e in ((.36, .55, .09), (.43, .32, .13), (.56, .12, .14), (.78, -.04, .11), (1.02, -.2, .07), (1.15, -.4, .04))]; roots.append(Limb(spline(K, 12), 7, 90 + i))
        t = Tree(rad, mid, roots, 16, .034, .12, 31 + v, [], .7)
        # Felled with axe and saw: two levels that meet at the hinge, where fibres tore out.
        def top(p):
            x = p[:, 0] * .8 + p[:, 2] * (.6 if v else -.5); lift = .07 * smooth(-.02, .02, x - .12) + .05 * p[:, 0] - .03 * p[:, 2]; tear = .11 * np.exp(-((x - .13) / .028) ** 2) * np.clip(ring(p[:, 2] * 14 + 40, p[:, 0] * 3 + 5, 97, 7) * 1.7 - .5, 0, 1); d = t.stem(p)[0]; return p[:, 1] - T - lift - tear - .02 * smooth(-.05, -.015, d) + .006 * noise3(p * 9, 2)
        S = lambda p: smax(t.S(p), top(p) * .8, .012)
        def cut(p, N): return (N[:, 1] > .35) * (t.stem(p)[0] < -.03) * (p[:, 1] > T - .12)
        carve('forest-' + w, S, (-1.25, -.42, -1.25), (1.25, .78, 1.25), .015, 1200, t.body, cut=cut, keep=lambda p: .12 + .6 * smooth(-.02, -.18, p[:, 1]), small=.7, wide=(.05, .12, .25)); pictures('forest-' + w, (0, .2, 0), 2.6)
    if w == 'fallen':
        L = 7.2; mid = lambda h: (.10 * np.sin(h * .7), .05 * np.sin(h * 1.1 + 1)); rad = lambda a, h: (.52 - .02 * h) * (1 + .06 * np.sin(2 * a + 1) + .05 * np.sin(5 * a + h * .3) + .04 * np.sin(3 * a - h * .8)); t = Tree(rad, mid, [Limb([(.35, 2.2, .1, .13), (.62, 2.5, .3, .09), (.72, 2.62, .36, .06)], 6, 3), Limb([(-.3, 4.6, .2, .11), (-.52, 4.95, .42, .06)], 6, 4)], 17, .045, .12, 41, [((.1, 3.4, .45), .16)], 1.)
        # Broken, not sawn: long splinters, and the heart has rotted out at the thick end.
        def S(p): d, a, h = t.stem(p); jag = .5 * ring(a / TAU * 13, 0 * h + 3, 13, 5) ** 2 + .16 * ring(a / TAU * 37, 0 * h + 9, 37, 6); e = np.maximum(jag * .9 - h, h - L + jag * 1.2); rot = np.maximum(d + .16 + .05 * noise3(p * 3), h - 1.7 - .5 * noise3(p * 2.2)); return smax(smax(t.S(p), e * .7, .03), -rot, .04)
        carve('forest-fallen', S, (-.95, -.05, -.95), (.95, L + .05, .95), .024, 3200, t.body, bare=lambda p: np.maximum(smooth(-.07, -.12, t.stem(p)[0]), ring(np.arctan2(p[:, 2], p[:, 0]) / TAU * 5, p[:, 1] * .5, 5, 61) > .8), open_ends=False, small=.9, wide=(.06, .15, .35)); pictures('forest-fallen', (0, 3.6, 0), 7.6)
if len(sys.argv) - sys.argv.index('--') > 6: save('forest-wood')   # all of them in one file
