"""Stools, cones, planters and other furniture of the street. python tools/blender/run.py "street-stuff.py stool" ...; see the names below"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from street_kit import *
S = (-1, 1); who = sys.argv[-1]; fresh(); K = Kit(); pi = np.pi
sq = lambda a, k, n=5: tuple(np.array([np.cos(a), np.sin(a)]) * k / (abs(np.cos(a)) ** n + abs(np.sin(a)) ** n) ** (1 / n))
def loft(L):                                      # rings of equal length [(x, y, z), ...] into a closed body
    P = [p for l in L for p in l]; n = len(L[0]); return tidy(obj(P, [tuple(range(n)), tuple(range((len(L) - 1) * n, len(L) * n))[::-1]] + [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(L) - 1) for i in range(n)]))
ringof = lambda w, d, y, r, m=4: [(x, y, z) for x, z in rounded(w, d, r, m)]

if who == 'stool':     # injection-moulded stool: seat .27 across at .456, feet on a circle of .21
    prof = [(.0, .4515), (.06, .4515), (.108, .4525), (.116, .4555), (.1265, .4555), (.1345, .450), (.1375, .44), (.139, .425), (.1395, .41), (.1425, .409), (.1435, .4), (.146, .34), (.153, .2), (.1605, .05), (.1615, .0)]
    n = 32; an = lambda i: i / n * TAU; P = []; F = []
    for k, y in prof[1:]: P += [(sq(an(i), k)[0], y, sq(an(i), k)[1]) for i in range(n)]
    m = len(prof) - 1; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)] + [tuple(range(n))]; o = tidy(obj(P, F)); solid(o, .0035, -1)
    arch = lambda y0, y1, w0, w1, r: [(w0, y0), (w1, y1 - r)] + [(w1 - r + r * np.cos(a), y1 - r + r * np.sin(a)) for a in np.linspace(.4, pi / 2, 3)] + [(-w1 + r + r * np.cos(a), y1 - r + r * np.sin(a)) for a in np.linspace(pi / 2, pi - .4, 3)] + [(-w1, y1 - r), (-w0, y0)]
    for t in (0, 90):
        for a in (arch(-.02, .178, .098, .092, .03), arch(.212, .352, .09, .078, .035)): cut(o, move(plate(a, .5), R=turn(t)))
    for r_, c, k in [(.013, (0, 0), 10)] + [(.0085, (.066 * np.cos(i * TAU / 8 + .39), .066 * np.sin(i * TAU / 8 + .39)), 6) for i in range(8)]: cut(o, lathe([(r_, .43), (r_, .47)], k, (c[0], 0, c[1])))
    K.add(thin(tidy(o, 3e-4, False), 1500), 0, None, 34)
    for i in range(4):                            # ribs that stiffen the legs, a ring moulded in the seat
        a = (i + .5) * pi / 2; K.add(plate([(-.004, .39), (.004, .39), (.003, .012), (-.003, .012)], .006), 0); move(K.parts[-1][0], R=np.eye(3)); warp(K.parts[-1][0], lambda P: P + np.stack([0 * P[:, 0], 0 * P[:, 0], lerp(.187, .1655, P[:, 1] / .4)], 1)); move(K.parts[-1][0], R=turn(np.degrees(a)))
    K.add(lathe([(.029, .4505), (.031, .4535), (.034, .4535), (.036, .4505)], 12), 0, None, 40); K.write('street-stool', ao=.12, dark=.7, floor=0)

if who == 'gas':       # cylinder .81 high with its collar: 0 painted steel, 1 brass, 2 wheel, 3 dark
    b = lathe([(0, .055), (.09, .05), (.128, .058), (.152, .082), (.163, .118), (.1645, .14), (.1645, .385), (.1675, .388), (.1675, .402), (.1645, .405), (.1645, .62), (.16, .668), (.143, .715), (.112, .755), (.072, .782), (.045, .79), (.043, .797), (0, .797)], 24); K.add(b, 0)
    f = lathe([(.128, .07), (.137, .035), (.139, .0), (.146, .0), (.1475, .006), (.143, .04), (.138, .075)], 20); K.add(f, 0)
    for i in range(4): K.add(move(plate(rounded(.05, .016, .007, 3), .004), (0, 0, .1455), turn(0, 0)), 3); move(K.parts[-1][0], (0, .03, 0), turn(i * 90 + 45))
    c = grid(lambda u, v: ((.108 + .004 * smooth(.85, 1, v)) * np.sin(.42 + u * 5.45), .742 + v * .172 * (1 - .42 * np.exp(-((u - .5) / .09) ** 2)), (.108 + .004 * smooth(.85, 1, v)) * np.cos(.42 + u * 5.45)), 22, 3); solid(c, .0045, 0)
    for a in (110, 250): cut(c, move(plate(rounded(.085, .034, .015, 4), .1), R=turn(a) @ np.eye(3), t=(0, 0, 0)) if 0 else move(move(plate(rounded(.085, .034, .015, 4), .08), (0, .865, .108)), R=turn(a)))
    K.add(c, 0); K.add(lathe([(0, .795), (.021, .795), (.021, .815), (.0145, .82), (.0145, .872), (.018, .876), (.018, .887), (.008, .89), (.006, .905), (0, .905)], 12), 1)
    K.add(lathe([(0, 0), (.0125, 0), (.0125, .03), (.0155, .032), (.0155, .046), (.009, .048), (0, .044)], 10, (0, .85, .008), aim((0, 0, 1))), 1)
    w = lathe([(0, .899), (.026, .899), (.032, .902), (.034, .908), (.032, .916), (.024, .919), (0, .917)], 24); warp(w, lambda P: P * np.stack([1 + .09 * np.cos(8 * np.arctan2(P[:, 0], P[:, 2])) * (np.hypot(P[:, 0], P[:, 2]) > .023), 1 + 0 * P[:, 0], 1 + .09 * np.cos(8 * np.arctan2(P[:, 0], P[:, 2])) * (np.hypot(P[:, 0], P[:, 2]) > .023)], 1)); K.add(w, 2); K.write('street-gas', ao=.1, floor=0)

if who == 'cone':      # 0 rubber, 1 reflective sleeves
    b = loft([ringof(.352, .352, 0, .05, 5), ringof(.36, .36, .006, .054, 5), ringof(.36, .36, .021, .054, 5), ringof(.346, .346, .028, .05, 5)]); K.add(b, 0)
    for a in S:
        for c in S: K.add(box((a * .125, .0285, c * .125), (.05, .006, .05), .0025, 1), 0)
    r = lambda y: .1325 - .148 * (y - .03); K.add(lathe([(.15, .026), (.143, .032), (.1355, .044), (r(.06), .06), *[(r(y), y) for y in (.2, .235)], (r(.24) - .003, .24), (r(.36) - .003, .36), (r(.365), .365), (r(.455), .455), (r(.46) - .003, .46), (r(.55) - .003, .55), (r(.555), .555), (r(.655), .655), (.0365, .66), (.036, .672), (.031, .69), (.029, .7), (.021, .7), (.0195, .69), (.0195, .6)], 22), 0)
    for a, c in ((.24, .36), (.46, .55)): K.add(lathe([(r(a) - .001, a + .002), (r(c) - .001, c - .002)], 22), 1)
    K.write('street-cone', ao=.1, floor=0)

if who == 'barrier':   # water-filled barrier: 0 shell, 1 black. The notices lie at z +-.182, .5 up, leaning .095
    b = loft([ringof(.68, .4, 0, .05), ringof(.72, .43, .012, .06), ringof(.72, .43, .075, .06), ringof(.70, .415, .095, .06), ringof(.665, .385, .125, .06), ringof(.475, .272, .80, .055), ringof(.45, .25, .835, .055), ringof(.42, .22, .85, .05)])
    for s in S: cut(b, box((s * .2, .03, 0), (.13, .075, .6), .012, 2)); cut(b, move(plate([(-.035, -.4), (.035, -.4), (.022, .4), (-.022, .4)], .07, .012, 2), (s * .30, .5, 0), turn(0, 0, s * 8) @ turn(90)))
    cut(b, box((0, .845, 0), (.17, .05, .3), .014, 2)); bevel(b, .007, 2, 30); K.add(b, 0, None, 45); K.add(tube([(-.09, .838, 0), (.09, .838, 0)], .017, 10), 0)
    for s in S: K.add(move(plate(rounded(.49, .325, .03, 4), .012, .004, 1), (0, .5, s * .1665), turn(0, -s * 5.44)), 0)
    K.add(lathe([(0, 0), (.036, 0), (.036, .012), (.031, .018), (0, .018)], 16, (.15, .849, 0)), 1); K.add(lathe([(0, 0), (.022, 0), (.022, .016), (0, .016)], 10, (0, .15, -.19), aim((0, 0, -1))), 1); K.slice(ys=(.3, .55)); K.write('street-barrier', ao=.12, floor=0)

if who == 'planter':   # tree pit .74 square, .505 high: 0 terrazzo tub, 1 mosaic kerb, 2 soil, 3 fallen leaves, 4 stones. Trunk stands in the middle
    b = loft([ringof(.72, .72, 0, .03, 3), ringof(.74, .74, .012, .035, 3), ringof(.74, .74, .44, .035, 3)])
    for t in (0, 90, 180, 270): cut(b, move(move(plate(rounded(.56, .25, .02, 3), .03, .006, 1), (0, .235, .372)), R=turn(t)))
    cut(b, box((.33, .0, .39), (.09, .05, .1), .015, 1)); K.add(b, 0, None, 34)
    for t in (0, 90, 180, 270):
        for x in (-.18, 0, .18): K.add(move(move(plate(rounded(.012, .235, .005, 2), .008), (x, .235, .361)), R=turn(t)), 0)
    k = loft([ringof(.76, .76, .438, .03, 3), ringof(.80, .80, .446, .035, 3), ringof(.80, .80, .498, .035, 3), ringof(.785, .785, .507, .03, 3)]); cut(k, box((0, .5, 0), (.61, .3, .61), .03, 2)); K.add(k, 1, None, 34)
    r = np.random.default_rng(5); W_ = r.normal(size=(6, 2)) * 14; ph = r.uniform(0, 6, 6); h = lambda x, z: .478 + .035 * np.exp(-(x * x + z * z) / .03) + .0045 * sum(np.sin(W_[i] @ (x, z) + ph[i]) for i in range(6)); K.add(grid(lambda u, v: ((u - .5) * .62, h((u - .5) * .62, (v - .5) * .62), (v - .5) * .62), 11, 11), 2, None, 180)
    for i in range(16):
        x, z = r.uniform(-.27, .27, 2)
        if np.hypot(x, z) < .1: continue
        if i < 9:
            a = r.uniform(0, 6.3); l = r.uniform(.032, .05); lf = grid(lambda u, v: ((u - .5) * .55 * l * np.sin(np.clip(v * .96 + .02, 0, 1) * pi) ** .8 * 1.3, .007 + .010 * v * v + abs(u - .5) * .012, (v - .5) * l * 1.5), 2, 4); solid(lf, .0012); K.add(move(lf, (x, h(x, z), z), turn(np.degrees(a), r.uniform(-12, 12))), 3, None, 60)
        else: K.add(ball((x, h(x, z) + .004, z), (r.uniform(.012, .022), r.uniform(.008, .012), r.uniform(.012, .02)), 7, 5), 4, None, 60)
    for i in range(5): a = i * 1.26 + .3; f = lambda t: (np.cos(a + .4 * t) * (.05 + .16 * t), h(np.cos(a) * (.05 + .16 * t), np.sin(a) * (.05 + .16 * t)) + .012 - .022 * t, np.sin(a + .4 * t) * (.05 + .16 * t)); K.add(tube([(*f(t), lerp(.024, .007, t)) for t in np.linspace(0, 1, 5)], n=6), 5, None, 180)
    K.slice(ys=(.1, .36)); K.write('street-planter', ao=.16, floor=0)

if who == 'foam':      # fish box planted with greens, .56 x .33 x .24; 0 foam. Soil at .2
    b = loft([ringof(.51, .28, 0, .03), ringof(.53, .30, .012, .035), ringof(.548, .318, .205, .035), ringof(.56, .33, .209, .038), ringof(.56, .33, .236, .038), ringof(.552, .322, .24, .035)]); cut(b, box((0, .26, 0), (.49, .16, .25), .025, 2))
    for s in S:
        for x in (-.15, 0, .15): cut(b, box((x, .1, s * .157), (.09, .13, .012), .003, 1, turn(0, -s * 2.6)))
        cut(b, ball((s * .27, .235, .12 * s), (.03, .022, .04), 7, 5))
    cut(b, ball((.13, .243, .165), (.045, .018, .02), 7, 5)); K.add(tidy(b, 4e-4, False), 0, None, 34); K.write('street-foam', ao=.12, floor=0)

if who.startswith('poncho'):   # rain cape over a parked scooter's seat, let fall as cloth: 0 cloth, 1 hem
    v = int(who[-1]); rows = [(.0, .12, .62), (.045, .185, .80), (.2, .215, .812), (.38, .225, .818), (.47, .226, .862), (.62, .222, .874), (.78, .195, .88), (.9, .15, .866), (.99, .10, .83)]; b = loft([[(x, y, z) for x, y in [(w * np.sign(np.cos(a)) * abs(np.cos(a)) ** .5, .50 + (t - .50) * np.sin(a) ** .62) for a in np.linspace(0, pi, 9)] + [(-w - .01, .34), (w + .01, .34)]] for z, w, t in rows]); b.modifiers.new('c', 'COLLISION'); b.collision.thickness_outer = .006; b.collision.cloth_friction = 12
    n, m = 27, 32; cx = (.0, -.03)[v]; rot = np.radians((5, -11)[v]); o = grid(lambda s, t: (lambda x, z: (cx + x * np.cos(rot) + z * np.sin(rot), .9 + .012 * np.sin(x * 11 + v) * np.cos(z * 8 + 2 * v), .5 - x * np.sin(rot) + z * np.cos(rot)))((s - .5) * (.98, 1.04)[v], (t - .5) * 1.06), n, m); c = o.modifiers.new('c', 'CLOTH'); q = c.settings; q.quality = 7; q.mass = .25; q.tension_stiffness = q.compression_stiffness = 14; q.shear_stiffness = 5; q.bending_stiffness = (.12, .05)[v]; q.air_damping = 1.2; c.collision_settings.distance_min = .006; c.collision_settings.use_self_collision = True; c.collision_settings.self_distance_min = .006; c.point_cache.frame_end = 70
    sc = bpy.context.scene; sc.frame_end = 70
    for f in range(1, 66): sc.frame_set(f)
    d = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); k = bpy.data.objects.new('k', me); sc.collection.objects.link(k); mod(k, 'SMOOTH', iterations=1, factor=.35)
    C = np.empty(len(me.vertices) * 3); k.data.vertices.foreach_get('co', C); C = U(C.reshape(-1, 3)).reshape(m + 1, n + 1, 3); print('hangs', C.min((0, 1)), C.max((0, 1)))
    hem = np.concatenate([C[0], C[1:, -1], C[-1, ::-1][1:], C[1:-1, 0][::-1]]); K.add(tube([tuple(p) for p in np.vstack([hem, hem[:1]])[::2]], .0042, 4), 1, None, 180); two = copy(k); bm = bmesh.new(); bm.from_mesh(two.data); bmesh.ops.reverse_faces(bm, faces=bm.faces); bm.to_mesh(two.data); bm.free(); warp(two, lambda P: P); K.add(k, 0, None, 180); K.add(two, 0, None, 180); K.write('street-' + who, ao=0)
