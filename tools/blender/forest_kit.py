"""Wood and stone of the firefly halt. A figure is a function of distance over points (n x 3, metres, walk axes); it is evaluated only
near its surface, so ten metres of tree can be cut with 2 cm steps. Written as models/<name>.bin for src/world/forest-carve.js:
  'WOOD', n, triangles, lo[3], size[3], position u16x3, normal i8x3 + shade u8, flow i8x3 + wide shade u8, bare u8 + cut u8, index u16
flow: the normal of the body under the bark (the bark picture is laid along it); bare: wood without bark; cut: end grain."""
import bpy, os, struct, sys, time
import numpy as np
import openvdb as vdb
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carve import ROOT, look as _look, fresh, turn, unit
F4 = np.float32; TAU = 2 * np.pi
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def smin(a, b, k): return np.minimum(a, b) - np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
def smax(a, b, k): return -smin(-a, -b, k)

# The same hash and noise as src/world/tea-terrain-stone.js, so that the ground is where the walk has it.
def jhash(i, j, k=0):
    u = lambda v: np.asarray(v).astype(np.int64).astype(np.uint32); i, j, k = u(i), u(j), u(k)
    with np.errstate(over='ignore'):
        h = i * np.uint32(374761393) ^ j * np.uint32(668265263) ^ k * np.uint32(1274126177); h = (h ^ h >> np.uint32(13)) * np.uint32(1103515245)
        h = (h ^ h >> np.uint32(16)) * np.uint32(2246822519)
    return (h ^ h >> np.uint32(15)) / 4294967296
def jnoise(x, y, s=0):
    i, j = np.floor(x), np.floor(y); f = lambda t: t * t * (3 - 2 * t); u, v = f(x - i), f(y - j)
    return ((jhash(i, j, s) * (1 - u) + jhash(i + 1, j, s) * u) * (1 - v) + (jhash(i, j + 1, s) * (1 - u) + jhash(i + 1, j + 1, s) * u) * v) * 2 - 1
# Smooth noise 0..1, x in cells of a ring of n.
TAB = np.random.default_rng(99).random(1 << 16).astype(F4)
def ring(x, y, n, s=0):
    i, j = np.floor(x), np.floor(y); u, v = (x - i).astype(F4), (y - j).astype(F4); u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); i, j = i.astype(np.int32), j.astype(np.int32); a, b = np.mod(i, n), np.mod(i + 1, n)
    o0, o1 = (j * 157 + s * 7919) & 65535, ((j + 1) * 157 + s * 7919) & 65535; g = lambda k: np.take(TAB, k & 65535)
    p, q = g(a + o0), g(a + o1); p = p + (g(b + o0) - p) * u; q = q + (g(b + o1) - q) * u; return p + (q - p) * v
def noise3(p, s=0):   # -1..1
    i = np.floor(p).astype(np.int32); f = (p - i).astype(F4); f = f * f * (3 - 2 * f); o = 0
    for c in range(8):
        d = (c & 1, c >> 1 & 1, c >> 2); w = np.prod([f[:, a] if d[a] else 1 - f[:, a] for a in range(3)], 0); k = ((i[:, 0] + d[0]) * 73 ^ (i[:, 1] + d[1]) * 15731 ^ (i[:, 2] + d[2]) * 40503) + s * 977; o = o + w * np.take(TAB, k & 65535)
    return (o * 2 - 1).astype(F4)

# Deep furrows of old cedar: long strips that part and meet again. a: turns round the stem 0..1, v: metres along, n: strips around. 0..1, 1 = crack.
def bark(a, v, n, s=0, long=1.):
    m = max(3, n // 6); w = (ring(a * m, v * .8 / long, m, s + 1) - .5) * 2.4 + (ring(a * m * 3, v * 1.7 / long, m * 3, s + 2) - .5) * .7
    q = np.abs(ring(a * n + w, v * .42 / long, n, s) * 2 - 1); q2 = np.abs(ring(a * n + w * .7 + .5, v * .33 / long, n, s + 3) * 2 - 1)
    return np.maximum(1 - smooth(.0, .42, q), .8 * (1 - smooth(.0, .3, q2)))

class Limb:
    """Polyline of (x, y, z, radius). at(p) -> distance, turns round it (.5 = on top, seam below), metres along."""
    def __init__(s, pts, n=12, seed=0, flute=.0): s.p = np.array(pts, F4); s.n, s.seed, s.flute = n, seed, flute; s.l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s.p[:, :3], axis=0), axis=1))]
    def box(s, m): r = s.p[:, 3].max() + m; return s.p[:, :3].min(0) - r, s.p[:, :3].max(0) + r
    def at(s, p, full=False):
        best = np.full(len(p), 9., F4); T = np.zeros(len(p), F4); K = np.zeros(len(p), np.int32)
        for i in range(len(s.p) - 1):
            a, b = s.p[i], s.p[i + 1]; v = b[:3] - a[:3]; q = p - a[:3]; t = np.clip(q @ v / (v @ v + 1e-9), 0, 1); d = np.sqrt(((q - t[:, None] * v) ** 2).sum(1)) - (a[3] + (b[3] - a[3]) * t); m = d < best; best[m] = d[m]; T[m] = t[m]; K[m] = i
        if not full: return best
        a, b = s.p[K], s.p[K + 1]; v = b[:, :3] - a[:, :3]; w = v / (np.linalg.norm(v, axis=1)[:, None] + 1e-9); c = a[:, :3] + v * T[:, None]; q = p - c
        up = np.array([0, 1, 0], F4) - w * w[:, 1:2]; flat = np.linalg.norm(up, axis=1); out = np.stack([c[:, 0], 0 * c[:, 0], c[:, 2]], 1); up = np.where(flat[:, None] < .3, out - w * (out * w).sum(1)[:, None], up)
        up /= np.linalg.norm(up, axis=1)[:, None] + 1e-9; sd = np.cross(w, up); ang = np.arctan2((q * sd).sum(1), (q * up).sum(1)) / TAU + .5; return best, ang, s.l[K] + T * (s.l[K + 1] - s.l[K])

def spline(K, n):
    K = np.array(K, float); o = []
    for u in np.linspace(0, len(K) - 1, n):
        i = min(int(u), len(K) - 2); f = u - i; a, b, c, d = K[max(i - 1, 0)], K[i], K[i + 1], K[min(i + 2, len(K) - 1)]; o.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return np.array(o)

def by(f, p, n=1500000): return np.concatenate([f(p[i:i + n]) for i in range(0, len(p), n)]) if len(p) > n else f(p)

def carve(name, S, lo, hi, step, tris, body=None, bare=None, cut=None, keep=None, open_ends=True, small=1., wide=(.12, .3, .7), floor=None, stone=False, caps=(0, 1, 2)):
    """S(p): the finished surface; body(p): the same without bark. keep(p) 0..1: where triangles matter less (1 = thin out most)."""
    t0 = time.time(); body = body or S; lo, hi = np.array(lo, float), np.array(hi, float); B = 4; n = (np.ceil((hi - lo) / step / B).astype(int) + 1) * B; far = step * 3
    # Blocks of four steps: those near the surface are worked out in full.
    c = [lo[a] + (np.arange(n[a] // B) * B + (B - 1) / 2) * step for a in range(3)]; g = np.stack(np.meshgrid(*c, indexing='ij'), -1).reshape(-1, 3).astype(F4); d = by(S, g); near = np.abs(d) < step * B * 1.15 + .055
    A = np.where(d < 0, -far, far).reshape(n // B).astype(F4); A = np.repeat(np.repeat(np.repeat(A, B, 0), B, 1), B, 2); o = np.stack(np.meshgrid(*[np.arange(B)] * 3, indexing='ij'), -1).reshape(-1, 3)
    I = np.stack(np.unravel_index(np.nonzero(near)[0], n // B), 1) * B; I = (I[:, None] + o[None]).reshape(-1, 3); v = by(S, (lo + I * step).astype(F4)); A[I[:, 0], I[:, 1], I[:, 2]] = np.clip(v, -far, far)
    if floor is not None: A[:, :max(1, int(round((floor - lo[1]) / step)))] = far
    G = vdb.FloatGrid(far); G.copyFromArray(np.ascontiguousarray(A), tolerance=0); del A; P, t, q = G.convertToPolygons(isovalue=0, adaptivity=0); P = P * step + lo; t1 = time.time()
    # Open where the box cuts it: those faces lie inside another body or in the ground.
    if open_ends:
        F = np.concatenate([q, np.c_[t, t[:, 2:]]]) if len(t) else q; e = np.zeros(len(P), bool); m = step * 1.6; top = lo + (n - 1) * step; low = lo if floor is None else np.array([lo[0], floor, lo[2]])
        for a in caps: e |= (P[:, a] < low[a] + m) | (P[:, a] > min(top[a], hi[a] + step) - m)
        F = F[~e[F].any(1)]; u = np.unique(F); r = np.full(len(P), -1); r[u] = np.arange(len(u)); P = P[u]; q = r[F]; t = np.zeros((0, 3), int)
    me = bpy.data.meshes.new(name); me.from_pydata(np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).tolist(), [], q.tolist() + t.tolist()); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    me.calc_loop_triangles(); high = len(me.loop_triangles); m = ob.modifiers.new('thin', 'DECIMATE'); m.ratio = min(1, tris / high); m.use_collapse_triangulate = True
    if keep is not None:
        w = np.clip(keep(P.astype(F4)), 0, 1); vg = ob.vertex_groups.new(name='far')
        for i in range(8): j = np.nonzero(np.minimum(7, (w * 8).astype(int)) == i)[0]; len(j) and vg.add(j.tolist(), (i + .5) / 8, 'REPLACE')
        m.vertex_group = 'far'; m.vertex_group_factor = 1.
    bpy.ops.object.modifier_apply(modifier='thin'); t2 = time.time()
    me = ob.data; me.calc_loop_triangles(); k = len(me.vertices); v = np.empty(k * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); P = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1).astype(F4)
    T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3)
    grad = lambda f, e: (lambda g: g / (np.linalg.norm(g, axis=1)[:, None] + 1e-9))(np.stack([by(f, P + np.eye(3, dtype=F4)[a] * e) - by(f, P - np.eye(3, dtype=F4)[a] * e) for a in range(3)], 1))
    N, W = grad(S, step * 1.2), grad(body, .07 * small); F = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T[:, ::-1] if ((F * N[T].sum(1)).sum(1) < 0).mean() > .5 else T
    occ = sum(w * np.clip(d - by(S, P + N * d), 0, d) / d for d, w in ((.012 * small, .3), (.03 * small, .4), (.06 * small, .35))); shade = np.clip(1 - 1.05 * occ, .15, 1)
    ao = 0.
    for j in range(5):   # five ways out: the normal and four leaning from it
        s = np.cross(W, [0.3, 1, .2]); s /= np.linalg.norm(s, axis=1)[:, None] + 1e-9; r = np.cross(W, s); D = W if j == 0 else unit3(W * .6 + (s * np.cos(j * TAU / 4) + r * np.sin(j * TAU / 4)) * .8)
        ao = ao + sum(np.clip(d - by(body, (P + D * d).astype(F4)), 0, d) / d for d in wide) / len(wide) / 5
    ao = np.clip(1 - 1.0 * ao, .05, 1); z = np.zeros(k, F4); b = z if bare is None else np.clip(bare(P), 0, 1); e = z if cut is None else np.clip(cut(P, N), 0, 1)
    col = me.color_attributes.new('shade', 'FLOAT_COLOR', 'POINT'); g = shade * ao; base = np.stack([g * (1 + .25 * b + .5 * e), g * (.92 + .2 * b + .4 * e), g * (.84 + .1 * e)], 1) * .62; col.data.foreach_set('color', np.c_[base, np.ones(k)].ravel()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).tolist())
    lo, size = P.min(0), P.max(0) - P.min(0); assert k < 65536; out = os.path.join(ROOT, 'models', name + '.bin'); i8 = lambda a: np.round(np.clip(a, -1, 1) * 127).astype(np.int8).view(np.uint8); u8 = lambda a: np.round(np.asarray(a) * 255).astype(np.uint8)[:, None]
    if stone:   # plain figure for carve-load.js: the wide shade goes into the shade
        with open(out, 'wb') as f: f.write(struct.pack('<4sII6f', b'CARV', k, len(T), *lo, *size)); f.write(np.round((P - lo) / size * 65535).astype('<u2').tobytes()); f.write(b'\0\0' * (k & 1)); f.write(np.c_[i8(N), u8(shade * (.35 + .65 * ao))].tobytes()); f.write(T.astype('<u2').tobytes())
    else: f = open(out, 'wb')
    if not stone:
      with f:
        f.write(struct.pack('<4sII6f', b'WOOD', k, len(T), *lo, *size)); f.write(np.round((P - lo) / size * 65535).astype('<u2').tobytes()); f.write(b'\0\0' * (k & 1))
        f.write(np.c_[i8(N), u8(shade)].tobytes()); f.write(np.c_[i8(W), u8(ao)].tobytes()); f.write(np.c_[u8(b), u8(e)].tobytes()); f.write(b'\0\0' * 0); f.write(T.astype('<u2').tobytes())
    print(f'CARVED {name}: {high} -> {len(T)} triangles, {k} vertices, {os.path.getsize(out) // 1024} KB, size {np.round(size, 2)} field {t1 - t0:.1f}s thin {t2 - t1:.1f}s all {time.time() - t0:.1f}s', flush=True); return ob
unit3 = lambda a: a / (np.linalg.norm(a, axis=1)[:, None] + 1e-9)

def save(name): bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'models', name + '.blend'), compress=True)
# Pictures with cavity off, the shade in the colour. Everything but `only` is hidden.
def look(name, only, views, **k):
    for o in bpy.data.objects: o.hide_render = o.type == 'MESH' and o.name != only
    _look(name, views, **k)
