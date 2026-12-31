"""Everything of iron, clay and china on the tables and shelves. Origins and spout tips as in src/world/tea-props-tea.js. Paint numbers per model
stand behind each save. tea-ware.py table|jars|big"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tea_kit import *
which = sys.argv[-1]; S = (-1, 1); fresh(); done = []
def out(M, name, **k): done.append(M.save('tea-' + name, **{'rays': 20, 'reach': .03, 'dim': .75, 'low': .25, **k}))
# A spout or limb that is part of the wall: a lathe body joined with it in the field, then thinned.
def spout(M, pts, m, n=12, mouth=None, inner=None):
    P = curve(pts, 4); V = []; F = []; L = len(P)
    ring = lambda p, t, r, nn: [p + (np.cross((0, 0, 1), t) * np.cos(a) + A(0, 0, 1) * np.sin(a)) * r for a in np.arange(nn) / nn * TAU]
    for i in range(L):
        t = unit(P[min(L - 1, i + 1)][:3] - P[max(0, i - 1)][:3])
        if i == L - 1 and mouth is not None: t = unit(A(*mouth))
        V += ring(P[i][:3], t, P[i][3], n)
    t = unit(P[-1][:3] - P[-2][:3]) if mouth is None else unit(A(*mouth)); V += ring(P[-1][:3] - t * .0004, t, P[-1][3] * .72, n); V += ring(P[-1][:3] - unit(P[-1][:3] - P[-3][:3]) * .012, t, P[-1][3] * .55, n); L += 2
    F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(L - 1) for j in range(n)] + [range((L - 1) * n, L * n)]; M.add(V, F, m, 55, fix=True)

if which == 'table':
    # Cast iron kettle: 0 iron, 1 rattan. Rows of cast grains round the belly, a lid with a pine-cone knob, a forged bow handle.
    M = Model(); body = [(0, 0), (.062, 0), (.07, .003), (.082, .013), (.091, .031), (.0945, .05), (.092, .068), (.083, .084), (.068, .095), (.058, .099), (.0575, .104), (.054, .105), (.0535, .1), (.05, .099)]
    M.lathe(body, 0, n=40, ang=34); rb = lambda y: np.interp(y, [b[1] for b in body[2:9]], [b[0] for b in body[2:9]])
    for j in range(4):
        y = .046 + j * .0115; k = 28
        for i in range(k):
            a = (i + .5 * (j % 2)) / k * TAU
            if abs(np.angle(np.exp(1j * a))) < .2 and y < .075: continue
            q = rb(y); dy = (rb(y + .002) - rb(y - .002)) / .004; n = unit(A(np.cos(a), -dy, np.sin(a))); M.lathe([(.0036, -.0006), (.0026, .0016), (0, .0024)], 0, n=5, at=A(np.cos(a) * q, y, np.sin(a) * q), R=np.stack([unit(np.cross(n, (0, 1, 0))), n, np.cross(unit(np.cross(n, (0, 1, 0))), n)], 1), ang=180)
    M.lathe([(.0945, .0305 + .004), (.0957, .036), (.0945, .0375)], 0, n=40); M.lathe([(.0585, .1035), (.056, .1055), (.05, .1072), (.03, .1108), (.0135, .1125), (.0085, .1135), (.0065, .116), (.009, .1185), (.0125, .122), (.0128, .1262), (.0095, .1302), (.004, .1325), (0, .133)], 0, n=32, ang=40)
    for i in range(9): a = i / 9 * TAU; M.tube([(np.cos(a) * r, y, np.sin(a) * r) for r, y in ((.0095, .1187), (.0134, .1225), (.0132, .1268), (.0085, .131))], .0013, 0, n=5)
    spout(M, [(.072, .04, 0, .0215), (.094, .05, 0, .0165), (.11, .066, 0, .0118), (.1235, .087, 0, .0085), (.139, .1, 0, .0078)], 0, 14, mouth=(.55, 1, 0))
    for s in S:
        M.plate(fillet([(-.014, -.012), (.014, -.012), (.0115, .009), (.0, .0165), (-.0115, .009)], .005, 3), .0065, 0, r=.0016, c=(s * .063, .103, 0), R=turn(90, 0, 0)); M.tube([(s * (.0635 + .0075 * np.cos(a)), .1115 + .0075 * np.sin(a), .0035 * np.sin(a)) for a in np.arange(10) / 10 * TAU], .0019, 0, n=5, closed=True)
    bow = curve([(-.0632, .111, 0), (-.0745, .124, 0), (-.0775, .152, 0), (-.065, .184, 0), (-.036, .207, 0), (0, .214, 0), (.036, .207, 0), (.065, .184, 0), (.0775, .152, 0), (.0745, .124, 0), (.0632, .111, 0)], 3)
    M.tube(bow, .0043, 0, n=8, flat=1.35); g = curve([(-.047, .2005, 0), (-.024, .211, 0), (0, .2143, 0), (.024, .211, 0), (.047, .2005, 0)], 5); M.tube(g, lambda t: .0074 * (1 - .06 * (1 + np.cos(t * TAU * 9))), 1, n=8)
    out(M, 'kettle', floor=None)
    # Zisha pot: 0 clay. Lid apart, its origin on the mouth.
    M = Model(); M.lathe([(0, .0015), (.0185, .0015), (.0195, 0), (.0225, 0), (.0232, .002), (.0238, .004), (.029, .0072), (.035, .0145), (.0378, .0235), (.0368, .0325), (.0315, .0405), (.0258, .0448), (.0243, .0462), (.0243, .0482), (.0236, .0488), (.0212, .0486), (.0207, .047), (.0235, .0435), (.034, .024), (0, .008)], 0, n=32, ang=36)
    M.lathe([(.0377, .0262), (.0385, .0272), (.0377, .0282)], 0, closed=True, n=32)
    spout(M, [(.03, .0165, 0, .0098), (.0415, .0225, 0, .0074), (.0515, .0335, 0, .0053), (.058, .0415, 0, .0045), (.0645, .0465, 0, .0041)], 0, 12, mouth=(.6, 1, 0))
    h = curve([(-.0285, .042, 0), (-.042, .0465, 0), (-.0545, .0425, 0), (-.0595, .031, 0), (-.0555, .0185, 0), (-.0455, .0105, 0), (-.0335, .0125, 0)], 4); M.tube(h, lambda t: .0044 - .0016 * np.sin(t * np.pi), 0, n=9, flat=.8); out(M, 'pot')
    M = Model(); M.lathe([(0, .0172), (.0032, .0171), (.0056, .0152), (.006, .0128), (.0044, .0098), (.0034, .0086), (.0056, .0077), (.0125, .0066), (.0195, .0038), (.0236, .0008), (.0238, -.0002), (.0225, -.0006), (0, -.0006)][::-1], 0, n=28, ang=40); out(M, 'potlid')
    # Cups: 0 glaze, 1 bare foot, 2 painted ring.
    M = Model(); M.lathe([(0, .0012), (.0112, .0012), (.0118, 0), (.0132, 0), (.0134, .0032)], 1, n=20); M.lathe([(.0134, .003), (.0165, .0055), (.0225, .0118), (.0272, .0212), (.0296, .0298), (.0304, .0318), (.0301, .0326), (.0292, .0322), (.0262, .0215), (.0208, .0125), (.012, .0076), (0, .0068)], 0, n=24, ang=50); M.lathe([(.02765, .0222), (.0286, .025), (.02845, .0253), (.0274, .0226)], 2, closed=True, n=24); out(M, 'cup', dim=.6)
    M = Model(); M.lathe([(0, .0012), (.0112, .0012), (.0118, 0), (.013, 0), (.0132, .003)], 1, n=24); M.lathe([(.0132, .0028), (.0141, .006), (.0143, .03), (.0148, .05), (.0159, .0562), (.0154, .0566), (.0139, .055), (.0129, .03), (.0124, .006), (0, .0045)], 0, n=24, ang=50); M.lathe([(.01465, .044), (.01505, .0462), (.0147, .0464)], 2, closed=True, n=24); out(M, 'tallcup', dim=.6)
    # Caddy: 0 glaze, 1 clay foot, 2 wooden lid, 3 cord round the neck.
    M = Model(); M.lathe([(0, .001), (.034, .001), (.0355, 0), (.038, 0), (.0385, .004)], 1, n=28); M.lathe([(.0385, .0035), (.0415, .0065), (.043, .012), (.0435, .04), (.0432, .068), (.0412, .079), (.0355, .0872), (.0322, .0895), (.0318, .0935), (.03, .094), (0, .092)], 0, n=28, ang=40)
    M.lathe([(.0315, .092), (.0352, .0925), (.0358, .095), (.0352, .1135), (.033, .1165), (.0225, .1185), (.0092, .1192), (.0075, .1215), (.0095, .1255), (.0095, .1285), (.0065, .1305), (0, .131)], 2, n=26, ang=36); M.tube([(np.cos(a) * .0334, .0905 + .0004 * np.sin(a * 2), np.sin(a) * .0334) for a in np.arange(26) / 26 * TAU], .0013, 3, n=6, closed=True); out(M, 'caddy')
    # Clay stove: 0 clay, 1 burnt rim. A draught hole faces the front, three horns carry the kettle.
    M = Model(); M.lathe([(0, 0), (.074, 0), (.079, .004), (.081, .014), (.0785, .02), (.085, .034), (.099, .072), (.1085, .12), (.1135, .17), (.1155, .208), (.121, .2125), (.1225, .22), (.121, .228), (.1175, .231), (.1185, .245), (.1165, .2515), (.109, .2525), (.1035, .248), (.1005, .2), (.094, .172), (0, .162)], 0, n=30, ang=38)
    for i in range(3): a = i * TAU / 3 + .5; R = turn(-np.degrees(a), 0, 0); M.plate(fillet([(-.017, -.02), (.012, -.02), (.009, .01), (-.004, .0245), (-.015, .02)], .005, 3), .03, 1, r=.005, k=2, c=(np.cos(a) * .1, .2525, np.sin(a) * .102), R=R)
    out(M, 'stove', reach=.06)
    # Teapot of the small table, handle over the lid: 0 glaze, 1 bamboo, 2 bare foot.
    M = Model(); M.lathe([(0, .001), (.038, .001), (.04, 0), (.045, 0), (.046, .004)], 2, n=30); M.lathe([(.046, .0035), (.052, .007), (.063, .018), (.0685, .034), (.069, .046), (.063, .06), (.05, .0705), (.039, .0745), (.0375, .0775), (.041, .0782), (.0385, .081), (.022, .0868), (.0095, .0888), (.0065, .0915), (.0082, .0955), (.0082, .0985), (.0055, .101), (0, .1015)], 0, n=30, ang=36)
    spout(M, [(.055, .026, 0, .0165), (.078, .036, 0, .012), (.092, .053, 0, .0085), (.1, .068, 0, .0072), (.107, .078, 0, .0066)], 0, 12, mouth=(.6, 1, 0))
    for s in S: M.tube([(s * .047 + .0085 * np.cos(a) * s, .073 + .0085 * np.sin(a), 0) for a in np.linspace(-.4, np.pi + .4, 9)], .0032, 0, n=7)
    M.tube(curve([(-.049, .079, 0), (-.057, .098, 0), (-.05, .135, 0), (-.022, .158, 0), (.022, .158, 0), (.05, .135, 0), (.057, .098, 0), (.049, .079, 0)], 4), lambda t: .0042 + .0011 * np.exp(-(((t * 7) % 1 - .5) / .1) ** 2), 1, n=8); out(M, 'sidepot'); row(done, .03); look('look-tea-table', (0, 35), size=(1500, 420), at=(.42, .11, 0), wide=1.15)

if which == 'jars':   # radius 1 at the belly, about 1.9 high. 0 glaze, 1 bare clay, 2 cover, 3 cord
    def jar(name, prof, foot, seed, cover, runs=.09):
        M = Model(); q = np.random.default_rng(seed); p = curve(prof, 3); p = [(max(0, a), b) for a, b in p]; M.lathe([(0, .02), (foot * .86, .02), (foot * .9, 0), (foot, 0)] + [(a, b) for a, b in p if b < .4][::2], 1, n=16, ang=36)
        ph = q.uniform(0, 6, 5); edge = lambda a: .2 + runs * (.5 * np.sin(a * 2 + ph[0]) + .35 * np.sin(a * 5 + ph[1]) + .5 * max(0, np.sin(a * 3 + ph[2])) ** 3 * -1)
        ys = np.array([b for _, b in p]); xs = np.array([a for a, _ in p]); top = ys[-1]; V = []; n = 26; rows = 15
        def g(u, v):
            a = -u * TAU; e = edge(a); y = e + (top - e) * v; d = .028 * min(1, v * 16 + .1) * (1 + .6 * np.exp(-((v - .03) / .03) ** 2)); r = np.interp(y, ys, xs) + d; return (np.cos(a) * r, y, np.sin(a) * r)
        vs = [0, .012, .04, .14, .3, .47, .64, .8, .92, 1]; M.sheet(lambda u, v: g(u, np.interp(v, np.linspace(0, 1, 10), vs)), 19, 9, 0, wrap=True, ang=60)
        cover(M, xs[-1] + .028, top, q); out(M, name, reach=.35, dim=.6, floor=0., low=.35)
    def cloth(M, r, y, q):   # cotton over a stopper, tied; the hem flares in folds
        ph = q.uniform(0, 6, 3); n = 22; prof = [(.02, .2), (.45, .195), (.86, .165), (1.02, .1), (1.07, .02), (1.06, -.05), (1.0, -.085), (1.16, -.14), (1.3, -.25), (1.36, -.34)]
        def f(u, v):
            a = u * TAU; i = v * 9; R0 = np.interp(i, range(10), [k[0] for k in prof]); h = np.interp(i, range(10), [k[1] for k in prof]); k = max(0, i - 6) / 3; fo = np.sin(a * 14 + ph[0]) + .5 * np.sin(a * 9 + ph[1]); return (np.cos(a) * r * (R0 + .055 * k * fo), y + h * r * 1. - .05 * k * r * np.sin(a * 5 + ph[2]) - .012 * r * (i in (5, 6)) * fo, np.sin(a) * r * (R0 + .055 * k * fo))
        M.sheet(f, n, 9, 2, wrap=True, ang=70)
        for d in (0,): M.tube([(np.cos(a) * r * 1.045, y - .083 * r - d * r + .015 * r * np.sin(a * 2), np.sin(a) * r * 1.035) for a in np.arange(18) / 18 * TAU], .045 * r, 3, n=4, closed=True)
        for s in S: M.tube(curve([(r * 1.05, y - .1 * r, 0), (r * 1.2, y - .1 * r, s * .1 * r), (r * 1.36, y - .32 * r, s * .16 * r), (r * 1.34, y - .52 * r, s * .13 * r)], 2), .034 * r, 3, n=4)
    def wood(M, r, y, q): M.lathe([(r * .9, y - .01), (r * 1.12, y), (r * 1.14, y + .03), (r * 1.12, y + .13), (r * 1.06, y + .16), (r * .4, y + .185), (r * .2, y + .19), (r * .17, y + .22), (r * .24, y + .27), (r * .23, y + .32), (r * .13, y + .35), (0, y + .355)], 2, n=18, ang=36)
    def lidded(M, r, y, q): M.lathe([(r * .9, y - .01), (r * 1.18, y - .005), (r * 1.2, y + .03), (r * 1.1, y + .09), (r * .8, y + .17), (r * .4, y + .215), (r * .19, y + .23), (r * .15, y + .265), (r * .21, y + .3), (r * .18, y + .35), (0, y + .37)], 0, n=20, ang=40)
    jar('jar0', [(.66, 0), (.74, .1), (.88, .35), (.98, .72), (.99, 1.02), (.87, 1.35), (.66, 1.53), (.58, 1.6), (.6, 1.68)], .66, 1, cloth)
    jar('jar1', [(.58, 0), (.62, .15), (.76, .5), (.92, .9), (1.0, 1.18), (.93, 1.42), (.72, 1.58), (.6, 1.63), (.6, 1.7)], .58, 2, wood)
    jar('jar2', [(.7, 0), (.86, .12), (.98, .4), (1.0, .75), (.93, 1.1), (.76, 1.4), (.62, 1.52), (.6, 1.6), (.64, 1.66)], .7, 3, cloth, .13)
    jar('jar3', [(.62, 0), (.72, .16), (.9, .42), (.99, .78), (.97, 1.08), (.83, 1.36), (.64, 1.5), (.58, 1.57), (.58, 1.63)], .62, 4, lidded, .06)
    row(done, .2); look('look-tea-jars', (0, 25), size=(1500, 460), at=(4.2, .9, 0), wide=9.6)

if which == 'big':   # flower pots and the umbrella crock, metres: 0 glaze or clay, 1 rim, 2 earth
    def pot(name, prof, ribs, seed):
        M = Model(); q = np.random.default_rng(seed); ph = q.uniform(0, 6, 3); wob = lambda a, y: 1 + .012 * np.sin(2 * a + ph[0]) + .006 * np.sin(3 * a + ph[1] + y * 9); n = 26
        M.lathe(prof, 0, n=n, ang=34, wob=wob); r1 = prof[-1][0]; y1 = prof[-1][1]
        if ribs == 'drag':   # combed waves under the rim
            for d in (.006,): M.tube([(np.cos(a) * (.1545 + d * .35), .228 + d + .007 * np.sin(a * 9), np.sin(a) * (.1545 + d * .35)) for a in np.arange(40) / 40 * TAU], .0034, 1, n=4, closed=True)
        if ribs == 'petal':
            for i in range(12): a = i / 12 * TAU; M.feather(A(np.cos(a) * .113, .03, np.sin(a) * .113), A(np.cos(a) * .22, 1, np.sin(a) * .22), A(np.cos(a), -.2, np.sin(a)), .105, .056, 1, nv=5, arch=.1, tip=.5, base=.75)
        e = np.random.default_rng(seed + 5).normal(size=(9, 28)) * .0028
        M.sheet(lambda u, v: (np.cos(u * TAU) * r1 * .96 * v, y1 + .012 * (1 - v * v) + e[int(v * 8), int(u * 28) % 28] * (v > 0), np.sin(u * TAU) * r1 * .96 * v), 24, 3, 2, wrap=True); out(M, name, reach=.08, floor=0.)
    pot('planter0', [(0, .004), (.104, .004), (.108, 0), (.12, 0), (.1225, .006), (.1235, .02), (.134, .1), (.146, .18), (.153, .222), (.158, .25), (.169, .258), (.1765, .268), (.178, .282), (.173, .294), (.163, .298), (.1535, .293), (.151, .28), (.15, .268)], 'drag', 1)
    pot('planter1', [(0, .004), (.092, .004), (.096, 0), (.112, 0), (.114, .008), (.107, .018), (.118, .034), (.138, .08), (.152, .14), (.1575, .2), (.154, .246), (.158, .262), (.17, .27), (.1765, .28), (.175, .292), (.165, .298), (.154, .294), (.15, .28), (.149, .27)], 'petal', 2)
    M = Model(); M.lathe([(0, .012), (.09, .012), (.093, 0), (.104, 0), (.108, .012), (.124, .08), (.1345, .18), (.137, .28), (.13, .36), (.121, .402), (.123, .414), (.14, .424), (.149, .436), (.1475, .45), (.137, .455), (.126, .447), (.115, .42), (.12, .3), (.11, .1), (0, .09)], 0, n=30, ang=36)
    for y, r in ((.342, .1335), (.356, .1312), (.098, .1275)): M.tube([(np.cos(a) * r, y, np.sin(a) * r) for a in np.arange(30) / 30 * TAU], .0034, 1, n=4, closed=True)
    for i in range(6):
        a0 = i / 6 * TAU; p = []
        for t in np.linspace(0, 1, 11): e = t * TAU * 1.15; q = .034 * (1 - .75 * t); a = a0 + q * np.cos(e) / .137; p.append((np.cos(a) * .1375, .23 + q * np.sin(e), np.sin(a) * .1375))
        M.tube(p, lambda t: .0045 * (1 - .5 * t), 1, n=4)
    out(M, 'crock', reach=.1, floor=0.); row(done, .08); look('look-tea-big', (0, 30), size=(1300, 560), at=(.55, .2, 0), wide=1.35)
