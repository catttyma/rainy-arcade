"""Wood, bamboo, rush, leaves and charcoal of the tea house. Sizes and origins as in src/world/tea-house-rooms.js and things-shapes.js.
tea-weave.py wood|basket|flat|leaf"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tea_kit import *
which = sys.argv[-1]; S = (-1, 1); fresh(); done = []
def out(M, name, **k): done.append(M.save('tea-' + name, **{'rays': 16, 'reach': .05, 'dim': .7, 'low': .3, **k}))
C = lambda a, r, y: A(np.cos(a) * r, y, np.sin(a) * r)

if which == 'wood':
    # Turned stool: 0 seat, 1 legs, 2 wedge. The four legs go through the seat; stretchers in two heights, worn seat.
    def stool(name, top, thick, r, legs, rungs, rl, rr, seed):
        M = Model(); q = np.random.default_rng(seed); ph = q.uniform(0, 6, 3); wob = lambda a, y: 1 + .012 * np.sin(2 * a + ph[0]) + .007 * np.sin(5 * a + ph[1])
        M.lathe([(0, top - .0045), (r * .45, top - .0035), (r * .8, top - .0005), (r * .93, top), (r * .985, top - .0045), (r, top - thick * .35), (r * .985, top - thick * .72), (r * .93, top - thick), (r * .5, top - thick), (0, top - thick)], 0, n=30, ang=42, wob=wob)
        for n in range(4):
            a = n * TAU / 4 + .4; p0, p1 = C(a, legs[0], top - thick * .5), C(a, legs[1], 0); T = lambda t: p0 + (p1 - p0) * t
            M.tube([T(t) for t in (0, .1, .25, .5, .8, .985, 1)], [rl * k for k in (.8, .95, 1.12, 1.16, 1.0, .86, .74)], 1, n=8, ang=40)
            e = C(a, legs[0] * .985, top - .0022); M.lathe([(rl * .8, -.004), (rl * .8, .0012), (rl * .7, .0018), (0, .002)], 1, n=10, at=e); M.box(e + (0, .0021, 0), (.0035, .0012, rl * 1.5), 2, r=0, R=turn(np.degrees(-a), 0, 0))
            for h, off in rungs:
                b = a + TAU / 4; f = lambda a: C(a, legs[1] + (legs[0] - legs[1]) * h / top, h + (off if n % 2 else -off)); p, z = f(a), f(b); M.tube([p + (z - p) * t for t in (.02, .25, .5, .75, .98)], [rr * k for k in (.75, 1.05, 1.2, 1.05, .75)], 1, n=6)
        out(M, name, floor=0.)
    stool('stool', .43, .034, .152, (.1, .145), ((.15, .012), (.29, .008)), .0135, .0082, 1)
    stool('lowstool', .3, .036, .148, (.095, .13), ((.1, .008),), .0135, .008, 2)
    # Low bench of the tea table: a plank with its bark edge, two trestle boards with a foot cut out, wedged rail. 0 wood, 1 end grain and wedge.
    M = Model(); q = np.random.default_rng(3); L, W, H = .42, .28, .2825
    def edge(z, s): return s * (W / 2 - .008 + .009 * np.sin(z * 19 + s) + .005 * np.sin(z * 47 + 2 * s))
    nx, nz = 10, 16; prof = [(0, -1), (.004, -.35), (.0, 0)]
    def slab(u, v):   # round the section: top, edge, underside, edge
        z = (v - .5) * L; t = u * 4 % 4; k = t % 1; zz = z * (1 + 0)
        if t < 1: x = edge(z, -1) * (1 - k) + edge(z, 1) * k; e = min(k, 1 - k); return (x * (1 - 0), H - .0028 * np.sin(k * np.pi) + .0011 * np.sin(x * 60 + z * 9) - .009 * max(0, 1 - e / .06) ** 2, zz)
        if t < 2: return (edge(z, 1) + .006 * np.sin(k * np.pi), H - .009 - k * .026, zz)
        if t < 3: return (edge(z, 1) * (1 - k) + edge(z, -1) * k, H - .038, zz)
        return (edge(z, -1) - .006 * np.sin(k * np.pi), H - .035 + k * .026, zz)
    us = np.r_[np.linspace(0, .25, 9)[:-1], np.linspace(.25, .5, 4)[:-1], np.linspace(.5, .75, 3)[:-1], np.linspace(.75, 1, 4)[:-1]]; V = np.array([slab(u, v) for v in np.r_[0, .012, np.linspace(.04, .96, nz - 3), .988, 1] for u in us]); n = len(us); V[:n, 1] -= .002; V[-n:, 1] -= .002
    M.add(V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(nz) for i in range(n)] + [range(n), range(nz * n, nz * n + n)], 0, 40)
    for s in S:
        o = [(-.105, .246), (-.112, .1), (-.118, .012), (-.118, 0), (-.07, 0)] + [(np.cos(a) * -.062, .012 + np.sin(a) * .062) for a in np.linspace(0, np.pi, 9)] + [(.07, 0), (.118, 0), (.118, .012), (.112, .1), (.105, .246)]
        M.plate(o, .028, 0, r=.0035, k=2, c=(0, 0, s * .14), R=turn(0, s * 5, 0)); M.box((0, .122, s * .176), (.03, .046, .034), 0, r=.004); M.box((.0, .152, s * .181), (.017, .026, .012), 1, r=.003, R=turn(0, 0, 6))
        for x in (-.06, .06): M.box((x, .2826, s * .137), (.032, .003, .024), 1, r=.001)
    M.box((0, .122, 0), (.026, .042, .3), 0, r=.004); out(M, 'bench', floor=0.); row(done, .1); look('look-tea-wood', (0, 30), size=(1000, 560), at=(.48, .2, 0), wide=1.15)

# Woven baskets, their ears and bow apart (src/world/tea-carved.js puts them together): ribs and flat strips over and under, bound rim, twisted foot. 0 strip, 1 dark strip, 2 rim, 3 floor.
def basket(name, h, r0, r1, belly, ribs, rows, handles=None, wide=1., save=True):
    M = Model(); R = lambda t: r0 + (r1 - r0) * t ** .8 + belly * np.sin(t * np.pi); q = np.random.default_rng(int(h * 1000)); dy = h * .94 / rows
    for i in range(ribs):
        a = i / ribs * TAU; w = TAU / ribs * .2 * wide
        for e in (0,):
            f = lambda u, v: C(a + (u - .5) * 2 * w, R(v) + .0004 + .0026 * np.sin(v * rows * np.pi + (i % 2) * np.pi + .5 * np.pi) * (0 if rows > 10 else 1), .006 + v * (h - .012)); M.sheet(lambda u, v: f(1 - u, v), 1, min(8, rows), 0 if i % 3 else 1, two=True, ang=30)
    for j in range(rows):
        t = (j + .5) / rows; y = .008 + t * (h - .02); n = ribs * 2; F = lambda u, v: C(-u * TAU, R((y + (v - .5) * dy * .82) / h) + .0048 * np.cos(u * ribs * TAU / 2 + j * np.pi) * (1 if ribs % 2 == 0 else 1), y + (v - .5) * dy * .82 + .0015 * np.sin(u * 13 + j * 2))
        M.sheet(F, n, 1, 1 if q.random() < .25 else 0, two=True, wrap=True, ang=80)
    for y, k in ((h - .004, .0085), (h - .02, .006), (.009, .007)): M.tube([C(a, R(y / h) + (.0045 if y > .02 else .003), y + .0012 * np.sin(a * 6)) for a in np.arange(ribs * 2) / ribs / 2 * TAU], k, 2, n=5, closed=True)
    n = int(ribs * .8)
    for i in range(n): a = i / n * TAU; M.tube([C(a - .02, R(1) + .0135, h - .024), C(a, R(1) + .0155, h - .008), C(a + .012, R(1) + .004, h + .006), C(a + .02, R(1) - .008, h - .008)], .0028, 1, n=4)
    M.lathe([(0, .008), (r0, .008), (r0, .013), (0, .013)], 3, n=20)
    out(M, name, floor=0., reach=.06, dim=.6); M = Model()
    if handles == 'ears':
        for s in S: p = curve([(s * R(.9), h - .03, -.05), (s * (R(1) + .016), h + .02, -.04), (s * (R(1) + .02), h + .042, 0), (s * (R(1) + .016), h + .02, .04), (s * R(.9), h - .03, .05)], 4); [M.tube(p + (np.stack([0 * p[:, 0], np.cos(np.linspace(0, 9, len(p)) + b) * .0035, np.sin(np.linspace(0, 9, len(p)) + b) * .0035], 1)), .0042, 2, n=5) for b in (0, np.pi)]
    if handles: out(M, name + '-ears'); p = np.array([(np.cos(a) * R(1), h + np.sin(a) * R(1) * 1.1, 0) for a in np.linspace(-.12, np.pi + .12, 24)]); out((lambda M: ([M.tube(p + np.stack([0 * p[:, 0], np.cos(np.linspace(0, 20, 24) + b) * .003, np.sin(np.linspace(0, 20, 24) + b) * .004], 1), .0045, 2, n=5) for b in (0, np.pi)], M)[1])(Model()), name + '-bow')
if which == 'basket':
    basket('coalbasket', .36, .185, .24, .01, 18, 10, None); basket('flatbasket', .2, .15, .21, .006, 18, 7, 'ears')
    row(done, .12); look('look-tea-basket', (0, 25), size=(1300, 520), at=(1., .15, 0), wide=2.3)

if which == 'flat':
    # Round tray of split bamboo, radius 1 = q (.46 m): strips over and under, two hoops, ties. 0, 1 strips, 2 hoop.
    q = .46; M = Model(); n = 14; w = 2 * q / n
    for ax in (0, 1):
        for i in range(n):
            c = (i + .5) * w - q; L = np.sqrt(max(0, q * q - (abs(c) + w * .4) ** 2)) - .003
            if L < .03: continue
            m = max(4, int(round(L * 2 / w))); 
            def f(u, v, c=c, L=L, i=i, ax=ax):
                x = (v - .5) * 2 * L; h = .0125 + .0024 * np.cos(np.pi * (x + q) / w - np.pi / 2 + (i + ax) * np.pi) + .02 * (x * x + c * c) ** 4 / q ** 8; o = c + (u - .5) * w * .84; return (x, h, o) if ax else (o, h, x)
            g = f if not ax else (lambda u, v, f=f: f(1 - u, v)); M.sheet(lambda u, v, g=g: g(1 - u, v), 1, m, (i * 3 + ax) % 4 // 3, ang=50, two=False)
    M.lathe([(q * .985, .008), (q * .985, .046), (q + .004, .049), (q + .009, .047), (q + .009, .008), (q + .003, .005)], 2, n=36, closed=True, ang=40); M.lathe([(q * .972, .02), (q * .972, .04), (q * .985, .043), (q * .987, .02)], 1, n=36, closed=True, ang=40)
    for i in range(18): a = i / 18 * TAU; M.tube([C(a, q * .966, .02), C(a, q * .966, .042), C(a + .006, q * .99, .0515), C(a + .012, q + .012, .044), C(a + .012, q + .012, .01)], .003, 1, n=4)
    M.lathe([(0, .0065), (q * .985, .0065)], 1, n=30); out(M, 'sieve', reach=.03, dim=.6)
    # Rush cushion: a rope of rush, plaited in a spiral. 0, 1 rush.
    M = Model(); R0 = .208
    def f(u, v):
        a = u * TAU; e = v * np.pi; r = R0 * min(1, np.sin(e) ** .42) if 0 < v < 1 else 0; y = .032 - .032 * np.cos(e) ** 3; s = r / .017 + u; bump = abs(np.sin(s * np.pi)) ** .7; pl = .5 + .5 * np.sin(a * (10 + 5 * int(s)) + int(s) * 2); return (np.cos(a) * r, y + (.0036 * bump * (.55 + .45 * pl) - .002) * (1 if v > .5 else 0), np.sin(a) * r)
    vs = np.r_[0, .16, .42, .5, 1 - np.arcsin((np.linspace(1, .02, 32)) ** (1 / .42)) / np.pi]; vs[-1] = 1
    M.sheet(lambda u, v: f(1 - u, np.interp(v, np.linspace(0, 1, len(vs)), vs)), 46, len(vs) - 1, 0, wrap=True, ang=80); out(M, 'cushion', reach=.02, dim=.5)
    # Cotton cushion: seams pull it in, a knot in the middle, piping. 0 cloth, 1 piping.
    M = Model(); rnd = np.random.default_rng(5); ph = rnd.uniform(0, 6, 5)
    def f(u, v):
        a = u * TAU; lobe = np.cos(a * 8 + ph[0] * 0); r = .23 * np.sin(min(1, v * 1.0) * np.pi) ** .5 if 0 < v < 1 else 0; up = v > .5; k = r / .23; h = .036 * np.sqrt(max(0, 1 - k ** 5)) * (1 - .62 * np.exp(-(k / .16) ** 2)) * (1 - .1 * (1 - lobe) * k * (1 - k) * 4) + .0022 * np.sin(a * 23 + ph[1]) * np.exp(-((k - .3) / .2) ** 2) + .0025 * np.sin(a * 41 + ph[2]) * np.exp(-((k - .93) / .08) ** 2)
        r *= 1 + .01 * lobe * k; return (np.cos(a) * r, .034 + (h if up else -h * .9), np.sin(a) * r)
    vs = np.r_[0, .1, .25, .38, .46, .5, .52, .545, .575, .61, .65, .7, .75, .8, .85, .9, .94, .97, .99, 1]; M.sheet(lambda u, v: f(1 - u, np.interp(v, np.linspace(0, 1, len(vs)), vs)), 48, len(vs) - 1, 0, wrap=True, ang=80)
    M.tube([C(a, .2315 * (1 + .01 * np.cos(a * 8)), .034) for a in np.arange(48) / 48 * TAU], .0038, 1, n=5, closed=True); M.lathe([(.011, .044), (.009, .0505), (0, .052)], 1, n=10); out(M, 'pad', reach=.03, dim=.55); row(done, .1); look('look-tea-flat', (0, 30), size=(1200, 420), at=(.95, .03, 0), wide=2.1)

if which == 'leaf':   # tea withering on the tray: 0..2 leaf colours. Charcoal: 3 sticks, 0 bark, 1 broken end.
    M = Model(); q = np.random.default_rng(9); R0 = .385; hill = lambda r, a: .017 + .026 * (1 - min(1, r / R0 / (1 + .08 * np.sin(a * 3 + 1))) ** 2) ** .8
    M.sheet(lambda u, v: C(-u * np.pi, R0 * v * (1 + .06 * np.sin(u * TAU * 2)), hill(R0 * v, 0) - .004 + .0035 * np.sin(u * TAU * 7 + v * 23) * v), 14, 5, 0)
    for i in range(200):
        a = q.uniform(0, np.pi); r = np.sqrt(q.random()) * R0 * 1.08; p = C(a, r, hill(r, a) + q.uniform(-.002, .009)); t = q.uniform(0, TAU); L = q.uniform(.026, .05); w = L * q.uniform(.12, .2); d = A(np.cos(t), q.uniform(-.25, .35), np.sin(t)); s = A(-np.sin(t), q.uniform(-.5, .5), np.cos(t)); cu = q.uniform(-.35, .5); tw = q.uniform(-.9, .9); V = []
        for j, k in enumerate((0, .33, .7, 1)):
            c = p + d * (k - .5) * L + A(0, cu * L * (k - .5) ** 2, 0); e = w * (.25, 1, .85, .06)[j]; sd = s * np.cos(tw * (k - .5)) + A(0, 1, 0) * np.sin(tw * (k - .5)); V += [c - sd * e, c + sd * e]
        M.add(V, [(0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 7, 6)], int(q.integers(0, 3)), 80, var=int(q.uniform(85, 165)), fix=False)
    out(M, 'leaves', reach=.02, dim=.6, low=.4)
    for k in range(3):
        M = Model(); q = np.random.default_rng(20 + k); ph = q.uniform(0, 6, 4); n = 8; m = 5; V = []; F = []
        for i in range(m):
            s = i / (m - 1); c = A((s - .5) * 2, .14 * np.sin(s * 3 + ph[0]), .12 * np.sin(s * 4 + ph[1])); crack = 1 - .16 * (i % 2)
            for j in range(n): a = j / n * TAU; r = (1 + .16 * np.sin(2 * a + ph[2]) + .1 * np.sin(5 * a + ph[3]) + q.uniform(-.09, .09)) * crack * (1 if 0 < i < m - 1 else .93); V.append(c + A(q.uniform(-.05, .05) if i in (0, m - 1) else 0, np.cos(a) * r, np.sin(a) * r))
        F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)]; M.add(V, F, 0, 25)
        for i in (0, m - 1): r = V[i * n:i * n + n]; c = np.mean(r, 0) - (.04 * (1 if i else -1), 0, 0); M.add(r + [c], [(j, (j + 1) % n, n) for j in range(n)], 1, 20)
        out(M, f'coal{k}', reach=.4, dim=.4)
    row(done, .2); look('look-tea-leaf', (0, 30), size=(1000, 460), at=(3.9, 0, 0), wide=8.5)
