"""Stones of the hill: tea-rock0..3 (size 1, lying on their flat side, origin in the middle), and the low stone bench of the cat, tea-stonebench
(origin on the floor under its middle, top at .4). tea-rock.py N|bench"""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carve import *
which = sys.argv[-1]; fresh()
def noise(F, k, amp, seed, n=22, ridge=False):
    r = np.random.default_rng(seed); g = [(np.arange(m) * F.h + F.lo[a]).astype(np.float32) for a, m in enumerate(F.n)]; x, y, z = np.meshgrid(*g, indexing='ij', sparse=True); o = 0
    for _ in range(n): d = r.normal(size=3) * k; o = o + np.sin(d[0] * x + d[1] * y + d[2] * z + r.uniform(0, 6))
    o = o / n ** .5; F.a = F.a + (amp * (np.abs(o) if ridge else o)).astype(np.float32)
if which == 'bench':
    F = Field((-.86, -.12, -.3), (.86, .43, .3), .0085); r = np.random.default_rng(2)
    g = [(np.arange(m) * F.h + F.lo[a]) for a, m in enumerate(F.n)]; x, y, z = np.meshgrid(*g, indexing='ij', sparse=True)
    def block(cx, cy, cz, sx, sy, sz, rad):
        q = [np.abs(v - c) - s + rad for v, c, s in zip((x, y, z), (cx, cy, cz), (sx, sy, sz))]; o = np.sqrt(sum(np.maximum(v, 0) ** 2 for v in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - rad; F.a = np.minimum(F.a, np.minimum(o, FAR)).astype(np.float32)
    block(0, .331, 0, .758 , .069, .228, .02); 
    for s in (-1, 1): block(s * .48, .08, .0, .125, .2, .168, .02)
    # Hewn sides, corners knocked off, seat worn hollow where people and cats sit.
    noise(F, 9, .0045, 3); noise(F, 30, .0028, 4); noise(F, 14, .004, 6, 10, True)
    for i in range(26):
        s = r.choice((-1, 1)); a = r.uniform(-.75, .75); F.ball((a, r.choice((.4, .27)) + r.uniform(-.004, .008), s * (.236 + r.uniform(0, .006))), (r.uniform(.02, .06), r.uniform(.008, .02), r.uniform(.008, .018)), .008, True)
    for a, b, c, q in ((.765, .4, .232, .05), (-.77, .39, -.23, .06), (-.772, .27, .235, .045), (.77, .28, -.22, .04), (.25, .27, .24, .035)): F.ball((a, b, c), (q, q * .7, q), .01, True)
    for i in range(70): a = -.74 + i * .0215; F.limb([(a, .385, .2305 + r.uniform(.001, .004), .0035), (a - .03, .285, .2305 + r.uniform(.001, .004), .0035)], .004, True)   # chisel marks
    F.ball((-.02, 1.56, -.0), (1.6, 1.164, 1.0), .01, True); F.soften()
    F.finish('tea-stonebench', 3200); look('look-tea-bench', (180, 215), size=(900, 420), at=(0, .2, 0), wide=1.8)
else:
    k = int(which); r = np.random.default_rng(31 + k * 7); F = Field((-1.35, -1.1, -1.35), (1.35, 1.1, 1.35), .034); S = [(1, .72, .86), (.95, .6, 1.02), (1.05, .8, .8), (.9, .66, .95)][k]; F.ball((0, 0, 0), S, 0)
    if k in (1, 2): F.ball((.45, -.12, .3), (.6, .5, .55), .2)
    g = [(np.arange(m) * F.h + F.lo[a]) for a, m in enumerate(F.n)]; x, y, z = np.meshgrid(*g, indexing='ij', sparse=True)
    for i in range(13):   # joint planes split pieces off; the edges are weathered round
        d = unit(r.normal(size=3) * (1, .75, 1)); e = r.uniform(.6, .84) * np.sqrt(((d * S) ** 2).sum()); p = d[0] * x + d[1] * y + d[2] * z - e; q = .05 + r.uniform(0, .07); o = F.a; F.a = (np.maximum(o, p) + np.maximum(q - np.abs(o - p), 0) ** 2 / (4 * q)).astype(np.float32)
    noise(F, 3.2, .045, 5 + k); noise(F, 8, .02, 9 + k, 22, True); noise(F, 17, .011, 12 + k)
    for i in range(3): d = unit(r.normal(size=3)); u = unit(np.cross(d, r.normal(size=3))); p = [d * 1.0 * S + u * t for t in np.linspace(-.8, .8, 9)]; p = [A(*v) / np.sqrt(((v / A(*S)) ** 2).sum()) * .97 + r.normal(size=3) * .03 for v in p]; F.limb([(*v, .032) for v in p], .05, True)
    a = F.a; bottom = -.62 * S[1]; F.a = np.maximum(a, (bottom - y)).astype(np.float32); F.soften(); F.finish(f'tea-rock{k}', 620); look(f'look-tea-rock{k}', (0, 120), size=(420, 400), wide=2.6)
if which != 'bench': F.finish(f'tea-pebble{k}', 210)
