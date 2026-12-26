# The small file format shared by the cars and the people. Every column of numbers is stored as steps from the one before, low bytes then high bytes, which is what makes gzip bite. app/street/moverpack.js reads it.
import numpy as np, json, gzip, struct
def order(I, n):                                         # number the points in the order the triangles use them
    m = np.full(n, -1, np.int64); k = 0; out = np.empty(len(I), np.int64)
    for j, i in enumerate(I):
        if m[i] < 0: m[i] = k; k += 1
        out[j] = m[i]
    inv = np.empty(k, np.int64); u = m >= 0; inv[m[u]] = np.nonzero(u)[0]; return out, inv
def col16(a):
    d = np.diff(np.asarray(a, np.int64), prepend=0); d = ((d + 32768) & 0xffff) - 32768; z = np.where(d < 0, -2 * d - 1, 2 * d); return (z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes()
def col8(a): return (np.diff(np.asarray(a, np.int64), prepend=0) & 255).astype(np.uint8).tobytes()
def idx(I):                                              # how far each is behind the newest point so far
    top, o = 0, []
    for i in I: o.append(top - i); top = max(top, i + 1)
    a = np.array(o, np.uint16); return (a & 255).astype(np.uint8).tobytes() + (a >> 8).astype(np.uint8).tobytes()
class File:
    def __init__(s): s.head, s.body = {}, b''
    def add(s, name, I, c16, c8, **more): s.head[name] = dict(o=len(s.body), n=len(c16[0]), i=len(I), a=len(c16), b=len(c8), **more); s.body += idx(I) + b''.join(col16(a) for a in c16) + b''.join(col8(a) for a in c8)
    def save(s, fn): h = json.dumps(s.head, separators=(',', ':')).encode(); open(fn, 'wb').write(gzip.compress(struct.pack('<I', len(h)) + h + s.body, 9, mtime=0))
