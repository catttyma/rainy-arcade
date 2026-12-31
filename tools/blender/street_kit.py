"""Workshop for the things of the street: ordinary Blender modelling (lofts, subdivision, solidify, bevel, boolean) next to
the carving Field, several materials in one file. Axes are those of the walk (x, y up, front to -z).
Written as the CARC format of carve.py; the colour bytes carry [part number, mask a, mask b] instead of a colour:
src/world/street-carved.js splits them again and gives every part its material."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carve import *
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
TAU = 2 * np.pi; W = lambda P: np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1); U = lambda P: np.stack([P[:, 0], P[:, 2], -P[:, 1]], 1)
lerp = lambda a, b, t: a + (b - a) * t
def smooth(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)

def obj(verts, faces, name='o'):
    me = bpy.data.meshes.new(name); me.from_pydata(W(np.asarray(verts, float).reshape(-1, 3)).tolist(), [], [list(map(int, f)) for f in faces]); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob
def tidy(ob, dist=1e-5, out=True):
    b = bmesh.new(); b.from_mesh(ob.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=dist); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=1e-6)
    if out: bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(ob.data); b.free(); return ob
def mod(ob, kind, **k):
    m = ob.modifiers.new(kind, kind)
    for a, v in k.items(): setattr(m, a, v)
    bpy.context.view_layer.objects.active = ob; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.ops.object.modifier_apply(modifier=m.name); return ob
sub = lambda ob, n=2: mod(ob, 'SUBSURF', levels=n, render_levels=n)
solid = lambda ob, t, offset=-1: mod(ob, 'SOLIDIFY', thickness=t, offset=offset, use_even_offset=True)
def bevel(ob, w, seg=2, angle=35): return mod(ob, 'BEVEL', width=w, segments=seg, limit_method='ANGLE', angle_limit=np.radians(angle), use_clamp_overlap=True, miter_outer='MITER_ARC', harden_normals=False)
def cut(ob, *tools, op='DIFFERENCE'):
    for t in tools: mod(ob, 'BOOLEAN', object=t, operation=op, solver='EXACT'); bpy.data.objects.remove(t)
    return ob
def thin(ob, tris):
    ob.data.calc_loop_triangles(); n = len(ob.data.loop_triangles); return ob if n <= tris else mod(ob, 'DECIMATE', ratio=tris / n, use_collapse_triangulate=True)
def crease(ob, test, amount=1.):   # test(P mid of the edge, direction) in walk axes
    me = ob.data; at = me.attributes.get('crease_edge') or me.attributes.new('crease_edge', 'FLOAT', 'EDGE'); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); P = U(v.reshape(-1, 3))
    for e in me.edges:
        a, b = P[e.vertices[0]], P[e.vertices[1]]
        if test((a + b) / 2, b - a): at.data[e.index].value = amount
    return ob
def move(ob, t=(0, 0, 0), R=np.eye(3), s=1.):
    v = np.empty(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', v); P = U(v.reshape(-1, 3)) * s @ np.asarray(R).T + A(*t); ob.data.vertices.foreach_set('co', W(P).ravel()); ob.data.update(); return ob
def warp(ob, f):
    v = np.empty(len(ob.data.vertices) * 3); ob.data.vertices.foreach_get('co', v); ob.data.vertices.foreach_set('co', W(f(U(v.reshape(-1, 3)))).ravel()); ob.data.update(); return ob
def copy(ob): n = ob.copy(); n.data = ob.data.copy(); bpy.context.scene.collection.objects.link(n); return n
def mirror(ob):
    n = move(copy(ob), R=np.diag([-1., 1, 1])); b = bmesh.new(); b.from_mesh(n.data); bmesh.ops.reverse_faces(b, faces=b.faces); b.to_mesh(n.data); b.free(); return n
def join(*obs):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in obs]; bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); return obs[0]

# f(u, v) -> (x, y, z); closed round u with loop, ends closed with caps.
def grid(f, nu, nv, loop=False, caps=False, us=None, vs=None):
    us = np.linspace(0, 1, nu + 1) if us is None else np.asarray(us); vs = np.linspace(0, 1, nv + 1) if vs is None else np.asarray(vs); us = us[:-1] if loop else us; n = len(us)
    P = [f(u, v) for v in vs for u in us]; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(vs) - 1) for i in range(n if loop else n - 1)]
    if caps: F += [tuple(range(n))[::-1], tuple(range((len(vs) - 1) * n, len(vs) * n))]
    return tidy(obj(P, F))
def lathe(pts, n=32, at=(0, 0, 0), R=np.eye(3)):
    P = [(p[0] * np.sin(i / n * TAU), p[1], p[0] * np.cos(i / n * TAU)) for p in pts for i in range(n)]; m = len(pts)
    F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)]
    if pts[0][0] > 1e-6: F.append(tuple(range(n))[::-1])
    if pts[-1][0] > 1e-6: F.append(tuple(range((m - 1) * n, m * n)))
    return move(tidy(obj(P, F)), at, R)
def aim(d): # turns +y to d
    d = unit(d); a = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (1, 0, 0)); a = unit(a); return np.stack([a, d, np.cross(a, d)], 1)
def spline(K, n):
    K = np.array(K, float); u = np.linspace(0, len(K) - 1, n); o = []
    for v in u:
        i = min(int(v), len(K) - 2); f = v - i; a, b, c, d = K[max(i - 1, 0)], K[i], K[i + 1], K[min(i + 2, len(K) - 1)]; o.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return np.array(o)
# Tube through points (x, y, z[, radius]); smooth or straight.
def tube(pts, r=.01, n=8, seg=None, caps=True, flat=1.):
    K = [(*p, r) if len(p) == 3 else p for p in pts]; C = spline(K, seg) if seg else np.array(K, float); o = []; N = None
    for i in range(len(C)):
        t = unit(C[min(i + 1, len(C) - 1), :3] - C[max(i - 1, 0), :3]); N = unit(np.cross(t, (0, 1, 0) if abs(t[1]) < .95 else (1, 0, 0))) if N is None else unit(N - t * (N @ t)); B = np.cross(t, N)
        o += [C[i, :3] + (N * np.cos(k / n * TAU) + B * np.sin(k / n * TAU) * flat) * C[i, 3] for k in range(n)]
    m = len(C); F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m - 1) for i in range(n)]
    if caps: F += [tuple(range(n))[::-1], tuple(range((m - 1) * n, m * n))]
    return tidy(obj(o, F))
rod = lambda a, b, r, n=12: tube([a, b], r, n)
def box(c, s, b=.0, seg=2, R=np.eye(3)):
    P = [(x * s[0] / 2, y * s[1] / 2, z * s[2] / 2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; o = tidy(obj(P, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]))
    if b: bevel(o, b, seg)
    return move(o, c, R)
# Outline [(x, y)] pushed along z by depth, centred.
def plate(pts, depth, b=.0, seg=2):
    n = len(pts); P = [(x, y, z) for z in (-depth / 2, depth / 2) for x, y in pts]; o = tidy(obj(P, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]))
    return bevel(o, b, seg) if b else o
def rounded(w, h, r, n=5): return [(sx * (w / 2 - r) + r * np.cos(a), sy * (h / 2 - r) + r * np.sin(a)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for a in np.linspace(a0, a0 + 1, n) * np.pi / 2]
def ball(c, r, n=16, m=10, R=np.eye(3)): r = np.broadcast_to(np.asarray(r, float), 3); return move(warp(lathe([(np.sin(i / m * np.pi), -np.cos(i / m * np.pi)) for i in range(m + 1)], n), lambda P: P * r), c, R)

class Kit:
    def __init__(self): self.parts = []
    # part: number of the material in the walk. masks(P, N) -> n x 2 numbers 0..1. sharp: edges above this angle stay hard.
    def add(self, ob, part=0, masks=None, sharp=38, flip=False): self.parts.append((ob, part, masks, sharp)); return ob
    def field(self, F, tris, part=0, masks=None, floor=None):
        ob = F.finish('street-temp', tris, floor=floor); os.remove(os.path.join(ROOT, 'models', 'street-temp.bin')); return self.add(ob, part, masks, None)
    # Planes cut through large faces, so that shade can change along them.
    def slice(self, ys=(), xs=(), zs=()):
        for ob, *_ in self.parts:
            b = bmesh.new(); b.from_mesh(ob.data)
            for ax, vals in ((0, xs), (2, ys), (1, [-z for z in zs])):
                for v in vals: n = [0, 0, 0]; n[ax] = 1; bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=[v * c for c in n], plane_no=n, dist=1e-4)
            b.to_mesh(ob.data); b.free()
    def write(self, name, ao=.12, dark=.85, floor=None, rays=40, save=True):
        rnd = np.random.default_rng(3); D = rnd.normal(size=(rays, 3)); D /= np.linalg.norm(D, axis=1)[:, None]; got = []; tri = []; base = 0; bv = []; bt = []
        for ob, part, masks, sharp in self.parts:
            me = ob.data; me.validate()
            if sharp is not None: me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.set_sharp_from_angle(angle=np.radians(sharp))
            me.calc_loop_triangles(); n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('loops', t); lv = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', lv)
            N = np.empty(len(me.loops) * 3); me.corner_normals.foreach_get('vector', N); N = N.reshape(-1, 3); bt += (lv[t].reshape(-1, 3) + sum(len(b) for b in bv)).tolist(); bv.append(v)
            q = np.concatenate([lv[:, None], np.round(N * 60).astype(int)], 1); _, first, inv = np.unique(q, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); P = v[lv[first]]; M = N[first]
            m = np.zeros((len(P), 2)) if masks is None else np.clip(np.stack(np.broadcast_arrays(*np.asarray(masks(U(P), U(M))).T), 1), 0, 1)
            got.append((P, M, np.full(len(P), part), m)); tri.append(inv[t].reshape(-1, 3) + base); base += len(P)
        P, N, I, m = (np.concatenate(x) for x in zip(*got)); T = np.concatenate(tri); tree = BVHTree.FromPolygons(np.concatenate(bv).tolist(), bt); shade = np.ones(len(P))
        F = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); T = T[np.linalg.norm(F, axis=1) > 1e-11]
        if ao:
            for i, (p, n) in enumerate(zip(P, N)):
                d = np.where((D @ n)[:, None] < 0, -D, D); w = d @ n; s = 0; o = Vector(p + n * .0012)
                for k, (e, c) in enumerate(zip(d, w)):
                    h = tree.ray_cast(o, Vector(e), ao)[3]
                    if h is None and floor is not None and e[2] < 0 and (p[2] - floor) / -e[2] < ao: h = (p[2] - floor) / -e[2]
                    if h is not None: s += c * (1 - .7 * max(h, 0) / ao)
                shade[i] = max(.12, 1 - dark * s / max(w.sum(), 1e-6))
        P, N = U(P), U(N); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; n = len(P); lo, size = P.min(0), P.max(0) - P.min(0) + 1e-9; assert n < 65536, n
        out = os.path.join(ROOT, 'models', 'street-parts', name + '.bin'); rgb = np.stack([I, np.round(m[:, 0] * 255), np.round(m[:, 1] * 255), I * 0], 1).astype(np.uint8)
        with open(out, 'wb') as f:
            f.write(struct.pack('<4sII6f', b'CARC', n, len(T), *lo, *size)); f.write(np.round((P - lo) / size * 65535).astype('<u2').tobytes()); f.write(b'\0\0' * (n & 1))
            f.write(np.concatenate([np.round(N * 127).astype(np.int8).view(np.uint8), np.round(shade * 255).astype(np.uint8)[:, None]], 1).tobytes()); f.write(rgb.tobytes()); f.write(T.astype('<u2').tobytes())
        c = {k: int((I[T[:, 0]] == k).sum()) for k in np.unique(I)}; print(f'CARVED {name}: {len(T)} triangles {c}, {n} vertices, {os.path.getsize(out) // 1024} KB, size {np.round(size, 3)} from {np.round(lo, 3)}')
        if save: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'models', 'street-parts', name + '.blend'), compress=True)
        self.parts = []
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
