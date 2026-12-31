"""Four-legged concrete block, radius 1: whole (0) or with a leg snapped off and spalled (1). Then the sea birds: gull standing, body and wing in flight.
harbor-tetra.py -- tetra0|tetra1|gull|glide|wing"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harbor_kit import *
who = sys.argv[-1]; fresh()
if who[:5] == 'tetra':
    k = int(who[-1]); F, (x, y, z) = grid((-1.12, -.62, -1.06), (1.12, 1.14, 1.06), .0165); d = None
    for i, n in enumerate(((0, 1, 0), (.943, -.333, 0), (-.471, -.333, .816), (-.471, -.333, -.816))):
        t = x * n[0] + y * n[1] + z * n[2]; q = np.sqrt(np.maximum(x * x + y * y + z * z - t * t, 0)); end = 1. if not (k and i == 1) else .56 + (fbm(x * 5, y * 5, z * 5, 21) - .5) * .5
        leg = smax((q - (.365 - .125 * np.clip(t, 0, 1))) * .99, -t - .05, .05); leg = smax(leg, t - end, .035 if not (k and i == 1) else .012); d = leg if d is None else smin(d, leg, .075)
    # Seam of the steel mould, air holes, spalled edges.
    m = np.abs(d) < .12; X, Y, Z = x[m], y[m], z[m]; o = -.010 * np.exp(-((Z * .87 - X * .5) / .011) ** 2) * (noise(X * 3, Y * 3, Z * 3, 5) > .4)
    o += (.05 + .05 * k) * smooth(.60, .74, fbm(X * 3.1, Y * 3.1, Z * 3.1, 31 + k)); d[m] += o; F.a = d
    rock(F, f'harbor-tetra{k}', 560, hollow=((.03, .3), (.08, .35), (.18, .4))); show(f'bl-harbor-look-{who}', (0, 60, 120), at=(0, .25, 0), wide=2.3, pitch=20)
elif who == 'gull':
    F = Field((-.11, -.012, -.235), (.11, .335, .30), .0032); B = F.ball; L = F.limb
    L([(0, .152, .10, .034), (0, .160, .03, .056), (0, .172, -.04, .062), (0, .205, -.085, .046)], .02); L([(0, .205, -.085, .044), (0, .245, -.10, .032), (0, .268, -.108, .030)], .02); B((0, .276, -.117), (.029, .031, .036), .012)   # breast, neck, head
    L([(0, .272, -.142, .012), (0, .269, -.168, .0085), (0, .262, -.187, .0045)], .006); L([(0, .264, -.146, .008), (0, .261, -.170, .006)], .003)                 # beak with a hooked tip
    L([(0, .150, .08, .03), (0, .146, .16, .017), (0, .142, .225, .007)], .012); [L([(s * .008, .146, .13, .012), (s * .016, .142, .235, .004)], .004) for s in (-1, 1)]   # tail
    for s in (-1, 1):
        B((s * .046, .185, -.012), (.024, .040, .085), .008, R=turn(s * 6, -14)); L([(s * .050, .176, .04, .022), (s * .032, .160, .15, .013), (s * .010, .154, .262, .0035)], .006)   # folded wing, tips crossing over the tail
        for j in range(4): L([(s * (.066 - j * .004), .196 - j * .012, -.05 + j * .022, .0028), (s * (.052 - j * .006), .172 - j * .004, .05 + j * .03, .0028), (s * (.022 - j * .003), .160, .15 + j * .02, .0022)], .003, True)
        L([(s * .026, .125, .005, .017), (s * .026, .100, -.004, .009)], .01); L([(s * .026, .10, -.004, .0062), (s * .027, .052, .004, .0056), (s * .027, .006, -.004, .0062)], .003)   # thigh, leg
        for q in (-.35, 0, .35): L([(s * .027, .005, -.004, .0056), (s * .027 + np.sin(q) * .046, .003, -.004 - np.cos(q) * .046, .0042)], .003)
        B((s * .027, .001, -.03), (.022, .004, .02), .003); B((s * .0245, .283, -.128), .0058, .001)
    def paint(P, N):
        x, y, z = P.T; c = np.tile((.86, .86, .84), (len(P), 1)); g = lambda m, v: c.__setitem__(m, v)
        g((y > .155) & (z > -.075) & (z < .2) & ((np.abs(x) > .030) | (y > .205) & (z > -.05)) & (y < .235), (.33, .37, .42)); g((z > .165) & (y > .148), (.035, .035, .04)); g((z > .24), (.05, .05, .05)); g((z < -.147) & (y > .25), (.78, .52, .05)); g((z < -.172) & (y < .266) & (y > .25), (.62, .06, .03)); g((y < .105), (.72, .42, .22))
        e = np.minimum(*[np.linalg.norm(P - A(s * .0275, .283, -.129), axis=1) for s in (-1, 1)]); g(e < .0062, (.015, .015, .015)); return c
    F.finish('harbor-gull', 1000, floor=-.002, paint=paint); bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'models', 'harbor-gull.blend'), compress=True); show('bl-harbor-look-gull', (180, 90, 20), at=(0, .16, 0), wide=.56)
elif who == 'glide':
    F = Field((-.10, -.08, -.31), (.10, .09, .28), .0034); L = F.limb
    L([(0, .0, -.17, .036), (0, -.004, -.09, .052), (0, -.006, 0, .056), (0, 0, .09, .036), (0, .006, .16, .016)], .02); F.ball((0, .008, -.205), (.029, .029, .036), .014); L([(0, .003, -.235, .010), (0, -.002, -.262, .007), (0, -.010, -.283, .003)], .005)
    for i in range(7): a = (i - 3) * .135; L([(np.sin(a) * .05, .004, .13, .011), (np.sin(a) * .135, .004, .13 + np.cos(a) * .125, .0065)], .004)
    for s in (-1, 1): F.ball((s * .0245, .015, -.216), .0055, .001); L([(s * .02, -.028, .06, .009), (s * .012, -.012, .17, .006)], .01); F.ball((s * .045, .012, -.05), (.03, .022, .075), .015)
    def paint(P, N):
        x, y, z = P.T; c = np.tile((.86, .86, .84), (len(P), 1)); c[(y > .012) & (z > -.10) & (z < .1)] = (.40, .44, .49); c[z < -.243] = (.78, .52, .05); c[(z > .235)] = (.60, .60, .60); e = np.minimum(*[np.linalg.norm(P - A(s * .027, .015, -.217), axis=1) for s in (-1, 1)]); c[e < .006] = (.015, .015, .015); return c
    F.finish('harbor-glide', 520, paint=paint); show('bl-harbor-look-glide', (180, 90, 20), wide=.62, pitch=30)
else:   # One wing along +x, half the span = 1: arm, wrist, hand; quills overlap along the trailing edge.
    n = 28; V, N, C, T = [], [], [], []; x = np.linspace(0, 1, n + 1); lead = -.10 - .15 * np.sin(np.minimum(1, x / .42) * 1.57) + .42 * np.maximum(0, x - .42) ** 1.25; hang = np.where(x < .45, .25 - .03 * x / .45, .22 * (1 - np.clip((x - .45) / .55, 0, 1) ** 1.5) + .012); y = .13 * np.sin(x * 2.2) * (1 - x * .35)
    saw = (x * n / 4 % 1) * np.where(x < .5, .020, .045) * (x < .985); rows = ((0, .0), (.12, .020), (.35, .024), (.68, .012), (1, 0)); up = lambda t, x: np.array((.36, .40, .45)) * (1 - smooth(.76, .86, x)) + np.array((.035, .035, .04)) * smooth(.76, .86, x) if t < .97 or x > .8 else np.array((.75, .75, .74))
    for side in (1, -1):
        o = len(V)
        for i in range(n + 1):
            for t, h in rows: V.append((x[i], y[i] + (h * side * (1 if side > 0 else .15)) * (1 - .8 * x[i]) + (0 if side > 0 else -.004), lead[i] + (hang[i] - (saw[i] if t == 1 else 0)) * t)); C.append(up(t, x[i]) * (1 if side > 0 else 1) if side > 0 else (np.array((.84, .84, .82)) * (1 - smooth(.86, .95, x[i])) + .05 * smooth(.86, .95, x[i]))); N.append(unit((-.25 * side * np.cos(x[i] * 2.2) * .29, side, side * ((-.35 if t < .1 else .12) if side > 0 else 0))))
        w = len(rows)
        for i in range(n):
            for j in range(w - 1): a = o + i * w + j; q = [(a, a + 1, a + w), (a + 1, a + w + 1, a + w)]; T += q if side > 0 else [t[::-1] for t in q]
    V, N, C, T = map(np.array, (V, N, C, T)); shade = np.tile(np.array([1, .97, .9, 1, .86]), len(V) // 5); write('harbor-wing', V, N, T, shade, C, False)
