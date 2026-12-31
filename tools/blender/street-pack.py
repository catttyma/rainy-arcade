"""Packs models/street-parts/*.bin into models/street-things.bin (deflate), which src/world/street-carved.js reads.  python tools/blender/street-pack.py
Vertices in order of first use, coordinates and normals as differences, indices as distance from the highest seen so far: under half the size."""
import glob, json, os, struct, zlib, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); head, body, tris = [], [], 0
two = lambda a: (a & 255).astype(np.uint8).tobytes() + (a >> 8).astype(np.uint8).tobytes(); d = lambda a: np.diff(a, axis=0, prepend=0)
for f in sorted(glob.glob(os.path.join(ROOT, 'models', 'street-parts', '*.bin'))):
    b = open(f, 'rb').read(); n, t = struct.unpack('<II', b[4:12]); o = 36; P = np.frombuffer(b, '<u2', n * 3, o).reshape(-1, 3); o += n * 6 + (n & 1) * 2; N = np.frombuffer(b, np.uint8, n * 8, o).reshape(2, -1, 4); N = np.concatenate([N[0], N[1]], 1); T = np.frombuffer(b, '<u2', t * 3, o + n * 8)
    first = np.full(n, 1 << 30); np.minimum.at(first, T, np.arange(len(T))); order = np.argsort(first, kind='stable'); inv = np.empty(n, int); inv[order] = np.arange(n); T = inv[T]
    top = np.maximum.accumulate(np.concatenate([[-1], T]))[:-1] + 1; s = (d(P[order].astype(np.int32)) & 65535).astype(np.uint16).astype(np.int16).astype(np.int32)
    body.append(two(((s << 1) ^ (s >> 31) & 65535).astype(np.uint16).T.ravel()) + (d(N[order].astype(np.int32)) & 255).astype(np.uint8)[:, :7].T.tobytes() + two((top - T).astype(np.uint16)))
    head.append([os.path.basename(f)[:-4], n, t, *[round(float(x), 6) for x in struct.unpack('<6f', b[12:36])]]); tris += t
j = json.dumps(head, separators=(',', ':')).encode(); raw = struct.pack('<I', len(j)) + j + b''.join(body); z = zlib.compress(raw, 9); open(os.path.join(ROOT, 'models', 'street-things.bin'), 'wb').write(z); print(f'{len(head)} models, {tris} triangles, {len(raw) // 1024} -> {len(z) // 1024} KB')
