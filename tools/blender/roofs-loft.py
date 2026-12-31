"""Inside the pigeon loft: feed sack, drinker, trough, nest bowl. blender -b -P tools/blender/roofs-loft.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from roofskit import *
fresh(); rnd = np.random.default_rng(5); st = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# --- woven sack of grain, tied with a cord; it leans and has settled on the floor -----------------------------------------------------
F = Field((-.27, -.03, -.24), (.27, .70, .24), .0062)
def body(x, y, z):
    cx, cz = .025 * np.sin(y * 4.2) + .05 * y, .018 * np.sin(y * 6); a = np.arctan2(z - cz, (x - cx) * .84); d = np.sqrt(((x - cx) * .90) ** 2 + ((z - cz) * 1.13) ** 2)
    r = np.interp(y, [-.02, 0, .03, .10, .20, .30, .38, .44, .49, .515, .54, .57, .60, .64], [.155, .172, .196, .212, .207, .196, .180, .150, .096, .047, .044, .068, .088, .096])
    up = st(.30, .47, y); fold = np.sin(a * 11 + 3 * np.sin(y * 9)) * .011 * up + np.sin(a * 6 + y * 14) * .0055 * st(.05, .2, y) + .010 * np.sin(a * 2 + 1.1) * st(.02, .15, y) + .006 * np.sin(y * 34 + 2.2 * np.sin(a * 2)) * st(.34, .06, y) * st(.0, .05, y)
    e = d - r * (1 + .0 * a) - fold * np.minimum(1, r / .1); hollow = d - (r - .019) - fold * .8                     # the mouth above the cord is open
    e = np.where(y > .545, np.maximum(e, -hollow), e); return np.maximum(np.maximum(e, y - .625 + .018 * np.sin(a * 3) + .008 * np.sin(a * 11)), -y) * .62
F.put(body, (0, .33, 0), .44)
def cloth(P, N):
    x, y, z = P.T; a = np.arctan2(z, x); c = np.tile([.40, .335, .215], (len(P), 1)) * (.88 + .12 * np.sin(P @ [310, 0, 290]) * np.sin(y * 330))[:, None]
    return c * (1 - .35 * st(.06, .0, y))[:, None]
m = Model(); m.field(F, 1600, cloth, soften=1); cx, cz = .025 * np.sin(.515 * 4.2) + .0258, .018 * np.sin(.515 * 6)
for k in range(3): m.tube([(cx + np.cos(a) * .054, .508 + k * .009 + .003 * np.sin(a), cz + np.sin(a) * .045) for a in np.linspace(0, TAU, 19)[:-1]], .0062, (.42, .055, .04), 6, closed=True)
for s in (-1, 1): m.tube(curve([(cx + s * .012, .515, cz + .046), (cx + s * .04, .50, cz + .085), (cx + s * .035, .455, cz + .115), (cx + s * .045, .425, cz + .150)], 4), .0052, (.42, .055, .04), 6)
sack = m.save('roofs-sack', reach=.09, dim=.95, floor=0)
# --- gravity drinker: 0 red dish, 1 pale tank, 2 water ----------------------------------------------------------------------------------
m = Model(); m.lathe([(0, 0), (.146, 0), (.160, .012), (.166, .050), (.1665, .056), (.161, .058), (.155, .050), (.148, .016), (.118, .012), (.112, .020), (0, .020)], 0, 30, r=[0, .008, .006, .003, .003, .003, .004, .008, .006, .004, 0], k=2)
m.sheet(lambda u, v: ((.112 + .040 * (1 - v)) * np.cos(-u * TAU), .040, (.112 + .040 * (1 - v)) * np.sin(-u * TAU)), 40, 1, 2)
m.lathe([(.108, .018), (.1085, .030), (.104, .038), (.1055, .150), (.103, .156), (.1055, .162), (.103, .220), (.090, .262), (.060, .288), (.034, .296), (.030, .312), (.036, .318), (.036, .336), (.030, .342), (0, .342)], 1, 30, k=2, r=[0, .004, .004, .003, .003, .003, .03, .03, .02, .008, .006, .004, .005, .004, 0], ang=60)
for i in range(3): a = i / 3 * TAU + .5; m.box((np.cos(a) * .112, .034, np.sin(a) * .112), (.022, .026, .018), 1, .004, R=turn(-np.degrees(a), 0, 0))
m.tube([(-.034, .324, 0)] + [(np.cos(a) * .040, .326 + np.sin(a) * .046, 0) for a in np.linspace(np.pi * .92, .08 * np.pi, 10)] + [(.034, .324, 0)], .0050, 0, 7, flat=.7)
drink = m.save('roofs-drinker', reach=.08, floor=0)
# --- trough: 0 boards, 1 grain, 2 dowel; long axis z ------------------------------------------------------------------------------------
m = Model()
for s in (-1, 1): m.box((s * .084, .083, 0), (.016, .115, 1.42), 0, .0035, R=turn(0, 0, s * 7), var=118 + 14 * s); m.plate(fillet([(-.118, 0), (.118, 0), (.118, .10), (.062, .172), (-.062, .172), (-.118, .10), (-.118, 0)], .018, 2)[:-1], .020, 0, .003, c=(0, 0, s * .722), var=134)
m.box((0, .028, 0), (.165, .016, 1.42), 0, .003, var=112); m.tube([(0, .140, -.75), (0, .140, .75)], .0125, 2, 12)
hgt = lambda x, z: .060 + .014 * np.sin(z * 5.1 + 1) + .008 * np.sin(z * 13 + x * 20) - .45 * x * x / .07
m.sheet(lambda u, v: ((u - .5) * .152, hgt((u - .5) * .152, (.5 - v) * 1.40), (.5 - v) * 1.40), 6, 46, 1, var=100)
for i in range(110):
    x, z = rnd.uniform(-.066, .066), rnd.uniform(-.69, .69); q = rnd.uniform(.0062, .0092); R = turn(rnd.uniform(0, 360), rnd.uniform(-50, 50), 0); V = np.array([(1, 0, 0), (-1, 0, 0), (0, .62, 0), (0, -.62, 0), (0, 0, 1.25), (0, 0, -.9)]) * q @ R.T + (x, hgt(x, z) + q * .25, z); m.add(V, [(0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5)], 1, ang=180, var=int(rnd.choice([96, 120, 150, 172, 190])))
trough = m.save('roofs-trough', reach=.08, floor=0)
# --- nest: 0 clay bowl, 1 straw, 2 eggs --------------------------------------------------------------------------------------------------
m = Model(); m.lathe([(0, 0), (.080, 0), (.121, .052), (.129, .060), (.127, .068), (.118, .067), (.070, .022)], 0, 20)
for i in range(5):
    a = rnd.uniform(0, TAU); q = rnd.uniform(.070, .112); y = .030 + (q - .07) * .95 + rnd.uniform(0, .010); w = rnd.uniform(.5, 1.0); e = rnd.uniform(-.012, .012); m.tube([(np.cos(a + t * w) * (q + e * t), y + .010 * np.sin(t * 3), np.sin(a + t * w) * (q + e * t)) for t in (0, .5, 1)], .0044, 1, 3, caps=False, var=int(rnd.integers(96, 165)), ang=180)
m.sheet(lambda u, v: ((1 - v) * .098 * np.cos(-u * TAU), .026 + .034 * (1 - v) ** 2, (1 - v) * .098 * np.sin(-u * TAU)), 10, 2, 1, var=88)
for x, z, r in ((-.018, .008, 20), (.021, -.006, -35)): m.lathe([(np.sin(t) * .0145 * (1 + .1 * np.cos(t)), -np.cos(t) * .0195) for t in np.linspace(0, np.pi, 7)], 2, 9, at=(x, .042, z), R=turn(r, 78, 0), ang=180)
nest = m.save('roofs-nest', reach=.05)
row([sack, drink, nest, trough], .08); keep('roofs-loft'); look('look-roofs-loft', (180, 215, 150), size=(760, 620), at=(.55, .3, 0), wide=1.5)
