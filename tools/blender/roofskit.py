"""Hard-surface kit of the roofs: small parts (turned, bent, bevelled, feathered) and pieces of a carve.Field, joined into one figure and
written in the .bin form of carve.py. Axes of the walk: x across, y up, front towards -z. Metres.
A part is painted with (r,g,b), a function (P,N)->n x 3, or a whole number: the paint's number, which src/world/roofs-carved.js turns
into a material (red byte: number * 8, green byte: brightness, 128 = as it is)."""
from carve import *
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
TAU = 2 * np.pi

def fillet(p, r, k=3):
    """Rounds the corners of a 2D/3D polyline; r one radius or one per point."""
    p = [np.asarray(q, float) for q in p]; out = [p[0]]; R = np.broadcast_to(np.asarray(r, float), len(p))
    for i in range(1, len(p) - 1):
        a, b, c = p[i - 1], p[i], p[i + 1]; u, v = a - b, c - b; lu, lv = np.linalg.norm(u), np.linalg.norm(v); q = min(R[i], lu * .49, lv * .49)
        if q < 1e-5: out.append(b); continue
        s, e = b + u / lu * q, b + v / lv * q; out += [(1 - t) ** 2 * s + 2 * t * (1 - t) * b + t * t * e for t in np.linspace(0, 1, k + 1)]
    return out + [p[-1]]
def curve(p, n=8):
    """Catmull-Rom through points (any number of columns)."""
    p = np.asarray(p, float); o = []; m = len(p)
    for i in range(m - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, m - 1)]
        for f in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return np.array(o + [p[-1]])
def ring(r, n=24, y=0, rz=None, a0=0): return [(np.cos(a0 + i / n * TAU) * r, y, np.sin(a0 + i / n * TAU) * (rz or r)) for i in range(n)]

class Model:
    def __init__(s): s.parts = []; s.frame()
    def frame(s, t=(0, 0, 0), R=np.eye(3), k=1.): s.t, s.R, s.k = A(*t), np.asarray(R, float), k; return s
    # ang: edges sharper than this stay sharp. two: also the other side. fix: let Blender turn the faces of a closed part outwards.
    def add(s, V, F, m, ang=40, var=128, two=False, fix=True):
        V = np.asarray(V, float)
        if fix:
            b = bmesh.new(); vs = [b.verts.new(v) for v in V]
            for f in F:
                f = [q for i, q in enumerate(f) if q != f[i - 1]]
                if len(set(f)) > 2:
                    try: b.faces.new([vs[i] for i in f])
                    except ValueError: pass
            bmesh.ops.remove_doubles(b, verts=b.verts[:], dist=2e-6); bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); b.verts.index_update(); V = np.array([v.co[:] for v in b.verts]); F = [[v.index for v in f.verts] for f in b.faces]; b.free()
        V = (V * s.k) @ s.R.T + s.t
        if np.linalg.det(s.R) < 0: F = [list(f)[::-1] for f in F]
        s.parts.append((V, [list(f) for f in F], m, ang, var, two)); return s
    def lathe(s, prof, m, n=24, at=(0, 0, 0), R=None, r=0, k=3, closed=False, ang=40, rx=1., wob=None, **o):
        n = int(n * .6) if n > 15 else n; k = max(1, k - 1)   # the walk has to load all of it: 1.5 MB for the place
        p = [tuple(q) for q in (fillet(prof, r, k) if np.any(r) else prof)]; V, F = [], []; L = len(p)
        for q in p:
            for i in range(n):
                a = i / n * TAU; w = 1 if wob is None else wob(a, q[1]); V.append((np.cos(a) * q[0] * rx * w, q[1], np.sin(a) * q[0] * w))
        for j in range(L if closed else L - 1):
            for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; c = (j + 1) % L * n; F.append((a, b, c + (i + 1) % n, c + i))
        if not closed:
            if p[0][0] > 1e-6: F.append(range(n))
            if p[-1][0] > 1e-6: F.append(range((L - 1) * n, L * n))
        V = np.array(V); V = V if R is None else V @ np.asarray(R).T; return s.add(V + A(*at), F, m, ang, **o)
    # Round sweep; r a number, a list or a function of 0..1; flat: height of the section against its width.
    def tube(s, pts, r, m, n=8, closed=False, flat=1., up=None, ang=50, caps=True, **o):
        n = max(6, int(n * .65)) if n > 7 else n
        P = np.asarray(pts, float); L = len(P); V, F = [], []; u = None; rr = (lambda i: r(i / (L - 1))) if callable(r) else (lambda i: r[i]) if hasattr(r, '__len__') else (lambda i: r)
        for i in range(L):
            t = unit(P[(i + 1) % L] - P[i - 1]) if closed else unit(P[min(L - 1, i + 1)] - P[max(0, i - 1)])
            if up is not None: u = unit(np.cross(up, t))
            elif u is None: u = unit(np.cross((0, 1, 0) if abs(t[1]) < .9 else (1, 0, 0), t))
            else: u = unit(u - t * (u @ t))
            w = np.cross(t, u); V += [P[i] + (u * np.cos(a) + w * np.sin(a) * flat) * rr(i) for a in np.arange(n) / n * TAU]
        for i in range(L if closed else L - 1):
            for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; c = (i + 1) % L * n; F.append((a, b, c + (j + 1) % n, c + j))
        if caps and not closed: F += [range(n), range((L - 1) * n, L * n)]
        return s.add(V, F, m, ang, **o)
    def box(s, c, size, m, r=.004, k=1, R=None, taper=None, ang=50, **o):
        b = bmesh.new(); bmesh.ops.create_cube(b, size=1.)
        for v in b.verts:
            v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
            if taper and v.co.y > 0: v.co.x *= taper; v.co.z *= taper
        if r > 0: bmesh.ops.bevel(b, geom=b.edges[:], offset=min(r, min(size) * .48), segments=k, profile=.5, affect='EDGES')
        return s._bm(b, c, R, m, ang, **o)
    # Outline in x,y pushed to depth d along z (middle at 0), edges rounded.
    def plate(s, poly, d, m, r=.0, k=1, c=(0, 0, 0), R=None, ang=50, **o):
        b = bmesh.new(); f = b.faces.new([b.verts.new((x, y, -d / 2)) for x, y in poly]); q = bmesh.ops.extrude_face_region(b, geom=[f]); bmesh.ops.translate(b, verts=[v for v in q['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, d)); bmesh.ops.recalc_face_normals(b, faces=b.faces[:])
        if r > 0: bmesh.ops.bevel(b, geom=[e for e in b.edges if e.calc_face_angle(0) > .6], offset=r, segments=k, profile=.5, affect='EDGES')
        return s._bm(b, c, R, m, ang, **o)
    def _bm(s, b, c, R, m, ang, **o):
        b.verts.index_update(); V = np.array([v.co[:] for v in b.verts]); F = [[v.index for v in f.verts] for f in b.faces]; b.free()
        return s.add((V if R is None else V @ np.asarray(R).T) + A(*c), F, m, ang, **o)
    # Sheet f(u,v)->(x,y,z); thick > 0 makes it a closed shell, otherwise two=True shows both sides.
    def sheet(s, f, nu, nv, m, thick=0, wrap=False, ang=60, hole=None, **o):
        W = nu if wrap else nu + 1; V = np.array([f(i / nu, j / nv) for j in range(nv + 1) for i in range(W)], float); q = [(j * W + i, j * W + (i + 1) % W, (j + 1) * W + (i + 1) % W, (j + 1) * W + i) for j in range(nv) for i in range(nu) if not (hole and hole(i, j))]
        if not thick: return s.add(V, q, m, ang, fix=False, **o)
        N = np.zeros_like(V); Q = np.array(q); n = np.cross(V[Q[:, 2]] - V[Q[:, 0]], V[Q[:, 3]] - V[Q[:, 1]])
        for a in range(4): np.add.at(N, Q[:, a], n)
        N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12; n = len(V); F = q + [tuple(x + n for x in g[::-1]) for g in q]
        e = {}
        for g in q:
            for a, b in zip(g, g[1:] + g[:1]): e[(a, b)] = 1
        F += [(b, a, a + n, b + n) for a, b in e if (b, a) not in e]; return s.add(np.r_[V, V - N * thick], F, m, ang, fix=False, **o)
    # One feather or petal: from p along d, upper side n; an outline of nv rows, arched across and along.
    def feather(s, p, d, n, L, W, m, nv=4, arch=.12, bend=0., tip=.55, base=.5, tilt=0., **o):
        d = unit(d); n = unit(np.asarray(n, float) - d * (np.asarray(n, float) @ d)); r = np.cross(d, n); p = np.asarray(p, float); V, F = [], []
        for j in range(nv + 1):
            t = j / nv; w = W / 2 * (base + (1 - base) * np.sin(min(1, t * 1.7) * np.pi / 2)) * (np.sqrt(max(0, 1 - ((t - tip) / (1 - tip)) ** 2)) if t > tip else 1); w = max(w, W * .20)
            for e in (-1, 0, 1): V.append(p + d * L * t + r * w * e + n * (-abs(e) * arch * w * 2 - bend * L * t * t + tilt * e * w))
        for j in range(nv):
            for e in (0, 1): a = j * 3 + e; F.append((a, a + 1, a + 4, a + 3))
        N = np.cross(V[4] - V[0], V[3] - V[1])
        if N @ n < 0: F = [f[::-1] for f in F]
        return s.add(V, F, m, 80, fix=False, **o)
    # A carved piece; thinned to so many triangles.
    def field(s, F, tris, m, soften=1, floor=None, ang=180, **o):
        if soften: F.soften(soften)
        if floor is not None: F.a[:, :max(1, int(round((floor - F.lo[1]) / F.h)))] = FAR
        F.a[[0, -1]] = FAR; F.a[:, [0, -1]] = FAR; F.a[:, :, [0, -1]] = FAR; g = vdb.FloatGrid(FAR); F.a = np.ascontiguousarray(F.a); g.copyFromArray(F.a, tolerance=0); p, t, q = g.convertToPolygons(isovalue=0, adaptivity=0); p = p * F.h + F.lo
        me = bpy.data.meshes.new('f'); me.from_pydata(p.tolist(), [], q.tolist() + t.tolist()); ob = bpy.data.objects.new('f', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; me.calc_loop_triangles(); d = ob.modifiers.new('t', 'DECIMATE'); d.ratio = min(1, tris / len(me.loop_triangles)); d.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier='t')
        me = ob.data; V = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', V); f = [list(x.vertices) for x in me.polygons]; bpy.data.objects.remove(ob); return s.add(V.reshape(-1, 3), f, m, ang, **o)

    # reach: how far hollows are searched; floor: a ground that darkens too; dim: strength.
    def save(s, name, reach=.1, dim=1., rays=24, floor=None, blend=True, low=.22):
        P, N, C, T = [], [], [], []; base = 0; tri = []; solidV = []; solidF = []; ids = all(isinstance(q[2], int) for q in s.parts)
        for V, F, m, ang, var, two in s.parts:
            n = np.zeros((len(F), 3)); 
            for i, f in enumerate(F):
                q = V[f]; n[i] = np.sum(np.cross(q - q[0], np.roll(q, -1, 0) - q[0]), 0)
            l = np.linalg.norm(n, axis=1) + 1e-20; u = n / l[:, None]; at = [[] for _ in V]
            for i, f in enumerate(F):
                for v in f: at[v].append(i)
            c = np.cos(np.radians(ang)); key = {}; pv, pn = [], []; idx = []
            for i, f in enumerate(F):
                k = []
                for v in f:
                    w = n[[g for g in at[v] if u[g] @ u[i] >= c]].sum(0); w = w / (np.linalg.norm(w) + 1e-20) if len(at[v]) > 1 else u[i]; h = (v, *np.round(w, 2))
                    if h not in key: key[h] = len(pv); pv.append(V[v]); pn.append(w)
                    k.append(key[h])
                if len(k) > 4:
                    from mathutils.geometry import tessellate_polygon
                    idx += [tuple(k[a] for a in t) for t in tessellate_polygon([[Vector(V[v]) for v in f]])]
                    for q in range(len(idx) - 1, -1, -1):
                        if q < len(idx) - (len(k) - 2): break
                        a, b, d = (np.array(pv[z]) for z in idx[q])
                        if np.cross(b - a, d - a) @ u[i] < 0: idx[q] = idx[q][::-1]
                else: idx += [(k[0], k[a], k[a + 1]) for a in range(1, len(k) - 1)]
            pv, pn = np.array(pv), np.array(pn); idx = [t for t in idx if len(set(t)) == 3]
            solidF += [[a + len(solidV) for a in t] for t in idx]; solidV += pv.tolist()
            if ids: col = np.tile([m * 8, var, 0], (len(pv), 1))
            else: col = np.round(np.sqrt(np.clip(np.asarray(m(pv, pn) if callable(m) else np.tile(m, (len(pv), 1)), float), 0, 1)) * 255)
            for q in ((1, -1) if two else (1,)):
                P.append(pv - pn * (0 if q > 0 else 4e-5)); N.append(pn * q); C.append(col); T += [(a + base, b + base, d + base)[::q] for a, b, d in idx]; base += len(pv)
        P, N, C, T = np.concatenate(P), np.concatenate(N), np.concatenate(C), np.array(T)
        tree = BVHTree.FromPolygons([Vector(v) for v in solidV], solidF); rnd = np.random.default_rng(3); g = (np.arange(rays) + .5) / rays; ph = np.arange(rays) * 2.39996; rr = np.sqrt(g * .96); D = np.stack([rr * np.cos(ph), rr * np.sin(ph), np.sqrt(1 - rr * rr)], 1); shade = np.ones(len(P))
        for i in range(len(P)):
            a = unit(np.cross(N[i], (.31, .87, .39) if abs(N[i][1]) < .9 else (1, 0, 0))); b = np.cross(N[i], a); o = Vector(P[i] + N[i] * .0012); q = 0
            for d in D @ np.stack([a, b, N[i]]):
                h = tree.ray_cast(o, Vector(d), reach)[3]; h = reach if h is None else h
                if floor is not None and d[1] < -.05: h = min(h, max(0, (P[i][1] - floor) / -d[1]))
                q += (1 - min(1, h / reach)) ** .7
            shade[i] = q / rays
        shade = np.clip(1 - dim * shade, low, 1); lo, size = P.min(0), np.maximum(P.max(0) - P.min(0), 1e-6); n = len(P); assert n < 65536, n; out = os.path.join(ROOT, 'models', name + '.bin')
        with open(out, 'wb') as f:
            f.write(struct.pack('<4sII6f', b'CARC', n, len(T), *lo, *size)); f.write(np.round((P - lo) / size * 65535).astype('<u2').tobytes())
            if n & 1: f.write(b'\0\0')
            f.write(np.concatenate([np.round(N * 127).astype(np.int8).view(np.uint8), np.round(shade * 255).astype(np.uint8)[:, None]], 1).tobytes()); f.write(np.concatenate([C.astype(np.uint8), np.zeros((n, 1), np.uint8)], 1).tobytes()); f.write(T.astype('<u2').tobytes())
        # The figure as a Blender object, with a picture's colours, for look() and the .blend file.
        me = bpy.data.meshes.new(name); me.from_pydata(np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).tolist(), [], T.tolist()); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        pal = np.array([(.6, .6, .58), (.45, .1, .07), (.12, .25, .4), (.5, .36, .2), (.08, .08, .09), (.35, .36, .38), (.55, .42, .1), (.15, .3, .16), (.7, .68, .6), (.3, .16, .08), (.62, .2, .1), (.2, .2, .22)]); c = pal[(C[:, 0] / 8).astype(int) % 12] * (C[:, 1:2] / 128) if ids else (C / 255) ** 2
        a = me.color_attributes.new('shade', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([np.clip(c * shade[:, None], 0, 1), np.ones((n, 1))], 1).ravel()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).tolist())
        print(f'CARVED {name}: {len(T)} triangles, {n} vertices, {os.path.getsize(out) // 1024} KB, size {np.round(size, 3)}')
        s.ob = ob; ob['name'] = name; return ob
def keep(name): bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'models', name + '.blend'), compress=True)
def row(models, gap=.1):
    """Sets finished figures side by side for one look()."""
    x = 0
    for ob in models: b = np.array([v[:] for v in ob.bound_box]); ob.location.x = x - b[:, 0].min(); x += np.ptp(b[:, 0]) + gap
    return x - gap
