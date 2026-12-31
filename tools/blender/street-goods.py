"""Small goods of the street. python tools/blender/run.py "street-goods.py helmet" "street-goods.py bag" ..."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from street_kit import *
S = (-1, 1); who = sys.argv[-1]; fresh(); K = Kit()

if who in ('helmet', 'helmetfar'):     # open-face helmet: 0 shell, 1 stripe, 2 black trim, 3 lining, 4 visor. Centre of the head at the origin
    r = .128
    def f(u, v, k=1.):
        a = u * TAU; b = max(.0, v); face = smooth(.35, .98, np.cos(a)); end = lerp(1.98, 1.24, face) + .1 * smooth(-.6, -1, np.cos(a)); t = b * end
        return (r * k * .94 * np.sin(t) * np.sin(a), r * k * 1.02 * np.cos(t) + .004, -r * k * 1.13 * np.sin(t) * np.cos(a))
    n = 32; vs = [0, .12, .26, .4, .54, .68, .8, .9, 1]
    shell = grid(f, n, 8, True, vs=vs); solid(shell, .009, -1); bevel(shell, .0025, 2, 50)
    stripe = grid(lambda u, v: (lambda p: tuple(np.array(p) * 1.0 + 0))(f((.0 + (u - .5) * (.075 + .05 * v)) % 1, .06 + .84 * v, 1.012)), 6, 14); solid(stripe, .004, -1)
    K.add(thin(shell, 1100), 0); K.add(thin(stripe, 220), 1)
    K.add(tube([A(*f(i / 28, 1, .985)) for i in range(29)], .0058, 5), 2, sharp=180)
    K.add(grid(lambda u, v: tuple(A(*f(u, lerp(.35, .97, v), .9)) * (1, 1 - .0 * v, 1)), 20, 4, True), 3)
    ob = K.parts[-1][0]; b = bmesh.new(); b.from_mesh(ob.data); bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(ob.data); b.free()
    brow = grid(lambda u, v: (.114 * np.sin(lerp(-1.05, 1.05, u)), .052 - .012 * v + .006 * np.cos(lerp(-1.05, 1.05, u)), -.136 * np.cos(lerp(-1.05, 1.05, u)) - .034 * v * np.cos(lerp(-1.05, 1.05, u)) ** .6), 14, 2); K.add(solid(brow, .004), 2)
    vis = grid(lambda u, v: ((.126 + .008 * v) * np.sin(lerp(-1.25, 1.25, u)), lerp(.044, -.082, v) + .012 * v * v * np.abs(2 * u - 1) ** 3, -(.143 + .014 * np.sin(v * 2.4)) * np.cos(lerp(-1.25, 1.25, u))), 16, 4); K.add(solid(vis, .0025), 4)
    for s in S:
        R = aim((s, 0, -.12)); K.add(lathe([(0, 0), (.0175, 0), (.019, .003), (.0165, .008), (.006, .009), (0, .0075)], 16, (s * .1245, .03, -.035), R), 2)
        K.add(box((s * .099, -.052, -.006), (.018, .05, .075), .008, 2), 3)
        K.add(tube([(s * .109, -.045, -.022, .0065), (s * .1, -.085, -.034, .006), (s * .062, -.137, -.046, .006), (0, -.152, -.052, .006)], n=6, seg=9, flat=.32), 2, sharp=180)
        K.add(tube([(s * .109, -.045, .018, .0065), (s * .1, -.083, -.02, .0055)], n=6, flat=.32), 2, sharp=180)
    K.add(box((.004, -.152, -.052), (.034, .01, .02), .003, 2), 2)
    for s in S: K.add(tube([(s * .03, .118 - .0, -.045), (s * .03, .124, -.0), (s * .03, .116, .045)], .0045, 6, 5, flat=.5), 2)
    if who == 'helmetfar': [thin(p[0], int(len(p[0].data.loop_triangles) * .4) if not p[0].data.calc_loop_triangles() and len(p[0].data.loop_triangles) > 60 else 60) for p in K.parts]
    K.write('street-helmet' + ('-far' if who == 'helmetfar' else ''), ao=.05)

if who == 'bag':     # two full rubbish bags, necks tied: 0 film, 1 the tie. Standing at the origin and beside it
    for q, (c, s) in enumerate((((0, 0, 0), 1.), ((.5, 0, 0), .92))):
        r = np.random.default_rng(11 + q); F = Field((-.27, -.01, -.27), (.27, .47, .27), .0055); base = [r.normal(size=3) for _ in range(9)]
        F.ball((0, .125, 0), (.19, .15, .175), .06); F.ball((.05, .1, .05), (.16, .11, .15), .05); F.ball((-.07, .1, -.05), (.14, .1, .13), .05)
        for i in range(7): a = i * 2.4 + q; F.ball((.115 * np.cos(a), .06 + .1 * r.random(), .11 * np.sin(a)), r.uniform(.055, .085), .035)     # what is inside pushes out
        F.limb([(0, .24, 0, .07), (.006, .29, .0, .03), (.008, .315, .0, .017)], .05); F.limb([(.008, .318, 0, .016), (.008, .34, .004, .02)], .012)
        for i in range(9): a = i * .7 + q; F.limb([(.008, .328, .002, .012), (.008 + .034 * np.cos(a), .365 + .012 * (i % 3), .034 * np.sin(a), .008), (.008 + .06 * np.cos(a + .2), .382 + .02 * (i % 2), .058 * np.sin(a + .2), .004)], .009)
        for i in range(16): a = i / 16 * TAU + r.uniform(-.1, .1); w = r.uniform(.8, 1.15); F.limb([(.008 + .02 * np.cos(a), .312, .02 * np.sin(a), .0035), (.07 * np.cos(a), .272, .066 * np.sin(a), .006), (.135 * w * np.cos(a + .06), .222, .126 * w * np.sin(a + .06), .008), (.195 * np.cos(a + .1), .15, .18 * np.sin(a + .1), .003)], .016, True)
        for i in range(60):    # short sharp creases of the film
            a = r.uniform(0, TAU); y = r.uniform(.04, .24); R = .19 * np.sqrt(max(.1, 1 - ((y - .13) / .16) ** 2)); d = r.uniform(-.7, .7); l = r.uniform(.03, .07); p = A(R * np.cos(a), y, R * .93 * np.sin(a)); t = unit(A(-np.sin(a) * np.cos(d), np.sin(d), np.cos(a) * np.cos(d))) * l; F.limb([(*(p - t), .001), (*p, .0042), (*(p + t), .001)], .014, i % 2 > 0)
        F.soften(1); o = F.finish('street-temp', 1050, floor=0); os.remove(os.path.join(ROOT, 'models', 'street-temp.bin')); move(o, c, s=s); K.add(o, q, None, None)
        K.add(move(lathe([(.0165, 0), (.021, .002), (.0225, .006), (.021, .01), (.0165, .012)], 14), A(.008, .313, 0) * s + A(*c), s=s), 2, sharp=180)
    K.write('street-bag', ao=.08, floor=0); look('look-street-bag', (0, 60, 180), at=(.25, .17, 0), wide=1.0, size=(560, 330))

if who == 'bin':     # wheeled bin, front at +z: 0 body, 1 lid, 2 black, 3 axle
    R = lambda w, d, y, r: [(x, y, z) for x, z in rounded(w, d, r, 4)]
    def loft(L): P = [p for l in L for p in l]; n = len(L[0]); return tidy(obj(P, [tuple(range(n)), tuple(range((len(L) - 1) * n, len(L) * n))[::-1]] + [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(L) - 1) for i in range(n)]))
    b = loft([R(.37, .37, .05, .05), R(.385, .385, .07, .055), R(.485, .5, .76, .06), R(.53, .55, .765, .07), R(.535, .555, .79, .07), R(.505, .525, .794, .062), R(.462, .477, .75, .055), R(.335, .335, .1, .04)])
    for s in S:                       # pressed panels and ribs, wheel arch behind
        cut(b, move(box((0, 0, 0), (.012, .5, .3), .004, 1), (s * .222, .42, .02), turn(0, 0, -s * 4)))
        cut(b, move(lathe([(.115, -.05), (.115, .05)], 24, R=aim((1, 0, 0))), (s * .2, .085, -.185)))
    cut(b, box((0, .3, .235), (.3, .34, .02), .004, 1, turn(0, -5.0, 0)))
    bevel(b, .004, 2, 30); K.add(b, 0)
    for s in S:
        for i in range(3): K.add(move(box((0, 0, 0), (.006, .42, .012), .002, 1), (s * .2255, .42, -.08 + i * .1), turn(0, 0, -s * 4)), 0)
    lid = grid(lambda u, v: ((u - .5) * .56, .8 + .055 * (1 - abs(2 * u - 1) ** 4) * np.sin(np.clip(v * 1.05, 0, 1) * np.pi) ** .55 + .008, lerp(-.265, .3, v)), 10, 9); solid(lid, .012); K.add(lid, 1, sharp=50)
    K.add(tube([(-.28, .806, -.26), (-.28, .8, .3), (.28, .8, .3), (.28, .806, -.26)], .009, 6), 1)
    for s in S: K.add(box((s * .1, .803, .315), (.12, .016, .035), .006, 2), 1); K.add(box((s * .2, .8, -.285), (.05, .05, .06), .01, 2), 0)
    K.add(tube([(-.235, .79, -.27), (-.235, .815, -.33), (.235, .815, -.33), (.235, .79, -.27)], .015, 8), 0)
    for s in S: K.add(lathe([(0, -.022), (.075, -.022), (.092, -.016), (.095, -.006), (.095, .006), (.092, .016), (.075, .022), (.068, .013), (.034, .012), (.03, .024), (0, .024)], 24, (s * .205, .095, -.185), aim((s, 0, 0))), 2)
    K.add(rod((-.23, .095, -.185), (.23, .095, -.185), .011, 8), 3)
    K.write('street-bin', ao=.14, floor=0)

if who == 'hydrant':     # 0 cast body, 1 caps, 2 steel, height .69, outlets to +-x, the large one to +z
    b = lathe([(0, 0), (.152, 0), (.155, .006), (.155, .026), (.15, .031), (.112, .034), (.103, .046), (.096, .075), (.094, .2), (.094, .4), (.097, .41), (.123, .418), (.126, .424), (.126, .439), (.122, .443), (.126, .447), (.126, .462), (.121, .469), (.106, .474), (.102, .492), (.096, .53), (.08, .572), (.054, .604), (.04, .614), (.038, .626), (0, .627)], 24)
    for s in S: cut(b, lathe([(0, .0), (.052, .0), (.056, .012), (.056, .034), (.066, .038), (.066, .054), (0, .054)], 24, (s * .078, .36, 0), aim((s, 0, 0))), op='UNION')
    cut(b, lathe([(0, .0), (.07, .0), (.073, .02), (.073, .05), (.085, .054), (.085, .072), (0, .072)], 28, (0, .33, .07), aim((0, 0, 1))), op='UNION'); K.add(tidy(b, 4e-4), 0)
    for i in range(8): a = (i + .5) / 8 * TAU; K.add(tube([(r * np.sin(a), y, r * np.cos(a), q) for r, y, q in ((.1, .494, .006), (.0965, .528, .0068), (.083, .566, .0065), (.062, .598, .005))], n=6), 0, sharp=60)      # ribs of the bonnet
    hexa = lambda r, h: lathe([(0, 0), (r, 0), (r, h * .8), (r * .8, h), (0, h)], 6)
    K.add(bevel(lathe([(.034, .62), (.034, .64), (.021, .645), (.019, .69), (0, .692)], 5), .002, 2), 0)
    for i in range(8):
        a = i / 8 * TAU; K.add(move(hexa(.0125, .014), (.132 * np.cos(a), .03, .132 * np.sin(a))), 2)
        a += .39; K.add(move(hexa(.0095, .011), (.113 * np.cos(a), .468, .113 * np.sin(a))), 2); K.add(move(hexa(.0085, .01), (.113 * np.cos(a), .418, .113 * np.sin(a)), np.diag([1, -1., -1])), 2)
    for c, d, k in (((-.133, .36, 0), (-1, 0, 0), .84), ((.133, .36, 0), (1, 0, 0), .84), ((0, .33, .143), (0, 0, 1), 1.08)):
        cap = lathe([(0, 0), (.064, 0), (.066, .003), (.066, .024), (.062, .029), (.045, .035), (0, .037)], 16)
        for i in range(8): a = i / 8 * TAU; cut(cap, move(lathe([(.011, -.01), (.011, .05)], 5), (.0685 * np.cos(a), 0, .0685 * np.sin(a))))
        cut(cap, lathe([(.017, .02), (.0155, .058), (0, .06)], 5), op='UNION'); K.add(move(tidy(cap, 3e-4), c, aim(d), k), 1)
        o = A(*c) + A(*d) * .03; e = A(.09 * np.sign(d[0]) if d[0] else -.066, .25, .072 if not d[0] else .055); K.add(tube([o + A(0, -.055, 0) * k, (o + e) / 2 + A(0, -.075, 0) + A(*d) * .012, e], .0048, 5, 9), 2, sharp=180)
    K.write('street-hydrant', ao=.09, floor=0); 

if who == 'post':     # mailbox, front +z: 0 painted steel, 1 black, 2 metal. The label sits at (0, .6, .2125)
    R = lambda w, d, y, r: [(x, y, z) for x, z in rounded(w, d, r, 4)]
    n = 26; prof = [(-.23, .222), (.23, .222)] + [(.235 * np.cos(a), 1.01 + .13 * np.sin(a)) for a in np.linspace(0, np.pi, n - 2)]
    b = plate(prof, .42, .012, 3); cut(b, box((0, .915, .2), (.31, .034, .09), .008, 2)); K.add(b, 0)
    K.add(box((0, .915, .16), (.31, .036, .004)), 1)
    hood = plate([(-.175, .945), (-.17, .962), (.17, .962), (.175, .945)], .06, .004, 2); K.add(move(hood, (0, 0, .235), np.eye(3)), 0); K.add(box((0, .936, .262), (.35, .03, .006), .0025, 1, turn(0, 22)), 0)
    for s in S: K.add(plate([(.0, -.026), (.05, .012), (0, .012)], .004, .001, 1), 0) and move(K.parts[-1][0], (s * .173, .948, .212), turn(-90))
    rim = [(-.236, .232), (.236, .232)] + [(.242 * np.cos(a), 1.012 + .134 * np.sin(a)) for a in np.linspace(0, np.pi, 24)] + [(-.236, .232)]      # rolled seams at both faces
    for z in (-.205, .205): K.add(tube([(x, y, z) for x, y in rim], .0075, 6), 0, sharp=60)
    door = plate(rounded(.37, .33, .02, 4), .012, .004, 2); K.add(move(door, (0, .43, .214)), 0) if 0 else K.add(move(plate(rounded(.35, .13, .015, 4), .014, .004, 2), (0, .335, .214)), 0)
    for s in S: K.add(rod((s * .1, .273, .218), (s * .15, .273, .218), .008, 8), 0)
    K.add(lathe([(0, 0), (.017, 0), (.017, .004), (.013, .0075), (0, .0075)], 16, (.13, .35, .2205), aim((0, 0, 1))), 2); K.add(box((.13, .35, .2275), (.003, .012, .002)), 1)
    K.add(tube([(-.05, .33, .22), (-.045, .33, .243), (.045, .33, .243), (.05, .33, .22)], .0055, 6), 2, sharp=60)
    K.add(box((0, .119, 0), (.1, .21, .1), .01, 2), 1); K.add(box((0, .0125, 0), (.33, .025, .33), .006, 2), 1)
    for a in S:
        for c in S: K.add(lathe([(0, 0), (.0135, 0), (.0135, .009), (.007, .013), (0, .013)], 6, (a * .13, .025, c * .13)), 2)
    K.slice(ys=(.3, .6), xs=(0,)); K.write('street-post', ao=.12, floor=0)
