"""Stone of the halt: boulder0..4 (radius 1, sunk a little below y 0), bits0..2 (the same, few triangles, for small and distant ones), chip0..2 (ballast, radius 1), face0..2 (the rock face behind the trail,
in place: x as in the walk, y 2.0 up to the ledge of forest-terrain-hill.js, front near z -9.5)."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forest_kit import *
fresh()
for w in sys.argv[sys.argv.index('--') + 1:]:
    v = int(w[-1]); g = np.random.default_rng(300 + v * 7 + len(w))
    if w[:4] in ('boul', 'bits', 'chip'):
        big = w[0] == 'b'; r = np.array([1, .74 + .1 * (v % 3), .84 + .06 * (v % 2)]) * .96; N = unit3(g.normal(size=(9 if big else 7, 3)) * (1, .8, 1)); O = g.uniform(.52, .86, len(N)); O[N[:, 1] > .6] *= .85; J = unit3(np.array([[.25, 1, .15], [.9, .2, .5]]) + g.normal(size=(2, 3)) * .15); jo = g.uniform(-.25, .3, 2)
        def S(p):
            q = p / r; d = (np.linalg.norm(q, axis=1) - 1) * r.min() + .16 * noise3(p * 1.3 + v * 3, v) + .05 * noise3(p * 3.1, v + 4)
            for n, o in zip(N, O): d = smax(d, p @ n.astype(F4) - o - .05 * noise3(p * 2.1 + o * 9, 8), .10 if big else .06)   # broken along joints, then worn round
            if big:
                for n, o in zip(J, jo): e = np.abs(p @ n.astype(F4) - o + .06 * noise3(p * 1.7, 6)); d = d + .05 * np.exp(-(e / .035) ** 2) * smooth(-.2, .3, noise3(p * 1.1 + o * 20, 5) + .1)
                d = d + .018 * noise3(p * 7, 3) + .012 * np.sin((p @ J[0].astype(F4) + .05 * noise3(p * 2, 2)) * 34) * smooth(.0, .5, noise3(p * .9, 9))
            return d.astype(F4)
        carve('forest-' + w, S, (-1.35,) * 3, (1.35,) * 3, .032 if big else .08, 540 if w[:2] == 'bo' else 170 if big else 24, open_ends=False, floor=-.62 if big else None, small=2., stone=True, wide=(.15, .4))
        if big: look('bl-forest-look-' + w, 'forest-' + w, (20, 140), size=(560, 460), at=(0, 0, 0), wide=2.6)
    else:
        x0, x1 = ((-17.1, -2.7), (-3.3, 5.86), (7.54, 16.6))[v]; ledge = lambda x: 3.45 + jnoise(x * .4, 7.7 + 0 * x, 6) * .35 + smooth(-3, -6, x) * .7
        jn = lambda x, y, s: (ring(x + 100, y + 50, 4096, s) * 2 - 1)
        # Great blocks of one bedrock: the same joints run through all of them, dipping to the right; each has weathered in its own way.
        base = unit3(np.array([[.18, 1, .22], [-.20, .10, 1], [.95, -.25, .30], [-.80, .30, .55], [.45, .55, .75], [-.35, -.75, .55]], float)); blocks = []; x = x0 - .3
        while x < x1 + .5:
            wd = g.uniform(.8, 1.5); y = 1.95 + g.uniform(-.3, .1)
            while y < 4.9:
                h = g.uniform(.65, 1.25); R = max(wd, h) * .74; N = unit3(base + g.normal(size=base.shape) * .13); N = np.r_[N, -N[[0, 2]]]; o = np.array([h * .5, .30, wd * .52, wd * .5, .42 * h + .1, .5 * h, h * .5, wd * .52]) * g.uniform(.86, 1.12, 8)
                blocks.append((np.array([x + wd / 2 + g.uniform(-.12, .12), y + h / 2, -9.86 + g.uniform(-.10, .16) - .08 * (y - 2)], F4), R + .25, N.astype(F4), o)); y += h * .93
            x += wd * .93
        def S(p):
            x, y, z = p[:, 0], p[:, 1], p[:, 2]; d = (z + 9.76 + .08 * (y - 2.2) - .12 * jn(x * .8, y * .9, 1)).astype(F4); q = p + np.stack([noise3(p * 1.4, 1), noise3(p * 1.4 + 9, 2), noise3(p * 1.4 + 5, 3)], 1) * .09
            for c, R, N, O in blocks:
                i = np.nonzero(np.abs(p - c).max(1) < R)[0]
                if not len(i): continue
                r = q[i] - c; e = np.full(len(i), -9., F4)
                for n, o in zip(N, O): e = smax(e, r @ n - o, .07)
                d[i] = smin(d[i], e, .035)
            d = d + .022 * noise3(p * 4.3, 5) + .010 * noise3(p * 10, 6) + .010 * np.sin((p @ base[0].astype(F4) + .06 * noise3(p * 1.7, 2)) * 46) * smooth(-.1, .5, noise3(p * .8, 9))
            d = smin(d, (z + 9.75 + .035 * noise3(p * 2.3, 4)).astype(F4), .07) # the earth stands up at -9.86: never let it through
            top = ledge(x) + .12 + .07 * jn(x * 1.1, z * 1.3, 8) + .03 * jn(x * 3, z * 3, 9); d = smax(d, y - top - .12 * smooth(-9.8, -10.3, z), .15); return (smax(smax(d, x0 + .12 - x + .08 * jn(y * 2, z * 2, 7), .12), x - x1 + .12 + .08 * jn(y * 2, z * 2, 6), .12) * .85).astype(F4)
        carve('forest-' + w, S, (x0 - .1, 2.0, -10.35), (x1 + .1, 4.95, -8.9), .04, int((x1 - x0) * 380), keep=lambda p: .1 + .8 * smooth(-9.75, -10.0, p[:, 2]), small=1.6, stone=True, wide=(.12, .3), caps=(1, 2)); look('bl-forest-look-' + w, 'forest-' + w, (180, 150), size=(1200, 420), at=((x0 + x1) / 2, 3.1, -9.6), wide=x1 - x0)
if len(sys.argv) - sys.argv.index('--') > 6: save('forest-rock')   # all of them in one file
