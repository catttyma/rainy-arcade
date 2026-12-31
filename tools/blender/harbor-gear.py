"""Fittings of the harbour, modelled the ordinary way: turned, swept and bevelled parts in the axes of the walk (x across, y up, z towards one).
harbor-gear.py -- bollard|turns|coil0|coil1|tyre|bell|hauler|hatch|cabin0|cabin1"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harbor_kit import *
who = sys.argv[-1]; fresh(); TAU = 2 * np.pi; parts = []; O = (0, 0, 0)
def lin(h): c = np.array([h >> 16 & 255, h >> 8 & 255, h & 255]) / 255; return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def put(V, F, col=None, angle=38, bevel=0, seg=2, at=O, R=np.eye(3)):
    V = np.asarray(V, float) @ np.asarray(R).T + A(*at); me = bpy.data.meshes.new('p'); me.from_pydata(np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1).tolist(), [], [list(map(int, f)) for f in F]); ob = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(ob); me.validate()
    import bmesh; b = bmesh.new(); b.from_mesh(me); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    if bevel: m = ob.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = .6; m.harden_normals = False
    me.shade_smooth(); me.set_sharp_from_angle(angle=np.radians(angle)); parts.append((ob, None if col is None else lin(col) if isinstance(col, int) else col)); return ob
def box(c, s, col=None, R=np.eye(3), bevel=.006, seg=1):
    h = A(*s) / 2; V = [(h * (a, b, d)) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]; return put(V, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], col, bevel=bevel, seg=seg, at=c, R=R, angle=60 if bevel else 30)
AX = {'y': np.eye(3), 'x': A([0, 1, 0], [0, 0, 1], [1, 0, 0]), 'z': A([1, 0, 0], [0, 0, -1], [0, 1, 0])}
def turnd(pr, n=28, col=None, at=O, axis='y', angle=32, R=None):   # profile (radius, height); first and last may lie on the axis
    V, F = [], []; k = len(pr)
    for r, y in pr: V += [(np.cos(i / n * TAU) * r, y, np.sin(i / n * TAU) * r) for i in range(n)]
    for j in range(k - 1): F += [(j * n + i, j * n + (i + 1) % n, j * n + n + (i + 1) % n, j * n + n + i) for i in range(n)]
    return put(V, F, col, angle, at=at, R=AX[axis] if R is None else R)
def sweep(P, r, n=8, col=None, closed=False, angle=50):
    P = np.asarray(P, float); m = len(P); r = np.broadcast_to(r, m); T = np.roll(P, -1, 0) - np.roll(P, 1, 0)
    if not closed: T[0], T[-1] = P[1] - P[0], P[-1] - P[-2]
    u = None; V, F = [], []
    for p, t, q in zip(P, T, r): t = unit(t); u = unit(np.cross(t, (0, 1, 0) if abs(t[1]) < .9 else (1, 0, 0))) if u is None else unit(u - t * (u @ t)); w = np.cross(t, u); V += [p + (u * np.cos(a) + w * np.sin(a)) * q for a in np.arange(n) / n * TAU]
    for j in range(m if closed else m - 1): F += [(j * n + i, j * n + (i + 1) % n, (j + 1) % m * n + (i + 1) % n, (j + 1) % m * n + i) for i in range(n)]
    if not closed: F += [tuple(range(n))[::-1], tuple(range((m - 1) * n, m * n))]
    return put(V, F, col, angle)
def rod(a, b, r, col=None, n=8): return sweep([a, b], r, n, col)
def curve(P, n):   # Catmull-Rom
    P = np.asarray(P, float); Q = np.concatenate([[2 * P[0] - P[1]], P, [2 * P[-1] - P[-2]]]); o = []
    for i in range(len(P) - 1):
        a, b, c, d = Q[i:i + 4]
        for t in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [P[-1]])
def rope(name, P, R=.022, lay=.165, steps=5):
    """Three strands laid to the right; the edges of the mesh run along the strands, so few rings are enough."""
    P = np.asarray(P, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); m = int(s[-1] / lay * steps); q = np.linspace(0, s[-1], m + 1); P = np.stack([np.interp(q, s, P[:, k]) for k in range(3)], 1)
    T = np.gradient(P, axis=0); V, N, H = [], [], []; u = None
    for p, t, l in zip(P, T, q):
        t = unit(t); u = unit(np.cross(t, (0, 1, 0))) if u is None else unit(u - t * (u @ t)); w = np.cross(t, u); e = min(1, (min(l, s[-1] - l) / R) ** .5 * .8 + .25)
        for k in range(3):
            for b, r, tilt, h in ((-60, .66, 0, .42), (-24, 1.0, -22, .92), (24, 1.0, 22, 1.)): a = np.radians(k * 120 + b) + l / lay * TAU; c = a + np.radians(tilt); V.append(p + (u * np.cos(a) + w * np.sin(a)) * R * r * e); N.append(u * np.cos(c) + w * np.sin(c)); H.append(h)
    F = [t for j in range(m) for i in range(9) for a, b in [(j * 9 + i, j * 9 + (i + 1) % 9)] for t in ((a, a + 9, b), (b, a + 9, b + 9))]; V, N, H, F = np.array(V), np.array(N), np.array(H), np.array(F)
    # Shade where turns lie on each other.
    from mathutils import kdtree; t = kdtree.KDTree(len(P)); [t.insert(p, i) for i, p in enumerate(P)]; t.balance()
    for i, v in enumerate(V):
        c = P[i // 9]; d = v - c; near = [1 for (co, j, dist) in t.find_range(v + d * .4, R * 1.15) if abs(j - i // 9) > 8]
        if near or v[1] < .012: H[i] *= .5
    write(name, V, N, F, H, None, False); put(V, F)
if who == 'bollard':
    box((0, .016, 0), (.44, .036, .44), bevel=.012, seg=2)
    turnd([(.19, .03), (.176, .05), (.140, .066), (.120, .09), (.110, .13), (.106, .19), (.108, .235), (.118, .272), (.140, .300), (.168, .318), (.184, .336), (.190, .358), (.184, .380), (.164, .399), (.120, .413), (.06, .419), (.0005, .420)], 22)
    turnd([(.062, .417), (.060, .425), (.05, .427), (.0005, .4275)], 12)
    for a in (-1, 1):
        for b in (-1, 1): turnd([(.030, .034), (.030, .038), (.0275, .0385)], 12, at=(a * .165, 0, b * .165)); turnd([(.021, .037), (.021, .054), (.017, .058), (.0005, .058)], 6, at=(a * .165, 0, b * .165), angle=20)
    solid('harbor-bollard', parts, floor=0)
elif who == 'turns':
    P = [((.128 + .004 * np.sin(a * 3)) * np.cos(a), .098 + .046 * a / TAU + .006 * np.sin(a * 2), (.128 + .004 * np.sin(a * 3)) * np.sin(a)) for a in np.linspace(0, TAU * 3.2, 120)]; e = P[0]
    P = curve([(.46, .024, -.33), (.36, .023, -.26), (.25, .03, -.19), (.15, .07, -.10)], 8)[:-1].tolist() + P; rope('harbor-turns', P, .02)
elif who == 'coil0':   # dropped turn on turn, no two of the same size
    P = []; r = np.random.default_rng(3); K = 5
    for a in np.linspace(0, TAU * K, 60 * K): k = a / TAU; P.append(((.245 + .018 * np.sin(k * 2.3 + 1) - .006 * k) * np.cos(a) + .012 * np.sin(k * 5), .023 + .0415 * k + .007 * np.sin(a * 2 + k), (.235 + .016 * np.cos(k * 3.1) - .006 * k) * np.sin(a) + .010 * np.cos(k * 4)))
    P = P[:-30]; l = A(*P[-1]); P += curve([l, l + (-.03, .004, -.10), (-.16, .19, -.30), (-.10, .085, -.40), (.06, .024, -.46), (.26, .023, -.42), (.42, .023, -.30), (.45, .023, -.16)], 10)[1:].tolist(); rope('harbor-coil0', P)
elif who == 'coil1':   # flemished down flat
    P = [(q * np.cos(a), .0225 + .002 * np.sin(a * 5), q * np.sin(a)) for a in np.linspace(.4 * TAU, TAU * 5.1, 300) for q in [.030 + .0455 * a / TAU]]; l = A(*P[-1]); P += curve([l, l + (-.06, 0, .10), l + (-.22, 0, .24), l + (-.33, 0, .22), l + (-.40, 0, .36)], 10)[1:].tolist(); rope('harbor-coil1', P)
elif who == 'tyre':   # axis z
    sec = [(.205, -.070), (.212, -.083), (.235, -.098), (.275, -.106), (.325, -.102), (.352, -.088), (.366, -.066), (.369, -.040), (.357, -.036), (.357, -.030), (.371, -.026), (.372, 0)]; sec += [(r, -z) for r, z in sec[:-1]][::-1]; sec += [(.222, .055), (.255, .075), (.30, .078), (.34, .055), (.345, 0), (.34, -.055), (.30, -.078), (.255, -.075), (.222, -.055)]
    n = 18; V, F = [], []; k = len(sec)
    for i in range(n):
        a = i / n * TAU
        for r, z in sec: r2 = r; V.append((np.cos(a) * r2, np.sin(a) * r2, z))
    F = [(i * k + j, i * k + (j + 1) % k, (i + 1) % n * k + (j + 1) % k, (i + 1) % n * k + j) for i in range(n) for j in range(k)]; put(V, F, angle=34); solid('harbor-tyre', parts, reach=.08)
elif who == 'bell':   # y 0 under the crown, mouth at -.475
    turnd([(.0005, .004), (.05, .003), (.082, -.004), (.103, -.018), (.113, -.036), (.117, -.050), (.123, -.053), (.124, -.059), (.119, -.063), (.123, -.090), (.129, -.105), (.129, -.112), (.124, -.116), (.127, -.17), (.133, -.225), (.143, -.275), (.150, -.292), (.156, -.295), (.157, -.303), (.153, -.307), (.158, -.312), (.158, -.319), (.154, -.323), (.170, -.362), (.192, -.402), (.205, -.420), (.212, -.424), (.214, -.432), (.211, -.437), (.224, -.460), (.226, -.468), (.221, -.475), (.205, -.474), (.186, -.455), (.150, -.38), (.128, -.29), (.112, -.16), (.100, -.06), (.06, -.035), (.0005, -.03)], 28, angle=33)
    for i in range(5): a = i / 5 * TAU; c, s = np.cos(a), np.sin(a); turnd([(.0145, -.004), (.013, .003), (.008, .0075), (.0005, .009)], 9, at=(c * .1265, -.20, s * .1265), R=(lambda t, n: np.stack([t, n, np.cross(t, n)], 1))(A(-s, 0, c), A(c, .06, s)))
    for i in range(4): a = i / 4 * TAU + TAU / 8; c, s = np.cos(a), np.sin(a); sweep(curve([(c * .085, -.010, s * .085), (c * .092, .028, s * .092), (c * .070, .058, s * .070), (c * .030, .066, s * .030), (c * .010, .062, s * .010)], 4), [.013] * 17, 7)
    turnd([(.030, 0), (.030, .055), (.036, .066), (.033, .082), (.018, .090), (.0005, .091)], 16); solid('harbor-bell', parts, reach=.08)
elif who == 'hauler':   # net hauler on the fore deck, drum along x, y 0 on the deck
    st, ru, bk, br = 0x7d8788, 0x4c5a5c, 0x1b1f20, 0x8a6a32; Y = .33
    for s in (-1, 1):
        box((s * .31, .03, 0), (.07, .05, .46), ru, bevel=.008); put([(s * .31 - .018, y, z) for y, z in ((.05, -.17), (.05, .17), (Y + .07, .055), (Y + .07, -.055))] + [(s * .31 + .018, y, z) for y, z in ((.05, -.17), (.05, .17), (Y + .07, .055), (Y + .07, -.055))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], ru, bevel=.007, seg=1)
        turnd([(.05, -.03), (.05, .03), (.03, .038), (.0005, .038)], 16, br, at=(s * .335, Y, 0), axis='x' if s > 0 else 'x'); turnd([(.0005, 0), (.10, 0), (.106, .012), (.09, .03), (.068, .07), (.062, .11), (.074, .155), (.10, .19), (.108, .20), (.104, .212), (.0005, .214)], 22, st, at=(s * .35, Y, 0), R=AX['x'] * A([s], [1], [1]) if False else (AX['x'] if s > 0 else AX['x'] @ np.diag([1, -1, -1.])))
        for z in (-.16, .16): turnd([(.018, .05), (.018, .064), (.0005, .066)], 6, bk, at=(s * .31, .003, z), angle=20)
    turnd([(.0005, -.27), (.150, -.27), (.156, -.262), (.156, -.25), (.105, -.235), (.096, -.20), (.096, .10), (.105, .135), (.156, .15), (.156, .162), (.150, .17), (.0005, .17)], 26, st, at=(0, Y, 0), axis='x')
    for i in range(10): a = i / 10 * TAU; box((-.05, Y + np.sin(a) * .098, np.cos(a) * .098), (.29, .014, .018), ru, R=turn(0, np.degrees(-a) * 1.), bevel=.003)
    box((.235, .16, .05), (.115, .25, .24), ru, bevel=.025, seg=2); turnd([(.0005, -.055), (.105, -.055), (.112, -.04), (.112, .04), (.105, .055), (.0005, .055)], 22, ru, at=(.235, Y, 0), axis='x'); rod((.235, .28, .16), (.235, .56, .24), .011, bk); turnd([(.0005, -.02), (.018, -.014), (.022, 0), (.018, .014), (.0005, .02)], 12, 0x8f3422, at=(.235, .57, .243))
    solid('harbor-hauler', parts, floor=0)
elif who == 'hatch':   # 1.0 x .9, y 0 on the deck
    W, T, D = 0xd2cfc0, 0x3d6f8f, 0x23282a
    for s in (-1, 1): box((s * .485, .10, 0), (.045, .22, .94), W, bevel=.008); box((0, .10, s * .455), (.96, .22, .045), W, bevel=.008); box((s * .515, .045, 0), (.03, .05, .98), T, bevel=.006); box((0, .045, s * .485), (1.03, .05, .03), T, bevel=.006)
    for i in range(6): box(((i - 2.5) * .172, .226 + .004 * (i % 2), 0), (.166, .032, .985), T, bevel=.007)
    for z in (-.3, .3): box((0, .252, z), (1.02, .026, .07), W, bevel=.006)
    for s in (-1, 1): sweep(curve([(s * .17 - .05, .245, 0), (s * .17 - .045, .275, 0), (s * .17, .286, 0), (s * .17 + .045, .275, 0), (s * .17 + .05, .245, 0)], 4), .008, 6, D)
    for s in (-1, 1):
        for z in (-.32, .32): box((s * .518, .20, z), (.022, .07, .045), D, bevel=.005); rod((s * .535, .235, z - .03), (s * .535, .235, z + .03), .010, D)
    solid('harbor-hatch', parts, floor=0)
else:   # Wheelhouse; front towards -z, y 0 on the deck. 0: the green boat, 1: the squid boat. A second file holds what one sees through the windows.
    big = who[-1] == '1'; cw, cl, ch = (1.55, 2.1, 1.85) if big else (1.25, 1.45, 1.55); sill, head = ch * .52, ch * .86; W, T, D, P2 = (0xdcdad0, 0x2a5e8a, 0x161a1c, 0x9c7a4c) if big else (0xd9cfae, 0x2f7f86, 0x161a1c, 0x9c7a4c); X, Z = cw / 2, cl / 2
    def pane(axis, c, wide, lo, hi, side, col=W, frame=T):   # a wall of posts and lintel round openings `wide` = [(u0, u1)], rounded frames
        th = .05; us = [-c] + [u for w in wide for u in w] + [c]
        def b(u0, u1, y0, y1, m=col, t=th, o=0., bv=0):
            s = (u1 - u0, y1 - y0, t); p = ((u0 + u1) / 2, (y0 + y1) / 2)
            box((p[0], p[1], side + o) if axis == 'z' else (side + o, p[1], p[0]), s if axis == 'z' else (t, s[1], s[0]), m, bevel=bv)
        b(-c, c, 0, lo); b(-c, c, hi, ch)
        for i in range(0, len(us), 2):
            if us[i + 1] - us[i] > .005: b(us[i], us[i + 1], lo - .004, hi + .004)
        n = np.sign(side)
        for u0, u1 in wide:
            u, v, q = (u0 + u1) / 2, (lo + hi) / 2, .035; w, h = (u1 - u0) / 2 - .004, (hi - lo) / 2 - .004; R = []
            for k, (a, d) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
                for t in np.linspace(0, TAU / 4, 3): g = t + k * TAU / 4; R.append((u + a * (w - q) + np.cos(g) * q, v + d * (h - q) + np.sin(g) * q))
            sweep([(p, r, side + n * .024) if axis == 'z' else (side + n * .024, r, p) for p, r in R], .013, 4, D, closed=True, angle=30)
    g = .055; third = (2 * X - 4 * g) / 3; front = [(-X + g + i * (third + g), -X + g + i * (third + g) + third) for i in range(3)]; pane('z', X, front, sill, head, -Z + .025)
    pane('z', X, [(-.24, .24)] if big else [(-.2, .2)], sill + .05, head, Z - .025)
    door = (Z * .28, Z - .09)
    for s in (-1, 1): m = (-Z + .06 + door[0] - .07) / 2; pane('x', Z, [(-Z + .07, m - .03), (m + .03, door[0] - .08), (door[0] + .06, door[1] - .05)], sill, head, s * (X - .025))
    for s in (-1, 1):   # sliding door with its rail, coaming and handle; rubbing strakes
        n = s * X; box((n + s * .012, (.09 + sill) / 2, sum(door) / 2), (.028, sill - .11, door[1] - door[0]), T, bevel=.006); box((n + s * .012, .06, sum(door) / 2), (.05, .05, door[1] - door[0] + .06), W, bevel=.008); box((n + s * .02, head + .045, sum(door) / 2 - .12), (.03, .035, (door[1] - door[0]) * 1.7), D, bevel=.004); rod((n + s * .045, sill - .20, door[0] + .05), (n + s * .045, sill - .05, door[0] + .05), .009, D, 6)
        box((n + s * .016, sill - .022, (-Z + door[0]) / 2 - .02), (.034, .034, door[0] + Z - .02), T, bevel=.012, seg=2); box((n + s * .014, .10, (-Z + door[0]) / 2), (.03, .055, door[0] + Z), T, bevel=.012)
    for x in (-X, X):
        for z in (-Z, Z): turnd([(.0005, 0), (.036, 0), (.036, ch), (.0005, ch)], 8, W, at=(x * .985, 0, z * .985), angle=50)
    box((0, sill - .022, -Z - .012), (cw - .02, .034, .034), T, bevel=.012, seg=2)
    # Cambered roof with a brow, a drip rail round it, hand rails, a mushroom vent and a horn.
    rx, z0, z1 = X + .13, -Z - .30, Z + .11; nx = 12; V = []; F = []; cam = lambda x: ch + .02 + .075 * (1 - (x / rx) ** 2)
    for t in (0, 1):
        for zz in (z0, z0 + .06, z1): V += [(x, cam(x) - t * .045 - (.02 if zz == z0 else 0), zz) for x in np.linspace(-rx, rx, nx + 1)]
    w = nx + 1
    for t in (0, 1): F += [(t * 3 * w + j * w + i, t * 3 * w + j * w + i + 1, t * 3 * w + (j + 1) * w + i + 1, t * 3 * w + (j + 1) * w + i) for j in range(2) for i in range(nx)]
    F += [(j * w + i, j * w + i + 1, 3 * w + j * w + i + 1, 3 * w + j * w + i) for j in (0, 2) for i in range(nx)] + [(j * w + i, (j + 1) * w + i, 3 * w + (j + 1) * w + i, 3 * w + j * w + i) for j in (0, 1) for i in (0, nx)]; put(V, F, T, bevel=.008, seg=1)
    e = [(x, cam(x) - .024 - (.02 if zz == z0 else 0), zz + o) for zz, o, xs in ((z0, -.004, np.linspace(-rx, rx, 9)), (z1, .004, np.linspace(rx, -rx, 9))) for x in xs]; sweep(e, .021, 6, W, closed=True)
    for s in (-1, 1):
        x = s * X * .72; sweep(curve([(x, cam(x), -Z * .7), (x, cam(x) + .075, -Z * .66), (x, cam(x) + .078, 0), (x, cam(x) + .075, Z * .7), (x, cam(x), Z * .74)], 4), .012, 6, 0x8f979a); rod((x, cam(x), 0), (x, cam(x) + .078, 0), .010, 0x8f979a, 6)
    turnd([(.055, 0), (.055, .09), (.10, .095), (.105, .11), (.085, .145), (.04, .165), (.0005, .168)], 18, 0xb9b8ac, at=(-X * .35, cam(X * .35) - .01, Z * .35))
    turnd([(.0005, -.06), (.018, -.055), (.018, .02), (.024, .07), (.05, .115), (.044, .112), (.012, .05), (.0005, .05)], 14, 0x9a8248, at=(X * .30, cam(X * .3) + .055, -Z * .75), R=turn(180) @ AX['z']); box((X * .30, cam(X * .3) + .018, -Z * .75), (.03, .06, .06), D, bevel=.005)
    # Exhaust: flanged pipe with a pierced guard, a bend and a rain flap.
    ex, ez = cw * .22, cl * .24; y0 = cam(ex) - .01; turnd([(.095, 0), (.095, .02), (.05, .024), (.05, .10), (.078, .105), (.078, .38), (.05, .385), (.05, .44)], 18, 0x5b4636, at=(ex, y0, ez)); sweep(curve([(ex, y0 + .42, ez), (ex, y0 + .52, ez), (ex, y0 + .60, ez + .05), (ex, y0 + .66, ez + .14)], 5), .046, 12, 0x3a332e)
    for i in range(10): a = i / 10 * TAU; box((ex + np.cos(a) * .079, y0 + .245, ez + np.sin(a) * .079), (.012, .20, .02), 0x201c1a, R=turn(-np.degrees(a)), bevel=0)
    # Life ring on the starboard side in its cradle, with grab line; lamps for the passage.
    c = A(X + .055, sill * .52, -Z * .38); r = .19 if big else .16; ring = lambda q, k: [(c[0], c[1] + np.cos(a) * q, c[2] + np.sin(a) * q) for a in np.arange(k) / k * TAU]
    sweep(ring(r, 22), .046, 8, 0xd9d4c4, closed=True)
    for k in range(4): sweep([(c[0], c[1] + np.cos(a) * r, c[2] + np.sin(a) * r) for a in k * TAU / 4 + TAU / 8 + np.linspace(-.21, .21, 3)], .0492, 8, 0xb8432c)
    sweep([(c[0] + .03, c[1] + np.cos(a) * q, c[2] + np.sin(a) * q) for a in np.arange(24) / 24 * TAU for q in [r + .05 + .022 * np.cos(a * 4)]], .006, 3, 0xc9b98c, closed=True)
    for s in (-1, 1): box((s * (X + .045), ch - .10, -Z + .10), (.035, .16, .20), D, bevel=.006); box((s * (X + .085), ch - .17, -Z + .10), (.09, .018, .18), D, bevel=.004)
    solid(f'harbor-cabin{who[-1]}', parts, reach=.16, rays=16, floor=0)
    if not big: sys.exit()   # the smaller boat uses the same inside, scaled
    parts.clear(); L = np.array((.52, .30, .115)); X -= .06; Z -= .06; lam = lambda k: L * k
    box((0, (sill * .5 + head) / 2 + .1, Z - .015), (2 * X, head - sill * .5 + .2, .012), lam(1.), bevel=0); box((0, ch - .04, 0), (2 * X, .012, 2 * Z), lam(.85), bevel=0); box((0, .06, 0), (2 * X, .02, 2 * Z), lam(.14), bevel=0)
    for s in (-1, 1): box((s * X, sill * .5, 0), (.012, sill, 2 * Z), lam(.35), bevel=0)
    box((0, sill * .5, -Z + .02), (2 * X, sill, .012), lam(.3), bevel=0); k = A(.030, .020, .012)
    box((0, sill - .06, -Z + .17), (2 * X - .02, .05, .30), k * 3, bevel=.01); wy, wz = sill + .06, -Z + .42; R = .19   # dash; wheel with its handles
    sweep([(np.cos(a) * R * .8 - .02, wy + np.sin(a) * R * .8, wz) for a in np.arange(26) / 26 * TAU], .014, 7, k * 2, closed=True); turnd([(.0005, -.03), (.035, -.03), (.035, .03), (.0005, .035)], 14, k * 3, at=(-.02, wy, wz), axis='z')
    for i in range(6): a = i / 6 * TAU + .3; rod((-.02, wy, wz), (np.cos(a) * R * 1.12 - .02, wy + np.sin(a) * R * 1.12, wz), .009, k * 2, 6)
    turnd([(.075, 0), (.075, .05), (.055, .10), (.02, .125), (.0005, .127)], 16, k * 4, at=(X * .55, sill - .035, -Z + .17)); turnd([(.036, 0), (.036, .19), (.028, .21), (.028, .25), (.0005, .252)], 12, A(.16, .035, .02), at=(-X * .62, sill - .035, -Z + .18)); turnd([(.03, 0), (.032, .07), (.026, .07), (.024, .02), (.0005, .02)], 12, A(.35, .24, .13), at=(-X * .42, sill - .035, -Z + .14))
    box((X * .45, sill + .02, Z * .35), (.36, .42, .05), k * 2.5, bevel=.03, seg=2); turnd([(.0005, 0), (.075, 0), (.08, .015), (.0005, .017)], 18, A(.30, .22, .14), at=(X * .5, head - .13, Z - .04), axis='z', R=AX['z'] * A([1], [-1], [-1]) if False else AX['z'])
    turnd([(.0005, 0), (.05, -.002), (.055, -.03), (.03, -.055), (.0005, -.06)], 14, A(1., .78, .42), at=(0, ch - .06, -Z * .2)); solid(f'harbor-inside{who[-1]}', parts, reach=.35, rays=20)
sz = dict(cabin0=2.6, cabin1=3.1, bell=.75, hauler=1.3, hatch=1.5, bollard=.65, tyre=.95).get(who, 1.1)
for o, c in parts:
    if c is not None: a = o.data.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.tile((*c, 1), len(o.data.vertices)).ravel())
if who[:5] != 'cabin': show(f'bl-harbor-look-{who}', (-30, 60, 200), at=(0, {'bell': -.2, 'tyre': 0}.get(who, .18), 0), wide=sz, pitch=24)
