"""Helpers for the temple's carvings on top of carve.py: a field that remembers the colour of every part (ink), flat plates with a
raised border, reliefs pressed flat, and a writer that leaves out what lies against a wall."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carve import *
S = (-1, 1); pi = np.pi
def lin(h): c = A(h >> 16 & 255, h >> 8 & 255, h & 255) / 255; return np.where(c < .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
# Signed distance to a polygon [(x, y), ...] in the plane.
def poly(P):
    P = np.asarray(P, float)
    def f(x, y):
        d = np.full(np.broadcast(x, y).shape, 1e9, np.float32); s = np.ones(d.shape, np.float32)
        for i in range(len(P)):
            a, b = P[i], P[i - 1]; e = b - a; wx, wy = x - a[0], y - a[1]; t = np.clip((wx * e[0] + wy * e[1]) / (e @ e + 1e-12), 0, 1); bx, by = wx - e[0] * t, wy - e[1] * t
            d = np.minimum(d, bx * bx + by * by); c1, c2, c3 = y >= a[1], y < b[1], e[0] * wy > e[1] * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        return s * np.sqrt(d)
    return f
def smooth(pts, n=8, closed=False):   # Catmull-Rom through points of any width
    K = np.asarray(pts, float); m = len(K); out = []
    for i in range(m if closed else m - 1):
        a, b, c, d = (K[(i + j) % m] if closed else K[min(max(i + j, 0), m - 1)] for j in (-1, 0, 1, 2))
        for f in np.arange(n) / n: out.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    if not closed: out.append(K[-1])
    return np.array(out)

class Ink(Field):
    def __init__(self, lo, hi, step, colours=(0xffffff,)):
        super().__init__(lo, hi, step); self.own = np.zeros(self.n, np.uint8); self.pal = [lin(c) for c in colours]; self.names = {}; self.ink = 0; self.cutink = None; self.mirror = False
    def dye(self, h):
        if h not in self.names: self.names[h] = len(self.pal); self.pal.append(lin(h))
        self.ink = self.names[h]; return self
    def put(self, f, c, rad, k=.0, cut=False):
        c = self.R @ (np.asarray(c, float) * self.s) + self.t; k *= self.s; rad = rad * self.s + k + .03   # one number, or a half size for each axis when the frame is not turned
        i = np.clip(np.floor((c - rad - self.lo) / self.h).astype(int), 0, self.n); j = np.clip(np.ceil((c + rad - self.lo) / self.h).astype(int) + 1, 0, self.n)
        if (j <= i).any(): return
        g = [((np.arange(i[a], j[a]) * self.h + self.lo[a] - self.t[a]) / self.s).astype(np.float32) for a in range(3)]
        x, y, z = g[0][:, None, None], g[1][None, :, None], g[2][None, None, :]; R = self.R.astype(np.float32)
        q = (np.broadcast_arrays(x, y, z) if np.array_equal(R, np.eye(3)) else [R[0, a] * x + R[1, a] * y + R[2, a] * z for a in range(3)])
        d = np.minimum(f(*q) * self.s, FAR).astype(np.float32); sl = tuple(slice(p, r) for p, r in zip(i, j)); o = self.a[sl]; w = self.own[sl]
        if cut:
            if self.cutink is not None: w[-d > o] = self.cutink
            o = -o
        else: w[d < o] = self.ink
        m = np.minimum(o, d)
        if k > 0: m = m - np.maximum(k - np.abs(o - d), 0) ** 2 / (4 * k)
        self.a[sl] = -m if cut else m
    # A plate cut from the outline P, between z1 (front) and z0 (back), bulging by `bulge`; tex(x, y) raises its face.
    def plate(self, P, z0, z1, bulge=0., edge=0., tex=None, rim=None, k=.0, cut=False, lift=.012):
        P = np.asarray(P, float); lo, hi = P.min(0), P.max(0); m = (lo + hi) / 2; r = np.linalg.norm(hi - lo) / 2; F2 = poly(P); hw = max(hi[0] - lo[0], 1e-6) / 2
        def body(off, extra, ring=0):
            def f(x, y, z):
                two = x.strides[2] == 0 and y.strides[2] == 0; u, v = (x[:, :, :1], y[:, :, :1]) if two else (x, y); d = F2(u, v); zf = z1 - extra + bulge * ((u - m[0]) / hw) ** 2
                if tex is not None and not ring: zf = zf - tex(u, v)
                return np.maximum(d + off if not ring else np.abs(d + ring / 2) - ring / 2, np.maximum(zf - z, z - z0))
            return f
        c = (m[0], m[1], (z0 + z1) / 2); q = abs(z0 - z1) / 2 + abs(bulge) + lift; R = A((hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, q) if np.array_equal(self.R, np.eye(3)) else r + q; self.put(body(edge, 0), c, R, k, cut)
        if rim: q = self.ink; self.dye(rim[0]); self.put(body(0, lift, rim[1]), c, R, .004); self.ink = q
    def ink_id(self, P): i = np.clip(np.round((P - self.lo) / self.h), 0, self.n - 1).astype(int); return self.own[i[:, 0], i[:, 1], i[:, 2]]
    def ink_id(self, P): i = np.clip(np.round((P - self.lo) / self.h), 0, self.n - 1).astype(int); return self.own[i[:, 0], i[:, 1], i[:, 2]]
    def sample_ink(self, P):
        i = np.clip(np.round((P - self.lo) / self.h), 0, self.n - 1).astype(int); return np.array(self.pal)[self.own[i[:, 0], i[:, 1], i[:, 2]]]

    # squash: flattens the figure to a relief in z. hide(P, N): triangles to leave out (against a wall, under a foot). weight(P): 0..1, where to save.
    def write(self, name, tris, floor=None, squash=1., hide=None, weight=None, paint=None, flat=False, dark=1., level=0.):
        if floor is not None: self.a[:, :max(1, int(round((floor - self.lo[1]) / self.h)))] = FAR
        self.a[[0, -1]] = FAR; self.a[:, [0, -1]] = FAR; self.a[:, :, [0, -1]] = FAR; self.a = np.ascontiguousarray(self.a)
        g = vdb.FloatGrid(FAR); g.copyFromArray(self.a, tolerance=0); p, t, q = g.convertToPolygons(isovalue=level, adaptivity=0); p = p * self.h + self.lo; sc = A(1, 1, squash); pp = p * sc
        me = bpy.data.meshes.new(name); me.from_pydata(np.stack([pp[:, 0], -pp[:, 2], pp[:, 1]], 1).tolist(), [], q.tolist() + t.tolist()); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        bpy.context.view_layer.objects.active = ob; ob.select_set(True); me.calc_loop_triangles(); high = len(me.loop_triangles)
        # Triangles that are left out must not cost any of the number asked for: thin until enough of the others remain.
        def thin(goal):
            o = ob.copy(); o.data = ob.data.copy(); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active = o
            m = o.modifiers.new('thin', 'DECIMATE'); m.ratio = min(1, goal / high); m.use_collapse_triangulate = True
            if weight is not None:
                w = np.clip(weight(p), 0, 1); vg = o.vertex_groups.new(name='w')
                for v in np.unique(np.round(w, 1)): vg.add(np.nonzero(np.round(w, 1) == v)[0].tolist(), float(v), 'REPLACE')
                m.vertex_group = 'w'; m.vertex_group_factor = 1.
            bpy.ops.object.modifier_apply(modifier='thin'); me = o.data; me.calc_loop_triangles(); n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); P = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1) / sc
            T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3); e = self.h
            N = np.stack([self.sample(P + d) - self.sample(P - d) for d in np.eye(3) * e], 1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
            F = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
            if ((F * N[T].sum(1)).sum(1) < 0).mean() > .5: T = T[:, ::-1]; F = -F
            if hide is not None: T = T[~hide(P[T].mean(1), F / (np.linalg.norm(F, axis=1)[:, None] + 1e-12))]
            return o, P, N, T
        ob_, P, N, T = thin(tris)
        if hide is not None and len(T) < tris * .93: bpy.data.objects.remove(ob_); ob_, P, N, T = thin(tris * tris / max(len(T), 1))
        bpy.data.objects.remove(ob); use = np.unique(T); m = np.full(len(P), -1); m[use] = np.arange(len(use)); T = m[T]; P, N = P[use], N[use]; n = len(P)
        occ = sum(w * np.clip(d - self.sample(P + N * d), 0, d) / d for d, w in ((.008, .3), (.02, .35), (.045, .35), (.08, .25))); shade = np.clip(1 - 1.05 * dark * occ, .18, 1)
        rgb = np.clip(self.sample_ink(P - N * self.h * .5) if paint is None else np.asarray(paint(P, N), float), 0, 1) if not flat else None
        N = N / sc; N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; P = P * sc; bpy.data.objects.remove(ob_)
        me = bpy.data.meshes.new(name); me.from_pydata(np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).tolist(), [], T.tolist()); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob)
        c = me.color_attributes.new('shade', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.concatenate([(np.ones((n, 3)) if rgb is None else rgb) * shade[:, None], np.ones((n, 1))], 1).ravel()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).tolist())
        lo, size = P.min(0), P.max(0) - P.min(0) + 1e-9; assert n < 65536; out = os.path.join(ROOT, 'models', name + '.bin')
        with open(out, 'wb') as f:
            f.write(struct.pack('<4sII6f', b'CARV' if rgb is None else b'CARC', n, len(T), *lo, *size)); f.write(np.round((P - lo) / size * 65535).astype('<u2').tobytes())
            if n & 1: f.write(b'\0\0')
            f.write(np.concatenate([np.round(N * 127).astype(np.int8).view(np.uint8), np.round(shade * 255).astype(np.uint8)[:, None]], 1).tobytes())
            if rgb is not None: f.write(np.concatenate([np.round(np.sqrt(rgb) * 255).astype(np.uint8), np.zeros((n, 1), np.uint8)], 1).tobytes())
            f.write(T.astype('<u2').tobytes())
        print(f'CARVED {name}: {high} -> {len(T)} triangles, {n} vertices, {os.path.getsize(out) // 1024} KB, size {np.round(size, 2)}'); self.box = lo / sc, size / sc; return ob
    # The colours as a picture seen from the front (-z), for a mesh that carries it by x and y: finer than corners could.
    def picture(self, name, lo, size, w, h, level=0., line=.55, dark=.9, light=.22, extra=None, quality=82):
        X = lo[0] + (np.arange(w) + .5) / w * size[0]; Y = lo[1] + size[1] - (np.arange(h) + .5) / h * size[1]; out = np.zeros((h, w, 3), np.float32); hit = np.zeros((h, w), bool); q = (X - self.lo[0]) / self.h; i = np.clip(q.astype(int), 0, self.n[0] - 2); f = np.clip(q - i, 0, 1)[:, None]
        for r in range(h):
            u = (Y[r] - self.lo[1]) / self.h; j = int(np.clip(u, 0, self.n[1] - 2)); g = np.clip(u - j, 0, 1); a = (self.a[i, j] * (1 - f) + self.a[i + 1, j] * f) * (1 - g) + (self.a[i, j + 1] * (1 - f) + self.a[i + 1, j + 1] * f) * g - level
            neg = a < 0; k = neg.argmax(1); ok = neg.any(1) & (k > 0); hit[r] = ok; c = np.nonzero(ok)[0]
            if not len(c): continue
            k = k[c]; a0, a1 = a[c, k - 1], a[c, k]; P = np.stack([X[c], np.full(len(c), Y[r]), self.lo[2] + (k - 1 + a0 / (a0 - a1)) * self.h], 1); e = self.h * .7
            N = np.stack([self.sample(P + d) - self.sample(P - d) for d in np.eye(3) * e], 1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
            col = sum(self.sample_ink(P - N * self.h * .5 + A(dx, dy, 0) * self.h) for dx in (-.3, .3) for dy in (-.3, .3)) / 4; occ = sum(w_ * np.clip(d - self.sample(P + N * d) + level, 0, d) / d for d, w_ in ((.008, .35), (.02, .35), (.045, .3)))
            lit = np.clip(1 - dark * occ, .2, 1) * (1 + light * N[:, 1]) * (1 - line * np.clip((.42 + N[:, 2]) / .42, 0, 1)); col = col * lit[:, None]; out[r, c] = col if extra is None else extra(P, N, col, lit[:, None], self.ink_id(P - N * self.h * .5))
        full = hit.copy()
        for _ in range(24):
            s = np.zeros_like(out); m = np.zeros((h, w), np.float32)
            for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)): v = np.roll(full, d, ax); s += np.roll(out, d, ax) * v[..., None]; m += v
            new = ~full & (m > 0); out[new] = s[new] / m[new][:, None]; full |= new
        out[~full] = lin(0x7c1512); im = bpy.data.images.new(name, w, h, alpha=False); sr = np.where(out < .0031308, out * 12.92, 1.055 * np.clip(out, 1e-6, None) ** (1 / 2.4) - .055); im.pixels = np.concatenate([np.clip(sr, 0, 1), np.ones((h, w, 1))], 2)[::-1].astype(np.float32).ravel()
        path = os.path.join(ROOT, 'models', name + '.webp'); im.filepath_raw = path; im.file_format = 'WEBP'; im.save(quality=quality)
        print(f'CARVED picture {name}: {w} x {h}, {os.path.getsize(path) // 1024} KB'); return path
# Dragon parts, after the column's (column.py), with inks: skin, belly, gold, white, black, red, mane.
def dragon_body(F, C, rad, out, ink, scale=.07, fin=True, around=8, high=.024, belly=None, finink=None):
    C = np.asarray(C, float); n = len(C); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
    for i in range(n - 1):
        a, b = C[i], C[i + 1]; v = b - a; l = np.linalg.norm(v); t = v / l; o = unit(out[i] - t * (out[i] @ t)); s = np.cross(t, o); ra, rb, l0 = rad[i], rad[i + 1], L[i]
        def f(x, y, z, a=a, t=t, o=o, s=s, ra=ra, rb=rb, l=l, l0=l0):
            x, y, z = x - a[0], y - a[1], z - a[2]; m = x * t[0] + y * t[1] + z * t[2]; k = np.clip(m, 0, l); r = ra + (rb - ra) * k / l
            px, py, pz = x - t[0] * k, y - t[1] * k, z - t[2] * k; d = np.sqrt(px * px + py * py + pz * pz); g = np.arctan2(px * s[0] + py * s[1] + pz * s[2], px * o[0] + py * o[1] + pz * o[2]) / (2 * np.pi) * around; row = (l0 + m) / scale; e = 9.
            for h in (0, .5):
                gx = g + h - np.round(g + h); gy = row + h - np.floor(row + h); q = np.sqrt((gx * 1.9) ** 2 + (gy - .1) ** 2); e = np.minimum(e, np.where(q < 1, gy * .55 + q ** 6 * .5, 9.))
            return d - r - high * (1 - np.clip(e, 0, 1)) * min(1, ra / .06)
        F.dye(ink); F.put(f, (a + b) / 2, l / 2 + ra + .01, .0)
        if belly is not None: F.dye(belly); q = a - o * ra * .42; F.limb([(*q, ra * .74), (*(q + v), rb * .74)], 0)
        if fin and i % 3 == 0 and 2 < i < n - 4: p = a + o * ra * .85; F.dye(finink or ink); F.limb([(*p, ra * .34), (*(p + o * ra * .85 - t * ra * .8), ra * .08)], .004)
def dragon_head(F, at, R, size, skin, gold, white, black, red, mane, beard=None):
    F.frame(at, R, size); dye = F.dye; dye(skin)
    F.ball((0, .02, .0), (.115, .1, .125), .03); F.limb([(0, .03, -.08, .085), (0, .025, -.2, .066), (0, .03, -.265, .056)], .03); F.ball((0, .055, -.29), (.062, .042, .04), .015)
    F.limb([(0, -.075, -.02, .062), (0, -.115, -.15, .046), (0, -.12, -.215, .034)], .02); F.cutink = F.dye(red).ink; F.ball((0, -.05, -.18), (.07, .03, .125), .004, True); F.cutink = None; F.limb([(0, -.075, -.08, .024), (0, -.085, -.18, .02), (0, -.06, -.245, .008)], .004)
    for s in S:
        dye(skin); F.ball((s * .036, .062, -.312), (.024, .024, .026), .006); F.ball((s * .034, .058, -.335), .01, .003, True); dye(white); F.limb([(s * .05, .02, -.25, .014), (s * .056, -.05, -.262, .003)], .002)
        for j in range(5): F.limb([(s * .058, -.01, -.215 + j * .03, .0095), (s * .06, -.04, -.216 + j * .03, .003)], .001); F.limb([(s * .038, -.098, -.205 + j * .028, .008), (s * .042, -.068, -.206 + j * .028, .003)], .001)
        e = A(s * .068, .085, -.095); d = unit((s * .65, .1, -1)); dye(gold); F.ball(e, .042, .008); dye(white); F.ball(e + d * .013, .035, 0); dye(black); F.ball(e + d * .04, .017, 0); F.ball(e + d * .055, .009, .001, True)
        dye(gold); F.limb([(s * .03, .125, -.15, .018), (s * .075, .142, -.1, .026), (s * .125, .16, -.03, .02), (s * .16, .2, .03, .004)], .006); F.curl((s * .11, -.015, -.075), (s, .1, -.35), .045, .6, 1.4, s, deep=.3)
        F.limb([(s * .05, .1, .0, .03), (s * .075, .17, .055, .025), (s * .085, .235, .075, .02), (s * .12, .3, .1, .005)], .008); F.limb([(s * .078, .19, .06, .017), (s * .13, .22, .03, .004)], .006); dye(skin); F.ball((s * .135, .06, .03), (.045, .028, .02), .01, R=turn(s * 25, 0, s * 25))
        dye(mane)
        for j in range(6): y = .1 - j * .042; F.limb([(s * .08, y, .05, .03), (s * (.15 + .012 * j), y + .012, .085, .024), (s * (.2 + .01 * j), y + .05 - j * .012, .1, .017), (s * (.235 + .008 * j), y + .035 - j * .02, .085, .003)], .006)
        dye(gold); F.limb([(s * .058, .02, -.27, .013), (s * .12, .0, -.3, .0125), (s * .165, .045, -.27, .012), (s * .21, .02, -.23, .011), (s * .25, .06, -.2, .006)], .004)
    dye(beard or mane)
    for j in range(5): x = (j - 2) * .026; F.limb([(x, -.14, -.17, .017), (x * 1.5, -.195, -.165, .014), (x * 1.3, -.245 + abs(j - 2) * .015, -.185, .003)], .004)
    F.frame()
# A solid of revolution from a closed outline [(r, y), ...]; relief(angle, y) raises it; angle 0 faces the street (-z), + towards +x.
def revolve(F, P, relief=None, k=.0, at=(0, 0), reach=.04, step=.0025):
    P = np.asarray(P, float); hi = P.max(0) + .12; lo = np.array([-.02, P[:, 1].min() - .12]); nr, ny = np.ceil((hi - lo) / step).astype(int) + 1; T = poly(P)(lo[0] + np.arange(nr)[:, None] * step, lo[1] + np.arange(ny)[None] * step).astype(np.float32)
    def f(x, y, z):
        x, z = x - at[0], z - at[1]; r = np.sqrt(x * x + z * z); d = T[np.clip(((r - lo[0]) / step).round().astype(int), 0, nr - 1), np.clip(((y - lo[1]) / step).round().astype(int), 0, ny - 1)]
        return d if relief is None else np.where(np.abs(d) < reach, d - relief(np.arctan2(x, -z), y), d)
    c = (P.max(0) + P.min(0)) / 2; m = P[:, 0].max() + .02; F.put(f, (at[0], c[1], at[1]), A(m, (P[:, 1].max() - P[:, 1].min()) / 2 + .02, m), k)
# Outlines of letters as loops for poly(): seen from the street, first letter to the right (old reading order) unless rtl=False. size = height of one.
def letters(text, size, gap=1.05, rtl=True, font=r'C:\Windows\Fonts\kaiu.ttf'):
    out = []
    for i, ch in enumerate(text):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = ch; cu.font = bpy.data.fonts.load(font, check_existing=True); cu.size = size; ob = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.update(); c = ob.to_curve(bpy.context.evaluated_depsgraph_get()); loops = []
        for sp in c.splines:
            b = sp.bezier_points; L = []
            for j in range(len(b)):
                p, q = b[j - 1], b[j]; p0, p1, p2, p3 = (A(*v)[:2] for v in (p.co, p.handle_right, q.handle_left, q.co)); L += [(1 - t) ** 3 * p0 + 3 * t * (1 - t) ** 2 * p1 + 3 * t * t * (1 - t) * p2 + t ** 3 * p3 for t in (np.arange(4) / 4 if np.linalg.norm(p1 - p0) + np.linalg.norm(p3 - p2) > size * .02 else (0,))]
            if len(L) > 2: loops.append(np.array(L))
        al = np.concatenate(loops); m = (al.max(0) + al.min(0)) / 2; k = i - (len(text) - 1) / 2; out += [(l - m) * (-1, 1) + ((k if rtl else -k) * gap * size, 0) for l in loops]; bpy.data.objects.remove(ob)
    return out
def loops(LL):
    fs = [poly(l) for l in LL]
    def f(x, y):
        d = [g(x, y) for g in fs]; return np.minimum.reduce([np.abs(v) for v in d]) * np.prod([np.sign(v) for v in d], 0)
    return f
def rbox(F, c, half, r=.01, k=.0, cut=False, taper=0.):   # taper: how much each side leans in per metre of height
    c, h = np.asarray(c, float), np.asarray(half, float)
    def f(x, y, z):
        y_ = y - c[1]; a, b, d = np.abs(x - c[0]) - h[0] + r + taper * y_, np.abs(y_) - h[1] + r, np.abs(z - c[2]) - h[2] + r + taper * y_
        return np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2 + np.maximum(d, 0) ** 2) + np.minimum(np.maximum(np.maximum(a, b), d), 0) - r
    F.put(f, c, h if np.array_equal(F.R, np.eye(3)) else np.linalg.norm(h), k, cut)
def peony(F, c, n, r, heart=None, petal=None, up=(0, 1, 0), flat=.42):
    c, w = np.asarray(c, float), unit(n); u = np.cross(up, w); u = unit(u if u @ u > 1e-6 else (1, 0, 0)); v = np.cross(w, u); M = np.stack([u, v, w], 1)
    for m, q, a, h, z in ((7, .64, .4, 0, .0), (6, .4, .31, .4, .16), (4, .17, .2, .2, .28)):
        if petal: F.dye(petal)
        for i in range(m): t = (i + h) / m * 2 * pi; d = u * np.cos(t) + v * np.sin(t); L = np.stack([d, np.cross(w, d), w], 1); F.ball(c + d * r * q + w * r * z, (r * a, r * a * 1.02, r * flat * .8), r * .02, R=L); F.ball(c + d * r * (q + a * .25) + w * r * (z + flat * .85), (r * a * .55, r * a * .6, r * .2), r * .05, True, R=L)
    if heart: F.dye(heart)
    F.ball(c + w * r * .5, (r * .16,) * 3, r * .02)
def leaf(F, a, b, w, n=(0, 0, -1), k=.003):
    a, b = np.asarray(a, float), np.asarray(b, float); m = a * .5 + b * .5 + np.asarray(n) * w * .3; F.limb([(*a, w * .25), (*(a * .7 + m * .3), w * .55), (*m, w * .7), (*(b * .75 + m * .25), w * .4), (*b, w * .08)], k); q = np.asarray(n) * w * .72; F.limb([(*(a + q * .6), w * .09), (*(m + q), w * .11), (*(b * .8 + m * .2 + q * .6), w * .06)], w * .05, True)
# Hard edges: corners and triangles written as they are; faces that meet at less than `angle` degrees share a soft normal.
def hard(name, V, T, tint=None, shade=None, angle=40):
    V, T = np.asarray(V, float), np.asarray(T, int); F = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); ok = np.linalg.norm(F, axis=1) > 1e-12; T, F = T[ok], F[ok]; U = F / np.linalg.norm(F, axis=1)[:, None]; at = {}
    for i, t in enumerate(T):
        for v in t: at.setdefault(tuple(np.round(V[v], 5)), []).append(i)
    lim = np.cos(np.radians(angle)); key = {}; P, N, C, Q, O = [], [], [], [], []
    for i, t in enumerate(T):
        for v in t:
            near = [j for j in at[tuple(np.round(V[v], 5))] if U[j] @ U[i] > lim]; n = unit(F[near].sum(0)); k = (*np.round(V[v], 5), *np.round(n, 2)) + (() if tint is None else tuple(np.round(tint[v], 3)))
            if k not in key: key[k] = len(P); P.append(V[v]); N.append(n); C.append((1, 1, 1) if tint is None else tint[v]); Q.append(1 if shade is None else shade[v])
            O.append(key[k])
    P, N, C, T, shade = np.array(P), np.array(N), np.array(C, float), np.array(O).reshape(-1, 3), np.array(Q, float); n = len(P); lo, size = P.min(0), P.max(0) - P.min(0) + 1e-9; out = os.path.join(ROOT, 'models', name + '.bin')
    with open(out, 'wb') as f:
        f.write(struct.pack('<4sII6f', b'CARV' if tint is None else b'CARC', n, len(T), *lo, *size)); f.write(np.round((P - lo) / size * 65535).astype('<u2').tobytes())
        if n & 1: f.write(b'\0\0')
        f.write(np.concatenate([np.round(N * 127).astype(np.int8).view(np.uint8), np.round(shade * 255).astype(np.uint8)[:, None]], 1).tobytes())
        if tint is not None: f.write(np.concatenate([np.round(np.sqrt(C) * 255).astype(np.uint8), np.zeros((n, 1), np.uint8)], 1).tobytes())
        f.write(T.astype('<u2').tobytes())
    me = bpy.data.meshes.new(name); me.from_pydata(np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1).tolist(), [], T.tolist()); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); c = me.color_attributes.new('shade', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.concatenate([C, np.ones((n, 1))], 1).ravel()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).tolist())
    print(f'CARVED {name}: {len(T)} triangles, {n} vertices, {os.path.getsize(out) // 1024} KB, size {np.round(size, 2)}'); return ob
# Raised letters, seen from the street, the first one to the right; bend(x, y, h) -> point puts them on their ground.
def letters_mesh(name, text, size, high, bend, gap=1.05, bevel=.0, font=r'C:\Windows\Fonts\kaiu.ttf', coarse=2):
    V, T = [], []
    for i, ch in enumerate(text):
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = ch; cu.font = bpy.data.fonts.load(font, check_existing=True); cu.size = size; cu.extrude = high / 2; cu.bevel_depth = bevel; cu.bevel_resolution = 0; cu.resolution_u = coarse; ob = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.calc_loop_triangles(); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); t = t.reshape(-1, 3)
        z = v[t][:, :, 2]; t = t[~(z < -high * .45 - bevel * .5).all(1)]; m = (v.max(0) + v.min(0)) / 2; k = i - (len(text) - 1) / 2; T += (t + len(V)).tolist(); V += [bend(-(x - m[0]) + k * gap * size, y - m[1], h + high / 2) for x, y, h in v]; bpy.data.objects.remove(ob)
    return hard(name, V, T, angle=30)
def save(name): bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'models', name + '.blend'), compress=True)
