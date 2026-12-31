"""The rock the harbour stands on, in its true place (metres of the walk): one piece of sandstone for each stretch, beds running through and round
the corners. blender -b -P harbor-cliff.py -- cliff|head|ledge|bank   Numbers follow src/world/harbor-plan.js."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harbor_kit import *
who = sys.argv[-1]; fresh(); SEED = 700
HOL = ((.04, .3), (.1, .35), (.2, .4))
def union(x, y, z, blocks, k=.10):
    """blocks: (x0, z0, x1, z1, top). Returns the distance and the height of the rock above each point of the plan."""
    d = None; H = np.full((x.shape[0], 1, x.shape[2]), -9, F4); X, Z = x[:, :1], z[:, :1]
    for x0, z0, x1, z1, t in blocks:
        t = t + (noise(X * 1.3, 0 * X, Z * 1.3, SEED + 40) - .5) * .16; q = smax(e_side(x, z, x0, x1, z0, z1), y - t, .09)
        d = q if d is None else smin(d, q, k); H = np.where((X > x0 - .45) & (X < x1 + .45) & (Z > z0 - .45) & (Z < z1 + .45), np.maximum(H, t), H)
    return d, H
def e_side(x, z, x0, x1, z0, z1):
    a, b = np.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + .04, np.abs(z - (z0 + z1) / 2) - (z1 - z0) / 2 + .04
    return np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) + np.minimum(np.maximum(a, b), 0) - .04
def eat(F, x, y, z, d, H, reach, near=None, notch=.0, band=.8, **o):
    m = np.abs(d) < band; X, Y, Z = x[m], y[m], z[m]; h = np.broadcast_to(H, x.shape)[m]; f = 1 - .86 * smooth(.62, .12, h - Y)
    w = weather(X, Y, Z, SEED, reach=reach, **o); w += notch * smooth(1.75, .95, Y) * smooth(-.1, .5, Y) * smooth(.3, .6, noise(X * .5, Y * .2, Z * .5, SEED + 41))
    if near is not None: f = f * near(X, Y, Z)
    d = d.copy(); d[m] += w * f * (1 - .5 * smooth(1.1, .3, Y)); F.a = d; F.soften(1)
if who == 'cliff':
    F, (x, y, z) = grid((-3.35, -.75, -9.6), (4.35, 6.75, 8.05), .037)
    d, H = union(x, y, z, [(-4, -5, -.55, 5.9, .46), (-4, 3.2, -1.0, 7.86, 3.88), (-4, -5, -1.86, 3.5, 3.88), (-4, -5, -1.0, -.8, 3.88), (-4, -10.5, 1.03, -4.02, 6.33), (-4, -10.5, 4.12, -8.8, 6.36)])
    eat(F, x, y, z, d, H, .36, notch=.12, cells=.21, comb=.75, near=lambda X, Y, Z: np.where(Y > 3.75, (.8 + .2 * smooth(-1.4, .4, X)) * (.12 + .88 * smooth(-2.95, -2.3, X)), smooth(8.0, 7.2, Z) * .8 + .2))
    gone = lambda p: (p[:, 0] < .58) & (p[:, 2] > -4.66) & (p[:, 2] < -3.9) & (p[:, 1] > np.where(p[:, 0] < -.98, 3.98, 4.2)) | (p[:, 1] < -.6) | (p[:, 0] < -3.12) | (p[:, 2] < -9.35) | (p[:, 2] > 7.95)
    keep = lambda p: np.where((p[:, 1] < 3.7) | (p[:, 2] < -3), .8, .5) * np.where(p[:, 0] > -2.2, 1, .6) * np.where((p[:, 1] > 6.1), .35, 1)
    rock(F, 'harbor-cliff', 16200, keep, gone, hollow=HOL, least=.11); show('bl-harbor-look-cliff', (90, 60, 30), at=(0, 3, -1), wide=15, size=(900, 560), pitch=8, sun=(-.6, .4, .6))
elif who == 'head':
    F, (x, y, z) = grid((2.6, -.75, -26.2), (14.9, 6.75, -8.7), .056); X, Z = x[:, :1], z[:, :1]; rim = np.minimum(14.2 - X, -9.2 - Z)
    T = 5.35 - 1.45 * smooth(9.4, 13.5, X) - .2 * smooth(-12, -20, Z) + (fbm(X * .42, 0 * X, Z * .42, SEED + 50) - .5) * 1.7; T = T - smooth(1.5, 2.9, rim) * 3.2
    big = (fbm(x * .35, y * .15, z * .35, SEED + 52) - .5) * 1.1; d = smax(smax(z + 9.05 + .10 * y + big, x - 14.35 + .10 * y + big, .12), y - T, .12) * .95; d = smax(d, 3.2 - x, .05)
    s = smax(e_side(x, z, 1.2, 4.08, -20.6, -9.7), y - 6.33, .09); d = smin(d, s, .1); H = np.maximum(T, np.where(X < 4.5, 6.33, -9)).astype(F4)
    eat(F, x, y, z, d, H, .46, notch=.25, band=1., size=1.6, thick=.62, cells=.24, comb=.8, near=lambda X, Y, Z: .35 + .65 * smooth(4.2, 5.2, X)); hid = lambda p: (p[:, 1] < -.55) | (p[:, 0] < 3.5) | (p[:, 2] < -25.9) | (p[:, 1] < 4.2) & (p[:, 0] < 11) & (p[:, 2] < -11.4)
    rock(F, 'harbor-head', 10500, lambda p: np.where(p[:, 2] > -11.5, .95, np.where(p[:, 0] > 12, .5, .2)), hid, hollow=HOL, least=.11); show('bl-harbor-look-head', (0, 35, 70), at=(9, 2.5, -13), wide=16, size=(900, 560), pitch=8, sun=(-.6, .4, .6))
elif who == 'ledge':
    F, (x, y, z) = grid((-10.9, 3.45, -9.5), (-4.7, 6.7, -3.6), .036); d, H = union(x, y, z, [(-12, -11, -4.93, -4.02, 6.33)])
    eat(F, x, y, z, d, H, .33, near=lambda X, Y, Z: .12 + .88 * smooth(-5.05, -5.8, X), size=1.0, thick=.42, cells=.17, comb=.8)
    rock(F, 'harbor-ledge', 700, lambda p: np.where(p[:, 1] > 6.1, .3, .9), lambda p: (p[:, 2] > -4.66) | (p[:, 1] < 3.7) | (p[:, 0] < -10.7) | (p[:, 2] < -9.2) | (p[:, 0] > -4.99), hollow=HOL, least=.11); show('bl-harbor-look-ledge', (0, 25), at=(-7.7, 5, -4), wide=6.5, size=(900, 560), pitch=8)
else:
    F, (x, y, z) = grid((-16.4, 3.5, -4.9), (-14.7, 6.6, 3.7), .034); d, H = union(x, y, z, [(-19, -6, -15.03, 3.36, 6.17)])
    eat(F, x, y, z, d, H, .30, size=1.0, thick=.42, cells=.17, comb=.8, near=lambda X, Y, Z: .3 + .7 * smooth(3.4, 2.8, Z))
    rock(F, 'harbor-bank', 3800, lambda p: np.where(p[:, 1] > 6, .3, .9), lambda p: (p[:, 1] < 3.75) | (p[:, 0] < -16.2) | (p[:, 2] < -4.7), hollow=HOL, least=.11); show('bl-harbor-look-bank', (90, 65), at=(-15, 5, -.7), wide=8.5, size=(900, 560), pitch=8)
