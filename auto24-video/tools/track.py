import sys, json, numpy as np, cv2
sys.path.insert(0, 'tools')
from edl import SEGS, CLIPS, FPS, src_range
from srcio import read_frames, nframes

XS = list(range(12, 712, 14))

def luma(f):
    f = f.astype(np.float32)
    return f[..., 0] * 0.299 + f[..., 1] * 0.587 + f[..., 2] * 0.114

def edge_pts(L, line, sign, win, thr, side_chk):
    a, b = line[0], line[1]
    pts = []
    for xc in XS:
        yc = a * xc + b
        y0 = int(max(16, yc - win)); y1 = int(min(L.shape[0] - 17, yc + win))
        if y1 - y0 < 12: continue
        p = L[y0:y1, max(0, xc - 7):xc + 7].mean(axis=1)
        d = np.zeros_like(p); d[4:-4] = p[8:] - p[:-8]
        k = int(np.argmax(d)) if sign > 0 else int(np.argmin(d))
        s = abs(float(d[k]))
        if s < thr or k < 5 or k > len(d) - 6: continue
        den = d[k - 1] - 2 * d[k] + d[k + 1]
        off = 0.5 * (d[k - 1] - d[k + 1]) / den if abs(den) > 1e-6 else 0.0
        y = y0 + k + float(np.clip(off, -1, 1))
        col = L[:, max(0, xc - 7):xc + 7].mean(axis=1)
        if not side_chk(col, int(round(y))): continue
        pts.append((xc, y, s))
    return pts

def fit(pts, pred_a, slope_tol, thr=2.5):
    if len(pts) < 6: return None
    best = None
    P = pts
    for i in range(len(P)):
        for j in range(i + 1, len(P)):
            (x1, y1, _), (x2, y2, _) = P[i], P[j]
            if x2 - x1 < 120: continue
            a = (y2 - y1) / (x2 - x1)
            if pred_a is not None and abs(a - pred_a) > slope_tol: continue
            b = y1 - a * x1
            inl = [(x, y) for x, y, s in P if abs(a * x + b - y) <= thr]
            if best is None or len(inl) > len(best):
                best = inl
    if best is None or len(best) < 10: return None
    X = np.array([p[0] for p in best]); Y = np.array([p[1] for p in best])
    a, b = np.polyfit(X, Y, 1)
    return float(a), float(b), len(best)

top_chk = lambda col, y: col[max(0, y - 12):y - 3].mean() < 150 and col[y + 3:y + 12].mean() - col[max(0, y - 12):y - 3].mean() > 40
bot_chk = lambda col, y: col[y + 4:y + 18].mean() < 95 and col[y + 4:y + 18].std() < 16 and col[y - 12:y - 3].mean() - col[y + 4:y + 18].mean() > 25

def track_dir(Ls, i0, line0, sign, win, thr, chk, step):
    out = {i0: (line0[0], line0[1], 99)}
    cur = (line0[0], line0[1])
    i = i0 + step
    while 0 <= i < len(Ls):
        r = fit(edge_pts(Ls[i], cur, sign, win, thr, chk), cur[0], 0.025)
        if r is not None:
            out[i] = r; cur = (r[0], r[1])
        else:
            out[i] = (cur[0], cur[1], 0)
        i += step
    return out

def gsmooth(v, sigma):
    v = np.asarray(v, float)
    if sigma <= 0 or len(v) < 3: return v
    r = int(3 * sigma) + 1
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
    vp = np.pad(v, r, mode='edge')
    return np.convolve(vp, k, mode='valid')

def interp_missing(vals, ok):
    vals = np.asarray(vals, float); ok = np.asarray(ok, bool)
    if ok.sum() == 0: return vals
    idx = np.arange(len(vals))
    return np.interp(idx, idx[ok], vals[ok])

def band(f_gray, a, b, y_off, h):
    xs = np.arange(720, dtype=np.float32)
    mx = np.tile(xs, (h, 1))
    my = (a * xs + b + y_off)[None, :] + np.arange(h, dtype=np.float32)[:, None]
    return cv2.remap(f_gray, mx, my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def hdiff_fill(at, bt, ab, bb, okt, okb):
    n = len(at); at, bt, ab, bb = map(lambda v: np.array(v, float), (at, bt, ab, bb))
    both = [i for i in range(n) if okt[i] and okb[i]]
    for i in range(n):
        if okt[i] and okb[i]: continue
        g = min(both, key=lambda j: abs(j - i))
        da, db = ab[g] - at[g], bb[g] - bt[g]
        if okb[i] and not okt[i]:
            at[i], bt[i] = ab[i] - da, bb[i] - db
        elif okt[i] and not okb[i]:
            ab[i], bb[i] = at[i] + da, bt[i] + db
    okt2 = [okt[i] or okb[i] for i in range(n)]
    for arr in (at, bt, ab, bb):
        arr[:] = interp_missing(arr, okt2)
    return at, bt, ab, bb


result = {}
only = [int(a) for a in sys.argv[1].split(',')] if len(sys.argv) > 1 else range(len(SEGS))
EXT = 24
for si in only:
    seg = SEGS[si]
    clip = seg[2]
    a_, b_ = src_range(seg)
    nf = nframes(CLIPS[clip])
    k0 = max(0, int(np.floor(a_ * FPS)) - 1); k1 = min(nf - 1, int(np.ceil(b_ * FPS)) + 1)
    e0 = max(0, k0 - EXT); e1 = min(nf - 1, k1 + EXT)
    fr = read_frames(CLIPS[clip], e0, e1)
    Ls = [luma(f) for f in fr]
    n = len(Ls)
    mid = (k0 + k1) // 2 - e0
    seeds = []
    for j in range(0, n, 2):
        t = fit(edge_pts(Ls[j], (0.09, 150), +1, 150, 25, top_chk), None, 1)
        bt = fit(edge_pts(Ls[j], (0.0, 730), -1, 150, 20, bot_chk), None, 1)
        if t and bt and abs(t[0]) < 0.2 and abs(bt[0]) < 0.12:
            seeds.append((t[2] + bt[2] - 0.15 * abs(j - mid), j, t, bt))
    seeds.sort(reverse=True)
    _, j0, t0, b0 = seeds[0]
    T = {**track_dir(Ls, j0, t0, +1, 16, 18, top_chk, -1), **track_dir(Ls, j0, t0, +1, 16, 18, top_chk, +1)}
    B = {**track_dir(Ls, j0, b0, -1, 16, 14, bot_chk, -1), **track_dir(Ls, j0, b0, -1, 16, 14, bot_chk, +1)}
    okt = [T[i][2] > 0 for i in range(n)]; okb = [B[i][2] > 0 for i in range(n)]
    at, bt_, ab, bb = hdiff_fill([T[i][0] for i in range(n)], [T[i][1] for i in range(n)],
                                 [B[i][0] for i in range(n)], [B[i][1] for i in range(n)], okt, okb)
    S = 1.5
    at, bt_, ab, bb = gsmooth(at, S), gsmooth(bt_, S), gsmooth(ab, S), gsmooth(bb, S)
    sl = slice(k0 - e0, k1 - e0 + 1)
    res = dict(clip=clip, k0=k0, k1=k1, j0=int(j0 + e0), at=list(map(float, at[sl])), bt=list(map(float, bt_[sl])),
               ab=list(map(float, ab[sl])), bb=list(map(float, bb[sl])),
               okt=list(map(bool, okt[sl])), okb=list(map(bool, okb[sl])))
    result[si] = res
    A = np.array(res['at']); Bt = np.array(res['bt']); Ab = np.array(res['ab']); Bb = np.array(res['bb'])
    H = (Ab * 360 + Bb) - (A * 360 + Bt)
    ty = A * 360 + Bt
    jit = np.abs(np.diff(ty, 2)).max() if len(ty) > 3 else 0
    print(f'#{si:2d} c{clip} k{k0}-{k1} seed k{j0+e0}  top_ok {sum(res["okt"])}/{len(A)}  bot_ok {sum(res["okb"])}/{len(A)} '
          f'topY@360 {ty.min():.0f}..{ty.max():.0f}  H {H.min():.0f}..{H.max():.0f}  topslope {A.min():.3f}..{A.max():.3f}  maxaccel {jit:.1f}  {seg[6]}')
old = {}
try: old = json.load(open('data/track.json'))
except Exception: pass
old.update({str(k): v for k, v in result.items()})
json.dump(old, open('data/track.json', 'w'))
