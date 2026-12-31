"""The old cedar at the deck, two thousand years old: buttresses that run out into roots gripping the slope, burls, deep furrowed bark,
and the hollow with healed lips. Origin: middle of the stem at the height of the deck (1.6, 4.8, -17.75). The stem goes on in forest-nature-giant.js from 8.8 m."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forest_ground import *
fresh(); rnd = np.random.default_rng(12); CX, CY, CZ = 1.6, 4.8, -17.75; TOP = 9.0
sy = lambda x, z: float(soil(np.array([x + CX]), np.array([z + CZ]))[0]) - CY
mid = lambda h: (.35 * np.sin(h * .13), -.25 * np.sin(h * .11))
def rad(a, h): return (1.36 - .036 * h) * (1 + .06 * np.sin(3 * a + .7 + h * .15) + .045 * np.sin(5 * a + 2.1 - h * .1) + .03 * np.sin(8 * a + h * .2))
D = np.pi / 180; limbs = []; roots = []
#       angle, where the buttress begins, its girth, length of the root, wander
for a, h0, g, L, w in ((30, 3.1, .36, 3.1, .5), (-8, 2.4, .30, 2.4, -.4), (-46, 3.6, .38, 4.2, .4), (-82, 2.8, .32, 3.6, -.5), (-112, 3.9, .36, 4.4, .45), (-146, 3.0, .34, 4.0, -.35), (178, 3.4, .36, 4.4, .5), (147, 2.7, .37, 3.6, -.45), (120, 1.5, .24, 1.9, .3), (61, 1.7, .25, 1.6, -.3)):
    K = []; r0 = 1.36; pt = lambda r, h, q, s=0.: (np.cos(a * D + s) * r, max(h, sy(np.cos(a * D) * r, np.sin(a * D) * r) + q * .25), np.sin(a * D + s) * r, q)
    K += [pt(r0 - .36, h0 + .5, g * .55), pt(r0 - .25, h0 * .66, g * .85), pt(r0 - .07, h0 * .36, g), pt(r0 + .16, .32, g * 1.02), pt(r0 + .5, -.12, g * .9)]
    n = max(4, int(L / .42)); 
    for i in range(1, n + 1):
        t = i / n; r = r0 + .55 + L * t; s = w * np.sin(t * 2.6) * .8 + .09 * np.sin(t * 11 + a); q = g * .82 * (1 - t) ** .8 + .035; x, z = np.cos(a * D + s) * r, np.sin(a * D + s) * r
        K.append((x, sy(x, z) + q * (.42 - .9 * t ** 3) + .05 * np.sin(t * 9 + a), z, q))
    roots.append(Limb(spline(K, len(K) * 2), 13, int(a) + 400))
    if L > 3:   # a fork, thinner, to the other side
        i = 6; b = K[i]; s = -np.sign(w) * .55; F = [tuple(b[:3]) + (b[3] * .8,)]; l = L * .55; ba = np.arctan2(b[2], b[0]) + s; e = np.array(b[:3])
        for j in range(1, 6): t = j / 5; x, z = e[0] + np.cos(ba + .3 * np.sin(t * 4)) * l * t, e[2] + np.sin(ba + .3 * np.sin(t * 4)) * l * t; q = b[3] * .7 * (1 - t) + .03; F.append((x, sy(x, z) + q * (.4 - t), z, q))
        roots.append(Limb(spline(F, 11), 10, int(a) + 700))
# Collars of the great arms (forest-nature-giant.js) and two stubs of arms that broke off long ago.
for p in ([(.5, 7.2, .2, .55), (1.2, 7.75, .38, .6), (1.75, 8.1, .5, .52)], [(.25, 5.3, .7, .3), (.5, 5.65, 1.2, .27), (.75, 5.85, 1.8, .225)], [(-.4, 6.4, .7, .3), (-.8, 6.78, 1.3, .24), (-1.2, 6.98, 1.8, .2)]): limbs.append(Limb(p, 12, 90))
limbs += [Limb([(-.8, 4.3, .5, .3), (-1.35, 4.62, .85, .2), (-1.62, 4.85, .98, .13)], 9, 91), Limb([(.9, 4.9, -.8, .3), (1.35, 5.2, -1.2, .19), (1.6, 5.5, -1.35, .11)], 9, 92)]
burls = [(.0 + b * D, h, q) for b, h, q in ((24, 2.9, .52), (160, 3.6, .6), (122, 1.55, .34), (72, 4.2, .42), (-30, 4.4, .55), (-165, 2.1, .45), (40, 8.2, .75), (136, 5.7, .42), (-80, 3.3, .4))]
burls = [(np.array([np.cos(a) * (rad(a, h) - .42 * q) + mid(h)[0], h, np.sin(a) * (rad(a, h) - .42 * q) + mid(h)[1]], F4), q) for a, h, q in burls]
R = 1.33; lips = Limb(spline([(-.86, -.8, R - .3, .2), (-.70, .1, R - .13, .23), (-.60, .75, R - .10, .19), (-.52, 1.35, R - .08, .24), (-.30, 1.95, R - .10, .19), (.0, 2.36, R - .12, .22), (.30, 2.12, R - .10, .18), (.44, 1.5, R - .09, .23), (.60, .8, R - .10, .2), (.68, .1, R - .13, .25), (.88, -.8, R - .3, .2)], 34), 6, 5)
mouth = Limb(spline([(-.04, -.9, 1.35, .52), (.03, .1, 1.32, .47), (-.05, .8, 1.3, .40), (.03, 1.4, 1.26, .27), (-.06, 1.85, 1.24, .17), (-.02, 2.15, 1.2, .07)], 16)); room = Limb([(0, -.6, .28, .78), (.05, .7, .2, .66), (.02, 1.7, .22, .42), (.1, 2.7, .1, .2), (.12, 3.4, .05, .05)])
def boxed(L, p, m=.45):   # only points close to a limb are measured against it
    lo, hi = L.box(m); return np.nonzero(((p > lo) & (p < hi)).all(1))[0]
def stem(p): h = p[:, 1]; cx, cz = mid(h); x, z = p[:, 0] - cx, p[:, 2] - cz; a = np.arctan2(z, x); return (np.sqrt(x * x + z * z) - rad(a, h)) * .95, a, h
def base(p):
    d = stem(p)[0].astype(F4)
    for L, k in [(r, .34) for r in roots] + [(l, .16) for l in limbs]: i = boxed(L, p); d[i] = smin(d[i], L.at(p[i]), k)
    for c, q in burls:
        i = np.nonzero(np.abs(p - c).max(1) < q * 1.9)[0]; v = p[i] - c; l = np.sqrt(v[:, 0] ** 2 + (v[:, 1] * .82) ** 2 + v[:, 2] ** 2); d[i] = smin(d[i], l - q * (1 + .22 * noise3(v * (1.5 / q) + 9 + q * 31) + .13 * noise3(v * (3.4 / q) + 5) + .05 * noise3(v * (7 / q))), .26)
    return d
def hole(p): i = np.nonzero((p[:, 1] < 4) & (np.abs(p[:, 0]) < 1.6) & (p[:, 2] > -.9))[0]; o = np.full(len(p), 9., F4); o[i] = smin(mouth.at(p[i]), room.at(p[i]), .12); return o
def body(p):
    d = base(p); i = boxed(lips, p, .3); d[i] = smin(d[i], lips.at(p[i]) + .035 * noise3(p[i] * 3.1), .2); return smax(d, -hole(p), .09)
def lipness(p): o = np.zeros(len(p), F4); i = boxed(lips, p, .3); o[i] = 1 - smooth(-.06, .07, lips.at(p[i]) + .05 * noise3(p[i] * 4)); return o
def furrow(p):
    d0, a, h = stem(p); w = np.exp(-np.clip(d0, 0, 1) / .05); t = w * bark(a / TAU + .75 + h * .012, h, 40, 3); s = w
    for L in roots + limbs:
        i = boxed(L, p, .25); d, u, v = L.at(p[i], True); e = np.exp(-np.clip(d, 0, 1) / .05) * 1.0; t[i] += e * bark(u, v, L.n, L.seed, .9); s[i] += e
    return t / (s + 1e-6)
def S(p):
    d = body(p); i = np.nonzero(np.abs(d) < .19)[0]; q = p[i]; f = furrow(q); g = hole(q); b = np.zeros(len(q), F4)
    for c, r in burls: b = np.maximum(b, 1 - smooth(r * .9, r * 1.35, np.linalg.norm(q - c, axis=1)))
    k = (1 - lipness(q)) * (1 - .75 * b) * smooth(.0, .1, g); slope = (1 - .45 * smooth(.6, -.6, q[:, 1]))
    inside = 1 - smooth(.0, .06, g); d[i] += (.105 * f * k * slope + inside * .03 * bark(np.arctan2(q[:, 2], q[:, 0]) / TAU + .5, q[:, 1], 40, 77, .6)) * (1 - smooth(.11, .19, np.abs(d[i]))) - .008 * (1 - f) * noise3(q * 5, 3) * k
    return d
def bare(p): g = hole(p); return np.maximum(lipness(p) * .9, 1 - smooth(.0, .07, g))
def keep(p): return np.clip(.06 + .5 * smooth(3.2, 6, p[:, 1]) + .34 * smooth(6, 8, p[:, 1]) + .5 * smooth(.3, -1.0, p[:, 2]) * smooth(1.6, 3, p[:, 1]) + .45 * smooth(2.6, 4.2, np.hypot(p[:, 0], p[:, 2])) , 0, 1)
draft = 'draft' in sys.argv
carve('forest-giant', S, (-5.3, -1.0, -5.9), (5.2, TOP, 4.1), .036 if draft else .031, 33500, body, bare, keep=keep, wide=(.15, .4, .9), small=1.3)
if not draft: save('forest-giant')
look('bl-forest-look-giant', 'forest-giant', (0, 40, -45, 150), size=(560, 760), at=(0, 3.4, 0), wide=10.5); look('bl-forest-look-hollow', 'forest-giant', (0, 35, -38), size=(720, 720), at=(0, 1.5, 0), wide=4.2)
