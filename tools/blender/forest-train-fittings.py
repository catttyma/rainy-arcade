"""Fittings of the forest carriage and the cab of number seven, for src/world/forest-train.js. Units hang from their own origin, `cab` lies in place.
bits: small things, one file per paint, half a metre apart along x (forest-train-carved.js cuts them out again); cab; bogie: like forest-engine.py's, thin.
Screws and rivets are one bit of their own, set by the module: the files stay small."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forest_metal import *
import forest_metal, inspect, textwrap
def outward(bm):   # open shells (a cup, a post without its hidden end) also turn their faces out
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); seen = set()
    for f0 in bm.faces:
        if f0.index in seen: continue
        isle, todo = [], [f0]; seen.add(f0.index)
        while todo:
            f = todo.pop(); isle.append(f)
            for e in f.edges:
                for g in e.link_faces:
                    if g.index not in seen: seen.add(g.index); todo.append(g)
        a = sum(f.calc_area() for f in isle); c = sum((f.calc_center_median() * f.calc_area() for f in isle), Vector()) / a
        if sum((f.calc_center_median() - c).dot(f.normal) * f.calc_area() for f in isle) < 0: bmesh.ops.reverse_faces(bm, faces=isle)
forest_metal.outward = outward; exec(textwrap.dedent(inspect.getsource(Shop.write)).replace('bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])', 'bm.faces.index_update(); outward(bm)'), forest_metal.__dict__); Shop.write = forest_metal.write
fresh(); what = sys.argv[sys.argv.index('--') + 1]; K = Shop()
class At:   # writes a unit shifted along x
    x = 0.
_add = Shop.add
def add(s, V, F): V = np.asarray(V, float).reshape(-1, 3).copy(); V[:, 0] += At.x; _add(s, V, F)
Shop.add = add
def box(c, size, e=.006, axis='y'):   # chamfered box, 28 triangles
    x, y, z = A(*size) / 2
    if axis == 'x': x, y = y, x
    if axis == 'z': y, z = z, y
    R = np.array([[(-a, h, -b), (a, h, -b), (a, h, b), (-a, h, b)] for h, a, b in ((-y, x - e, z - e), (-y + e, x, z), (y - e, x, z), (y, x - e, z - e))])
    K.grid((R if axis == 'y' else R[:, :, [1, 0, 2]] if axis == 'x' else R[:, :, [0, 2, 1]]) + A(*c), True, (1, 1))
def bar(p, w, t, side, caps=(1, 1), round_=False):   # flat iron along a path; w along `side`, t across
    p = np.array(p, float); d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; w, t = np.broadcast_to(w, len(p)), np.broadcast_to(t, len(p)); S = A(*side); R = []
    for q, e, a, b in zip(p, d, w, t):
        s = S - e * (S @ e); s /= np.linalg.norm(s); n = np.cross(e, s); sec = [(-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5)] if not round_ else [(-.5, 0), (-.3, -.42), (.3, -.42), (.5, 0), (.3, .42), (-.3, .42)]
        R.append([q + s * a * i + n * b * j for i, j in sec])
    K.grid(R, True, caps)
def curl(c, r0, r1, a0, a1, n, plane=(1, 2)):   # spiral in a plane, for scrolls
    o = []
    for k in np.linspace(0, 1, n): q = A(*c); r = r0 + (r1 - r0) * k; a = np.radians(a0 + (a1 - a0) * k); q[plane[0]] += r * np.sin(a); q[plane[1]] += r * np.cos(a); o.append(q)
    return o
def screw(c, d, r=.007): c, u, w, d = K.frame(c, d); a = np.arange(5) / 5 * TAU; q = u * np.cos(a)[:, None] + w * np.sin(a)[:, None]; K.grid([c + q * r, c + q * r * .6 + d * r * .5], True, (0, 1))
def wheel(o, r, rim=.007, spokes=4, n=16):   # valve wheel, axis x, seen from -x; dished
    o = A(*o); K.grid([[o + A(np.cos(b) * rim, np.cos(a) * (r + np.sin(b) * rim), np.sin(a) * (r + np.sin(b) * rim)) for b in np.arange(5) / 5 * TAU] for a in np.arange(n + 1) / n * TAU])
    for i in range(spokes): a = i / spokes * TAU + .4; c, s = np.cos(a), np.sin(a); K.pipe([o + A(.010, c * .006, s * .006), o + A(0, c * r, s * r)], (.0065, .0045), 5, (0, 0))
    K.turn(o, [(.012, .020), (.014, .004), (.010, -.005), (0, -.007)], 7, 'x')
if what == 'bits':
    def unit(i, m='brass'): At.x = i * .5; K.m = m
    # 0 lamp: origin on the roof boards' middle, y .03 is the ceiling. brass, steel = opal shade, red = bulb.
    unit(0); K.turn((0, 0, 0), [(.113, .031), (.111, .015), (.080, .004), (.022, -.016), (.015, -.040), (.024, -.053), (.020, -.066), (.086, -.098), (.095, -.113), (.093, -.126), (.0, -.110)], 18)
    K.m = 'steel'; K.turn((0, 0, 0), [(.082, -.119), (.101, -.150), (.115, -.190), (.113, -.220), (.105, -.240), (.111, -.256), (.107, -.259), (.099, -.243), (.106, -.190)], 22)   # opal shade with a lipped rim
    K.m = 'red'; K.turn((0, 0, 0), [(.013, -.104), (.015, -.132), (.031, -.162), (.028, -.193), (0, -.210)], 8)
    # 1 strap: leather over the rail (its axis y .01), buckle, turned ring. red = leather, steel = ring.
    unit(1, 'red'); bar([(0, -.186, .0045), (0, -.108, .0055)] + [(0, .010 + np.cos(a) * .0155, np.sin(a) * .0155) for a in np.radians((100, 50, 0, -50, -100))] + [(0, -.108, -.0055), (0, -.186, -.0045)], .030, .004, (1, 0, 0))
    bar([(0, -.255 + .052 + np.cos(a) * .0135, np.sin(a) * .0135) for a in np.radians((-180, -90, 0, 90, 180))], .026, .004, (1, 0, 0), (0, 0))
    K.m = 'brass'; K.grid([[(x * a, -.118 + y * b, z) for x, z in ((1, -.0095), (1, .0095), (.72, .0095), (.72, -.0095))] for a, y, b in ((.0225, 1, .017), (-.0225, 1, .017), (-.0225, -1, .017), (.0225, -1, .017), (.0225, 1, .017))]); K.rivet((0, -.156, .006), (0, 0, 1), .0065, .6, 4)
    K.m = 'steel'; K.grid([[(np.sin(a) * (.052 + np.cos(b) * .0095), -.255 - np.cos(a) * (.052 + np.cos(b) * .0095), np.sin(b) * .0085) for b in np.arange(5) / 5 * TAU] for a in np.arange(21) / 20 * TAU])
    # 2 rack bracket: screwed on the wall board (z 0 = its face, y 0 = the front rods), eyes for five rods.
    unit(2); box((0, .042, .003), (.036, .140, .007), .003, 'z')
    bar([(0, -.008, .004), (0, -.024, .045), (0, -.026, .12), (0, -.012, .25), (0, -.008, .315)] + curl((0, .010, .326), .020, .009, 200, -110, 7), (.016, .014, .012, .010, .010, .010, .010, .010, .010, .009, .009, .008), (.022, .017, .014, .010, .009, .008, .008, .008, .008, .007, .007, .007), (1, 0, 0))
    bar([(0, .085, .004), (0, .070, .034), (0, .020, .080), (0, -.016, .150)], (.013, .011, .010, .009), .010, (1, 0, 0))
    for i in range(5): K.turn((-.008, .05 if i == 0 else .0, .04 + i * .07), [(.0060, 0), (.011, .002), (.0060, .016)], 6, 'x')
    # 3 hanger of the strap rail: eye round the rail (origin), stem, flange lying on the bent ceiling. 4 its end socket, wall towards -x.
    unit(3); K.turn((-.013, 0, 0), [(.0125, 0), (.021, .013), (.0125, .026)], 9, 'x'); sl = -.2009
    K.turn((0, 0, 0), [(.012, .014), (.0068, .036), (.0068, .20), (.016, .222), (.038, .250), (.038, .264)], 9, fit=lambda k, q: q + np.outer(q[:, 2] * sl * (k > 3), (0, 1, 0)))
    unit(4); K.turn((0, 0, 0), [(.034, 0), (.034, .005), (.019, .011), (.018, .032), (.021, .040), (.0115, .043)], 11, 'x')
    # 5 post of the rail under the windows: wall towards +z, rail through the origin. 6 sash lift, face z 0, towards +z. 7 latch on the meeting rail.
    unit(5); K.turn((0, 0, 0), [(.0, -.021), (.013, -.014), (.0165, 0), (.013, .012), (.008, .020), (.019, .025), (.019, .031)], 8, 'z')
    unit(6); K.loft((0, 0, 0), [(0, .042, .0135, .012), (.003, .041, .0125, .011)], 2, 'z'); R = []   # cup open from below
    for a in np.linspace(0, np.pi, 8): x = -np.cos(a) * .026; h = np.sin(a) ** .6; R.append([(x, .010 - .006 * (1 - h), .003), (x, .007 - .004 * (1 - h), .003 + .018 * h), (x, -.011, .003 + .018 * h), (x * .9, -.011, .003 + .013 * h)])
    K.grid(R, False)
    unit(7); box((0, .004, .008), (.052, .007, .018), .002, 'x'); K.turn((0, .0075, .009), [(.012, 0), (.010, .007), (0, .011)], 7); bar([(0, .012, .009), (.024, .015, .014), (.050, .017, .032)], (.011, .008, .013), .006, (0, 0, 1))
    # 8 foot of the grab rail beside the door: wall z 0, rail at z .07 upwards.
    unit(8); K.loft((0, 0, 0), [(0, .022, .036, .02), (.006, .019, .033, .018)], 2, 'z'); K.turn((0, 0, 0), [(.0165, .005), (.0105, .016), (.0125, .050)], 8, 'z'); K.turn((0, 0, .07), [(0, -.026), (.012, -.022), (.021, -.004), (.019, .012), (.012, .022), (.016, .030), (.0115, .036)], 10)
    # 9 handle of the sliding door with its lock plate: face z 0, grip y 0 .. .2.
    unit(9); box((0, .06, .002), (.052, .31, .005), .002, 'z')
    K.pipe([(0, 0, .003), (0, .002, .026), (0, .020, .041), (0, .10, .046), (0, .18, .041), (0, .198, .026), (0, .20, .003)], (.012, .0085, .0085, .0115, .0085, .0085, .012), 8, (0, 0)); K.turn((0, -.055, .003), [(.012, 0), (.011, .003), (0, .0035)], 8, 'z'); box((0, -.068, .006), (.005, .018, .005), .001)
    # 11 iron leg under the bench: floor y 0, seat y .38, wall z 0, foot at z .40.
    unit(11, 'iron'); bar([(0, .012, .425), (0, .032, .398), (0, .080, .377), (0, .160, .372), (0, .250, .396), (0, .320, .406), (0, .372, .392)], (.052, .042, .033, .028, .030, .036, .050), (.014, .018, .019, .016, .016, .018, .012), (1, 0, 0)); box((0, .006, .420), (.075, .012, .085), .004)
    bar([(0, .374, .010), (0, .374, .42)], .042, .012, (1, 0, 0)); bar([(0, .180, .377), (0, .205, .315), (0, .265, .215), (0, .368, .120)], (.022, .022, .022, .026), .010, (1, 0, 0)); bar(curl((0, .300, .315), .046, .014, 200, 580, 11), .018, .007, (1, 0, 0))
    # 12 link-and-pin coupling: end beam x 0, mouth towards +x, y 0 the middle of the link; 13 the link.
    unit(12, 'black'); box((.010, 0, 0), (.020, .20, .24), .006, 'x')
    K.grid([[(x, sy * h, sz * w) for sy, sz in ((-1, -.8), (-1, .8), (-.7, 1), (.7, 1), (1, .8), (1, -.8), (.7, -1), (-.7, -1))] for x, h, w in ((.018, .062, .075), (.040, .049, .059), (.080, .046, .056), (.108, .058, .082), (.134, .056, .080), (.134, .024, .050), (.080, .018, .044))], True, (0, 1))
    K.m = 'steel'; K.turn((.108, 0, 0), [(.010, -.082), (.011, .058), (.020, .060), (.019, .070), (.010, .074), (.009, .084), (0, .086)], 8)
    unit(13, 'black'); L = [(s * .115 + np.cos(a) * .046, np.sin(a) * .036, np.cos(a), np.sin(a)) for s, r in ((1, (90, 60, 30, 0, -30, -60, -90)), (-1, (-90, -120, -150, 180, 150, 120, 90)), (1, (90,))) for a in np.radians(r)]; K.grid([[(x + u * np.cos(b) * .010, np.sin(b) * .010, z + w * np.cos(b) * .010) for b in np.arange(5) / 5 * TAU] for x, z, u, w in L])
    # 14 foot and 15 head of the cab's hand rails (rail along y).
    unit(14); K.turn((0, 0, 0), [(.036, 0), (.036, .006), (.020, .014), (.0185, .036), (.022, .044), (.0135, .050)], 8); unit(15); K.turn((0, 0, 0), [(.0135, -.030), (.0175, -.022), (.026, .002), (.020, .021), (0, .032)], 9)
    # 16 rivet or screw, axis +z, radius 1/100. 17 gauge of radius .1, seen from -x, x 0 = the plate, dial at -.192 (r .1). 18 gauge cock, x 0 = the glass.
    unit(16); K.grid([[(np.cos(a) * r, np.sin(a) * r, z) for a in np.arange(5) / 5 * TAU] for r, z in ((.010, 0), (.0062, .0062))], True, (0, 1))
    unit(17); K.turn((0, 0, 0), [(.016, .001), (.016, -.088), (.096, -.101), (.102, -.108), (.102, -.146), (.112, -.154), (.112, -.172), (.106, -.181), (.087, -.181), (.0745, -.1775)], 22, 'x')
    unit(18); K.turn((0, 0, 0), [(0, -.032), (.010, -.026), (.010, -.016), (.021, -.010), (.021, .004), (.013, .014), (.016, .020), (.014, .035)], 7); K.turn((0, 0, 0), [(.011, .012), (.011, .025), (.021, .030), (.021, .046)], 7, 'x'); K.pipe([(0, 0, .012), (-.004, 0, .034)], .007, 5); K.pipe([(-.004, .006, .036), (-.016, -.030, .040), (-.020, -.054, .040)], (.0058, .0048, .0068), 5)
    # 19 valve: x 0 = the plate, wheel at -.121. 20 frame of a look-out: x 0 = the plate's inner face, 21 door of the fire hole: hinge line x 0, z 0.
    unit(19); K.turn((0, 0, 0), [(.025, .001), (.025, -.010), (.016, -.016), (.016, -.040), (.024, -.044), (.023, -.058), (.007, -.070), (.006, -.112)], 7, 'x'); K.m = 'red'; wheel((-.121, 0, 0), .047, n=12)
    unit(20)
    def ring(x, a, b, c, k=3): return [(x, s * (b - c) + c * np.sin(t), u * (a - c) + c * np.cos(t)) for i, (u, s) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))) for j in range(k + 1) for t in [(i + j / k) * TAU / 4]]
    K.grid([ring(x, *p) for x, p in ((-.001, (.214, .474, .020)), (-.0065, (.212, .472, .020)), (-.0065, (.187, .447, .075)), (.0365, (.187, .447, .075)), (.0365, (.212, .472, .020)), (.031, (.214, .474, .020)))])
    unit(21, 'black'); pl = lambda x, i: [(x, s * (.138 - i - c) + c * np.sin(t), .19 + u * (.180 - i - c) + c * np.cos(t)) for i_, (u, s) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))) for c in [.045 - i * .4] for j in range(4) for t in [(i_ + j / 3) * TAU / 4]]
    K.grid([pl(.004, .002), pl(-.011, 0), pl(-.014, .004), pl(-.014, .026), pl(-.009, .032)], True, (1, 1)); [bar([(-.016, y, .0), (-.016, y, .22), (-.016, y, .30)], (.036, .022, .032), .012, (0, 1, 0)) for y in (-.075, .075)]; K.turn((-.014, -.11, -.004), [(0, 0), (.0115, 0), (.0115, .22), (0, .22)], 6)
    K.m = 'brass'; K.pipe([(-.012, .048, .335), (-.042, .046, .335), (-.054, .030, .335), (-.054, -.030, .335), (-.042, -.046, .335), (-.012, -.048, .335)], (.0085, .0075, .008, .010, .008, .0085), 7, (0, 0))
    At.x = 0; K.write('forest-train-bits', angle=61, reach=.05, rays=26); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'models', 'forest-train-bits.blend'), compress=True)
if what == 'cab':   # in place: spectacle plate x 5.365, face of the old backhead 5.22, boiler axis y 2.02
    Z, F = 1.8, 5.225; K.m = 'black'
    # Backhead: an arch with a flange on the plate and rounded shoulders.
    def arch(x, r, n=16, y0=1.10): a = np.linspace(-np.pi / 2, np.pi / 2, n + 1); return [(x, y0, Z - r)] + [(x, 2.02 + np.cos(t) * r, Z + np.sin(t) * r) for t in a] + [(x, y0, Z + r)]
    K.grid([arch(x, r) for x, r in ((5.366, .418), (5.350, .418), (5.344, .411), (5.342, .386), (5.255, .382), (5.232, .368), (F, .340))], True, (1, 1))
    # Fire hole: thick ring, a shelf below it, the ash door.
    def rr(x, a, b, c, k=3): return [(x, 1.52 + s * (b - c) + c * np.sin(t), Z + u * (a - c) + c * np.cos(t)) for i, (u, s) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))) for j in range(k + 1) for t in [(i + j / k) * TAU / 4]]
    K.grid([rr(x, a, b, c) for x, a, b, c in ((F, .198, .158, .06), (5.211, .195, .155, .06), (5.2065, .186, .146, .055), (5.2065, .150, .110, .03), (5.216, .141, .101, .02))])
    box((5.165, 1.345, Z), (.12, .018, .42), .005, 'z'); [bar([(5.216, 1.25, Z + s * .15), (5.14, 1.336, Z + s * .15)], .018, .010, (0, 0, 1)) for s in (-1, 1)]; box((5.215, 1.185, Z), (.018, .11, .26), .005, 'x')
    K.turn((F, 2.02, Z), [(.046, .002), (.045, -.007), (.029, -.012), (.034, -.028), (.014, -.034)], 10, 'x'); S = []   # gland and sector of the regulator
    for a in np.radians(np.linspace(62, 118, 7)): c, s = np.cos(a), np.sin(a); S.append([(x, 2.02 + c * r, Z + s * r) for x, r in ((F + .002, .150), (F - .010, .150), (F - .010, .174), (F + .002, .174))])
    K.grid(S, True, (1, 1))
    K.m = 'steel'; K.turn((F, 2.02, Z), [(.013, -.030), (.013, -.046), (.021, -.048), (.020, -.062), (0, -.067)], 8, 'x'); bar([(5.170, 2.02, Z), (5.166, 2.036, Z + .08), (5.158, 2.040, Z + .16), (5.146, 2.030, Z + .235)], (.030, .022, .017, .013), (.012, .010, .010, .011), (0, 1, 0), round_=True)
    K.m = 'red'; K.turn((5.146, 2.030, Z + .235), [(.013, 0), (.016, .012), (.0155, .034), (.0205, .070), (.014, .085), (0, .089)], 10, 'z'); K.write('forest-train-cab', reach=.10, rays=26)
if what == 'bogie':   # the same frame as forest-engine.py's, corners cut once; only its half x > 0, the module mirrors it
    for y, h in ((.125, .035), (-.115, .03)): box((.325, y, 0), (.65, h, .06), .005, 'x')
    for x in (.24, .60): box((x, 0, 0), (.05, .23, .055), .005)
    x = .42; box((x, -.005, .02), (.20, .19, .10), .014, 'z'); K.turn((x, 0, .07), [(.075, 0), (.070, .014), (0, .024)], 9, 'z'); box((x, .085, .078), (.13, .022, .03), .004, 'x')
    for i in range(5): l = .42 - i * .07; bar([(l * t, .15 + .075 * (l * t / .42) ** 2 + .017 * (4 - i), 0) for t in np.linspace(0, 1, 3)], .07, .014, (0, 0, 1), (0, 1))
    box((0, .185, 0), (.075, .125, .10), .008); K.turn((.42, .13, 0), [(.018, 0), (.018, .19), (.03, .205), (0, .22)], 7); K.write('forest-train-bogie')
from forest_kit import look, save
o = bpy.data.objects['forest-train-' + what]; P = np.array([v.co for v in o.data.vertices])
if what == 'bits':   # a tray of samples for the picture: each unit scaled to the same size (after the file is written)
    k = np.floor(np.array([v.co.x for v in o.data.vertices]) * 2 + .5).astype(int)
    for i in range(22):
        m = k == i
        if not m.any(): continue
        q = P[m]; c = (q.max(0) + q.min(0)) / 2; s = .82 / (q.max(0) - q.min(0)).max(); P[m] = (q - c) * s + (i % 8 - 3.5, 0, -(i // 8) * .95 + .95)
    o.data.vertices.foreach_set('co', P.ravel()); o.data.update(); look('bl-ft-look-bits', o.name, (25, -65, 160), size=(1500, 600), at=(0, 0, 0), wide=8)
else: save('forest-train-' + what); look('bl-ft-look-' + what, o.name, {'cab': (-90, -65), 'bogie': (20,)}[what], size=(1100, 900) , at={'cab': (5.3, 2.0, 1.8), 'bogie': (0, .05, 0)}[what], wide={'cab': 2.0, 'bogie': 1.5}[what])
