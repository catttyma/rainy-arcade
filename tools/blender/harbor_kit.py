"""Rock of the harbour for the carving kit: noise, tilted beds of sandstone, joints, honeycomb weathering, broken blocks; and a writer
for meshes that were modelled the ordinary way. Everything works on plain arrays of points; distances are metres, inside negative."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from carve import *
F4 = np.float32

def grid(lo, hi, step):
    F = Field(lo, hi, step); F.a = None
    ax = [(np.arange(F.n[k]) * step + F.lo[k]).astype(F4) for k in range(3)]
    return F, np.meshgrid(*ax, indexing='ij')
_lat = {}
def lattice(seed):
    if seed not in _lat: _lat[seed] = np.random.default_rng(seed).random((32, 32, 32), dtype=F4)
    return _lat[seed]
# Smooth value noise 0..1.
def noise(x, y, z, seed):
    L = lattice(seed); o = 0
    c = [np.floor(v) for v in (x, y, z)]; f = [(v - k).astype(F4) for v, k in zip((x, y, z), c)]; f = [t * t * (3 - 2 * t) for t in f]; c = [k.astype(np.int32) for k in c]
    ix, iy, iz = [(k & 31, k + 1 & 31) for k in c]
    for a in (0, 1):
        for b in (0, 1):
            for d in (0, 1): o = o + (f[0] if a else 1 - f[0]) * (f[1] if b else 1 - f[1]) * (f[2] if d else 1 - f[2]) * L[ix[a], iy[b], iz[d]]
    return o
def fbm(x, y, z, seed, n=3):
    o, w = 0, .5
    for k in range(n): o = o + w * noise(x * 2 ** k + k * 5.3, y * 2 ** k + k * 1.7, z * 2 ** k + k * 9.1, seed + k); w /= 2
    return o / (1 - .5 ** n)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def h1(i, seed): return np.random.default_rng(seed).random(4096, dtype=F4)[np.asarray(i).astype(np.int64) & 4095]
def h3(i, j, k, seed): return h1(i * 73 + j * 1031 + k * 2797 + (i * j) * 17, seed)
# Distance to the nearest point of a jittered lattice of size s, and to the second one.
def worley(x, y, z, s, seed):
    x, y, z = x / s, y / s, z / s; I = [np.floor(v).astype(np.int32) for v in (x, y, z)]; a = np.full(x.shape, 9, F4); b = a.copy()
    J = [np.random.default_rng(seed + k).random((16, 16, 16), dtype=F4) for k in range(3)]
    for p in (-1, 0, 1):
        for q in (-1, 0, 1):
            for r in (-1, 0, 1):
                i, j, k = I[0] + p, I[1] + q, I[2] + r; w = (i & 15, j & 15, k & 15)
                d = (i + .1 + .8 * J[0][w] - x) ** 2 + (j + .1 + .8 * J[1][w] - y) ** 2 + (k + .1 + .8 * J[2][w] - z) ** 2
                lo = np.minimum(a, d); b = np.minimum(b, np.maximum(a, d)); a = lo
    return np.sqrt(a) * s, np.sqrt(b) * s
# Uneven steps along s: index of the bed, distance to its lower and upper boundary.
def beds(s, lo, hi, thin, thick, seed):
    r = np.random.default_rng(seed); e = [lo]
    while e[-1] < hi: e.append(e[-1] + thin + (thick - thin) * r.random() ** 1.6)
    e = np.array(e, F4); i = np.clip(np.searchsorted(e, s) - 1, 0, len(e) - 2); return i, s - e[i], e[i + 1] - s
def boxd(x, y, z, lo, hi, r=.0):
    c, h = (A(*lo) + A(*hi)) / 2, (A(*hi) - A(*lo)) / 2 - r
    q = [np.abs(v - F4(c[k])) - F4(h[k]) for k, v in enumerate((x, y, z))]
    return np.sqrt(sum(np.maximum(t, 0) ** 2 for t in q)) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0) - r
def smin(a, b, k): return np.minimum(a, b) - np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
def smax(a, b, k): return -smin(-a, -b, k)

# How far the weather has eaten into jointed sandstone at the points x,y,z. The beds lie as the shader of the coast draws them.
# reach: greatest depth. size: length of the blocks. cells: size of the honeycomb.
def weather(x, y, z, seed, reach=.34, size=1.3, thin=.1, thick=.55, cells=.13, comb=1., tilt=(.07, .045), wob=.35, crack=1., lost=.42):
    s = y + tilt[0] * x + tilt[1] * z + (fbm(x * .55, y * .3, z * .55, seed) - .5) * wob
    lo, hi = float(s.min()) - .5, float(s.max()) + .5
    i, up, dn = beds(s, lo, hi, thin, thick, seed); hard = h1(i, seed + 1)
    hard = np.clip(hard + (noise(x * .45, i * 3.7, z * .45, seed + 2) - .5) * .9, 0, 1)   # a bed is hard here and soft there
    # The step between two beds is a worn edge: both take the mean of their depths at the boundary.
    def depth(i): h = np.clip(h1(i, seed + 1) + (noise(x * .45, i * 3.7, z * .45, seed + 2) - .5) * .9, 0, 1); return (1 - smooth(.25, .62, h)) * .52 + (h1(i, seed + 9) * .16)
    d0 = depth(i); e = .022; k0, k1 = smooth(e, 0, up) * .5, smooth(e, 0, dn) * .5
    out = d0 * (1 - k0 - k1) + depth(i - 1) * k0 + depth(i + 1) * k1
    out += .10 * np.exp(-(np.minimum(up, dn) / .018) ** 2) * (h1(i, seed + 3) * .8 + .2)      # the seam itself
    # Upright joints of two families; some beds break where others hold.
    g, _, _ = beds(s, lo, hi, .5, 1.5, seed + 4); wide = np.minimum(up, dn)
    ids = []
    for f, (a, b) in enumerate(((.93, .37), (-.37, .93))):
        c = x * a + z * b + (noise(x * .8, y * .8, z * .8, seed + 5 + f) - .5) * .34 + (h1(g, seed + 6 + f) - .5) * size * .9
        j, p, q = beds(c, float(c.min()) - 1, float(c.max()) + 1, size * .55, size * 1.7, seed + 7 + f); t = np.minimum(p, q); n = np.where(p < q, j, j + 1); ids.append(j)
        w = h3(n, g, f, seed + 8); out += crack * np.where(w > .25, (.12 + .34 * w) * np.exp(-(t / (.012 + .03 * w)) ** 2) + .1 * smooth(.09, 0, t), 0)
    b = h3(ids[0], ids[1], g, seed + 10); out += np.where(b > .82, lost, np.where(b > .55, .12, 0)) * smooth(0, .05, wide + .02)
    # Honeycomb in the soft beds.
    if comb > 0:
        soft = smooth(.58, .3, hard) * smooth(.42, .6, noise(x * .7, y * .7, z * .7, seed + 11)); m = soft > .02
        if m.any():
            a, c = worley(x[m], y[m] * 1.25, z[m], cells, seed + 12); pit = np.zeros_like(x); pit[m] = smooth(.04, .5, (c - a) / cells) * soft[m]; out += pit * .30 * comb
    out = out * reach + (fbm(x * 2.6, y * 3.4, z * 2.6, seed + 13) - .5) * .12 * reach / .34 + (np.abs(noise(x * 5, y * 7, z * 5, seed + 15) - .5) - .25) * .05
    return np.maximum(out, 0)

# A mesh of any kind in the format of carve-load.js. weight(P) 0..1: how much of it may be lost when thinning (1 = all).
def write(name, P, N, T, shade, rgb=None, blend=True):
    n = len(P); lo, size = P.min(0), P.max(0) - P.min(0); assert n < 65536, n
    out = os.path.join(ROOT, 'models', name + '.bin')
    with open(out, 'wb') as f:
        f.write(struct.pack('<4sII6f', b'CARV' if rgb is None else b'CARC', n, len(T), *lo, *size)); f.write(np.round((P - lo) / np.maximum(size, 1e-9) * 65535).astype('<u2').tobytes())
        if n & 1: f.write(b'\0\0')
        f.write(np.concatenate([np.round(N * 127).astype(np.int8).view(np.uint8), np.round(shade * 255).astype(np.uint8)[:, None]], 1).tobytes())
        if rgb is not None: f.write(np.concatenate([np.round(np.sqrt(np.clip(rgb, 0, 1)) * 255).astype(np.uint8), np.zeros((n, 1), np.uint8)], 1).tobytes())
        f.write(T.astype('<u2').tobytes())
    print(f'CARVED {name}: {len(T)} triangles, {n} vertices, {os.path.getsize(out) // 1024} KB, size {np.round(size, 2)}')
    if blend: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'models', name + '.blend'), compress=True)

def rock(F, name, tris, keep=None, drop=None, deep=1., paint=None, blend=True, hollow=((.02, .25), (.05, .35), (.11, .4)), least=0):
    """Field to thinned mesh. keep(P) 0..1: where triangles are precious. drop(P): vertices nobody can see, cut away."""
    a = F.a = np.clip(F.a, -FAR * 2, FAR * 2).astype(F4); b = FAR
    if least: # Flakes thinner than `least` metres break off: worn away on all sides, then grown back.
        k = 2 * max(1, round(least / F.h / 2)); o = a.copy()
        for f, back in ((np.maximum, 0), (np.minimum, 1)):
            for ax in range(3):
                v = np.moveaxis(o, ax, 0)
                for _ in range(k):
                    if back: [f(v[i], v[i - 1], out=v[i]) for i in range(len(v) - 1, 0, -1)]
                    else: [f(v[i], v[i + 1], out=v[i]) for i in range(len(v) - 1)]
        a = F.a = np.maximum(a, o - .35 * F.h)
    a[[0, -1]] = b; a[:, [0, -1]] = b; a[:, :, [0, -1]] = b
    g = vdb.FloatGrid(b); g.copyFromArray(np.ascontiguousarray(a), tolerance=0); p, t, q = g.convertToPolygons(isovalue=0, adaptivity=0); p = p * F.h + F.lo; tri = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]], t]) if len(t) else np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    if drop is not None:
        gone = drop(p); tri = tri[~gone[tri].all(1)]
    # Only what hangs together with the largest piece stays.
    lab = np.arange(len(p))
    while True:
        m = lab[tri].min(1); new = lab.copy(); np.minimum.at(new, tri.ravel(), np.repeat(m, 3)); new = new[new]
        if (new == lab).all(): break
        lab = new
    c = np.bincount(lab[tri[:, 0]], minlength=len(p)); tri = tri[lab[tri[:, 0]] == c.argmax()]
    u, inv = np.unique(tri, return_inverse=True); p = p[u]; tri = inv.reshape(-1, 3)
    me = bpy.data.meshes.new(name); me.from_pydata(np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1).tolist(), [], tri.tolist()); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    m = ob.modifiers.new('thin', 'DECIMATE'); m.ratio = min(1, tris / len(tri)); m.use_collapse_triangulate = True
    if keep is not None:
        vg = ob.vertex_groups.new(name='k'); w = np.round((1 - np.clip(keep(p), 0, 1)) * 5) / 5 * .8 + .2
        for v in np.unique(w): vg.add(np.nonzero(w == v)[0].tolist(), float(v), 'REPLACE')
        m.vertex_group = 'k'; m.vertex_group_factor = 1.
    bpy.ops.object.modifier_apply(modifier='thin'); me = ob.data; me.calc_loop_triangles(); n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); P = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
    T = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', T); T = T.reshape(-1, 3)
    e = F.h; N = np.stack([F.sample(P + d) - F.sample(P - d) for d in np.eye(3) * e], 1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    C = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    if ((C * N[T].sum(1)).sum(1) < 0).mean() > .5: T = T[:, ::-1]
    occ = sum(w * np.clip(d - F.sample(P + N * d), 0, d) / d for d, w in hollow); shade = np.clip(1 - 1.05 * deep * occ, .16, 1); rgb = None if paint is None else np.clip(np.asarray(paint(P, N), float), 0, 1)
    c = me.color_attributes.new('shade', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.concatenate([(np.ones((n, 3)) if rgb is None else rgb) * shade[:, None], np.ones((n, 1))], 1).ravel()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).tolist())
    write(name, P, N, T, shade, rgb, blend); return ob

# An object modelled in Blender (x right, y back is -z of the walk, z up). parts: [(object, linear colour or None)]. Normals as Blender shows them
# (auto smooth by angle), hollows from rays cast against the parts themselves.
def solid(name, parts, reach=.12, rays=24, blend=True, floor=None):
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get(); V, NN, TT, RGB = [], [], [], []; o = 0; tv, tt = [], []
    for ob, col in parts:
        ev = ob.evaluated_get(dg); me = ev.to_mesh(); me.transform(ob.matrix_world); me.calc_loop_triangles(); L = len(me.loops); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
        lv = np.empty(L, int); me.loops.foreach_get('vertex_index', lv); nr = np.empty(L * 3); me.corner_normals.foreach_get('vector', nr); nr = nr.reshape(-1, 3); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('loops', t)
        if ob.matrix_world.determinant() < 0: t = t.reshape(-1, 3)[:, ::-1].ravel()
        key = np.concatenate([lv[:, None], np.round(nr * 60).astype(int)], 1); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
        V.append(co[lv[first]]); NN.append(nr[first]); TT.append(inv[t].reshape(-1, 3) + o); o += len(first); RGB.append(np.tile(np.array((1, 1, 1) if col is None else col, float), (len(first), 1))); ev.to_mesh_clear()
    V, NN, TT, RGB = np.concatenate(V), np.concatenate(NN), np.concatenate(TT), np.concatenate(RGB); tree = BVHTree.FromPolygons(V.tolist(), TT.tolist())
    k = np.arange(rays) + .5; ph = np.arccos(1 - k / rays); th = np.pi * (1 + 5 ** .5) * k; D = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1); shade = np.ones(len(V))
    for i, (p, n) in enumerate(zip(V, NN)):
        n = unit(n); u = unit(np.cross(n, (0, 0, 1) if abs(n[2]) < .9 else (1, 0, 0))); w = np.cross(n, u); q = Vector(p + n * .002); s = 0; W = 0
        for d in D:
            r = u * d[0] + w * d[1] + n * d[2]; hit = tree.ray_cast(q, Vector(r), reach); W += d[2]
            if hit[0] is not None: s += d[2] * (1 - .6 * hit[3] / reach)
            elif floor is not None and r[2] < 0 and (p[2] - floor) / -r[2] < reach: s += d[2] * .8
        shade[i] = np.clip(1 - .95 * s / W, .2, 1)
    P = np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1); N = np.stack([NN[:, 0], NN[:, 2], -NN[:, 1]], 1); colour = any(c is not None for _, c in parts); write(name, P, N, TT, shade, RGB if colour else None, blend)

# One picture from several sides with light and shade: args as look(), pitch in degrees.
def show(name, views, size=(620, 620), at=(0, 0, 0), wide=2.5, pitch=12, sun=(-.5, -.6, .55)):
    s = bpy.context.scene; s.render.engine = 'BLENDER_WORKBENCH'; d = s.display.shading; d.light = 'STUDIO'; d.color_type = 'VERTEX'; d.show_cavity = False; d.show_shadows = True; d.shadow_intensity = .6; s.display.light_direction = sun
    s.render.resolution_x, s.render.resolution_y = size; s.view_settings.view_transform = 'Standard'; cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = wide; cam.data.clip_end = 500
    from mathutils import Vector
    W = []
    for i, yaw in enumerate(views):
        a, b = np.radians(yaw), np.radians(pitch); t = Vector((at[0], -at[2], at[1])); p = t + Vector((np.sin(a) * np.cos(b), np.cos(a) * np.cos(b), np.sin(b))) * 60; cam.location = p; cam.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler(); f = os.path.join(ROOT, 'shots', f'{name}-{i}.png'); s.render.filepath = f; bpy.ops.render.render(write_still=True)
        W.append(np.array(bpy.data.images.load(f).pixels[:]).reshape(size[1], size[0], 4)); os.remove(f)
    w = np.concatenate(W, 1); im = bpy.data.images.new('all', w.shape[1], w.shape[0]); im.pixels = w.ravel(); im.filepath_raw = os.path.join(ROOT, 'shots', name + '.png'); im.file_format = 'PNG'; im.save()
