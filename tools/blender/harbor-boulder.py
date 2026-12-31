"""Fallen blocks of sandstone, about 2 m across (r = 1), y 0 in the middle. blender -b -P harbor-boulder.py -- 0|1|2|3|4"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harbor_kit import *
k = int(sys.argv[-1]); fresh(); R = np.random.default_rng(40 + k)
F, (x, y, z) = grid((-1.3, -1, -1.3), (1.3, 1, 1.3), .019)
size = [(.98, .64, .8), (.86, .72, .84), (1.02, .5, .74), (.8, .7, .72), (1., .58, .92)][k]
# A block between bedding planes and joints, its corners broken off by random planes.
wx, wy, wz = [(noise(x * 1.5 + 4, y * 1.5, z * 1.5, 60 + k + a) - .5) * .16 for a in range(3)]
X, Y, Z = x + wx, y + wy, z + wz; yaw = R.random() * .5 - .25; sk = R.random() * .3 - .15; c, s = np.cos(yaw), np.sin(yaw); u, v = X * c - Z * s + Y * sk, X * s + Z * c - Y * sk * .6
d = smax(smax(np.abs(u) - size[0], np.abs(v) - size[2], .13), np.abs(Y) - size[1], .10)
for i in range(9):
    n = R.normal(size=3); n[1] = abs(n[1]) * (1 if i % 3 else -1); n = unit(n * (1, .8, 1)); far = np.sqrt(((n * size) ** 2).sum()); d = smax(d, (X * n[0] + Y * n[1] + Z * n[2] - far * (.80 + .26 * R.random())).astype(F4), .06)
m = np.abs(d) < .42; o = np.zeros_like(d); o[m] = weather(x[m], y[m], z[m], 200 + 31 * k, reach=.2, size=1.35, thin=.09, thick=.5, cells=.13, comb=1.25, tilt=(.12, -.08), wob=.22, crack=.62, lost=.2)
F.a = d + o * [1, 1, .8, 1, .9][k]; F.soften(1)
up = lambda P: smooth(-.5, -.2, P[:, 1]); far = rock(F, f'harbor-boulder{k}s', 360, keep=up, blend=False, least=.11); far.hide_render = True
ob = rock(F, f'harbor-boulder{k}', 950, keep=up, least=.11)
show(f'bl-harbor-look-b{k}', (0, 90, 180, 270), at=(0, 0, 0), wide=2.6, size=(480, 400))
