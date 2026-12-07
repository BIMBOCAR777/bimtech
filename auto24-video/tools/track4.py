import sys, json, numpy as np
sys.path.insert(0, 'tools')
exec(open('tools/track2.py').read().split('result = {}')[0])

def loess(y, ok, half=7, deg=2, thr=4.0):
    n = len(y); out = np.full(n, np.nan)
    t = np.arange(n, dtype=float)
    for i in range(n):
        lo, hi = max(0, i - half), min(n, i + half + 1)
        idx = np.arange(lo, hi)[ok[lo:hi]]
        if len(idx) < max(5, deg + 3): continue
        w = np.ones(len(idx), bool)
        for _ in range(3):
            c = np.polyfit(t[idx[w]] - i, y[idx[w]], min(deg, max(1, w.sum() - 2)))
            r = np.abs(np.polyval(c, t[idx] - i) - y[idx])
            w = r <= max(thr, np.median(r) * 2.5)
            if w.sum() < deg + 2: break
        if w.sum() >= deg + 2:
            out[i] = np.polyval(np.polyfit(t[idx[w]] - i, y[idx[w]], deg), 0.0)
    return out

def gs(v, s):
    r = int(3 * s) + 1; k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    return np.convolve(np.pad(v, r, mode='edge'), k, mode='valid')

result = {}
only = [int(a) for a in sys.argv[1].split(',')] if len(sys.argv) > 1 else range(len(SEGS))
for si in only:
    seg = SEGS[si]; clip = seg[2]
    a_, b_ = src_range(seg)
    nf = nframes(CLIPS[clip])
    k0 = max(0, int(np.floor(a_ * FPS)) - 1); k1 = min(nf - 1, int(np.ceil(b_ * FPS)) + 1)
    fr = read_frames(CLIPS[clip], k0, k1)
    n = len(fr)
    raw = {k: np.full(n, np.nan) for k in ('tA', 'tB', 'bA', 'bB')}
    for i in range(n):
        L = luma(fr[i])
        t = fit(edge_pts(L, (0.10, 140), +1, 140, 25, top_chk), None, 1)
        b = fit(edge_pts(L, (0.0, 730), -1, 150, 18, bot_chk), None, 1)
        if t and abs(t[0]) < 0.2 and t[2] >= 10:
            raw['tA'][i], raw['tB'][i] = t[0] * XA + t[1], t[0] * XB + t[1]
        if b and abs(b[0]) < 0.14 and b[2] >= 12:
            raw['bA'][i], raw['bB'][i] = b[0] * XA + b[1], b[0] * XB + b[1]
    sm = {k: loess(v, ~np.isnan(v)) for k, v in raw.items()}
    # consistent offset D for filling
    okd = ~np.isnan(sm['tA']) & ~np.isnan(sm['bA']) & ~np.isnan(sm['tB']) & ~np.isnan(sm['bB'])
    if okd.sum() >= 3:
        dA = float(np.median(sm['bA'][okd] - sm['tA'][okd])); dB = float(np.median(sm['bB'][okd] - sm['tB'][okd]))
    else:
        dA, dB = {14: (625, 577)}.get(si, (620, 560))
    for k, other, sign, d in (('tA', 'bA', -1, dA), ('tB', 'bB', -1, dB), ('bA', 'tA', +1, dA), ('bB', 'tB', +1, dB)):
        miss = np.isnan(sm[k]) & ~np.isnan(sm[other])
        sm[k][miss] = sm[other][miss] + sign * d
    for k in sm:
        v = sm[k]; okv = ~np.isnan(v)
        if okv.sum() == 0: raise SystemExit(f'seg {si}: no data for {k}')
        sm[k] = gs(np.interp(np.arange(n), np.arange(n)[okv], v[okv]), 1.0)
    at = (sm['tB'] - sm['tA']) / (XB - XA); bt = sm['tA'] - at * XA
    ab = (sm['bB'] - sm['bA']) / (XB - XA); bb = sm['bA'] - ab * XA
    nraw = {k: int(np.sum(~np.isnan(v))) for k, v in raw.items()}
    result[si] = dict(clip=clip, k0=k0, k1=k1, n=n, at=at.tolist(), bt=bt.tolist(), ab=ab.tolist(), bb=bb.tolist(),
                      dA=dA, dB=dB, nraw=nraw, note=f"raw t{nraw['tA']} b{nraw['bA']} of {n}")
    H = (ab * 360 + bb) - (at * 360 + bt)
    print(f'#{si:2d} c{clip} k{k0}-{k1} n{n} raw top {nraw["tA"]:3d} bot {nraw["bA"]:3d} | D {dA:.0f}/{dB:.0f} | topY@360 {(at*360+bt).min():.0f}..{(at*360+bt).max():.0f} H {H.min():.0f}..{H.max():.0f} | {seg[6]}')
old = {}
try: old = json.load(open('data/track4.json'))
except Exception: pass
old.update({str(k): v for k, v in result.items()})
json.dump(old, open('data/track4.json', 'w'))
