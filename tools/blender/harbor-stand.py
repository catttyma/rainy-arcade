"""Rocks that stand alone: mushroom rocks (a hard cap on a waisted neck, 0 tall, 1 squat), the stone with a basin for the glass float (nook), and
three stacks in the sea (stack0 tall, stack1 long and low, stack2 blunt; radius 1, height in units of the radius; y 0 is 2026's sea). harbor-stand.py -- mushroom0|mushroom1|nook|stack0.."""
from __future__ import annotations
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harbor_kit import *
who = sys.argv[-1]; fresh(); kind, k = who.rstrip('012'), int(who[-1]) if who[-1] in '012' else 0
def profile(y, pts): p = np.array(pts, float); return np.interp(y, p[:, 1], p[:, 0]).astype(F4)
if kind == 'mushroom':
    H, r = ((2.9, .95), (2.2, .8))[k]; F, (x, y, z) = grid((-1.6, -.25, -1.6), (1.6, H + .3, 1.6), (.026, .023)[k]); a = np.arctan2(z, x)
    lean = (.06, -.09)[k]; X, Z = x - lean * y, z / .9 + (.03, .05)[k] * y; q = np.sqrt(X * X + Z * Z)
    # Neck: soft stone, waisted, scalloped by the wind; foot: spreading ledges.
    t = np.clip(y / H, -.2, 1.1); neck = profile(t, [(1.7, -.2), (1.35, .0), (.88, .05), (.64, .13), (.53, .26), (.45, .40), (.42, .52), (.50, .62), (.68, .69), (.74, .74), (.1, .9)]) * r
    neck *= 1 + (noise(np.cos(a) * 1.6 + 7, y * .9, np.sin(a) * 1.6 + 7, 70 + k) - .5) * .5; d = (q - neck) * .86
    # Cap: a hard bed broken along joints, flat below, domed above, deeper on one side.
    b = q / (r * (1.13 + .34 * (noise(np.cos(a) * 1.3 + 3, 0 * y + 2.2, np.sin(a) * 1.3 + 3, 80 + k) - .5) * 2)); y0, y1 = H * .665, H; mid = y0 + (y1 - y0) * .38
    up = np.where(y > mid, (y - mid) / (y1 - mid), (mid - y) / (mid - y0) * (1.0 - .12 * np.cos(a - 1))); g = (np.abs(b) ** 2.7 + np.abs(up) ** 2.1) ** (1 / 2.4) - 1; cap = g * np.where(b > np.abs(up), r * .9, (y1 - y0) * .5) * .8
    for i in range(5):
        n = unit((np.cos(i * 1.31 + k), .25 * np.sin(i * 2.2), np.sin(i * 1.31 + k))); cap = smax(cap, (X * n[0] + (y - mid) * n[1] + Z * n[2] - r * (1.0 + .10 * np.sin(i * 3.1 + k))).astype(F4), .05)
    d = smin(d, cap, .05); m = np.abs(d) < .45; o = np.zeros_like(d); hi = smooth(.60, .68, t[m])
    c = weather(x[m], y[m], z[m], 300 + k, reach=.15, size=1.5, thin=.10, thick=.34, cells=.10, comb=0, wob=.12, crack=.5, lost=.1)
    e, f = worley(x[m], y[m] * .7, z[m], .27, 333 + k); knobs = (1 - smooth(.01, .22, (f - e) / .27)) * .045 * smooth(.3, .55, noise(x[m] * 1.1, y[m], z[m] * 1.1, 351 + k))   # polygons of iron-hard rind on the cap
    e, f = worley(x[m] * .8, y[m] * 1.5, z[m] * .8, .13, 338 + k); pits = smooth(.05, .5, (f - e) / .13) * .05 * smooth(.45, .6, noise(x[m] * 1.4, y[m] * 1.4, z[m] * 1.4, 345 + k))
    o[m] = c * (1 - hi * .5) + knobs * hi + pits * (1 - hi); F.a = np.maximum(d + o, (y - H * .985) * .9); F.soften(1); rock(F, f'harbor-mushroom{k}', (3300, 2800)[k], keep=lambda P: smooth(-.1, .3, P[:, 1])); show(f'bl-harbor-look-{who}', (0, 90, 180), at=(0, H / 2, 0), wide=3.4)
elif kind == 'nook':
    F, (x, y, z) = grid((-.62, -.3, -.62), (.62, .52, .62), .0095); q = np.sqrt(x * x + z * z / .86); a = np.arctan2(z, x)
    R = .47 * (1 + (noise(np.cos(a) * 1.7 + 4, y * 1.5, np.sin(a) * 1.7 + 4, 90) - .5) * .5); d = smax(q - R, y - (.44 + .03 * np.sin(a * 2 + 1)), .06); d = smax(d, -.3 - y, .02)
    m = np.abs(d) < .2; o = np.zeros_like(d); o[m] = weather(x[m], y[m], z[m], 402, reach=.09, size=.7, thin=.05, thick=.2, cells=.055, comb=1.2, wob=.08, crack=.6, lost=.2); d = d + o
    bowl = np.sqrt(x * x + (y - .53) ** 2 + z * z) - .215 * (1 + .06 * np.sin(a * 3)); F.a = smax(d, -bowl, .025); F.soften(1); rock(F, 'harbor-nook', 2300); show('bl-harbor-look-nook', (0, 90, 180), at=(0, .1, 0), wide=1.4, pitch=28)
else:
    H, sx, sz = ((1.3, .92, 1.0), (.75, 1.06, .86), (.9, 1., .9))[k]; F, (x, y, z) = grid((-1.3, -.65, -1.3), (1.3, H + .15, 1.3), .0245); a = np.arctan2(z / sz, x / sx); q = np.sqrt((x / sx) ** 2 + (z / sz) ** 2)
    t = np.clip(y / H, 0, 1); lump = 1 + (noise(np.cos(a) * 1.5 + 9, y * .8, np.sin(a) * 1.5 + 9, 500 + k) - .5) * .42; side = profile(y / H, [[(1.05, -.6), (1.0, 0), (.9, .3), (.78, .62), (.6, .85), (.5, 1)], [(1.05, -.8), (1, 0), (.92, .4), (.74, .8), (.6, 1)], [(1.05, -.7), (1, 0), (.86, .35), (.74, .7), (.5, 1)]][k])
    d = (q - side * lump) * .85; tops = H * (1 - .30 * smooth(-.2, .9, x * np.cos(k * 2 + .6) + z * np.sin(k * 2 + .6))) + (noise(x * 2.3, 0 * y, z * 2.3, 520 + k) - .5) * .3; d = smax(d, (y - tops) * .9, .07)
    if k == 0:   # a cleft that will be an arch one day
        d = smax(d, -(np.sqrt((z * .9 + x * .25 - .28) ** 2 + (np.maximum(y - .3, 0) * .55) ** 2) - .13), .06)
    m = np.abs(d) < .5; o = np.zeros_like(d); o[m] = weather(x[m], y[m], z[m], 530 + 17 * k, reach=(.13, .12, .15)[k], size=(.8, 1.1, .8)[k], thin=.05, thick=.42, cells=.09, comb=1., tilt=(.16, .05), wob=.16, crack=1.2, lost=.8)
    F.a = d + o; rock(F, f'harbor-stack{k}', 2200, keep=lambda P: smooth(-.55, -.2, P[:, 1])); show(f'bl-harbor-look-{who}', (0, 90, 180), at=(0, H / 2, 0), wide=2.7, pitch=5)
