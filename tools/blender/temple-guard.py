"""The two door gods of 榕安宮, painted relief. run.py "temple-guard.py a" "temple-guard.py b"
Leaf 1.5 x 2.9 m, y = 0 its foot, the figure looks towards -z; the weapon side is +x. Carved deep, then pressed flat."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from temple_kit import *
who = sys.argv[-1]; a = who == 'a'; fresh()
F = Ink((-.72, .02, -.62), (.72, 2.86, .06), .0056)
GOLD, GOLD2, RED, DEEP, BLUE, SKY, GREEN, JADE, PINK, IVORY, BLACK, WHITE = 0xe0a62e, 0xb4771c, 0xb8241a, 0x7c1512, 0x1c3f86, 0x4f8fc0, 0x17644c, 0x4fae88, 0xd9708a, 0xe9dcc0, 0x15100e, 0xf2ece0
FACE, FACE2 = (0xe8b995, 0xc98a68) if a else (0xa8402a, 0x7c2a1c)
C1, C2, C3, C4 = (BLUE, RED, GREEN, SKY) if a else (GREEN, BLUE, RED, JADE)     # robe, cape, armour, ribbon
dye = F.dye
def lim(c, pts, k=.006, n=6, cut=False): dye(c); F.limb([tuple(p) for p in smooth(pts, n)], k, cut)
def ring(c, m, rx, ry, r, tilt=0, n=26, a0=0, a1=2 * pi, k=.003, dz=0): dye(c); F.limb([(m[0] + np.cos(t) * rx, m[1] + np.sin(t) * ry, m[2] + tilt * np.sin(t) + dz * np.cos(t) ** 2, r) for t in np.linspace(a0, a1, n)], k)
def scales(cx, cy, w=.046, h=.034, up=.012):
    def t(x, y):
        e = np.zeros(np.broadcast(x, y).shape, np.float32)
        for o in (0, .5):
            u = (x - cx) / w + o; v = (y - cy) / h + o; u = u - np.round(u); v = v - np.floor(v); q = np.sqrt((u * 1.9) ** 2 + (1 - v) ** 2 * .8); e = np.maximum(e, np.where(q < .95, 1 - v * .55 - q ** 6 * .4, 0))
        return up * e
    return t

# --- flags behind the shoulders ---
for s in S:
    for (x0, y0), (x1, y1), w, c in (((.12, 1.72), (.4, 2.74), .23, C2), ((.2, 1.66), (.64, 2.34), .24, C1)):
        d = unit((x1 - x0, y1 - y0)); q = A(d[1], -d[0]); p = lambda t, u: (A(x0, y0) + (A(x1, y1) - (x0, y0)) * t + q * u)
        tri = np.array([p(.42, 0), p(.95, 0), p(.8, w * .45), p(.72, w * .7), p(.62, w * 1.05), p(.52, w * .55)]); tri[:, 0] = np.clip(tri[:, 0], -1, .69) * s
        dye(c); F.plate(smooth(tri, 5, True), .0, -.045, 0, rim=(GOLD, .022), lift=.02)
        m = tri[[0, 1, 4]].mean(0); dye(GOLD); F.curl((m[0], m[1], -.048), (0, 0, -1), .038, .5, 1.5, s, deep=.3)
        lim(GOLD, [(s * x0, y0, -.05, .014), (s * x1, y1, -.05, .012)], .002); dye(GOLD); F.ball((s * x1, y1 + .005, -.05), .024); lim(RED, [(s * x1, y1 - .02, -.06, .016), (s * (x1 + .035), y1 - .07, -.06, .018), (s * (x1 + .03), y1 - .13, -.06, .004)])

# --- ribbon: from behind the head round the arms to the ground ---
for s in S:
    lim(C4, [(s * .14, 2.12, -.04, .02), (s * .3, 2.06, -.05, .034), (s * .5, 1.93, -.06, .034), (s * .665, 1.72, -.07, .034), (s * .62, 1.45, -.09, .036), (s * .66, 1.2, -.09, .036), (s * .56, .98, -.12, .034), (s * .62, .76, -.12, .036), (s * .665, .52, -.09, .034), (s * .58, .34, -.09, .03), (s * .64, .2, -.09, .008)], .01, 8)
    lim(PINK, [(s * .28, 1.12, -.1, .02), (s * .46, 1.0, -.12, .032), (s * .5, .78, -.13, .034), (s * .42, .58, -.12, .034), (s * .5, .4, -.12, .03), (s * .46, .26, -.12, .006)], .008, 8)
# --- clouds he stands on ---
dye(WHITE)
for k, (x, y, r) in enumerate([(-.62, .1, .075), (-.47, .075, .085), (-.33, .06, .06), (.33, .06, .06), (.47, .075, .085), (.62, .1, .075), (-.1, .06, .06), (.1, .06, .06), (0, .1, .06), (-.55, .19, .055), (.55, .19, .055)]): dye(SKY if k % 2 else WHITE); F.curl((x, y, -.1), (0, .1, -1), r, .5, 1.6, 1 if x < 0 else -1, deep=.28)

# --- robe, legs, boots ---
for s in S:
    dye(C1); F.limb([(s * .1, 1.16, -.12, .2), (s * .2, .7, -.11, .215), (s * .27, .36, -.11, .2)], .02)
    for j in range(5): x = s * (.12 + j * .075); lim(C1, [(s * (.09 + j * .03), .95, -.4, .008), (x, .6, -.345 + j * .012, .013), (x * 1.09, .28, -.33 + j * .03, .02)], .006, cut=True)
    lim(GOLD, [(s * .06, .235, -.27, .02), (s * .2, .215, -.315, .022), (s * .36, .24, -.27, .022), (s * .48, .3, -.14, .02)], .004); lim(C2, [(s * .06, .282, -.27, .018), (s * .2, .262, -.318, .02), (s * .36, .287, -.27, .02), (s * .47, .345, -.14, .018)], .004)
    dye(BLACK); F.limb([(s * .2, .33, -.14, .085), (s * .23, .15, -.17, .088)], .01); F.ball((s * .265, .125, -.25), (.085, .068, .15), .02, R=turn(-s * 28)); dye(WHITE); F.ball((s * .27, .072, -.25), (.092, .026, .165), .002, R=turn(-s * 28)); ring(GOLD, (s * .225, .2, -.165), .09, .0, .016, 0, 14, k=.002); lim(GOLD, [(s * .26, .175, -.33, .014), (s * .29, .16, -.385, .012), (s * .275, .15, -.41, .004)])
    # trousers' gathered cuff
# --- tassets: three layers of armour skirt ---
for s in S:
    out = [(s * .05, 1.16), (s * .33, 1.15), (s * .44, .9), (s * .475, .62), (s * .33, .5), (s * .17, .55), (s * .07, .78)]
    dye(C2); F.plate(smooth(out, 5, True), -.1, -.345, .12, k=.0, tex=scales(s * .2, .5), rim=(GOLD, .034), lift=.022)
    for j in range(9):                                                                                             # fringe
        t = j / 8; x, y = s * (.16 + t * .32), .53 - .045 * np.sin(t * 2.6 + .3) + .11 * t ** 2.4; z = -.345 + .12 * ((x - s * .26) / .21) ** 2 + .02
        lim(IVORY if j % 2 else RED, [(x, y, z, .016), (x * 1.01, y - .05, z, .014), (x * 1.02, y - .085, z + .01, .005)], .003, 3)
    dye(C4); F.plate(smooth([(s * .2, 1.17), (s * .43, 1.13), (s * .5, .97), (s * .47, .8), (s * .36, .82), (s * .25, .95)], 5, True), -.1, -.375, .1, rim=(GOLD, .024), lift=.018)
    dye(GOLD); F.curl((s * .36, .99, -.395), (s * .3, 0, -1), .062, .5, 1.6, s, deep=.3); F.curl((s * .43, .9, -.345), (s * .4, 0, -1), .035, .5, 1.4, -s, deep=.3)
# --- middle apron with a cloud and a fringe ---
dye(DEEP if a else C1); F.plate(smooth([(-.085, 1.12), (.085, 1.12), (.105, .8), (.12, .5), (.06, .42), (0, .39), (-.06, .42), (-.12, .5), (-.105, .8)], 4, True), -.2, -.43, .02, rim=(GOLD, .022), lift=.018)
for y, r in ((.88, .036), (.74, .042), (.59, .045)):
    for s in S: dye(GOLD if y != .74 else C4); F.curl((s * r * .95, y, -.44), (0, 0, -1), r, .5, 1.5, s, deep=.3)
for j in range(7): x = (j - 3) * .034; lim(RED if j % 2 else IVORY, [(x, .43 - .035 + .0045 * (j - 3) ** 2, -.43, .013), (x * 1.05, .33 + .0045 * (j - 3) ** 2, -.42, .005)], .003, 2)

# --- trunk, armour, belly guard ---
dye(C3); F.limb([(0, 1.24, -.15, .225), (0, 1.5, -.15, .25), (0, 1.66, -.14, .22)], .03); F.ball((0, 1.36, -.24), (.23, .17, .19), .04)
F.plate(smooth([(-.24, 1.26), (.24, 1.26), (.3, 1.5), (.24, 1.7), (-.24, 1.7), (-.3, 1.5)], 4, True), -.15, -.405, .16, tex=scales(0, 1.2, .05, .036, .016))
for s in S:   # breast mirrors
    m = (s * .125, 1.565, -.395); dye(C2); F.ball(m, (.088, .088, .035), .0); ring(GOLD, (m[0], m[1], m[2] - .012), .088, .088, .014); dye(GOLD); F.curl((m[0], m[1], m[2] - .028), (s * .15, 0, -1), .05, .5, 1.5, s, deep=.3)
lim(GOLD, [(0, 1.7, -.36, .016), (0, 1.56, -.425, .016), (0, 1.42, -.44, .016)], .003)
dye(GOLD); F.ball((0, 1.235, -.4), (.135, .115, .07), .01)                                                          # lion mask over the belt
for s in S:
    dye(GOLD); F.ball((s * .05, 1.195, -.46), (.045, .032, .03), .008); F.curl((s * .1, 1.31, -.425), (s * .3, .2, -1), .048, .6, 1.4, s, deep=.3); F.curl((s * .145, 1.22, -.4), (s * .5, 0, -1), .044, .6, 1.4, s, deep=.3); F.curl((s * .04, 1.335, -.43), (0, .3, -1), .036, .6, 1.3, -s, deep=.3)
    dye(WHITE); F.ball((s * .047, 1.268, -.462), .027, .001); dye(BLACK); F.ball((s * .046, 1.264, -.486), .012, 0); lim(GOLD2, [(s * .015, 1.29, -.47, .012), (s * .06, 1.308, -.47, .012), (s * .095, 1.29, -.45, .006)], .002); dye(WHITE); F.limb([(s * .05, 1.17, -.47, .012), (s * .052, 1.135, -.475, .003)], 0)
dye(GOLD); F.ball((0, 1.228, -.485), (.026, .02, .02), .004); lim(RED, [(-.055, 1.168, -.465, .01), (0, 1.158, -.482, .013), (.055, 1.168, -.465, .01)], .001)
for s in S:   # belt
    lim(RED, [(s * .12, 1.2, -.38, .036), (s * .24, 1.2, -.3, .036), (s * .32, 1.21, -.16, .034)], .004)
    for j, (x, z) in enumerate([(.17, -.375), (.245, -.325), (.3, -.24)]): dye(GOLD); F.ball((s * x, 1.2, z), (.034, .04, .022), .002, R=turn(-s * (15 + j * 22))); dye(JADE); F.ball((s * x * 1.01, 1.2, z - .016), (.016, .02, .014), 0)

# --- arms: the right one holds the weapon upright, the other rests at the belt ---
hw = A(.54, 1.5, -.33); hb = A(-.29, 1.33, -.45)
for s, el, h in ((1, (.5, 1.3, -.24), hw), (-1, (-.53, 1.36, -.26), hb)):
    dye(C1); F.limb([(s * .31, 1.68, -.15, .11), (*el, .1)], .02); mid = (A(*el) + h) / 2; F.limb([(*el, .105), (*(mid * .6 + A(*el) * .4), .1)], .02)
    lim(GOLD, [(*(mid * .75 + A(*el) * .25), .092), (*(mid * .3 + h * .7), .064)], .004, 2); d = unit(h - A(*el))      # bracer
    for t in (.36, .62): q = A(*el) * (1 - t) + h * t; dye(RED); F.ball(q, .083 if t < .5 else .07, .0, R=None) if False else None
    dye(FACE); F.ball(h, (.056, .06, .05), .01)
    for j in range(4): q = h + A(-s * .012 - (0 if s > 0 else -.0), .038 - j * .025, -.042); F.limb([(*(q + A(s * .034, 0, .008)), .0155), (*(q + A(-s * .026, 0, 0)), .0155)], .003)
    # hanging sleeve
    e = A(*el); lim(C1, [(*(e + A(s * .02, -.02, .03)), .085), (*(e + A(s * .07, -.15, .05)), .075), (*(e + A(s * .06, -.27, .07)), .03)], .015); lim(GOLD, [(*(e + A(s * .0, -.29, .01)), .014), (*(e + A(s * .07, -.31, -.0)), .016), (*(e + A(s * .13, -.23, .02)), .014), (*(e + A(s * .14, -.1, .02)), .01)], .003)
    # shoulder: beast mask and layered plates
    dye(C3); F.ball((s * .36, 1.63, -.17), (.145, .16, .15), .01); dye(GOLD); F.ball((s * .345, 1.73, -.2), (.125, .085, .13), .008); F.curl((s * .33, 1.75, -.315), (s * .25, .25, -1), .062, .55, 1.6, s, deep=.3); F.curl((s * .425, 1.71, -.275), (s * .7, .2, -1), .05, .55, 1.5, s, deep=.3)
    for j in range(3): lim(GOLD, [(s * .245, 1.61 - j * .05, -.3 + j * .01, .01), (s * .36, 1.585 - j * .05, -.325 + j * .008, .012), (s * .47, 1.62 - j * .05, -.24, .01)], .002)

# --- cape collar and knot at the throat ---
dye(C2); F.limb([(-.24, 1.77, -.2, .07), (0, 1.735, -.3, .085), (.24, 1.77, -.2, .07)], .02)
for s in S: lim(C2, [(s * .02, 1.72, -.39, .035), (s * .1, 1.735, -.4, .045), (s * .16, 1.7, -.36, .012)], .008); lim(GOLD, [(s * .05, 1.665, -.385, .01), (s * .17, 1.69, -.35, .011), (s * .3, 1.74, -.24, .01)], .003)

# --- weapon ---
x, z = hw[0] + .0, hw[2] - .012
if a:       # crescent halberd
    lim(DEEP, [(x, .16, z, .019), (x, 2.42, z, .019)], .002, 2); dye(GOLD)
    for y in (.17, .8, 1.36, 1.64, 2.18): F.ball((x, y, z), (.032, .024, .03), .003)
    dye(WHITE); F.plate(smooth([(x, 2.8), (x + .045, 2.62), (x + .025, 2.42), (x, 2.36), (x - .025, 2.42), (x - .045, 2.62)], 4, True), z + .02, z - .03, .02, tex=lambda u, v: np.clip(.022 - np.abs(u - x) * .6, 0, 1))
    for s in S: F.plate(smooth([(x + s * .02, 2.36), (x + s * .085, 2.33), (x + s * .12, 2.45), (x + s * .1, 2.6), (x + s * .155, 2.47), (x + s * .145, 2.32), (x + s * .1, 2.22), (x + s * .02, 2.29)], 4, True), z + .015, z - .018)
    dye(GOLD); F.ball((x, 2.3, z), (.045, .05, .04), .004)
    for j in range(5): lim(RED, [(x, 2.2, z - .02, .016), (x + (j - 2) * .028, 2.12, z - .035, .018), (x + (j - 2) * .032, 2.02 + abs(j - 2) * .015, z - .02, .004)], .003)
else:       # golden melon mace
    lim(DEEP, [(x, .3, z, .021), (x, 2.2, z, .021)], .002, 2); dye(GOLD)
    for y in (.31, .85, 1.36, 1.64, 2.1): F.ball((x, y, z), (.036, .026, .034), .003)
    for j in range(8): t = j / 8 * 2 * pi; F.ball((x + np.cos(t) * .052, 2.34, z + np.sin(t) * .052), (.062, .135, .062), .003, cut=False)
    F.ball((x, 2.5, z), (.035, .04, .035), .005); dye(RED); F.ball((x, 2.2, z), (.06, .028, .055), .004); F.ball((x, 2.55, z), .025, .002)
    for j in range(5): lim(RED, [(x, 2.12, z - .02, .016), (x + (j - 2) * .026, 2.04, z - .035, .018), (x + (j - 2) * .03, 1.95 + abs(j - 2) * .015, z - .02, .004)], .003)

# --- head, turned a little towards the other leaf ---
F.frame((0, 1.985, -.26), turn(10, 3), 1.16)
dye(FACE); F.ball((0, 0, 0), (.128, .155, .135), .02); F.ball((0, -.09, -.045), (.092, .07, .09), .03)
for s in S: F.ball((s * .062, -.03, -.1), (.044, .036, .035), .02); F.ball((s * .135, -.005, .01), (.025, .05, .03), .006)
F.limb([(0, .045, -.135, .014), (0, -.012, -.158, .019)], .012); F.ball((0, -.02, -.163), (.022, .018, .018), .008)
for s in S:
    F.ball((s * .02, -.024, -.155), (.014, .012, .013), .006); e = A(s * .05, .03, -.124); dye(FACE2); F.ball(e + A(0, 0, .002), (.036, .025, .02), .003)
    dye(WHITE); F.ball(e + A(0, 0, -.009), (.028, .0165, .016), .0); dye(BLACK); F.ball(e + A(-s * .003, .001, -.022), (.0115, .013, .008), 0)
    lim(BLACK, [(*(e + A(-s * .03, -.002, -.012)), .0055), (*(e + A(0, .019, -.02)), .007), (*(e + A(s * .036, .014, -.004)), .005)], .001)
    lim(BLACK, [(s * .016, .058, -.142, .008), (s * .05, .078 if a else .072, -.136, .0125), (s * .09, .092 if a else .1, -.108, .009), (s * .112, .1 if a else .125, -.085, .003)], .002)
lim(0x9c2a22, [(-.026, -.068, -.148, .008), (0, -.066, -.156, .0105), (.026, -.068, -.148, .008)], .002)
for s in S: lim(BLACK, [(s * .006, -.05, -.158, .009), (s * .04, -.057, -.152, .0125), (s * .075, -.085, -.13, .012), (s * .1, -.135 if a else -.09, -.115, .009), (s * (.105 if a else .15), -.2 if a else -.075, -.11, .003)], .002)
if a:       # long beard in five locks
    for x0, l, w in ((0, .36, .03), (-.04, .33, .027), (.04, .33, .027), (-.085, .29, .024), (.085, .29, .024)): lim(BLACK, [(x0 * .8, -.115, -.118 + abs(x0) * .5, w * .8), (x0 * 1.05, -.115 - l * .4, -.165 + abs(x0) * .4, w), (x0 * 1.0, -.115 - l * .75, -.17 + abs(x0) * .3, w * .72), (x0 * .5 + .01, -.115 - l, -.16, .004)], .003)
    for s in S: lim(BLACK, [(s * .118, .02, -.05, .012), (s * .118, -.05, -.06, .02), (s * .1, -.11, -.08, .02)], .004)
else:       # full curled beard
    for i in range(9): t = np.radians(-80 + i * 20); dye(BLACK); F.curl((np.sin(t) * .115, -.115 - np.cos(t) * .055, -.075 - np.cos(t) * .055), (np.sin(t), -.3, -1), .036, .7, 1.4, 1 if t > 0 else -1, deep=.3, k=.003)
    for i in range(6): t = np.radians(-60 + i * 24); F.curl((np.sin(t) * .085, -.17 - np.cos(t) * .045, -.085 - np.cos(t) * .05), (np.sin(t), -.3, -1), .036, .7, 1.4, 1 if t > 0 else -1, deep=.3, k=.003)
    for i in range(3): F.curl(((i - 1) * .045, -.245 + abs(i - 1) * .02, -.12), (0, -.2, -1), .032, .7, 1.4, 1 if i > 1 else -1, deep=.3, k=.003)
    for s in S: F.curl((s * .125, -.05, -.045), (s, 0, -.8), .036, .7, 1.4, s, deep=.3)
# Helmet: dome, brow band, crest with a pearl, phoenix wings, pompoms, spire with a tuft.
dye(C2); F.ball((0, .15, .01), (.142, .12, .14), .0); dye(GOLD); F.limb([(-.15, .08, .04, .018), (-.125, .105, -.07, .022), (-.05, .115, -.13, .024), (0, .118, -.14, .025), (.05, .115, -.13, .024), (.125, .105, -.07, .022), (.15, .08, .04, .018)], .004)
for s in S:
    for j in range(3): lim(GOLD, [(s * (.03 + j * .042), .13, -.13 + j * .025, .009), (s * (.03 + j * .036), .2, -.115 + j * .028, .01), (s * (.012 + j * .015), .26, -.05, .008)], .002)
    lim(GOLD, [(s * .1, .13, -.09, .022), (s * .17, .17, -.06, .026), (s * .215, .25, -.03, .02), (s * .2, .33, -.01, .005)], .006); lim(C4, [(s * .12, .16, -.07, .016), (s * .18, .235, -.05, .02), (s * .175, .3, -.03, .004)], .004); lim(GOLD, [(s * .13, .1, -.05, .02), (s * .2, .11, -.03, .022), (s * .255, .17, -.01, .016), (s * .255, .24, .0, .004)], .006)
    lim(IVORY, [(s * .15, .03, -.02, .01), (s * .162, -.06, -.03, .012), (s * .158, -.15, -.05, .012)], .002); lim(RED, [(s * .158, -.15, -.05, .018), (s * .165, -.21, -.06, .02), (s * .16, -.29, -.07, .005)], .003)
    for x, y, c in ((.045, .285, PINK), (.105, .25, C4), (.15, .335, PINK), (.24, .275, RED)): dye(c); F.ball((s * x, y, -.05), .026, .002)
dye(GOLD); F.plate(smooth([(0, .27), (.03, .215), (.062, .2), (.055, .15), (.025, .125), (0, .115), (-.025, .125), (-.055, .15), (-.062, .2), (-.03, .215)], 4, True), -.1, -.168, .02); dye(RED); F.ball((0, .175, -.17), .021, .001)
for s in S: dye(GOLD); F.curl((s * .036, .175, -.166), (0, 0, -1), .02, .5, 1.2, s, deep=.3)
lim(GOLD, [(0, .25, .0, .03), (0, .3, .0, .018), (0, .345, .0, .012)], .006, 3); dye(GOLD); F.ball((0, .3, .0), (.034, .018, .034), .003)
for j in range(5): lim(RED, [(0, .335, 0, .014), ((j - 2) * .022, .385 - abs(j - 2) * .006, -.01, .018), ((j - 2) * .045, .4 - abs(j - 2) * .03, -.01, .004)], .004)
F.frame(); F.soften(1)
F.write('temple-guard-' + who, 4600, squash=.34, hide=lambda P, N: P[:, 2] > -.02, weight=lambda P: 1 - .55 * (np.hypot(P[:, 0], (P[:, 1] - 2.02) * .8) < .24), flat=True, dark=.85)
# Brocade: gold scales on the armour, flowers on the robe, veins on the flags.
def cloth(P, N, col, lit, ink):
    x, y = P[:, 0], P[:, 1]; is_ = lambda c: ink == F.names[c]; g = lin(0xd9a030) * lit
    def mix(col, m, c, k=1.): return col * (1 - (m * k)[:, None]) + c * (m * k)[:, None]
    e = np.zeros(len(x)); line = np.zeros(len(x)); w, h = np.where(y > 1.24, .058, .062), .046
    for o in (0, .5):
        u = x / w + o; v = y / h + o; u = u - np.round(u); v = v - np.floor(v); q = np.hypot(u * 2, (1 - v)); m = q < 1; line = np.where(m, np.clip((q - .74) * 9, 0, 1), line); e = np.where(m, v, e)
    arm = is_(C3) & (y > 1.2) | is_(C2) & (y < 1.18) & (y > .5) & (np.abs(x) < .47); col = np.where(arm[:, None], col * (.75 + .6 * e[:, None]), col); col = mix(col, arm * line, g, .85)
    u, v = x / .15, y / .15; row = np.floor(v); u = u + .5 * (row % 2); a_, b = (u - np.floor(u) - .5) * .15, (v - row - .5) * .15; r = np.hypot(a_, b); t = np.arctan2(b, a_); f = r / (.036 * (.78 + .22 * np.cos(5 * t)))
    robe = is_(C1) & (y < 1.7); col = mix(col, robe * np.clip((1 - f) * 6, 0, 1), g, .9); col = mix(col, robe * np.clip((.36 - f) * 8, 0, 1), lin(IVORY) * lit); col = mix(col, robe * np.clip(1 - np.abs(f - 1.35) * 7, 0, 1), g, .5)
    flag = (is_(C2) | is_(C1)) & (y > 1.85) & (np.abs(x) > .22); col = mix(col, flag * np.clip(np.cos((np.abs(x) * .6 + y) * 90) * 3 - 1.6, 0, 1), g, .55); rib = is_(C4) & (y < 2.2); col = mix(col, rib * np.clip(1 - np.abs(N[:, 0]) * 3.2, 0, 1), lin(WHITE) * lit, .35)
    return np.clip(col, 0, 1)
F.picture('temple-guard-' + who, *F.box, 512, 1000, extra=cloth)
save('temple-guard-' + who)
