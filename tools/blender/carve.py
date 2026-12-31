"""Carving kit, run inside Blender: a figure is cut from a field of distances, turned into a mesh, thinned out by Blender's
Decimate and written small enough for the web. Axes are those of the walk: x across, y up, the figure looks towards -z. Metres."""
import bpy, json, os, struct, sys
import numpy as np
import openvdb as vdb
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FAR = .1
A = lambda *v: np.array(v, float)
unit = lambda v: np.asarray(v, float) / (np.linalg.norm(v) + 1e-12)

def turn(yaw=0, pitch=0, roll=0):
    y, p, r = np.radians([yaw, pitch, roll]); c, s = np.cos, np.sin
    return A([c(y), 0, s(y)], [0, 1, 0], [-s(y), 0, c(y)]) @ A([1, 0, 0], [0, c(p), -s(p)], [0, s(p), c(p)]) @ A([c(r), -s(r), 0], [s(r), c(r), 0], [0, 0, 1])

class Field:
    def __init__(self, lo, hi, step):
        self.lo, self.h = A(*lo), step
        self.n = np.ceil((A(*hi) - self.lo) / step).astype(int) + 1
        self.a = np.full(self.n, FAR, np.float32)
        self.R, self.t, self.s = np.eye(3), A(0, 0, 0), 1.
    # Everything until the next call is placed in this frame.
    def frame(self, t=(0, 0, 0), R=np.eye(3), s=1.): self.t, self.R, self.s = A(*t), R, s
    def put(self, f, c, rad, k=.0, cut=False):
        c = self.R @ (np.asarray(c, float) * self.s) + self.t; k *= self.s; rad = rad * self.s + k + .05
        i = np.clip(np.floor((c - rad - self.lo) / self.h).astype(int), 0, self.n); j = np.clip(np.ceil((c + rad - self.lo) / self.h).astype(int) + 1, 0, self.n)
        if (j <= i).any(): return
        g = [((np.arange(i[a], j[a]) * self.h + self.lo[a] - self.t[a]) / self.s).astype(np.float32) for a in range(3)]
        x, y, z = g[0][:, None, None], g[1][None, :, None], g[2][None, None, :]; R = self.R.astype(np.float32)
        q = [R[0, a] * x + R[1, a] * y + R[2, a] * z for a in range(3)]
        d = np.minimum(f(*q) * self.s, FAR).astype(np.float32)
        sl = tuple(slice(p, r) for p, r in zip(i, j)); o = self.a[sl]
        if cut: o = -o
        m = np.minimum(o, d)
        if k > 0: m = m - np.maximum(k - np.abs(o - d), 0) ** 2 / (4 * k)
        self.a[sl] = -m if cut else m
    def ball(self, c, r, k=.02, cut=False, R=None):
        c, r = np.asarray(c, float), np.broadcast_to(np.asarray(r, float), 3); M = np.eye(3) if R is None else R
        def f(x, y, z):
            x, y, z = x - c[0], y - c[1], z - c[2]
            if R is not None: x, y, z = (M[0, a] * x + M[1, a] * y + M[2, a] * z for a in range(3))
            a = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2); b = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2)
            return a * (a - 1) / (b + 1e-6)
        self.put(f, c, r.max(), k, cut)
    # Tapering limb through points (x, y, z, radius).
    def limb(self, pts, k=.02, cut=False, own=.0):
        for p, q in zip(pts, pts[1:]):
            a, b, ra, rb = np.array(p[:3], float), np.array(q[:3], float), p[3], q[3]; v = b - a; l = v @ v + 1e-9
            def f(x, y, z):
                x, y, z = x - a[0], y - a[1], z - a[2]; t = np.clip((x * v[0] + y * v[1] + z * v[2]) / l, 0, 1)
                return np.sqrt((x - v[0] * t) ** 2 + (y - v[1] * t) ** 2 + (z - v[2] * t) ** 2) - (ra + (rb - ra) * t)
            self.put(f, (a + b) / 2, np.sqrt(l) / 2 + max(ra, rb), k, cut)
    # A snail curl, as stone carvers give to manes and clouds: a flat boss facing n with a spiral groove.
    def curl(self, c, n, r, thick=.5, turns=1.6, hand=1, up=(0, 1, 0), deep=.16, k=.006, stretch=1.):
        c, w = np.asarray(c, float), unit(n); u = np.cross(up, w); u = unit(u if u @ u > 1e-6 else (1, 0, 0)); v = np.cross(w, u)
        def f(x, y, z):
            x, y, z = x - c[0], y - c[1], z - c[2]
            a, b, d = x * u[0] + y * u[1] + z * u[2], (x * v[0] + y * v[1] + z * v[2]) / stretch, x * w[0] + y * w[1] + z * w[2]
            e = np.sqrt((a * a + b * b) / r ** 2 + (d / (r * thick)) ** 2) + 1e-6; s = np.sqrt(a * a + b * b) / r
            groove = (.5 + .5 * np.cos(hand * np.arctan2(b, a) + 2 * np.pi * turns * s)) ** 2 * np.clip(s * 5, 0, 1)
            return (e - 1) * r * (thick + (1 - thick) * np.clip(s, 0, 1)) + deep * r * groove * np.clip(d / (r * thick) * 3 + 1, 0, 1)
        self.put(f, c, r * max(1, stretch), k)

    def sample(self, p):
        q = np.clip((p - self.lo) / self.h, 0, self.n - 1.001); i = q.astype(int); f = q - i; o = 0
        for a in range(8):
            d = A(a & 1, a >> 1 & 1, a >> 2).astype(int); w = np.prod(np.where(d, f, 1 - f), 1); j = i + d; o = o + w * self.a[j[:, 0], j[:, 1], j[:, 2]]
        return o
    # Stone has no knife edges: one light pass of a 1-2-1 blur in every direction.
    def soften(self, n=1):
        for _ in range(n):
            for ax in range(3):
                b = np.moveaxis(self.a, ax, 0); m = b.copy(); m[1:-1] = (b[:-2] + 2 * b[1:-1] + b[2:]) / 4; self.a = np.moveaxis(m, 0, ax)

    # paint(P, N) -> n x 3 linear colours 0..1 for figures of several colours (animals); without it the material's colour counts.
    def finish(self, name, tris, floor=None, back=None, paint=None):
        if floor is not None: self.a[:, :max(1, int(round((floor - self.lo[1]) / self.h)))] = FAR
        self.a[[0, -1]] = FAR; self.a[:, [0, -1]] = FAR; self.a[:, :, [0, -1]] = FAR
        g = vdb.FloatGrid(FAR); self.a = np.ascontiguousarray(self.a); g.copyFromArray(self.a, tolerance=0); p, t, q = g.convertToPolygons(isovalue=0, adaptivity=0)
        p = p * self.h + self.lo; me = bpy.data.meshes.new(name)
        me.from_pydata(np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1).tolist(), [], q.tolist() + t.tolist()); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.objects.active = ob; ob.select_set(True); me.calc_loop_triangles(); high = len(me.loop_triangles)
        m = ob.modifiers.new('thin', 'DECIMATE'); m.ratio = min(1, tris / high); m.use_collapse_triangulate = True
        if back is not None:   # what faces the hall is thinned harder than what one sees
            vg = ob.vertex_groups.new(name='back'); hid = p[:, 2] > back; vg.add(np.nonzero(hid)[0].tolist(), 1., 'REPLACE'); vg.add(np.nonzero(~hid)[0].tolist(), .35, 'REPLACE'); m.vertex_group = 'back'; m.vertex_group_factor = 1.
        bpy.ops.object.modifier_apply(modifier='thin')
        me = ob.data; me.calc_loop_triangles(); n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); P = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
        T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3)
        # Normals and the shade of hollows come from the full carving, not from the thinned mesh.
        e = self.h; N = np.stack([self.sample(P + d) - self.sample(P - d) for d in np.eye(3) * e], 1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
        F = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); wrong = (F * N[T].sum(1)).sum(1) < 0
        if wrong.mean() > .5: T = T[:, ::-1]; F = -F
        occ = sum(w * np.clip(d - self.sample(P + N * d), 0, d) / d for d, w in ((.008, .3), (.02, .35), (.045, .35), (.08, .25)))
        shade = np.clip(1 - 1.05 * occ, .18, 1)
        rgb = None if paint is None else np.clip(np.asarray(paint(P, N), float), 0, 1)
        c = me.color_attributes.new('shade', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.concatenate([(np.ones((n, 3)) if rgb is None else rgb) * shade[:, None], np.ones((n, 1))], 1).ravel()); me.shade_smooth()
        me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).tolist())
        lo, size = P.min(0), P.max(0) - P.min(0); assert n < 65536
        out = os.path.join(ROOT, 'models', name + '.bin')
        with open(out, 'wb') as f:
            f.write(struct.pack('<4sII6f', b'CARV' if rgb is None else b'CARC', n, len(T), *lo, *size))
            f.write(np.round((P - lo) / size * 65535).astype('<u2').tobytes())
            if n & 1: f.write(b'\0\0')
            f.write(np.concatenate([np.round(N * 127).astype(np.int8).view(np.uint8), np.round(shade * 255).astype(np.uint8)[:, None]], 1).tobytes()); 
            if rgb is not None: f.write(np.concatenate([np.round(np.sqrt(rgb) * 255).astype(np.uint8), np.zeros((n, 1), np.uint8)], 1).tobytes())
            f.write(T.astype('<u2').tobytes())
        print(f'CARVED {name}: {high} -> {len(T)} triangles, {n} vertices, {os.path.getsize(out) // 1024} KB, size {np.round(size, 2)}'); return ob

# A quick look at the figure from several sides, without the game.
def look(name, views, size=(520, 640), at=(0, 0, 0), wide=1.5):
    s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH'; d = s.display.shading; d.light = 'STUDIO'; d.color_type = 'VERTEX'; d.show_cavity = False
    s.render.resolution_x, s.render.resolution_y = size; s.view_settings.view_transform = 'Standard'; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = wide
    from mathutils import Vector
    shots = []
    for i, yaw in enumerate(views):
        a = np.radians(yaw); t = Vector((at[0], -at[2], at[1])); p = t + Vector((np.sin(a) * 5, np.cos(a) * 5, .9)); cam.location = p; cam.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler()
        s.render.filepath = os.path.join(ROOT, 'shots', f'{name}-{i}.png'); bpy.ops.render.render(write_still=True); shots.append(s.render.filepath)
    px = [np.array(bpy.data.images.load(f).pixels[:]).reshape(size[1], size[0], 4) for f in shots]; w = np.concatenate(px, 1); im = bpy.data.images.new('all', w.shape[1], w.shape[0]); im.pixels = w.ravel(); im.filepath_raw = os.path.join(ROOT, 'shots', name + '.png'); im.file_format = 'PNG'; im.save()
    for f in shots: os.remove(f)

def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.preferences.filepaths.save_version = 0
