"""Bronze bell of the lookout, put together in src/world/tea-carved.js: tea-bellcore (origin: the pin it swings on; 0 bronze, 2 dark loop),
tea-belltext and tea-bellrelief (1 rubbed relief; a quarter, set four times), tea-clapper (origin .075 below;
0 iron, 1 bronze, 2 rope), tea-bellhalf (one end of the frame, set twice) and tea-bellbeam (origin on the floor; 0 wood, 1 rope, 2 iron). tea-bell.py bell|frame"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tea_kit import *
which = sys.argv[-1]; S = (-1, 1); fresh()
# Two strands laid round each other.
def rope(M, pts, r, m, pitch=.03, n=8, closed=False):
    P = np.asarray(pts, float); L = len(P); V = []; F = []; u = None; s = 0
    for i in range(L):
        t = unit(P[(i + 1) % L] - P[i - 1]) if closed else unit(P[min(L - 1, i + 1)] - P[max(0, i - 1)]); u = unit(np.cross((0, 1, 0) if abs(t[1]) < .9 else (1, 0, 0), t)) if u is None else unit(u - t * (u @ t)); w = np.cross(t, u)
        if i: s += np.linalg.norm(P[i] - P[i - 1])
        for j in range(n): a = j / n * TAU; q = r * (.8 + .28 * abs(np.cos(a - s / pitch * np.pi))); V.append(P[i] + (u * np.cos(a) + w * np.sin(a)) * q)
    for i in range(L if closed else L - 1):
        for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; c = (i + 1) % L * n; F.append((a, b, c + (j + 1) % n, c + j))
    if not closed: F += [range(n), range((L - 1) * n, L * n)]
    M.add(V, F, m, 70)
if which == 'bell':
    M = Model(); prof = [(0, -.05), (.03, -.0505), (.046, -.053), (.06, -.0578), (.073, -.0645), (.084, -.0725), (.0925, -.082), (.0985, -.0925), (.1025, -.104), (.1075, -.112), (.1115, -.114), (.1115, -.119), (.1085, -.121), (.1095, -.145), (.1125, -.18), (.116, -.215), (.1195, -.245), (.1235, -.25), (.1235, -.256), (.121, -.259), (.1245, -.272), (.129, -.288), (.134, -.302), (.1385, -.311), (.1425, -.314), (.144, -.32), (.143, -.327), (.149, -.343), (.156, -.354), (.1585, -.362), (.157, -.369), (.148, -.37), (.132, -.33), (.112, -.25), (.102, -.16), (.088, -.1), (.05, -.07), (0, -.066)]
    M.lathe(prof, 0, n=44, ang=32); core = M; T = Model(); M = Model()
    R = lambda y: np.interp(-y, [-q[1] for q in prof[:29]], [q[0] for q in prof[:29]])
    on = lambda a, y, d=0.: A(np.sin(a) * (R(y) + d), y, np.cos(a) * (R(y) + d)); nor = lambda a: A(np.sin(a), 0, np.cos(a))
    for i in range(4):                                                    # lotus leaves over the shoulder
        a = i / 16 * TAU; Y = lambda v: np.interp(v, np.linspace(0, 1, 6), [-.0545, -.0605, -.068, -.077, -.088, -.1]); wd = lambda v: .0095 * (.55 + .75 * v) * np.sqrt(max(0, 1 - max(0, (v - .62) / .38) ** 2)) + .0004
        M.sheet(lambda u, v: on(a + (.5 - u) * 2 * wd(v) / R(Y(v)), Y(v), .0004 + .0024 * (1 - abs(2 * u - 1)) ** .6 * (1 if .02 < v < .98 else .2)), 4, 7, 1, ang=80)
    for k in range(4):
        a0 = k * TAU / 4 + .78
        for i in range(0 if k else 3):                                                 # nine bosses in a frame, four times
            for j in range(3):
                a = a0 + (j - 1) * .205; y = -.142 - i * .036; M.lathe([(.0105, -.002), (.0105, .001), (.0075, .0028), (.007, .0065), (.0045, .0098), (0, .0108)], 1, n=8, at=on(a, y), R=np.stack([np.cross(nor(a), (0, -1, 0)), nor(a), A(0, -1, 0)], 1), ang=50)
        for s in S if not k else ():
            a = a0 + s * .345; M.tube([on(a, y, .0008) for y in np.linspace(-.121, -.2465, 4)], .0024, 1, n=6)
        if not k: M.tube([on(a0 + t, -.236, .0008) for t in np.linspace(-.345, .345, 7)], .0021, 1, n=6)
        # Two characters between the frames, cast with the bell.
        for q, ch in enumerate(('聽雨', '候風', '夜靜', '茶香')[k]):
            c = bpy.data.curves.new('t', 'FONT'); c.body = ch; c.font = bpy.data.fonts.load(r'C:\Windows\Fonts\msjhbd.ttc') if os.path.exists(r'C:\Windows\Fonts\msjhbd.ttc') and not os.path.exists(r'C:\Windows\Fonts\kaiu.ttf') else bpy.data.fonts.load(r'C:\Windows\Fonts\kaiu.ttf'); c.size = .05; c.extrude = .0016; c.resolution_u = 1; c.offset = .0007
            o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update(); me = o.to_mesh(); V = np.array([v.co[:] for v in me.vertices]); F = [list(p.vertices) for p in me.polygons]; o.to_mesh_clear(); bpy.data.objects.remove(o)
            V[:, :2] -= (V[:, :2].max(0) + V[:, :2].min(0)) / 2; a = k * TAU / 4 + V[:, 0] / .114; y = (-.157, -.213)[q] + V[:, 1]; r = R(y) + V[:, 2] + .0004; T.add(np.stack([np.sin(a) * r, y, np.cos(a) * r], 1), F, 1, 30)
    for i in range(3):                                                    # running clouds above the lip
        a = i / 12 * TAU; p = []
        for t in np.linspace(0, 1, 13): e = t * TAU * 1.3 + np.pi * .5; q = .0125 * (1 - .72 * t); p.append(on(a + (q * np.cos(e)) / .13, -.285 + q * np.sin(e) * .95, .0012))
        M.tube([on(a + x, y, .0012) for x, y in ((-.27, -.2935), (-.22, -.2925), (-.17, -.288), (-.12, -.2805), (-.06, -.2745))] + p, lambda t: .0026 * (1 - .45 * t), 1, n=6)
    F = Field((-.075, -.08, -.04), (.075, .025, .04), .0016)               # loop: a dragon with two heads bites the crown
    arc = [(-.05, -.052), (-.053, -.036), (-.046, -.017), (-.028, -.002), (0, .0045), (.028, -.002), (.046, -.017), (.053, -.036), (.05, -.052)]
    F.limb([(x, y, 0, .0115 - .0015 * abs(x) / .05) for x, y in arc], .004)
    for i in range(11): t = i / 10 * 2 - 1; x = t * .044; y = .0045 - .02 * abs(t) ** 2.6; F.limb([(x, y + .008, 0, .0045), (x + .004 * np.sign(t + 1e-9), y + .0165, 0, .0012)], .002)
    for s in S:
        F.ball((s * .053, -.039, 0), (.0155, .0145, .0155), .004); F.ball((s * .061, -.053, 0), (.0135, .0115, .0135), .004); F.limb([(s * .047, -.052, -.011, .003), (s * .064, -.05, -.01, .002)], .001, True); F.limb([(s * .047, -.052, .011, .003), (s * .064, -.05, .01, .002)], .001, True)
        for e in S: F.ball((s * .0585, -.0375, e * .0105), .0052, .001); F.limb([(s * .049, -.032, e * .008, .004), (s * .04, -.022, e * .0165, .0032), (s * .03, -.017, e * .021, .001)], .002); F.limb([(s * .043, -.045, e * .011, .0045), (s * .034, -.049, e * .02, .001)], .002); F.limb([(s * .062, -.044, e * .006, .003), (s * .069, -.046, e * .009, .001)], .001)
        for j in range(7): x = s * (.05 - .0068 * j); y = np.interp(abs(x), [0, .028, .046, .053], [.0045, -.002, -.017, -.03]); [F.ball((x, y, e * .0105), (.0042, .0042, .0026), .0008) for e in S]
    core.field(F, 2300, 2, soften=1); core.save('tea-bellcore', reach=.03, dim=.8, rays=24); T.save('tea-belltext', reach=.006, dim=.3, rays=8); M.save('tea-bellrelief', reach=.012, dim=.6, rays=16); look('look-tea-bell', (0, 45, 90), size=(620, 700), at=(0, -.18, 0), wide=.42)
    M = Model(); M.tube([(0, 0, 0), (0, -.235, 0)], .006, 0, n=8); M.lathe([(0, -.224), (.012, -.226), (.024, -.236), (.029, -.25), (.0275, -.265), (.018, -.277), (.0085, -.281), (.006, -.29), (0, -.292)], 1, n=18)
    rope(M, [(.004 * np.sin(y * 9), y, .003 * np.sin(y * 7 + 1)) for y in np.linspace(-.283, -.735, 46)], .0072, 2, .03)
    M.lathe([(0, -.725), (.011, -.73), (.0145, -.742), (.0125, -.755), (.008, -.76)], 2, n=12)
    for i in range(16): a = i * 2.4; q = .0075 * np.sqrt((i + .5) / 16); d = A(np.cos(a), 0, np.sin(a)); M.tube([d * q + (0, -.755, 0), d * q * 1.5 + (0, -.785, 0), d * (q * 2.1 + .001 * (i % 3)) + (0, -.82 - .006 * (i % 4), 0)], .0026, 2, n=5)
    M.save('tea-clapper', reach=.02, dim=.7)
else:
    y = 1.64; M = Model(); rnd = np.random.default_rng(2)
    def pole(a, b, r, seed, n=12, seg=22, knots=4):   # a debarked trunk: taper, knots, a slight bend, checks at the ends
        q = np.random.default_rng(seed); a, b = A(*a), A(*b); t = unit(b - a); u = unit(np.cross(t, (0, 0, 1) if abs(t[2]) < .8 else (1, 0, 0))); w = np.cross(t, u); L = np.linalg.norm(b - a); kn = [(q.uniform(.1, .9), q.uniform(0, TAU), q.uniform(.12, .3)) for _ in range(knots)]; ph = q.uniform(0, 6, 4); V = []; F = []; ss = np.r_[0, .012, np.linspace(.03, .97, seg - 3), .988, 1]
        for i, s in enumerate(ss):
            c = a + t * L * s + (u * np.sin(s * 4 + ph[0]) + w * np.sin(s * 5 + ph[1])) * r * .16
            for j in range(n):
                e = j / n * TAU; k = r * (1.06 - .12 * s) * (1 + .05 * np.sin(2 * e + ph[2] + s * 3) + .035 * np.sin(3 * e + ph[3] - s * 5)) * (.9 if i in (0, len(ss) - 1) else 1)
                for z, ang, h in kn: d = np.angle(np.exp(1j * (e - ang))); k += r * h * np.exp(-((s - z) * L / .035) ** 2 - (d / .5) ** 2)
                V.append(c + (u * np.cos(e) + w * np.sin(e)) * k)
        m = len(ss); F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)] + [range(n), range((m - 1) * n, m * n)]; M.add(V, F, 0, 45)
    # Turns of rope round what two or three poles share: half planes n through c, wrapped tightly round the points of the section.
    def bind(c, ax, ra, rb, turns, tilt, seed, r=.0085):
        ax = unit(ax); u = unit(np.cross(ax, (0, 1, .1))); w = np.cross(ax, u); p = []
        for t in np.linspace(0, 1, turns * 13 + 1): e = t * turns * TAU; k = (t - .5) * turns * r * 1.95; q = u * np.cos(e) * ra + w * np.sin(e) * rb; p.append(A(*c) + q + ax * (k + tilt * np.cos(e) * ra))
        rope(M, p, r, 1, .034, n=6)
    for s in (1,):
        for t in S: pole((s * .56, -.12, t * .44), (s * .43 - t * .012, y + .36, -t * .085), .038, 7 + s * 2 + t)
        pole((s * .52, .42, -.36), (s * .52, .44, .36), .022, 20 + s, 9, 12, 2)
        # One lashing crosses over the beam, one binds the poles above it; the short bars are tied at both ends.
        for tl in S: bind((s * .444, y + .105, 0), (1, 0, tl * .0), .073, .094, 3, tl * .55, 1)
        bind((s * .438, y + .215, 0), (-s * .07, 1, 0), .062, .092, 4, 0, 2)
        for t in S: bind((s * .521, .43, t * .315), (-s * .07, 1, -t * .28), .047, .062, 3, .35, 3, .0068)
        e = rnd.uniform(-.02, .02); rope(M, curve([(s * .444, y + .02, .092), (s * .45, y - .03, .1), (s * .447 + e, y - .11, .098), (s * .452 + e, y - .16, .1)], 5), .0085, 1, .034, n=6)
    M.save('tea-bellhalf', reach=.05, dim=.8, rays=20, low=.3); M = Model()
    pole((-.74, y + .115, .012), (.72, y + .1, -.01), .052, 31, 14, 26, 5); pole((-.55, .5, .27), (.55, .47, .27), .02, 40, 9, 14, 3)
    # Iron: a strap over the beam and the ring the loop hangs in.
    M.tube([(0, y + .107 + .0585 * np.sin(a), .0585 * np.cos(a)) for a in np.arange(26) / 26 * TAU], .0085, 2, n=8, closed=True, flat=.55, up=(1, 0, 0)); M.lathe([(0, .0), (.012, .001), (.012, .009), (.006, .012), (0, .012)], 2, n=6, at=(0, y + .165, 0))
    M.tube([(0, y + .021 + .03 * np.sin(a) * 1.15, .02 * np.cos(a)) for a in np.arange(20) / 20 * TAU], .0055, 2, n=8, closed=True)
    M.save('tea-bellbeam', reach=.05, dim=.8, rays=20, low=.3); look('look-tea-bellframe', (0, 40), size=(700, 900), at=(0, 1, 0), wide=2.4)
