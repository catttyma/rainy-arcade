"""Things that lie about on the roofs: tyre, bucket, chair, stool, foam box, brick, flower pots, laundry basket. blender -b -P tools/blender/roofs-loose.py -- 1|2"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from roofskit import *
fresh(); rnd = np.random.default_rng(11); which = sys.argv[-1]; st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); made = []
if which == '1':
    # --- scooter tyre lying flat, y 0 the ground: tread of slanting blocks, beads, rings on the walls ---
    m = Model(); W = .07; prof = [(.196, .030), (.190, .022), (.194, .012), (.208, .006), (.224, .0045), (.229, .008), (.236, .0045), (.262, .006), (.283, .016), (.293, .030), (.2985, .048), (.300, .070)]; prof = prof + [(r, 2 * W - y) for r, y in prof[-2::-1]]; L = len(prof); n = 40; V, F = [], []
    for i in range(n):
        a = i / n * TAU
        for j, (r, y) in enumerate(prof):
            k = 0
            if 8 <= j <= L - 9: side = np.sign(y - W); q = (i + (0 if j in (8, 9, L - 9, L - 10) else 2) * (1 if side <= 0 else -1) + (2 if side > 0 else 0)) % 4; k = .0088 if q >= 2 else 0; k = -.004 if j == L // 2 else k
            V.append((np.cos(a) * (r + k), y, np.sin(a) * (r + k)))
    for i in range(n):
        for j in range(L - 1): b = (i + 1) % n * L; F.append((i * L + j, b + j, b + j + 1, i * L + j + 1))
    inner = [(.196, .030), (.216, .020), (.262, .022), (.284, .045), (.287, .070), (.284, .095), (.262, .118), (.216, .120), (.196, .110)]; m.add(V, [f[::-1] for f in F], 0, 38, fix=False); m.lathe([(r, y) for r, y in inner], 0, 40, ang=60, fix=False, var=70); m.parts[-1] = (m.parts[-1][0], [f for f in m.parts[-1][1] if len(f) == 4], *m.parts[-1][2:])
    made.append(m.save('roofs-tyre', reach=.06, floor=0))
    # --- bucket: 0 plastic, 1 wire ---
    m = Model(); m.lathe([(0, .010), (.092, .010), (.098, 0), (.106, .0), (.1085, .010), (.112, .050), (.1155, .054), (.1185, .054), (.1335, .205), (.1395, .207), (.1400, .218), (.1345, .220), (.1365, .240), (.1435, .243), (.1445, .252), (.1405, .257), (.1370, .255), (.1330, .236), (.103, .018), (0, .017)], 0, 44, r=[0, .003, .003, .003, .003, .001, .001, .001, .002, .002, .002, .002, .003, .003, .003, .003, .003, .003, .006, 0], k=2)
    for s in (-1, 1): m.box((s * .1455, .226, 0), (.018, .034, .034), 0, .005); m.lathe([(0, -.004), (.0075, -.004), (.0075, .004), (0, .004)], 0, 10, at=(s * .156, .228, 0), R=turn(0, 0, 90), r=[0, .002, .002, 0], k=1)
    arc = [(np.cos(t) * .152, .228 + np.sin(t) * .040, np.sin(t) * .146) for t in np.linspace(0, np.pi, 25)]; m.tube(arc, .0027, 1, 6); m.tube(arc[9:16], .0095, 0, 10, var=150); made.append(m.save('roofs-bucket', reach=.12, floor=0))
    # --- chair: 0 moulded shell, 1 tube frame, 2 feet ---
    m = Model()
    def seat(u, v): x = (u - .5) * 2; z = (v - .5) * 2; return ((.215 - .012 * z) * np.sign(x) * abs(x) ** .94, .436 - .020 * (1 - x * x) * (1 - z * z * .6) - .030 * st(.72, 1, z) ** 1.4 + .010 * abs(x) ** 6 - .014 * abs(x) ** 14, .205 * z + .012)
    def back(u, v): x = (u - .5) * 2; t = (v - .5) * 2; w = .208 - .016 * v - .030 * abs(t) ** 6; return (w * x, .485 + v * .345 + .014 * (1 - x * x), -.212 - .078 * v - .038 * (1 - x * x) + .007 * abs(x) ** 8)
    m.sheet(lambda u, v: seat(1 - u, v), 14, 9, 0, thick=-.0075); hole = lambda i, j: 4 <= j <= 5 and 3 <= i <= 10; m.sheet(back, 14, 9, 0, thick=.0075, hole=hole)
    for s in (-1, 1):
        m.tube(curve(fillet([(s * .222, .008, .232), (s * .196, .400, .196), (s * .192, .418, .10), (s * .192, .418, -.13), (s * .196, .44, -.202), (s * .188, .60, -.236), (s * .176, .825, -.292)], .05, 4), 1), .0125, 1, 10); m.tube([(s * .196, .405, -.175), (s * .222, .008, -.232)], .0125, 1, 10)
        for z in (.232, -.232): m.lathe([(0, 0), (.0155, 0), (.0165, .004), (.0155, .030), (.0125, .032)], 2, 12, at=(s * .2225, 0, z), r=[0, .003, .002, .002, 0], k=1)
        m.tube([(s * .2115, .185, .213), (s * .2115, .185, -.213)], .0085, 1, 8)
        for y, z in ((.545, -.262), (.765, -.312)): m.lathe([(0, -.003), (.009, -.002), (.009, .002), (0, .004)], 1, 8, at=(s * (.186 - (y - .5) * .05), y, z - .002), R=turn(0, 90, 0))
    m.tube([(-.2115, .185, 0), (.2115, .185, 0)], .0085, 1, 8); m.tube([(-.193, .409, .11), (.193, .409, .11)], .009, 1, 8); m.tube([(-.193, .409, -.12), (.193, .409, -.12)], .009, 1, 8); made.append(m.save('roofs-chair', reach=.12, floor=0))
    # --- stool of one moulding ---
    m = Model(); sq = lambda a, k, n=5: (np.cos(a) * k / (abs(np.cos(a)) ** n + abs(np.sin(a)) ** n) ** (1 / n), np.sin(a) * k / (abs(np.cos(a)) ** n + abs(np.sin(a)) ** n) ** (1 / n)); n = 24
    rows = [(.012, .4475), (.0145, .4530), (.050, .4535), (.054, .4510), (.058, .4510), (.062, .4535), (.108, .4548), (.122, .4530), (.1300, .4470), (.1335, .4380), (.1375, .4060), (.1420, .4030), (.1425, .3960), (.1385, .3950), (.1330, .4030), (.1270, .4400), (.118, .4465), (.012, .4465)]
    V = [(x, y, z) for r, y in rows for x, z in (sq(i / n * TAU, r, 2 + 3 * min(1, r / .12)) for i in range(n))]; K = len(rows); m.add(V, [(j * n + i, j * n + (i + 1) % n, (j + 1) % K * n + (i + 1) % n, (j + 1) % K * n + i) for j in range(K) for i in range(n)], 0, 50)
    for q in range(4):
        m.frame(R=turn(45 + 90 * q, 0, 0)); leg = lambda u, v: ((u - .5) * 2 * (.064 - .031 * v ** .7), .428 - .428 * v, .160 + .050 * v - .92 * (.064 - .031 * v ** .7) * (abs((u - .5) * 2) ** 1.7) + .0035 * np.cos((u - .5) * TAU * 3) * (1 - v * .5)); m.sheet(leg, 8, 3, 0, thick=.0065); m.box((0, .004, .196), (.046, .008, .022), 0, .003)
        m.frame(R=turn(90 * q, 0, 0)); m.box((0, .205, .140), (.235, .032, .007), 0, .002); m.box((0, .232, .1385), (.180, .006, .014), 0, .002)
    m.frame(); made.append(m.save('roofs-stool', reach=.10, floor=0))
    row(made, .12); keep('roofs-loose'); look('look-roofs-loose', (180, 150), size=(1500, 620), at=(1.0, .33, 0), wide=2.3)
else:
    # --- foam box: moulded walls with a thicker rim, feet and hand holds ---
    m = Model(); n = 3
    def rr(w, d, c):   # rounded rectangle, 4 x n points, plus two on each long side so that the wall can carry dents
        p = []; 
        for q, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for i in range(n): a = (q + i / (n - 1)) * np.pi / 2; p.append((sx * (w - c) + np.cos(a) * c, sz * (d - c) + np.sin(a) * c))
            a, b = p[-1], ((-1, 1), (-1, -1), (1, -1), (1, 1))[q]; e = (b[0] * (w - c) + np.cos((q + 1) * np.pi / 2) * c, b[1] * (d - c) + np.sin((q + 1) * np.pi / 2) * c)
            for t in (.5,): p.append((a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t))
        return p
    rows = [(.262, .192, .024, .000), (.271, .201, .030, .205), (.279, .209, .032, .213), (.280, .210, .032, .268), (.272, .202, .028, .2795), (.262, .192, .022, .2795), (.250, .180, .022, .2690), (.246, .176, .020, .2620), (.236, .166, .026, .034), (.222, .152, .026, .026)]
    V = [(x + .0025 * np.sin(y * 17 + x * 9 + j), y, z + .0022 * np.sin(x * 14 + y * 21)) for j, (w, d, c, y) in enumerate(rows) for x, z in rr(w, d, c)]; K = len(rows); N = len(rr(1, 1, .1)); F = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(K - 1) for i in range(N)]; m.add(V, F + [range(N), range((K - 1) * N, K * N)], 0, 42)
    for s in (-1, 1): m.box((s * .2795, .196, 0), (.012, .016, .15), 0, .005)
    made.append(m.save('roofs-foam', reach=.14, floor=0))
    # The same for the beds, full of earth: neither bottom nor inner depth.
    m = Model(); R2 = rows[:-2] + [(.240, .170, .022, .190)]; V = [(x + .0025 * np.sin(y * 17 + x * 9 + j), y, z + .0022 * np.sin(x * 14 + y * 21)) for j, (w, d, c, y) in enumerate(R2) for x, z in rr(w, d, c)]; K = len(R2); m.add(V, [((j + 1) * N + i, (j + 1) * N + (i + 1) % N, j * N + (i + 1) % N, j * N + i) for j in range(K - 1) for i in range(N)], 0, 42, fix=False)
    for s in (-1, 1): m.box((s * .2795, .196, 0), (.012, .016, .15), 0, .0)
    made.append(m.save('roofs-bed', reach=.14, floor=0))
    # --- brick with a frog, chipped ---
    m = Model(); F = Field((-.125, -.01, -.065), (.125, .075, .065), .003); bx = lambda c, s, r: (lambda x, y, z: (lambda q: np.sqrt(sum(np.maximum(a, 0) ** 2 for a in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r)([abs(x - c[0]) - s[0] + r, abs(y - c[1]) - s[1] + r, abs(z - c[2]) - s[2] + r]))
    F.put(bx((0, .03, 0), (.1075, .030, .050), .0035), (0, .03, 0), .13); F.put(bx((0, .064, 0), (.080, .015, .026), .010), (0, .064, 0), .1, .004, True)
    for i in range(16): a = rnd.choice([-1, 1], 3); q = A(.1075, .03, .05) * a + (0, .03, 0); ax = rnd.integers(3); q[ax] = rnd.uniform(-1, 1) * (.1, .028, .045)[ax] + (0, .03, 0)[ax]; F.ball(q, rnd.uniform(.004, .013, 3), .003, True)
    m.field(F, 900, 0, ang=40); made.append(m.save('roofs-brick', reach=.04))
    # --- pots, rim radius .165, height .30: 0 body, 1 earth, 2 saucer ---
    def soil(m, r, y): m.sheet(lambda u, v: ((1 - v) * r * np.cos(-u * TAU), y + .010 * np.sin(u * TAU * 5 + v * 9) * (1 - v) * min(1, v * 6) + .007 * np.sin(u * TAU * 3 + 2) * min(1, v * 5) * (1 - v) + .012 * v, (1 - v) * r * np.sin(-u * TAU)), 12, 3, 1)
    m = Model(); m.lathe([(0, .012), (.112, .012), (.118, .016), (.150, .232), (.156, .236), (.168, .238), (.172, .292), (.168, .300), (.156, .300), (.150, .270), (.148, .262)], 0, 30, r=0, k=1, wob=lambda a, y: 1 + .006 * np.sin(a * 3 + y * 8)); soil(m, .151, .272); m.lathe([(0, 0), (.128, 0), (.136, .004), (.152, .034), (.146, .036), (.128, .012), (0, .011)], 2, 26, r=[0, .003, .004, .002, .003, .004, 0], k=1); made.append(m.save('roofs-pot-a', reach=.10, floor=0))
    m = Model(); F = []; m.lathe([(0, 0), (.110, 0), (.116, .020), (.150, .090), (.176, .165), (.172, .222), (.152, .256), (.150, .266), (.168, .276), (.174, .290), (.168, .300), (.152, .298), (.144, .272), (.145, .262)], 0, 32, r=0, ang=80)      # glazed jar with a garland in relief
    for i in range(8):
        a = i / 8 * TAU; P = lambda t, y: (np.cos(t) * np.interp(y, [.09, .165, .222], [.147, .1725, .170]), y, np.sin(t) * np.interp(y, [.09, .165, .222], [.147, .1725, .170])); m.tube([P(a + t * .76, .168 + .013 * np.sin(t * TAU)) for t in np.linspace(0, 1, 8)], .0062, 0, 3, var=150, ang=90)
        m.lathe([(0, -.002), (.011, -.001), (.0115, .002), (.006, .0055), (0, .006)], 0, 6, at=P(a + .30, .196), R=turn(90 - np.degrees(a + .30), 90, 0), var=158)
    soil(m, .147, .272); made.append(m.save('roofs-pot-b', reach=.10, floor=0))
    m = Model(); cor = lambda t: 1 + .020 * abs(np.sin(t * 9)) ** .6     # fluted cement pot
    m.lathe([(0, 0), (.104, 0), (.112, .008), (.120, .030), (.147, .222), (.153, .238), (.153, .250), (.170, .256), (.173, .292), (.166, .300), (.152, .298), (.147, .272), (.146, .262)], 0, 54, r=[0, .0, .0, .0, .0, .0, .0, .004, .004, .004, .0, .0, 0], k=1, wob=lambda a, y: cor(a) if .02 < y < .235 else 1); soil(m, .149, .272); made.append(m.save('roofs-pot-c', reach=.10, floor=0))
    # --- laundry basket: oval, pierced walls ---
    m = Model(); ex, ez = .82, 1.15; R = lambda v: .24 + .055 * v
    m.sheet(lambda u, v: (np.cos(-u * TAU) * R(v) * ex, .012 + v * .256, np.sin(-u * TAU) * R(v) * ez), 36, 6, 0, thick=-.006, wrap=True, hole=lambda i, j: i % 3 and j in (1, 3))
    m.sheet(lambda u, v: (np.cos(-u * TAU) * R(0) * ex * (1 - v), .012, np.sin(-u * TAU) * R(0) * ez * (1 - v)), 30, 1, 0, thick=.008, hole=None)
    for v, r, f in ((1, .013, .62), (.72, .0055, 1), (.42, .0050, 1), (0, .0085, 1)): m.tube([(np.cos(a) * (R(v) + .004) * ex, .014 + v * .256, np.sin(a) * (R(v) + .004) * ez) for a in np.arange(30) / 30 * TAU], r, 0, 5, closed=True, flat=f, up=(0, 1, 0))
    for s in (-1, 1): m.tube([(np.sin(t) * .062, .275 + .034 * np.cos(t) ** .5 if abs(t) < 1.55 else .275, s * (R(1) + .012) * ez * np.cos(np.sin(t) * .062 / .24)) for t in np.linspace(-1.55, 1.55, 11)], .0085, 0, 8)
    made.append(m.save('roofs-basket', reach=.12, floor=0))
    row(made, .10); keep('roofs-pots'); look('look-roofs-pots', (180, 200), size=(1500, 460), at=(1.25, .16, 0), wide=2.75)
