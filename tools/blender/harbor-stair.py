"""The two rock faces beside the stair to the lighthouse, seen from one metre: beds running through, every bed broken into blocks with worn
arrises, ledges where a hard bed stands out, honeycomb in two soft ones. blender -b -P harbor-stair.py -- left|right   Metres of the walk."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harbor_kit import *
who = sys.argv[-1]; fresh(); left = who == 'left'; S = 910; FRONT = -4.0
X0, X1 = (-10.75, -4.88) if left else (-3.12, .98)
F, (x, y, z) = grid((X0 - .06, 3.52, -4.86), (X1 + .06, 6.52, -3.86), .0165)
# Beds from the foot up: thickness, how far the bed stands back, honeycomb. The same for both sides, so they run through behind the stair.
B = [(.40, .03, 0), (.06, .12, 0), (.05, .05, 0), (.50, .02, 0), (.07, .15, 0), (.17, .06, 0), (.05, .13, 0), (.27, .15, 1), (.14, -.01, 0), (.06, .10, 0), (.46, .06, 0), (.05, .15, 0), (.09, .04, 0), (.19, .14, 1), (.62, .01, 0), (.6, .05, 0)]
E0 = np.concatenate([[3.42], 3.42 + np.cumsum([b[0] for b in B])]).astype(F4); BACK = np.array([b[1] for b in B], F4); COMB = np.array([b[2] for b in B], F4)
r = np.random.default_rng(S); JX = []
M = [-12.]   # upright joints: a few run through most of the beds, others break one bed only, and far apart
while M[-1] < 1: M.append(M[-1] + .75 + 1.25 * r.random())
for t, _, c in B:
    e = [-12.3] + [q + (r.random() - .5) * .05 for q in M if r.random() < .72]; q = -12.
    while q < 1: q += .7 + 2.1 * r.random(); e.append(q)
    e = sorted(e); e = [v for k, v in enumerate(e) if k == 0 or v - e[k - 1] > .13]; JX.append(np.array(e, F4))
OUT = r.random((len(B), 128)).astype(F4); KIND = r.random((len(B), 128)); LEAN = (r.random((len(B), 128)) - .5).astype(F4); TIP = (r.random((len(B), 128)) - .5).astype(F4)
m = (z > -4.62); X, Y, Z = x[m], y[m], z[m]
s = Y + .05 * (X + 4) + .07 * (Z + 4) + (fbm(X * .5, 0 * Y, Z * .5, S + 1) - .5) * .16; n0 = noise(X * 9, Y * 9, Z * 9, S + 2) - .5; n1 = noise(X * 3.1, Y * 3.1, Z * 3.1, S + 3) - .5
near = np.clip(np.searchsorted(E0, s) - 1, 0, len(B) - 1)
def bed(i):
    """Depth of the face in bed i at every point, as if the bed went on for ever."""
    o = np.empty_like(X); c0 = X + .13 * (Y - 5) + (noise(X * 1.7, Y * 1.9, 0 * X + i * .37, S + 9) - .5) * .30
    for b in np.unique(i):
        k = i == b; c = c0[k]; e = JX[b]; j = np.clip(np.searchsorted(e, c) - 1, 0, len(e) - 2); p, q = c - e[j], e[j + 1] - c; u = (p / (p + q) - .5); h = B[b][0]; v = np.clip((s[k] - E0[b]) / h, 0, 1)
        d = BACK[b] + (OUT[b, j] - .5) * .06 + LEAN[b, j] * u * .12 + (noise(X[k] * .8, 0 * c + b * 1.7, 0 * c, S + 10) - .5) * .13 + TIP[b, j] * (v - .5) * .06
        kind = KIND[b, j]; d += np.where(kind > .86, .17, 0)                                             # a block that fell out
        cut = np.where((kind > .50) & (kind <= .86) & (h > .16), (np.where(LEAN[b, j] > 0, .5 - u, .5 + u) * (p + q)) + (1 - v) * h * 1.15 - .19 - n1[k] * .10, 9)   # a broken corner
        d += .085 * smooth(.022, -.022, cut)
        t = np.minimum(p, q) + n0[k] * .016; w = np.where(p < q, KIND[b, j], KIND[b, np.minimum(j + 1, 127)])
        d += (.045 + .10 * w) * np.exp(-(np.maximum(t, 0) / (.008 + .011 * w)) ** 2) + .022 * smooth(.055, .0, t) ** 2       # open joint, worn arris
        if B[b][2]:
            soft = smooth(.40, .58, noise(X[k] * 1.4, 0 * c, 0 * c + b, S + 4)) * smooth(0, .22, v) * smooth(1, .78, v); a, g = worley(X[k], Y[k] * 1.2, Z[k] * .6, .088, S + 5); d += .075 * smooth(.05, .42, (g - a) / .088) * soft
        o[k] = d
    return o
up, dn = s - E0[near], E0[near + 1] - s; e = .017; edge = n0 * .012
d = bed(near); lo, hi = bed(np.maximum(near - 1, 0)), bed(np.minimum(near + 1, len(B) - 1)); a, b = .5 * smooth(e, 0, up + edge), .5 * smooth(e, 0, dn + edge)
d = d * (1 - a - b) + lo * a + hi * b; seam = h1(near, S + 6); d += .035 * np.exp(-(np.minimum(up, dn) / .008) ** 2) + .014 * smooth(.045, 0, np.minimum(up, dn)) ** 2
# Grain of the bedding, a little pitting; calm beside the masonry of the stair.
d += (noise(X * 2.2, s * 26, Z * 2.2, S + 7) - .5) * .012 + n0 * .011 + n1 * .034 + (noise(X * .7, Y * .8, 0 * X, S + 11) - .5) * .12
side = X1 - X if left else X - X0; d = d * (.06 + .94 * smooth(.09, .32, side))
if not left: d += .45 * smooth(.70, .97, X) ** 1.5 + .45 * smooth(4.22, 3.95, Y) * smooth(-1.1, -.9, X)      # dives into the cliff of the reef
top = 6.33 + (noise(X * 1.3, 0 * X, Z * 1.3, 740) - .5) * .16; f = 1 - .75 * smooth(.30, .03, top - Y)
D = np.full(x.shape, 0, F4); D[m] = d * f
T = 6.33 + (noise(x[:, :1] * 1.3, 0 * x[:, :1], z[:, :1] * 1.3, 740) - .5) * .16; g = smax(z - FRONT + D, y - T, .05); F.a = g.astype(F4); F.soften(1)
if left: gone = lambda p: (p[:, 2] < -4.80) | (p[:, 1] < 3.80) | (p[:, 0] < X0) | (p[:, 0] > X1)
else: gone = lambda p: (p[:, 2] < -4.80) | (p[:, 1] < 3.72) | (p[:, 0] < X0) | (p[:, 0] > X1)
keep = lambda p: np.where(p[:, 2] < -4.42, .15, np.where(left & (p[:, 0] < -9.6), .55, 1.))
rock(F, 'harbor-stair-' + who, 9900 if left else 7000, keep, gone, hollow=((.012, .35), (.035, .45), (.09, .55)), least=.03)
show('bl-harbor-look-stair-' + who, (0, 30), at=((X0 + X1) / 2 + (1.4 if left else 0), 5, -4.1), wide=3.4 if left else 4.2, size=(900, 700), pitch=4, sun=(-.6, .5, .5))
