"""Iron, brass and enamel of the waiting room and platform: every piece at its own origin, all packed into one gzipped file,
models/forest-station.bin, read by src/world/forest-station-carved.js. `-- piece` draws one piece only and writes nothing.
Paints of the pack: iron black brass steel green (enamel) white (enamel inside) glass wood red. Axes of the walk, metres."""
import glob, gzip, io, os, struct, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forest_metal import *
ONLY = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
sin, cos = np.sin, np.cos
AS = {'iron': 'iron', 'black': 'black', 'brass': 'brass', 'steel': 'steel', 'green': 'green', 'white': 'copper', 'glass': 'steel', 'wood': 'copper', 'red': 'red'}   # colour in Blender's picture

# Flat bar bent in a plane: path of points, `n` the direction of its width, half width w, half thickness t (numbers or one per point).
def ribbon(K, path, n, w, t, e=.0):
    p = np.array(path, float); n = A(*n); T = np.gradient(p, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; w, t = np.broadcast_to(w, len(p)), np.broadcast_to(t, len(p)); R = []
    for q, d, a, b in zip(p, T, w, t):
        s = np.cross(n, d); R.append([q + n * a - s * b, q + n * a + s * b, q - n * a + s * b, q - n * a - s * b])
    K.grid(R, True, (1, 1))
def bez(*c, n=8):
    c = [A(*q) for q in c]; o = []
    for t in np.linspace(0, 1, n):
        q = c
        while len(q) > 1: q = [a + (b - a) * t for a, b in zip(q, q[1:])]
        o.append(q[0])
    return o
def torus(K, o, R, r, axis='y', n=20, m=5): K.turn(o, [(R + r * cos(a), r * sin(a)) for a in (np.arange(m) + .5) / m * TAU] + [(R + r * cos(.5 / m * TAU), r * sin(.5 / m * TAU))], n, axis)

def cube(K, c, size): x, y, z = A(*size) / 2; K.grid(np.array([[(-x, h, -z), (-x, h, z), (x, h, z), (x, h, -z)] for h in (-y, y)]) + A(*c), True, (1, 1))
def slab(K, c, size, e=.003, axis='y'): x, y, z = A(*size) / 2; K.loft(c, [(-y, x, z, e), (y - e, x, z, e), (y, x - e, z - e, e)], 1, axis)   # soft only where one looks: at the top
P = {}; part = lambda f: P.setdefault(f.__name__, f)
@part
def lamp(K):   # platform lantern, hung from y 0
    K.m = 'iron'; torus(K, (0, -.016, 0), .013, .0035, 'z', 10, 4); K.turn((0, 0, 0), [(.005, -.028), (.005, -.066), (.040, -.082), (.043, -.090), (.026, -.094), (.026, -.110)], 12)
    K.turn((0, 0, 0), [(.050, -.190), (.057, -.195), (.050, -.200)], 14)
    K.m = 'green'; K.turn((0, 0, 0), [(.024, -.106), (.044, -.110), (.062, -.127), (.145, -.180), (.176, -.201), (.183, -.209), (.177, -.217)], 26)
    K.m = 'white'; K.turn((0, 0, 0), [(.177, -.217), (.168, -.209), (.030, -.121), (0, -.119)], 26)
    K.m = 'glass'; K.turn((0, 0, 0), [(.047, -.196), (.068, -.222), (.082, -.260), (.083, -.300), (.072, -.340), (.052, -.368)], 18)
    K.m = 'iron'; K.turn((0, 0, 0), [(.052, -.358), (.070, -.363), (.072, -.376), (.056, -.386), (.013, -.399), (.012, -.411), (0, -.416)], 14)
    for k in range(4): a = k * TAU / 4 + .4; K.pipe([(cos(a) * r, y, sin(a) * r) for r, y in ((.055, -.192), (.084, -.232), (.0935, -.281), (.086, -.332), (.069, -.368))], .0034, 4, (0, 0))
    torus(K, (0, -.281, 0), .0935, .0034, 'y', 20, 3)
@part
def roomlamp(K):   # enamel shade over the middle of the room, hung from y 0
    K.m = 'iron'; K.turn((0, 0, 0), [(.045, .0), (.044, -.012), (.018, -.028), (.005, -.034), (.0045, -.372)], 10)
    K.m = 'brass'; K.turn((0, 0, 0), [(.0045, -.368), (.015, -.374), (.019, -.384), (.019, -.402), (.022, -.408), (.019, -.414), (.022, -.438)], 12)
    K.m = 'white'; K.turn((0, 0, 0), [(.026, -.428), (.040, -.431), (.052, -.440), (.120, -.477), (.205, -.522), (.218, -.529), (.219, -.537), (.212, -.540), (.204, -.535), (.050, -.455), (.020, -.452)], 28)
@part
def shoe(K):   # cast socket of a post .12 square, floor at y 0
    K.m = 'iron'; K.loft((0, 0, 0), [(0, .118, .118, .02), (.012, .118, .118, .02), (.018, .112, .112, .018), (.024, .084, .084, .012), (.10, .070, .070, .008), (.112, .074, .074, .010), (.126, .074, .074, .010), (.130, .068, .068, .006)], 1)
    for a in (-1, 1):
        for b in (-1, 1): K.nut((a * .096, .016, b * .096), (0, 1, 0), .012)
@part
def cap(K):   # sheet iron over the end of a post .12 square, its top at y 0
    K.m = 'iron'; K.loft((0, 0, 0), [(-.028, .069, .069, .006), (-.004, .069, .069, .006), (.004, .064, .064, .006), (.040, .008, .008, .004), (.044, .003, .003, .002)], 1)
@part
def eye(K):   # bolt through a beam .09 high, middle of the beam y 0; its eye holds what hangs .12 below
    K.m = 'iron'; cube(K, (0, .048, 0), (.05, .008, .05)); K.nut((0, .053, 0), (0, 1, 0), .014); cube(K, (0, -.048, 0), (.044, .008, .044)); K.turn((0, 0, 0), [(.007, -.05), (.007, -.082)], 6); torus(K, (0, -.098, 0), .0165, .0055, 'x', 12, 4)
@part
def levers(K):   # frame of three levers on its sleeper: pivot y 0 at x -.23 0 .23, sleeper top y -.03
    K.m = 'black'; K.loft((0, 0, 0), [(-.030, .420, .150, .025), (-.018, .420, .150, .025), (-.010, .410, .140, .022)], 2)
    for x in (-.37, -.115, .115, .37):
        for z in ((-.115, .115) if abs(x) > .2 else ()): K.nut((x, -.012, z), (0, 1, 0), .015)
    K.turn((-.32, 0, 0), [(0, 0), (.014, 0), (.014, .64), (0, .64)], 8, 'x')
    for x in (-.30, -.10, .10, .30): K.loft((x, 0, 0), [(-.012, .020, .055, .006), (-.002, .018, .040, .006), (.022, .012, .016, .006)], 1)
    for x in (-.195, .035, .265):   # quadrant with notches, on two legs
        R = []; ang = np.linspace(-.66, .66, 17)
        for i, a in enumerate(ang): r = .186 if i in (4, 8, 12) else .202; R.append([(x - .007, cos(a) * .166, sin(a) * .166), (x - .007, cos(a) * r, sin(a) * r), (x + .007, cos(a) * r, sin(a) * r), (x + .007, cos(a) * .166, sin(a) * .166)])
        K.grid(R, True, (1, 1))
        for s in (-1, 1): ribbon(K, [(x, .138, s * .118), (x, .05, s * .122), (x, -.012, s * .118)], (1, 0, 0), .007, (.016, .011, .024))
    for s in (-1, 1): K.turn((-.215, .085, s * .123), [(0, 0), (.007, 0), (.007, .50), (0, .50)], 5, 'x')
@part
def lever(K):   # one lever, pivot at y 0, leaning towards +z when turned; `red` is the coloured bar
    K.m = 'red'; K.loft((0, 0, 0), [(-.028, .010, .020, .004), (.05, .012, .029, .004), (.665, .009, .017, .004)], 1)
    K.m = 'steel'; K.turn((-.022, 0, 0), [(0, 0), (.029, .002), (.029, .042), (0, .044)], 10, 'x')
    K.turn((0, 0, 0), [(.0, .655), (.019, .656), (.019, .672), (.0125, .684), (.0165, .80), (.0170, .88), (.011, .958), (.021, .976), (.025, .994), (.020, 1.011), (0, 1.021)], 10)
    ribbon(K, bez((0, .705, .012), (0, .712, .045), (0, .76, .036), (0, .83, .040), (0, .90, .056), n=5), (1, 0, 0), .0075, .0035); cube(K, (0, .705, .012), (.030, .022, .036))
    K.pipe([(0, .715, .036), (0, .60, .033), (0, .235, .037)], .0045, 4)
    for y in (.52, .28): cube(K, (0, y, .026), (.026, .014, .034))
    cube(K, (0, .212, .034), (.022, .044, .022))
@part
def pulley(K):   # guide wheel on a stand, axis z, its foot at y 0, wheel middle y .075
    K.m = 'black'; slab(K, (0, .006, 0), (.13, .012, .10)); [K.nut((s * .045, .011, 0), (0, 1, 0), .010) for s in (-1, 1)]
    for s in (-1, 1): ribbon(K, [(0, .008, s * .026), (0, .092, s * .022)], (1, 0, 0), (.026, .012), .004)
    K.turn((0, .075, 0), [(0, -.030), (.009, -.030), (.009, .030), (0, .030)], 6, 'z'); K.m = 'steel'; K.turn((0, .075, 0), [(.008, -.012), (.051, -.012), (.041, 0), (.051, .012), (.008, .012)], 16, 'z')
@part
def sigcase(K):   # lamp behind the lenses of the arm, light towards -x; origin = pivot of the arm; clasps the pole at x .16
    K.m = 'black'; o = (.105, 0, -.3); K.loft(o, [(-.115, .040, .046, .008), (-.105, .062, .068, .010), (-.095, .056, .062, .010), (.075, .056, .062, .010), (.082, .064, .070, .010), (.092, .062, .068, .010), (.118, .030, .034, .008)], 1)
    K.turn((.105, .112, -.3), [(.026, 0), (.026, .030), (.042, .038), (.040, .048), (0, .064)], 10); K.turn((.05, 0, -.3), [(.052, .010), (.060, -.028), (.056, -.028), (.046, .002), (0, .002)], 14, 'x')
    ribbon(K, [(.13, -.055, -.245), (.15, -.055, -.15), (.16, -.055, -.02)], (0, 1, 0), .014, .008); ribbon(K, [(.13, .045, -.245), (.15, .045, -.15), (.16, .045, -.02)], (0, 1, 0), .014, .008)
    for y in (-.055, .045): K.turn((.16, y, 0), [(.080, -.015), (.092, -.014), (.092, .014), (.080, .015)], 12)
    K.turn((.03, 0, 0), [(.0, 0), (.028, 0), (.028, .06), (0, .06)], 10, 'x')
@part
def sigtop(K):   # turned finial of the pole, y 0 = end of the wood
    K.m = 'black'; K.turn((0, 0, 0), [(.086, -.05), (.090, -.045), (.090, 0), (.104, .010), (.060, .034), (.024, .056), (.022, .078), (.046, .100), (.052, .124), (.042, .148), (.014, .17), (0, .235)], 12)
@part
def sigarm(K):   # moving arm: pivot at 0, blade towards +z, lenses at (0, -.3) and (.229, -.193)
    K.m = 'red'; K.loft((-.020, 0, .62), [(-.55, .009, .096, .006), (.545, .009, .101, .006), (.55, .006, .098, .004)], 1, 'z')
    K.m = 'white'; cube(K, (-.0302, 0, .93), (.004, .196, .13))
    K.m = 'black'; ribbon(K, [(.002, 0, -.02), (.004, 0, .35), (.002, 0, 1.12)], (0, 1, 0), (.030, .022, .014), .009)
    for z in (.11, .20, .52, .74): K.rivet((-.028, .0, z), (-1, 0, 0), .013, .7, 7)
    K.turn((-.044, 0, 0), [(0, 0), (.020, .002), (.046, .010), (.052, .018), (.052, .034), (.028, .044), (.028, .10)], 14, 'x')
    for y, z in ((0, -.3), (.229, -.193)): K.turn((-.022, y, z), [(.071, -.010), (.094, -.009), (.094, .009), (.071, .010), (.071, -.010)], 20, 'x')
    u = lambda *q: (-.022, *q); ribbon(K, [u(.02, -.03), u(.008, -.13), u(0, -.215)], (1, 0, 0), .009, (.036, .020, .026)); ribbon(K, [u(.03, -.02), u(.095, -.075), u(.162, -.138)], (1, 0, 0), .009, (.030, .018, .024)); ribbon(K, [u(.088, -.268), u(.115, -.255), u(.142, -.236)], (1, 0, 0), .008, (.020, .014, .020))
@part
def press(K):   # dating press on the sill: y 0 = sill, z 0 = pivot of its arm (pivot y .17), the ticket lies at y .03, z -.09
    K.m = 'black'; K.loft((0, 0, -.068), [(-.009, .070, .092, .014), (.008, .070, .092, .014), (.012, .064, .086, .012), (.026, .062, .084, .012), (.0295, .058, .080, .010)], 2)
    K.loft((0, 0, .006), [(.026, .036, .024, .010), (.045, .024, .017, .008), (.085, .019, .014, .007), (.130, .021, .015, .007), (.150, .027, .018, .006), (.186, .026, .018, .010), (.192, .020, .012, .008)], 1)
    ribbon(K, bez((0, .030, -.055), (0, .060, -.02), (0, .085, -.02), (0, .135, -.012), n=6), (1, 0, 0), .006, .006)
    K.m = 'brass'; K.turn((-.034, .17, 0), [(0, 0), (.011, .002), (.011, .066), (0, .068)], 8, 'x'); cube(K, (0, .115, .004), (.024, .038, .041)); torus(K, (0, .0295, -.09), .032, .0022, 'y', 14, 3)
@part
def pressarm(K):   # its arm, pivot at 0
    K.m = 'black'; ribbon(K, bez((0, .0, .022), (0, .012, -.03), (0, .030, -.075), (0, .012, -.125), (0, .034, -.168), n=9), (1, 0, 0), (.015, .016, .015, .014, .013, .011, .010, .009, .008), (.010, .012, .012, .011, .009, .008, .007, .007, .006))
    K.turn((0, -.088, -.075), [(0, 0), (.031, 0), (.032, .010), (.011, .018), (.011, .024)], 12)
    K.m = 'brass'; K.turn((0, 0, -.075), [(.009, -.066), (.009, -.030), (.015, -.028), (.015, -.018), (.010, -.014), (.010, .020)], 9)
    K.m = 'wood'; K.turn((0, .030, -.174), [(0, 0), (.009, .002), (.008, .012), (.019, .036), (.022, .052), (.017, .067), (0, .076)], 10)
@part
def benchleg(K):   # cast end of a bench: x 0 .. .44 from the front to the wall, floor y 0, seat rests at y .42
    K.m = 'black'; n = (0, 0, 1)
    ribbon(K, bez((.012, .0, 0), (.09, .06, 0), (.10, .20, 0), (-.01, .26, 0), (.045, .40, 0), n=7), n, .016, .011); ribbon(K, bez((.428, .0, 0), (.35, .06, 0), (.34, .20, 0), (.43, .26, 0), (.39, .40, 0), n=7), n, .016, .011)
    ribbon(K, [(.010, .408, 0), (.430, .408, 0)], n, .020, .010); ribbon(K, bez((.055, .15, 0), (.12, .30, 0), (.32, .30, 0), (.385, .15, 0), n=7), n, .010, .009); ribbon(K, [(.22, .262, 0), (.22, .40, 0)], n, .010, .008)
    for x in (.010, .430): cube(K, (x, .006, 0), (.050, .012, .046))
@part
def sill(K):   # bracket under the sill of the hatch: wall at z 0, reaches to z -.27, underside of the board y 0
    K.m = 'black'; n = (1, 0, 0); ribbon(K, [(0, -.30, -.006), (0, 0, -.006)], n, .017, .006); ribbon(K, [(0, -.006, -.004), (0, -.006, -.275)], n, .017, .006)
    ribbon(K, bez((0, -.27, -.012), (0, -.24, -.10), (0, -.02, -.12), (0, -.02, -.25), n=8), n, .011, .008); t = np.linspace(-2.2, 2.6, 8); ribbon(K, [(0, -.075 + sin(a) * .034, -.066 + cos(a) * .034) for a in t], n, .009, .006)
    for y in (-.05, -.27): K.rivet((0, y, -.012), (0, 0, -1), .009, .7, 6)
@part
def clock(K):   # round case, wall at z 0, face at z .05 (radius .15), looks to +z
    K.m = 'wood'; K.turn((0, 0, 0), [(.198, 0), (.200, .020), (.190, .032), (.184, .054), (.170, .062), (.163, .060)], 28, 'z')
    K.m = 'brass'; K.turn((0, 0, 0), [(.168, .058), (.162, .071), (.153, .070), (.148, .049)], 28, 'z')
    cube(K, (-.176, 0, .062), (.020, .040, .010)); K.turn((.172, 0, .058), [(.010, 0), (.010, .012), (0, .016)], 8, 'z')
@part
def ring(K):   # latch of the door: plate, ring; looks to +z
    K.m = 'black'; slab(K, (0, 0, .003), (.060, .17, .006), .003, 'z'); K.turn((0, .02, 0), [(.022, .004), (.018, .014), (0, .022)], 9, 'z'); torus(K, (0, -.018, .016), .036, .0055, 'z', 16, 4); [K.rivet((0, y, .005), (0, 0, 1), .008, .7, 6) for y in (-.072, .072)]
@part
def strap(K):   # stirrup that holds the tie beam .13 x .17 to the king post, middle of the beam y 0, beam along z
    K.m = 'black'; ribbon(K, [(-.071, .30, 0), (-.071, -.088, 0)], (0, 0, 1), .022, .004); ribbon(K, [(.071, .30, 0), (.071, -.088, 0)], (0, 0, 1), .022, .004); cube(K, (0, -.0905, 0), (.150, .009, .044))
    for s in (-1, 1): [K.nut((s * .074, y, 0), (s, 0, 0), .013) for y in (.15, .26)]

if __name__ == '__main__':
    from forest_kit import look, save
    todo = ONLY or list(P); out = []; total = 0; col = {}; W = Shop.write
    fresh()
    for name in todo:
        K = Shop(); P[name](K); names = {m: AS.get(m, m) for m in set(K.g)}; free = ['black', 'brass', 'steel', 'red', 'green', 'iron', 'copper']; used = {}
        for m in sorted(names): c = AS[m] if AS[m] in free else free[0]; free.remove(c); used[m] = c
        K.g = [used[m] for m in K.g]; K.write('zz-fs-' + name, reach=.10 if name not in ('levers', 'sigcase', 'benchleg') else .2, rays=18)
        for m, c in used.items():
            f = os.path.join(ROOT, 'models', f'zz-fs-{name}-{c}.bin'); b = open(f, 'rb').read(); os.remove(f); out.append((f'{name}-{m}', b)); total += struct.unpack('<I', b[8:12])[0]
    if not ONLY:
        # 'PACK', count, then per piece: name (24 bytes), vertices, triangles, lo[3], size[3]; then the streams of all pieces in a row, each
        # number as the difference from the one before it (gzip likes that): x y z of 0..4095, normal and shade as bytes, indices.
        h, st = b'', [[] for _ in range(8)]
        for n, b in out:
            nv, nt = struct.unpack('<II', b[4:12]); at = 36 + nv * 6 + (nv & 1) * 2; h += struct.pack('<24sII', n.encode(), nv, nt) + b[12:36]
            q = np.round(np.frombuffer(b, '<u2', nv * 3, 36).reshape(-1, 3) / 65535 * 4095).astype(int); m = np.frombuffer(b, 'u1', nv * 4, at).reshape(-1, 4).astype(int); ix = np.frombuffer(b, '<u2', nt * 3, at + nv * 4).astype(int)
            for k, c in enumerate([*q.T, *m.T, ix]): st[k].append(np.diff(c, prepend=0))
        body = b''
        for k, l in enumerate(st): c = np.concatenate(l); body += (c & 255).astype('u1').tobytes() + (b'' if 3 <= k < 7 else (c >> 8 & 255).astype('u1').tobytes())
        z = gzip.compress(struct.pack('<4sI', b'PACK', len(out)) + h + body, 9, mtime=0); open(os.path.join(ROOT, 'models', 'forest-station.bin'), 'wb').write(z); print('CARVED ' + ' '.join(f'{n}:{struct.unpack("<I", b[8:12])[0]}' for n, b in out)); print(f'CARVED pack: {len(out)} pieces, {total} triangles, {len(body) // 1024} KB, packed {len(z) / 1024:.1f} KB'); save('forest-station')
    size = {'lamp': ((0, -.2, 0), .5), 'roomlamp': ((0, -.27, 0), .6), 'shoe': ((0, .06, 0), .35), 'cap': ((0, 0, 0), .25), 'eye': ((0, -.02, 0), .25), 'levers': ((0, .06, 0), 1.), 'lever': ((0, .5, 0), 1.15), 'pulley': ((0, .06, 0), .22), 'sigcase': ((.1, 0, -.2), .5), 'sigtop': ((0, .08, 0), .4), 'sigarm': ((0, 0, .4), 1.7), 'press': ((0, .09, -.06), .3), 'pressarm': ((0, 0, -.08), .3), 'benchleg': ((.22, .2, 0), .55), 'sill': ((0, -.15, -.14), .42), 'clock': ((0, 0, 0), .5), 'ring': ((0, 0, 0), .25), 'strap': ((0, .1, 0), .5)}
    for name in ONLY: look('bl-forest-station-' + name, 'zz-fs-' + name, {'sigarm': (250, 90), 'sigcase': (250, 60), 'sill': (110, 170), 'press': (150, 60), 'pressarm': (150, 90), 'benchleg': (10, 60), 'clock': (20, 70), 'ring': (20, 60)}.get(name, (25, 70)), size=(500, 500), at=size[name][0], wide=size[name][1])
