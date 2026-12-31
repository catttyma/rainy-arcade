"""The grey tabby on the stone bench: tea-cat-body, tea-cat-head. Origins as in src/world/tea-props-life.js: body on the bench, facing -z;
head at the joint of the neck. Whiskers and the tail (one mesh between two shapes) are made there; tea-cat-eye and tea-cat-nose lie on the
head, tea-cat-lid0..2 are the lids wide open, half and shut, one mesh in three shapes. tea-cat.py body|head"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carve import *
S = (-1, 1); which = sys.argv[-1]; rnd = np.random.default_rng(4); fresh()
def sm(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
GREY, WARM, DARK, WHITE, PINK, NOSE = A(.235, .215, .188), A(.33, .27, .2), A(.042, .037, .032), A(.78, .72, .62), A(.42, .2, .16), A(.36, .12, .1)
mix = lambda a, b, t: a + (b - a) * np.asarray(t)[..., None]
def wav(P, k, seed, n=9):
    r = np.random.default_rng(seed); o = 0
    for _ in range(n): d = r.normal(size=3) * k; o = o + np.sin(P @ d + r.uniform(0, 6))
    return o / n ** .5
# Locks of fur: short ridges that lie down the way the hair grows, tips a little raised.
def coat(F, count, place, flow, L=.02, r=.0042, out=.0012):
    put = F.put; F.put = lambda f, c, rad, k=.0, cut=False: put(f, c, rad - .04, k, cut)   # a lock touches only the field close by
    q = place(rnd, count); e = F.h
    for _ in range(3):
        d = F.sample(q); g = np.stack([F.sample(q + v) - F.sample(q - v) for v in np.eye(3) * e], 1); g /= np.linalg.norm(g, axis=1)[:, None] + 1e-9; q = q - g * d[:, None]
    ok = np.abs(F.sample(q)) < e
    f = flow(q); f = f - g * (f * g).sum(1)[:, None]; f /= np.linalg.norm(f, axis=1)[:, None] + 1e-9; side = np.cross(g, f)
    for a, n, t, b, y in zip(q, g, f, side, ok):
        if not y: continue
        l = L * rnd.uniform(.7, 1.3); w = rnd.uniform(-.25, .25); p = a + t * l * .5 + b * w * l * .5; c = a + t * l + b * w * l * 1.4
        F.limb([(*(a - n * r), r * .8), (*(p - n * (r - out)), r), (*(c - n * (r * .25 - out * .8)), r * .2)], .003)
    del F.put

if which != 'head':
    F = Field((-.155, -.02, -.31), (.155, .235, .275), .0027)
    F.limb([(0, .07, .165, .05), (0, .08, .125, .069), (0, .083, .05, .07), (0, .09, -.05, .07), (0, .102, -.12, .06)], .03)
    F.limb([(0, .108, -.115, .055), (0, .15, -.17, .043), (0, .182, -.2, .037)], .025)
    F.ball((0, .046, .03), (.088, .045, .16), .03); F.ball((0, .092, -.165), (.043, .06, .036), .02)
    for i in range(10): z = .19 - i * .034; F.ball((0, [.112, .134, .143, .143, .143, .146, .15, .154, .16, .17][i], z), (.011, .009, .02), .02)
    for s in S:
        F.ball((s * .06, .074, .125), (.043, .066, .08), .016); F.ball((s * .045, .088, .155), (.034, .045, .045), .025)
        F.limb([(s * .1, .115, .07, .004), (s * .108, .06, .048, .006), (s * .1, .026, .055, .004)], .014, True)       # fold before the thigh
        F.limb([(s * .083, .022, .1, .021), (s * .092, .0175, .035, .018), (s * .09, .0165, .002, .0175)], .008); F.ball((s * .089, .016, -.008), (.0185, .016, .022), .005)
        for j in (-1, 0, 1): F.limb([(s * .089 + j * .0085, .033, -.022, .002), (s * .089 + j * .0092, .007, -.032, .0023)], .003, True)
        F.ball((s * .046, .112, -.115), (.03, .05, .046), .018); F.limb([(s * .078, .13, -.066, .004), (s * .084, .075, -.06, .004)], .014, True)
        d = .014 * s; F.limb([(s * .056, .085, -.125, .034), (s * .064, .036, -.105, .025), (s * .047, .021, -.165, .0195), (s * .037, .0185, -.222 - d, .0175)], .012)
        c = A(s * .036, .0178, -.243 - d); F.ball(c, (.0215, .0178, .024), .007)
        for j in range(4): F.ball(c + A((j - 1.5) * .0098, -.003, -.018 + abs(j - 1.5) * .003), (.0064, .0098, .0095), .0022)
    coat(F, 2300, lambda r, n: np.stack([r.uniform(-.12, .12, n), r.uniform(.03, .17, n), r.uniform(-.142, .21, n)], 1), lambda q: np.stack([q[:, 0] * 2.2, -.16 - q[:, 1] * 1.5, 1. + 0 * q[:, 0]], 1), .017, .0034, .0009)
    def paint(P, N):
        x, y, z = P.T; X = np.abs(x); w = wav(P, 60, 3); fine = wav(P * A(1, .3, 1), 330, 5, 12)
        c = mix(GREY, WARM, sm(.085, .03, y + .008 * w)); c = c * (1 + .13 * fine)[:, None]
        # Mackerel stripes, broken and bent; one dark line along the spine; rings on the legs.
        bend = z + .05 * np.clip(y - .07, -1, 1) + .007 * w + .1 * np.clip(X - .06, 0, 1); band = sm(.12, .72, np.sin(bend * 158 + .8 * np.sin(y * 34 + 9 * z)) + .16 * fine)
        side = sm(.03, .06, y + .012 * w) * sm(-.165, -.135, z); spine = sm(.0115, .0065, X + .0015 * fine) * sm(-.18, -.15, z) * (y > .11)
        legs = ((y < .055) & (z < -.13)) | ((y < .035) & (X > .066)); ring = legs * sm(.3, .8, np.sin(z * 190 + .5 * w))
        c = mix(c, DARK, np.clip(np.maximum.reduce([band * side * .88, spine * .92, ring * .7]), 0, 1))
        # White bib, belly line and socks.
        bib = sm(-.176, -.192, z + .008 * w + .0045 * fine + .28 * np.clip(y - .135, 0, 1) + .55 * np.clip(X - .024, 0, 1)); sock = np.maximum(sm(-.196, -.21, z + .004 * fine) * (y < .05), sm(.0, -.012, z + .004 * fine) * (y < .042) * (X > .066)); low = sm(.03, .018, y + .006 * w) * (X < .1)
        return mix(c, WHITE * (1 + .1 * fine)[:, None], np.maximum.reduce([bib, sock, low]))
    ob = F.finish('tea-cat-body', 6700, floor=0, paint=paint); look('look-tea-cat-body', (20, 90, 160, -40), size=(480, 400), at=(0, .08, 0), wide=.62)
else:
    # The face is modelled with its eyes shut (skin); then the eyes are opened: two holes, lids that lie in the skin and slide over the eyeball.
    F = Field((-.085, -.075, -.085), (.085, .115, .08), .0013)
    F.ball((0, .006, .006), (.0555, .048, .051), .01); F.ball((0, .024, -.016), (.037, .026, .029), .016)
    for s in S:
        F.ball((s * .03, -.011, -.009), (.0285, .0275, .0315), .018)                                                  # cheek
        F.limb([(s * .013, .022, -.0355, .0062), (s * .028, .0215, -.0325, .006), (s * .041, .014, -.022, .004)], .014)
        F.ball((s * .0236, .0085, -.0315), (.0145, .0125, .0125), .012)                                               # the eye under its lid
        F.ball((s * .0086, -.0172, -.0455), (.0132, .0098, .0132), .009)                                              # whisker pad
        tip = A(s * .0465, .078, .004)
        for t in np.linspace(0, 1, 15):
            a = 2.5 - 2.75 * t; b = A(s * (.0325 + .0225 * np.cos(a)), .031 - .02 * t, .0065 + .018 * np.sin(np.pi * t)); mid = (b + tip) / 2 + A(s * (.0045 if t > .5 else -.004) * abs(t - .5) * 2, 0, .0045 * np.sin(np.pi * t)); F.limb([(*b, .0052), (*mid, .0034), (*tip, .0021)], .0028)
        for j in range(6): F.limb([(s * (.02 + .004 * j), .036, .0005 + .001 * j, .0024), (s * (.031 + .0033 * j), .055 - j * .004, .0, .0007)], .001)
    F.limb([(0, .021, -.0365, .0125), (0, .006, -.0465, .0098), (0, -.003, -.0525, .0068)], .012); F.ball((0, -.0285, -.0385), (.0105, .0072, .0112), .007)
    F.ball((0, -.026, .03), (.042, .036, .034), .014)
    coat(F, 420, lambda r, n: np.stack([r.uniform(-.05, .05, n), r.uniform(-.018, .03, n), r.uniform(.004, .055, n)], 1), lambda q: np.stack([q[:, 0] * 7, q[:, 1] * 5 - .15, 1 + 0 * q[:, 0]], 1), .0095, .0019, .0003)
    F.soften(); skin = Field((-.085, -.075, -.085), (.085, .115, .08), .0013); skin.a = F.a.copy()
    CANT = np.radians(13); AX, C0 = .0104, A(.0236, .0082); LX, LQ = .0135, .0102; e1, e2 = A(np.cos(CANT), np.sin(CANT)), A(-np.sin(CANT), np.cos(CANT))
    def local(P): X = np.abs(P[:, 0]) - C0[0]; Y = P[:, 1] - C0[1]; return X * e1[0] + Y * e1[1], X * e2[0] + Y * e2[1]
    def on(p, q, s, off=0.):   # the point of the skin before (p, q) of eye s, and its normal; off: height over the skin
        p, q = np.broadcast_arrays(np.asarray(p, float), np.asarray(q, float)); X = C0[0] + p * e1[0] + q * e2[0]; Y = C0[1] + p * e1[1] + q * e2[1]; return drop(s * X, Y, off)
    def drop(X, Y, off=0.):
        X, Y = np.broadcast_arrays(np.asarray(X, float), np.asarray(Y, float)); sh = X.shape; P = np.stack([X.ravel(), Y.ravel(), np.full(X.size, -.08)], 1); hit = np.zeros(len(P), bool)
        for _ in range(90): d = skin.sample(P); P[:, 2] += np.clip(d, -.002, .002) * .7
        N = grad(P); return (P + N * np.broadcast_to(off, sh).ravel()[:, None]).reshape(*sh, 3), N.reshape(*sh, 3)
    def grad(P): N = np.stack([skin.sample(P + d) - skin.sample(P - d) for d in np.eye(3) * .0015], 1); return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9)
    def dusk(P, N): return np.clip(1 - 1.05 * sum(w * np.clip(d - skin.sample(P + N * d), 0, d) / d for d, w in ((.008, .3), (.02, .35), (.045, .35), (.08, .25))), .18, 1)
    def paint(P, N):
        x, y, z = P.T; X = np.abs(x); w = wav(P, 150, 7); f = np.stack([x * 14, y * 9 - .1, .35 + 0 * z], 1); f /= np.linalg.norm(f, axis=1)[:, None]; fine = wav(P - f * (P * f).sum(1)[:, None] * .8, 620, 8, 12)
        c = mix(GREY, WARM, sm(.0, -.03, y) * .5 + sm(.03, -.03, z + .02) * .25); c = c * (1 + .19 * fine)[:, None]; ear = (y > .031 + .5 * np.clip(.045 - X, 0, 1) + .25 * np.clip(-z - .004, 0, 1)) & (X > .014) & (z > -.0125); face = sm(-.008, -.024, z)
        # The M on the forehead, lines over the skull, the line from the eye and two on the cheek.
        lines = sm(.2, .6, np.cos(x * 470 + .25 * w)) * sm(.0195, .0265, y) * (X < .03) * ~ear; m = sm(.0026, .0012, np.abs(y - .031 + .35 * np.abs(X - .0135))) * (X < .026) * face
        eye = sm(.0032, .0012, np.abs(y - .012 + .25 * (X - .036))) * sm(.0355, .038, X) * sm(.03, .0, z); ch = sm(.0033, .0014, np.abs(np.mod(y + .02 + .3 * (X - .03) + .001 * w, .0145) - .007)) * sm(.036, .041, X) * sm(.03, -.0, z) * (y < .003)
        c = mix(c, DARK, np.clip(np.maximum.reduce([lines, m, eye * .9, ch * .8]) * (1 + .2 * fine), 0, 1) * .95); c = mix(c, DARK, ear * sm(-.2, .3, N[:, 2]) * .45)
        # Paler fur round the eyes, two faint bars over the lid, white muzzle and blaze, pink skin in the ears.
        p, q = local(P); e = np.hypot(p / .0135, q / .0105); c = mix(c, WARM * 1.45 * (1 + .12 * fine)[:, None], sm(1.7, 1.1, e) * face * .55); bar = sm(.35, .75, np.cos(p * 900 + 40 * q)) * sm(.0005, .0035, q) * sm(1.7, 1.2, e) * face; c = mix(c, DARK, bar * .5)
        inn = ear * sm(.1, -.35, N[:, 2]) * sm(.041, .05, y) * sm(.078, .068, y); c = mix(c, PINK, inn * .85)
        muzzle = sm(1.12, .86, np.hypot(X / .027, (y + .0205 + .0012 * w) / .0165) + (z > -.02) * 9 + .06 * fine); blaze = sm(.0056, .003, X + .0006 * w + .12 * np.clip(y, 0, 1)) * sm(.019, .006, y) * (z < -.03); chin = sm(-.028, -.036, y + .0015 * w + .0012 * fine)
        return mix(c, WHITE * (1 + .07 * fine)[:, None], np.maximum.reduce([muzzle, blaze, chin]))
    # Meshes that belong to the skin: grids of points, written like finish() does.
    def emit(name, parts):
        P, N, C, H, T = [], [], [], [], []; n = 0
        for p, nn, c, h, t in parts: P.append(p); N.append(nn); C.append(np.broadcast_to(c, p.shape)); H.append(np.broadcast_to(h, len(p))); T.append(t + n); n += len(p)
        P, N, C, H, T = (np.concatenate(q) for q in (P, N, C, H, T)); lo, size = P.min(0), P.max(0) - P.min(0)
        with open(os.path.join(ROOT, 'models', name + '.bin'), 'wb') as f:
            f.write(struct.pack('<4sII6f', b'CARC', n, len(T), *lo, *size)); f.write(np.round((P - lo) / size * 65535).astype('<u2').tobytes()); f.write(b'\0\0' * (n & 1))
            f.write(np.concatenate([np.round(N * 127).astype(np.int8).view(np.uint8), np.round(H * 255).astype(np.uint8)[:, None]], 1).tobytes()); f.write(np.concatenate([np.round(np.sqrt(np.clip(C, 0, 1)) * 255).astype(np.uint8), np.zeros((n, 1), np.uint8)], 1).tobytes()); f.write(T.astype('<u2').tobytes())
        me = bpy.data.meshes.new(name); me.from_pydata(np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).tolist(), [], T.tolist()); me.shade_smooth(); a = me.color_attributes.new('shade', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([C * H[:, None], np.ones((n, 1))], 1).ravel()); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        print(f'CARVED {name}: {len(T)} triangles, {n} vertices'); return ob
    def grid(P, N):   # (rows, columns, 3) -> points, normals, triangles facing along the normals
        r, k = P.shape[:2]; T = np.array([t for j in range(r - 1) for i in range(k - 1) for t in ((j * k + i, j * k + i + 1, (j + 1) * k + i + 1), (j * k + i, (j + 1) * k + i + 1, (j + 1) * k + i))]); P, N = P.reshape(-1, 3), N.reshape(-1, 3)
        f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T if (f * N[T].sum(1)).sum() > 0 else T[:, ::-1]; return P, N, T
    # Lids in three positions: wide open, half, shut. Rows run from under the fur to the dark edge and round it to the eyeball.
    K = 19; cols = np.sin(np.linspace(-1, 1, K) * np.pi / 2) * LX; inside = np.sqrt(np.clip(1 - (cols / AX) ** 2, 0, 1)); taper = .3 + .7 * sm(LX, AX * .8, np.abs(cols))
    line = -.0024 * np.clip(1 - (cols / AX) ** 2, 0, 1)                                                              # where they meet: a hanging curve between the corners
    states = []
    for l in (0., .5, 1.):
        parts = []
        for s in S:
            for up in (1, -1):
                far = up * LQ * np.sqrt(np.clip(1 - (cols / LX) ** 2, 0, 1)); wide = (.0068 if up > 0 else -.0054) * inside ** (1. if up > 0 else 1.15); edge = wide + (line - wide) * l; w = .00085 * taper * (1 if up > 0 else .75)
                back = edge + up * w; rows = [(far, -.0006)] + [(far + (back - far) * t, o) for t, o in ((.3, -.0001), (.6, .0002), (.85, .0003))] + [(back, .00035), (back, .00036), (edge + up * .0002, .0004), (edge, .0001), (edge + up * .0001, -.0016)]
                G = [on(cols, q, s, o) for q, o in rows]; P, N, T = grid(np.stack([g[0] for g in G]), np.stack([g[1] for g in G])); parts.append([P, N, None, None, T, np.repeat(np.arange(len(rows)) >= 5, K)])
        states.append(parts)
    for shape in states:
        for part, shut in zip(shape, states[2]): c = paint(shut[0], shut[1]); c[shut[5]] = DARK * .45; part[2] = c; part[3] = np.where(shut[5], 1, dusk(shut[0], shut[1]))
    lids = [emit(f'tea-cat-lid{i}', [q[:5] for q in shape]) for i, shape in enumerate(states)]
    # Eyeball: the skin again, a little deeper. Dark round the iris, gold towards the pupil.
    parts = []; RIM, IRIS, GOLD = A(.012, .014, .006), A(.105, .125, .02), A(.25, .2, .035)
    for s in S:
        for size, off, tone in (((.0126, .0094), -.0014, 1), ((.0028, .0064), -.0008, 0)):
            r = np.linspace(0, 1, 9 if tone else 5)[:, None]; a = np.linspace(0, 2 * np.pi, 25)[None]; P, N = on(r * np.cos(a) * size[0], r * np.sin(a) * size[1], s, off)
            if not tone: P, N = drop(s * (C0[0] - .0004 + r * np.cos(a) * size[0]), C0[1] + r * np.sin(a) * size[1], off)
            R = np.repeat(r[:, 0], 25); c = mix(mix(np.broadcast_to(GOLD, (len(R), 3)), IRIS, sm(.25, .55, R)), RIM, sm(.7, .9, R)) if tone else np.full((len(R), 3), .002); P, N, T = grid(P, N); parts.append([P, N, c, 1., T])
    ball = emit('tea-cat-eye', parts)
    # Nose, and under it the Y of the mouth.
    def cord(xy, r, col, n=5):
        xy = np.array(xy, float); t = np.linspace(0, 1, len(xy)); tt = np.linspace(0, 1, 4 * len(xy) - 3); from_ = np.stack([np.interp(tt, t, xy[:, i]) for i in (0, 1)], 1)
        for _ in range(3): from_[1:-1] = (from_[:-2] + 2 * from_[1:-1] + from_[2:]) / 4
        P, N = drop(from_[:, 0], from_[:, 1]); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; b = np.cross(N, d); w = r * np.sin(np.linspace(.35, np.pi * .93, len(P)))[:, None]; rows = [(P + b * w * np.cos(a) + N * (w * np.sin(a) * .5 - .00002), N) for a in np.linspace(-.3, np.pi + .3, n)]
        P, N, T = grid(np.stack([q[0] for q in rows]), np.stack([q[1] for q in rows])); return [P, N, col, 1., T]
    r = np.linspace(0, 1, 6)[:, None]; a = np.linspace(0, 2 * np.pi, 25)[None]; y0 = -.0068; X = r * np.cos(a) * .0062 * (1 + .28 * np.sin(a)); Y = y0 + r * np.sin(a) * .0043
    P, N = drop(X, Y, .0012 * (1 - r ** 3) - .0002 + 0 * a); P, N, T = grid(P, N); N = N + np.stack([np.repeat(r, 25, 1).ravel() * np.tile(np.cos(a[0]), 6), np.repeat(r, 25, 1).ravel() * np.tile(np.sin(a[0]), 6), 0 * P[:, 0]], 1) * .5; N /= np.linalg.norm(N, axis=1)[:, None]
    hole = sm(.0013, .0006, np.hypot(np.abs(P[:, 0]) - .0033, (P[:, 1] + .0083) * 1.4)); parts = [[P, N, mix(np.broadcast_to(NOSE * 1.15, P.shape), DARK * .6, hole), 1., T]]; LIP = A(.075, .04, .034)
    parts.append(cord([(0, -.0102), (0, -.0135), (0, -.0165), (0, -.0192)], .0006, LIP))
    for s in S: parts.append(cord([(0, -.0185), (s * .0025, -.0215), (s * .0065, -.0238), (s * .011, -.0236), (s * .0155, -.021)], .0007, LIP))
    nose = emit('tea-cat-nose', parts)
    # Holes for the eyes, under the lids; normals and shade of the head still come from the closed skin.
    for s in S:
        c, n = on(0., 0., s); R = turn(0, 0, 0); R = A([s * e1[0], s * e2[0], 0], [e1[1], e2[1], 0], [0, 0, 1]); F.ball(c.reshape(3) + A(0, 0, .001), (.0121, .0087, .012), 0, True, R)
    F.sample = skin.sample; F.finish('tea-cat-head', 7200, paint=paint)
    for ob in lids[1:]: ob.hide_render = True
    look('look-tea-cat-open', (0, 35, 90), size=(560, 520), at=(0, .015, 0), wide=.19); lids[0].hide_render = True; lids[1].hide_render = False
    look('look-tea-cat-half', (0, 35, 90), size=(560, 520), at=(0, .015, 0), wide=.19); lids[1].hide_render = True; lids[2].hide_render = False
    look('look-tea-cat-shut', (0, 35, 90), size=(560, 520), at=(0, .015, 0), wide=.19)
