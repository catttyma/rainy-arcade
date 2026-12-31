"""Ordinary modelling for iron and brass: turned, lofted and bevelled parts, grouped by paint, written as CARV for carve-load.js."""
import bpy, bmesh, os, struct, sys
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carve import ROOT, fresh
TAU = 2 * np.pi; A = lambda *v: np.array(v, float)
class Shop:
    def __init__(s): s.v, s.f, s.g, s.n, s.m = [], [], [], 0, 'black'
    def add(s, V, F): V = np.asarray(V, float).reshape(-1, 3); s.v.append(V); s.f += [tuple(int(i) + s.n for i in f) for f in F]; s.g += [s.m] * len(F); s.n += len(V)
    def grid(s, P, close=True, caps=(0, 0)):   # P[i][j], j runs round
        P = np.asarray(P, float); a, b = P.shape[:2]; F = [(i * b + j, i * b + (j + 1) % b, (i + 1) * b + (j + 1) % b, (i + 1) * b + j) for i in range(a - 1) for j in range(b if close else b - 1)]
        if caps[0]: F.append(tuple(range(b))[::-1])
        if caps[1]: F.append(tuple((a - 1) * b + j for j in range(b)))
        s.add(P, F)
    # Profile [(radius, along)], axis 'x', 'y' or 'z' from point o.
    def turn(s, o, prof, n=20, axis='y', caps=(0, 0), fit=None, a0=0.):
        a = np.arange(n) / n * TAU + a0; c, d = np.cos(a), np.sin(a); R = []
        for r, t in prof: r = max(r, 1e-4); R.append({'y': np.stack([c * r, 0 * a + t, d * r], 1), 'x': np.stack([0 * a + t, c * r, d * r], 1), 'z': np.stack([c * r, d * r, 0 * a + t], 1)}[axis] + A(*o))
        if fit: R = [fit(k, q) for k, q in enumerate(R)]
        s.grid(R, True, caps)
    def pipe(s, pts, r, n=8, caps=(1, 1)):
        p = np.array(pts, float); t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; u = np.cross(t[0], (0, 1, 0) if abs(t[0][1]) < .9 else (1, 0, 0)); R = []; r = np.broadcast_to(r, len(p))
        for q, d, e in zip(p, t, r): u = u - d * (u @ d); u /= np.linalg.norm(u); w = np.cross(d, u); a = np.arange(n) / n * TAU; R.append(q + (u * np.cos(a)[:, None] + w * np.sin(a)[:, None]) * e)
        s.grid(R, True, caps)
    def curve(s, pts, r, k=6, n=8):   # round corners
        p = [A(*q) for q in pts]; o = [p[0]]
        for a, b, c in zip(p, p[1:], p[2:]):
            q = min(.09, np.linalg.norm(b - a) * .45, np.linalg.norm(c - b) * .45); d, e = b + (a - b) / np.linalg.norm(a - b) * q, b + (c - b) / np.linalg.norm(c - b) * q; o += [(1 - t) ** 2 * d + 2 * t * (1 - t) * b + t * t * e for t in np.linspace(0, 1, k)]
        s.pipe(o + [p[-1]], r, n)
    # Box with rounded edges, centre and size; loft of such rectangles: [(y, x half, z half, corner)].
    def loft(s, o, rows, k=3, axis='y'):
        R = []
        for y, a, b, c in rows:
            q = [];
            for i, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
                for j in range(k + 1): t = (i + j / k) * TAU / 4; q.append((sx * (a - c) + c * np.cos(t), y, sz * (b - c) + c * np.sin(t)))
            R.append(q)
        R = np.array(R); R = R if axis == 'y' else R[:, :, [1, 0, 2]] if axis == 'x' else R[:, :, [0, 2, 1]]; s.grid(R + A(*o), True, (1, 1))
    def block(s, c, size, e=.012, axis='y'):
        x, y, z = A(*size) / 2; 
        if axis == 'x': x, y, z = y, x, z
        if axis == 'z': x, y, z = x, z, y
        s.loft(c, [(-y, x - e, z - e, e * .8), (-y + e * .3, x - e * .3, z - e * .3, e), (-y + e, x, z, e * 1.2), (y - e, x, z, e * 1.2), (y - e * .3, x - e * .3, z - e * .3, e), (y, x - e, z - e, e * .8)], 2, axis)
    def frame(s, c, d):   # basis with d as the third
        d = A(*d); d = d / np.linalg.norm(d); u = np.cross((0, 1, 0) if abs(d[1]) < .9 else (1, 0, 0), d); u /= np.linalg.norm(u); return A(*c), u, np.cross(d, u), d
    def rivet(s, c, d, r=.012, h=.6, n=5): c, u, w, d = s.frame(c, d); a = np.arange(n) / n * TAU; q = u * np.cos(a)[:, None] + w * np.sin(a)[:, None]; s.grid([c + q * r - d * .002, c + q * r * .82 + d * r * h * .6, c + q * r * .3 + d * r * h], True, (0, 1))
    def nut(s, c, d, r=.016, n=6): c, u, w, d = s.frame(c, d); a = np.arange(6) / 6 * TAU; q = u * np.cos(a)[:, None] + w * np.sin(a)[:, None]; s.grid([c + q * r - d * .002, c + q * r + d * r * .75, c + q * r * .8 + d * r * .95], True, (0, 1))
    def write(s, name, angle=52, reach=.22, rays=22):
        V = np.concatenate(s.v); names = sorted(set(s.g)); me = bpy.data.meshes.new(name); me.from_pydata(np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1).tolist(), [], s.f); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        col = {'black': (.05, .055, .06), 'brass': (.7, .5, .2), 'steel': (.5, .5, .5), 'red': (.45, .08, .05), 'green': (.08, .22, .16), 'iron': (.12, .12, .13), 'copper': (.6, .3, .16)}
        for k in names: me.materials.append(bpy.data.materials.new(k)); 
        me.polygons.foreach_set('material_index', [names.index(g) for g in s.g]); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free(); me.shade_smooth(); me.set_sharp_from_angle(angle=np.radians(angle)); me.calc_loop_triangles()
        tree = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(t.vertices) for t in me.loop_triangles]); g = np.random.default_rng(1); D = g.normal(size=(rays, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; cn = np.array([c.vector for c in me.corner_normals]); T = [(me.polygons[t.polygon_index].material_index, t.loops[:]) for t in me.loop_triangles]; shade = np.ones(len(me.loops)); done = {}
        for i, l in enumerate(me.loops):
            n = cn[i]; key = (l.vertex_index, tuple(np.round(n, 1)))
            if key not in done:
                p = me.vertices[l.vertex_index].co + Vector(n) * .002; q = 0
                for d in D: e = d if d @ n > 0 else -d; h = tree.ray_cast(p, Vector(e), reach); q += 0 if h[0] is None else 1 - h[3] / reach
                done[key] = max(.25, 1 - 1.15 * q / rays)
            shade[i] = done[key]
        ca = me.color_attributes.new('shade', 'FLOAT_COLOR', 'CORNER'); ca.data.foreach_set('color', np.concatenate([np.r_[A(*col[names[p.material_index]]) ** .7 * shade[l], 1] for p in me.polygons for l in p.loop_indices]))
        for k, m in enumerate(names):
            idx, out, pos, nor, sh = {}, [], [], [], []
            for g_, ls in T:
                if g_ != k: continue
                for l in ls:
                    c = me.vertices[me.loops[l].vertex_index].co; p = (c.x, c.z, -c.y); n = (cn[l][0], cn[l][2], -cn[l][1]); key = tuple(np.round(p, 5)) + tuple(np.round(n, 2))
                    if key not in idx: idx[key] = len(pos); pos.append(p); nor.append(n); sh.append(shade[l])
                    out.append(idx[key])
            P, N, S = np.array(pos), np.array(nor), np.array(sh); lo, size = P.min(0), np.maximum(P.max(0) - P.min(0), 1e-6); n = len(P); f = os.path.join(ROOT, 'models', f'{name}-{m}.bin')
            with open(f, 'wb') as w: w.write(struct.pack('<4sII6f', b'CARV', n, len(out) // 3, *lo, *size)); w.write(np.round((P - lo) / size * 65535).astype('<u2').tobytes()); w.write(b'\0\0' * (n & 1)); w.write(np.c_[np.round(N * 127).astype(np.int8).view(np.uint8), np.round(S * 255).astype(np.uint8)].tobytes()); w.write(np.array(out, '<u2').tobytes())
            print(f'CARVED {name}-{m}: {len(out) // 3} triangles, {n} vertices, {os.path.getsize(f) // 1024} KB')
        return ob
