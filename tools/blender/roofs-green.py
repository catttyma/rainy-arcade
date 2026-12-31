"""Vegetables of the foam boxes: a truss of tomatoes (near, far), a squash. blender -b -P tools/blender/roofs-green.py"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from roofskit import *
fresh(); rnd = np.random.default_rng(4); made = []; mix = lambda a, b, t: np.asarray(a) * (1 - t) + np.asarray(b) * t
# --- truss: hangs from the origin, four tomatoes ---
m = Model(); st = [(0, 0, 0), (.022, .006, 0), (.045, -.010, .002), (.060, -.042, .004), (.064, -.085, .004)]; c = curve(st, 2); m.tube(c, .0026, (.16, .24, .07), 4)
for i, (t, s, r, c1) in enumerate(((.42, 1, .0265, (.62, .045, .015)), (.60, -1, .0255, (.70, .075, .020)), (.80, 1, .0235, (.72, .19, .035)), (1., -1, .0205, (.36, .40, .07)))):
    p = c[int(t * (len(c) - 1))]; q = p + A(.004 * s, -.010, s * .021 if t < 1 else 0); o = q + A(0, -r * .86, s * .006); m.tube([p, q], .0022, (.16, .24, .07), 3); n = 6
    m.lathe([(0, -.82 * r), (.72 * r, -.62 * r), (1.02 * r, 0), (.76 * r, .62 * r), (0, .66 * r)], lambda P, N, c1=c1, o=o, r=r: np.asarray(c1) * (.86 + .14 * N[:, 1:2]) + np.clip((P[:, 1:2] - o[1]) / r - .35, 0, 1) * A(.10, .16, .03), n, at=o, ang=180, wob=lambda a, y: 1 + .025 * np.cos(a * 5))
    for k in range(3): a = k / 3 * TAU + i; d = A(np.cos(a), -.10, np.sin(a)); m.feather(o + A(0, .72 * r, 0), d, (0, 1, 0), r * .98, .0082, (.13, .23, .06), 1, .1, .5)
made.append(m.save('roofs-truss', reach=.03, dim=.7, low=.35))
# --- the same truss for boxes out of reach ---
m = Model(); m.tube([st[0], st[2], st[4]], .0030, (.16, .24, .07), 3, caps=False)
for i, (t, s, r, c1) in enumerate(((.42, 1, .0265, (.62, .045, .015)), (.60, -1, .0255, (.70, .075, .020)), (.80, 1, .0235, (.72, .19, .035)), (1., -1, .0205, (.36, .40, .07)))):
    p = c[int(t * (len(c) - 1))]; o = p + A(.004 * s, -.010 - r * .86, s * .025 if t < 1 else 0); m.lathe([(0, -.82 * r), (1.04 * r, -.18 * r), (.72 * r, .58 * r), (0, .70 * r)], c1, 5, at=o, ang=180)
made.append(m.save('roofs-truss-far', reach=.03, dim=.7, low=.35))
# --- squash with ribs, stalk ---
m = Model(); m.lathe([(0, .006), (.045, .000), (.082, .012), (.100, .042), (.096, .076), (.066, .102), (.030, .104), (0, .092)], lambda P, N: mix((.50, .20, .030), (.30, .30, .08), .5 + .5 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 11 + P[:, 1] * 30))[:, :] if 0 else np.stack([np.interp(np.cos(np.arctan2(P[:, 2], P[:, 0]) * 11), [-1, 0, 1], q) for q in ((.26, .46, .62), (.16, .20, .25), (.030, .030, .035))], 1), 55, at=(0, 0, 0), ang=180, wob=lambda a, y: 1 + .045 * np.sqrt(abs(np.cos(a * 5.5))))
m.tube(curve([(0, .088, 0), (.004, .112, .002), (.020, .130, .006), (.034, .134, .010)], 3), [.013, .012, .0105, .0095, .009, .009, .0095, .010, .011, .0115], (.20, .22, .08), 6); made.append(m.save('roofs-squash', reach=.05, floor=0))
row(made, .06); keep('roofs-green'); look('look-roofs-green', (180, 200), size=(1100, 620), at=(.37, .08, 0), wide=.9)
