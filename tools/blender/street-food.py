"""What is sold in the street. python tools/blender/run.py "street-food.py fried" "street-food.py fruit" "street-food.py table"
Every part stands alone at the origin; the walk places them by the hundred, so they are lean."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from street_kit import *
S = (-1, 1); who = sys.argv[-1]; fresh(); K = Kit(); rnd = np.random.default_rng(8)
def noise(P, f, seed=1):
    r = np.random.default_rng(seed); return sum(np.sin(P @ (r.normal(size=3) * f) + r.uniform(0, 6)) for _ in range(7)) / 3.
def carved(F, tris, id, masks=None):
    o = F.finish('street-temp', tris); os.remove(os.path.join(ROOT, 'models', 'street-temp.bin')); return K.add(o, id, masks, None)

if who == 'fried':     # 0-3 chicken, 4 sausage, 5 tofu, 6 tempura, 7 broccoli, 8 corn, 9 squid, 10 rice cake, 11 egg, 12 mushroom, 13 stalk
    for q in range(4):
        r = np.random.default_rng(q + 2); F = Field((-.036,) * 3, (.036,) * 3, .0016)
        F.ball((0, 0, 0), (.017, .0125, .015), .004)
        for i in range(6): d = unit(r.normal(size=3)) * (1, .7, 1); F.ball(d * .0125, r.uniform(.006, .0105), .004)
        for i in range(26): d = unit(r.normal(size=3)); F.ball(d * (.0195, .015, .0185) * r.uniform(.8, 1.02), r.uniform(.0016, .0036), .0015)     # crumbs of the batter
        for i in range(5): d = unit(r.normal(size=3)); F.ball(d * (.021, .0165, .02), r.uniform(.002, .004), .002, True)
        carved(F, 130, q, lambda P, N, q=q: np.stack([np.clip(.45 + .5 * noise(P, 160, q), 0, 1), np.clip((np.linalg.norm(P, axis=1) - .0185) * 160, 0, 1)], 1))
    def saus(P):
        x = P[:, 0]; e = np.clip(np.abs(x) / .05, 0, 1); R = np.sqrt(np.clip(1 - np.clip((e - .8) / .2, 0, 1) ** 2, .02, 1)); c = .82 + .18 * np.abs(np.sin((x + P[:, 2] * .8) / .013 * np.pi)) ** .35 * (P[:, 1] > .001) + .18 * (P[:, 1] <= .001); P = P.copy(); P[:, 1:] *= (R * c)[:, None]; P[:, 1] += 2.2 * x * x - .001; return P
    o = warp(tube([(x, 0, 0) for x in np.linspace(-.05, .05, 17)], .0125, 7), saus); K.add(o, 4, lambda P, N: np.stack([smooth(.0, .008, P[:, 1]) * (.5 + .5 * np.sin((P[:, 0] + P[:, 2] * .8) / .013 * TAU)), smooth(.042, .05, np.abs(P[:, 0]))], 1), 180)
    o = sub(box((0, 0, 0), (.043, .024, .043), .006, 1), 1); warp(o, lambda P: P * (1 + .1 * noise(P, 130, 3))[:, None]); K.add(thin(o, 120), 5, lambda P, N: np.stack([.5 + .5 * noise(P, 150, 4), smooth(.017, .023, np.maximum(np.abs(P[:, 0]), np.abs(P[:, 2])))], 1), 180)
    o = tube([(-.036, .002, .004, .003), (-.032, .0, .003, .0095), (-.012, .003, -.003, .0115), (.012, 0, .001, .011), (.03, .003, .004, .009), (.035, .003, .005, .003)], n=7, seg=11); warp(o, lambda P: P * (1 + .13 * noise(P, 170, 5))[:, None]); K.add(o, 6, lambda P, N: np.stack([.5 + .5 * noise(P, 170, 6), smooth(.024, .034, np.abs(P[:, 0]))], 1), 180)
    F = Field((-.036, -.03, -.036), (.036, .034, .036), .0016); F.limb([(0, -.02, 0, .0065), (0, 0, 0, .008)], .004)
    for i in range(9): d = unit((np.cos(i * 2.4) * np.sqrt(i + .3) * .36, 1 - i * .07, np.sin(i * 2.4) * np.sqrt(i + .3) * .36)); F.limb([(0, -.006, 0, .004), (*(d * .014), .003)], .002); [F.ball(d * .0165 + unit(rnd.normal(size=3)) * .0055, .0042, .0008) for _ in range(9)]
    carved(F, 330, 7, lambda P, N: np.stack([smooth(.006, -.004, P[:, 1]) * smooth(.014, .009, np.hypot(P[:, 0], P[:, 2])), .5 + .5 * noise(P, 260, 7)], 1))
    def corn(P):
        a = np.arctan2(P[:, 1], P[:, 2]); R = np.hypot(P[:, 1], P[:, 2]); body = R > .015; k = 1 + .07 * np.cos(a * 10) * body; P = P.copy(); P[:, 1] *= k; P[:, 2] *= k; return P
    o = warp(lathe([(0, -.034), (.0085, -.034), (.0095, -.0325), (.0175, -.0335), (.0205, -.03), *[(.0208 if i % 2 else .0192, -.03 + i * .006) for i in range(1, 10, 2)], (.0205, .03), (.0175, .0335), (.0095, .0325), (.0085, .034), (0, .034)], 16, R=aim((1, 0, 0))), corn); K.add(o, 8, lambda P, N: np.stack([smooth(.0145, .0115, np.hypot(P[:, 1], P[:, 2])), .5 + .5 * np.sin(np.arctan2(P[:, 1], P[:, 2]) * 20 + P[:, 0] * 700)], 1), 60)
    o = tube([(.0175 * np.cos(a), .002 * np.sin(3 * a), .0215 * np.sin(a)) for a in np.linspace(0, TAU, 16)], .0068, 6, caps=False); warp(o, lambda P: P * (1 + .09 * noise(P, 190, 9))[:, None]); K.add(tidy(o, 2e-3), 9, lambda P, N: np.stack([.5 + .5 * noise(P, 190, 10), 0 * P[:, 0]], 1), 180)
    o = sub(box((0, 0, 0), (.05, .019, .062), .004, 1), 1); warp(o, lambda P: P + .0012 * noise(P, 260, 11)[:, None] * np.sign(P)); K.add(thin(o, 150), 10, lambda P, N: np.stack([(noise(P, 420, 12) > .25) * 1., smooth(.2, .8, N[:, 1]) * .7], 1), 60)
    K.add(warp(ball((0, 0, 0), (.02, .0185, .0245), 12, 8), lambda P: P * (1 + .05 * P[:, 2:3] / .02)), 11, sharp=180)
    o = lathe([(0, -.018), (.0055, -.018), (.0065, -.004), (.016, -.003), (.0212, -.001), (.0218, .003), (.017, .0105), (.008, .0135), (0, .014)], 14)
    K.add(o, 12, lambda P, N: np.stack([np.maximum(smooth(-.0005, -.003, P[:, 1]), (P[:, 1] > .008) * np.maximum(smooth(.0026, .0015, np.abs(P[:, 0])), smooth(.0026, .0015, np.abs(P[:, 2])))), 0 * P[:, 0]], 1), 60)
    K.write('street-fried', ao=0)

if who == 'fruit':     # resting on y = 0. 0 orange 1 apple 2 guava 3 melon 4 dragon fruit 5 mango 6 bananas 7 pineapple 8 its crown 9 wax apple 10 papaya 11 cabbage 12 stem; +20 the lean copies
    z0 = lambda P: np.zeros(len(P))
    def round_(R, prof, n, m, bend, id, masks, sharp=180):
        P = [(max(0, prof(t)[0]) * R, prof(t)[1] * R) for t in np.linspace(0, 1, m + 1)]; o = warp(lathe(P, n), bend); lo = min(v.co.z for v in o.data.vertices); K.add(move(o, (0, -lo, 0)), id, masks, sharp)
    s, c = np.sin, np.cos; pi = np.pi
    for low in (0, 1):
        q = 20 * low; n = lambda a, b=6: b if low else a
        round_(.042, lambda t: (s(t * pi), -c(t * pi) * .93 - .09 * np.exp(-((1 - t) / .1) ** 2)), n(11, 6), n(8, 5), lambda P: P * (1 + .012 * noise(P, 90, 2))[:, None], 0 + q, lambda P, N: np.stack([.5 + .5 * noise(P, 60, 3), smooth(.0055, .003, np.hypot(P[:, 0], P[:, 2])) * (P[:, 1] > .05)], 1))
        round_(.044, lambda t: (s(t * pi) ** .85 * (1 + .1 * (t - .5)), -c(t * pi) * .88 - .3 * np.exp(-((1 - t) / .16) ** 2) + .16 * np.exp(-(t / .12) ** 2)), n(12, 6), n(9, 5), lambda P: P * (1 + .045 * np.cos(5 * np.arctan2(P[:, 2], P[:, 0])) * smooth(.01, -.04, P[:, 1]))[:, None], 1 + q, lambda P, N: np.stack([np.clip(.5 + .5 * noise(P * (1, .25, 1), 95, 4), 0, 1), smooth(.02, .006, np.hypot(P[:, 0], P[:, 2])) * (P[:, 1] > .05)], 1))
        round_(.047, lambda t: (s(t * pi) * (1 - .1 * t), -c(t * pi) * 1.08), n(10, 6), n(7, 5), lambda P: P * (1 + .035 * noise(P, 75, 5))[:, None], 2 + q, lambda P, N: np.stack([.5 + .5 * noise(P, 60, 6), smooth(.02, .0, P[:, 1])], 1))
        k = 16 if not low else 8     # melon: the bands follow the seams of the mesh
        def melon(P):
            a = np.arctan2(P[:, 2], P[:, 0]); R = np.hypot(P[:, 0], P[:, 2]); a = a + (.075 * s(P[:, 1] * 70 + np.round(a / TAU * 2 * k) * 2.1) + .05 * s(P[:, 1] * 140)) * smooth(.02, .08, R); return np.stack([R * c(a), P[:, 1], R * s(a)], 1)
        o = lathe([(.12 * s(t * pi), -.126 * c(t * pi)) for t in np.linspace(0, 1, n(10, 6))], k * 2); warp(o, lambda P: P + 0); band = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', band); B = U(band.reshape(-1, 3)); strip = (np.round(np.arctan2(B[:, 0], B[:, 2]) / TAU * k * 2).astype(int) % 4 < 2) * 1.; polar = smooth(.012, .03, np.hypot(B[:, 0], B[:, 2])); warp(o, melon); warp(o, lambda P: P + (0, .124, 0))
        co = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', co); M = U(co.reshape(-1, 3)); K.add(o, 3 + q, lambda P, N, M=M, strip=strip, polar=polar: (lambda i: np.stack([strip[i] * polar[i], smooth(.035, .0, P[:, 1])], 1))(np.argmin(((P[:, None] - M[None]) ** 2).sum(2), 1)), 180)
        body = lambda t: (s(t * pi) ** .9, -c(t * pi) * 1.22); o = lathe([(max(0, body(t)[0]) * .05, body(t)[1] * .05) for t in np.linspace(0, 1, n(7, 5))], n(9, 6)); parts = [o]
        for i in range(n(17, 8)):
            t = .16 + .74 * i / n(16, 7); a = i * 2.4; r_, y = np.array(body(t)) * .05; out = A(s(a), 0, c(a)); tan = np.cross((0, 1, 0), out); l = lerp(.022, .034, t); P0 = out * (r_ - .002) + A(0, y, 0); up = unit(out * lerp(1., .35, t ** 2) + A(0, .75, 0)); parts.append(obj([P0 - tan * .0115, P0 + tan * .0115, P0 + up * l, P0 + out * .004 + A(0, .006, 0), P0 - out * .004], [(0, 3, 2), (3, 1, 2), (0, 2, 4), (4, 2, 1)]))
        o = join(*parts); move(o, (0, .059, 0)); K.add(o, 4 + q, lambda P, N: np.stack([smooth(.052, .078, np.linalg.norm((P - (0, .059, 0)) / (1, 1.24, 1), axis=1) + (P[:, 1] > .115) * .01), .5 + .5 * noise(P, 60, 8)], 1), 50)
        round_(.044, lambda t: (s(t * pi) ** .95 * (1.02 - .22 * t), -c(t * pi) * 1.35), n(10, 6), n(8, 5), lambda P: np.stack([P[:, 0] + .1 * (P[:, 1]) ** 2 * 10, P[:, 1], P[:, 2] * .82], 1), 5 + q, lambda P, N: np.stack([np.clip(smooth(.05, .11, P[:, 1]) * .7 + .3 * smooth(-.02, .04, P[:, 0]) + .15 * noise(P, 70, 9), 0, 1), smooth(.005, .002, np.hypot(P[:, 0] - .01, P[:, 2]))], 1))
        for i in range(5):                                                       # a hand of bananas lying on its curve
            g = (i - 2) * .27; pts = [(0, .082, -.055, .006), (.012 * s(g), .083, -.035, .0075), (.045 * s(g), .062, .0, .0135), (.085 * s(g), .036, .045, .0165), (.115 * s(g), .024, .09, .016), (.125 * s(g), .032, .13, .0095), (.125 * s(g), .038, .143, .0045)]
            K.add(tube([(x * 1.25, y - .006 * abs(i - 2) * 0, z, r) for x, y, z, r in pts], n=n(5, 4), seg=n(8, 5)), 6 + q, lambda P, N: np.stack([np.maximum(smooth(.13, .142, P[:, 2]), smooth(-.045, -.056, P[:, 2])), smooth(-.02, -.045, P[:, 2]) * .8], 1), 50)
        h = .155; m, w = n(9, 5), n(12, 7)
        def pine(P): i = np.round((P[:, 1]) / h * m); a = np.arctan2(P[:, 0], P[:, 2]) + (i % 2) * pi / w; R = np.hypot(P[:, 0], P[:, 2]); return np.stack([R * s(a), P[:, 1], R * c(a)], 1)
        o = warp(lathe([(0, 0), *[(.056 * (s(np.clip(.13 + .76 * j / m, 0, 1) * pi) ** .5), h * j / m) for j in range(m + 1)], (0, h)], w), pine); mod(o, 'TRIANGULATE')
        K.add(o, 7 + q, lambda P, N: np.stack([np.clip(noise(P, 300, 10) * .5 + .5, 0, 1), smooth(.04, .15, P[:, 1]) * .8], 1), 12)
        for i in range(n(15, 6)):
            a = i * 2.4; k_ = i / n(14, 5); l = lerp(.075, .14, k_); lean = lerp(1.05, .12, k_); out, tan = A(s(a), 0, c(a)), A(c(a), 0, -s(a)); f = lambda t, u: A(0, h - .006, 0) + out * (.012 + l * t * s(lean) * (1 + .5 * t)) + A(0, 1, 0) * l * (t * c(lean) + .2 * t - .3 * t * t * lean) + tan * u * .0125 * (1 - t) ** .7 + out * -.004 * abs(u)
            V_ = [f(0, -1), f(0, 1), f(.5, -1), f(.5, 1), f(1, 0), f(0, 0) + out * .003, f(.5, 0) - A(0, .003, 0)]; K.add(obj(V_, [(0, 5, 6, 2), (5, 1, 3, 6), (2, 6, 4), (6, 3, 4), (2, 3, 1, 0), (4, 3, 2)]), 8 + q, lambda P, N: np.stack([smooth(.17, .26, P[:, 1]), smooth(.03, .0, np.hypot(P[:, 0], P[:, 2]))], 1), 60)
        round_(.036, lambda t: (s(min(1, t * 1.06) * pi * .5 + 0) ** .8 if t < .0 else (s(np.clip(t, 0, 1) ** 1.35 * pi) ** .75 * (1.12 - .35 * t)), -c(t * pi) * 1.05 + .28 * np.exp(-(t / .16) ** 2)), n(9, 6), n(7, 5), lambda P: P * (1 + .06 * np.cos(4 * np.arctan2(P[:, 2], P[:, 0])) * smooth(.01, -.03, P[:, 1]))[:, None], 9 + q, lambda P, N: np.stack([smooth(.03, .075, P[:, 1]), np.clip(.5 + .5 * noise(P * (1, .2, 1), 130, 12), 0, 1)], 1))
        round_(.066, lambda t: (s(t * pi) ** .8 * (1.08 - .42 * t), -c(t * pi) * 1.5), n(13, 7), n(9, 5), lambda P: P * (1 + .03 * np.cos(5 * np.arctan2(P[:, 2], P[:, 0])))[:, None], 10 + q, lambda P, N: np.stack([np.clip(smooth(.09, .19, P[:, 1]) + .2 * noise(P, 40, 13), 0, 1), smooth(.012, .004, np.hypot(P[:, 0], P[:, 2]))], 1))
    F = Field((-.1, -.01, -.1), (.1, .17, .1), .0042); F.ball((0, .072, 0), (.069, .062, .069), .01)
    for i in range(9):                                                           # cabbage: leaves wrapped round it
        a = i * 2.4; o = A(s(a), 0, c(a)); t = np.cross((0, 1, 0), o); F.limb([(*(o * .03 + A(0, .012, 0)), .006), (*(o * .072 + A(0, .055, 0)), .0045), (*(o * .058 + A(0, .11, 0)), .003)], .004)
        F.limb([(*(o * .06 + t * .06 + A(0, .04, 0)), .006), (*(o * .066 + t * .034 + A(0, .1, 0)), .005), (*(o * .045 - t * .025 + A(0, .128, 0)), .004)], .004)
        F.limb([(*(o * .078 + t * .05 + A(0, .03, 0)), .003), (*(o * .074 + t * .022 + A(0, .105, 0)), .003), (*(o * .05 - t * .03 + A(0, .136, 0)), .003)], .004, True)
    carved(F, 230, 11, lambda P, N: np.stack([smooth(.08, .13, P[:, 1]), smooth(.074, .062, np.linalg.norm(P - (0, .072, 0), axis=1))], 1))
    K.add(tube([(0, -.006, 0, .0018), (.001, .006, 0, .0014), (.006, .016, .002, .0021)], n=5), 12, sharp=180)
    K.write('street-fruit', ao=0)

if who == 'table':     # on a folding table: 0 paper boat, 1 tissue pack, 2 tissue, 3 holder, 4 sticks, 5 bowl, 6 cup, 7 tea, 8 mum flower, 9 spoon; each at the origin
    b = tidy(obj([(x * w / 2, y, z * d / 2) for w, d, y in ((.1, .075, 0), (.15, .115, .042)) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(3, 2, 1, 0)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)])); solid(b, .0022, 1); bevel(b, .0012, 1); K.add(b, 0, sharp=30)
    for s_ in S: K.add(plate([(-.0575, 0), (.0575, 0), (.05, .02), (-.05, .02)], .002, .0006, 1), 0); move(K.parts[-1][0], (s_ * .073, .04, 0), turn(90) @ turn(0, 0))
    p = sub(box((0, .026, 0), (.128, .052, .098), .014, 1), 2); warp(p, lambda P: P * (1 + .02 * noise(P, 60, 2))[:, None] + np.stack([0 * P[:, 0], -.004 * np.cos(P[:, 0] * 40) * (P[:, 1] > .03), 0 * P[:, 0]], 1)); K.add(thin(p, 420), 1, lambda P, N: np.stack([smooth(.016, .012, np.abs(P[:, 2])) * (np.abs(P[:, 0]) < .04) * (P[:, 1] > .04), smooth(.054, .062, np.abs(P[:, 0]))], 1), 180)
    t = grid(lambda u, v: ((u - .5) * lerp(.075, .11, v) + .004 * np.sin(v * 5 + u * 4), .05 + .062 * v * (1 - .22 * np.cos((u - .5) * 5) * v), .006 * np.sin(u * 9 + v * 2) * (1.2 - v * .2) + .024 * v * v * np.sin(u * 4 + 1)), 10, 6); K.add(solid(t, .0012, 0), 2, sharp=180)
    K.add(bevel(lathe([(.031, 0), (.0335, .003), (.0355, .078), (.037, .08), (.037, .084), (.034, .084), (.032, .078), (.0305, .006), (0, .006)], 22), .001, 1, 50), 3)
    for i in range(14): a = i * 2.4; r = .021 * np.sqrt((i + .5) / 14); K.add(tube([(r * .5 * np.cos(a), .008, r * .5 * np.sin(a), .0021), (r * 1.35 * np.cos(a + .15), .205 + .006 * (i % 3), r * 1.35 * np.sin(a + .15), .0029)], n=5), 4)
    K.add(lathe([(0, .004), (.026, .004), (.026, 0), (.029, 0), (.031, .007), (.046, .018), (.058, .036), (.0635, .054), (.065, .0555), (.0635, .0565), (.0605, .054), (.055, .037), (.043, .021), (.028, .0125), (0, .0115)], 20), 5, lambda P, N: np.stack([(np.hypot(P[:, 0], P[:, 2]) > .0605) * 1., smooth(.04, .043, P[:, 1]) * smooth(.052, .049, P[:, 1])], 1), 45)
    K.add(lathe([(0, .003), (.026, .003), (.0265, 0), (.0275, .001), (.037, .105), (.039, .107), (.039, .11), (.0365, .1095), (.0265, .005)], 20), 6, sharp=45); K.add(lathe([(.0335, .078), (0, .078)][::-1], 18), 7)
    for ring, (m, tilt, l) in enumerate(((11, 1.35, .026), (9, .95, .023), (7, .5, .019), (4, .16, .014))):
        for i in range(m):
            a = (i + ring * .5) / m * TAU; o, tn = A(np.sin(a), 0, np.cos(a)), A(np.cos(a), 0, -np.sin(a)); d = o * np.sin(tilt) + A(0, np.cos(tilt), 0); u = np.cross(tn, d); w = l * .23; f = lambda t, k: d * l * t - u * (.012 * (t - .5) ** 2 - .003) * 1.6 + tn * k * w * np.sin(min(1, t * .8 + .16) * np.pi)
            K.add(obj([f(0, 0), f(.45, -1), f(.45, 1), f(1, -.5), f(1, .5), f(.45, 0) - u * .002], [(0, 5, 1), (0, 2, 5), (1, 5, 3), (5, 4, 3), (5, 2, 4), (0, 1, 2), (1, 3, 4, 2)]), 8, lambda P, N: np.stack([smooth(.008, .028, np.linalg.norm(P, axis=1)), 0 * P[:, 0]], 1), 40)
    K.write('street-table', ao=0)
