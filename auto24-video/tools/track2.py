import sys, json, numpy as np
sys.path.insert(0, 'tools')
exec(open('tools/track.py').read().split('def track_dir')[0])   # reuse luma, edge_pts, fit, checks
from edl import SEGS, CLIPS, FPS, src_range
from srcio import read_frames, nframes

XA, XB = 100.0, 620.0
def poly_ransac(t, y, ok, deg=3, thr=4.0, iters=400, rng=np.random.default_rng(1)):
    t = np.asarray(t, float); y = np.asarray(y, float); ok = np.asarray(ok, bool)
    idx = np.where(ok)[0]
    if len(idx) < deg + 3: return None, np.zeros_like(ok)
    best = None
    for _ in range(iters):
        s = rng.choice(idx, deg + 1, replace=False)
        try: c = np.polyfit(t[s], y[s], deg)
        except Exception: continue
        inl = idx[np.abs(np.polyval(c, t[idx]) - y[idx]) <= thr]
        if best is None or len(inl) > len(best): best = inl
    c = np.polyfit(t[best], y[best], deg)
    for _ in range(2):
        inl = idx[np.abs(np.polyval(c, t[idx]) - y[idx]) <= thr]
        c = np.polyfit(t[inl], y[inl], deg)
    m = np.zeros_like(ok); m[inl] = True
    return c, m

result = {}
only = [int(a) for a in sys.argv[1].split(',')] if len(sys.argv) > 1 else range(len(SEGS))
for si in only:
    seg = SEGS[si]; clip = seg[2]
    a_, b_ = src_range(seg)
    nf = nframes(CLIPS[clip])
    k0 = max(0, int(np.floor(a_ * FPS)) - 1); k1 = min(nf - 1, int(np.ceil(b_ * FPS)) + 1)
    fr = read_frames(CLIPS[clip], k0, k1)
    n = len(fr)
    tA, tB, bA, bB = (np.full(n, np.nan) for _ in range(4))
    for i in range(n):
        L = luma(fr[i])
        t = fit(edge_pts(L, (0.10, 140), +1, 140, 25, top_chk), None, 1)
        b = fit(edge_pts(L, (0.0, 730), -1, 150, 18, bot_chk), None, 1)
        if t and abs(t[0]) < 0.2 and t[2] >= 14:
            tA[i], tB[i] = t[0] * XA + t[1], t[0] * XB + t[1]
        if b and abs(b[0]) < 0.12 and b[2] >= 14:
            bA[i], bB[i] = b[0] * XA + b[1], b[0] * XB + b[1]
    tt = np.arange(n) / n
    deg = 3 if n > 40 else 2
    fits = {}
    for name, arr in (('tA', tA), ('tB', tB), ('bA', bA), ('bB', bB)):
        c, m = poly_ransac(tt, arr, ~np.isnan(arr), deg)
        fits[name] = (c, m)
    # require top and bottom fits; derive missing one from the other
    def ev(name): return None if fits[name][0] is None else np.polyval(fits[name][0], tt)
    TA, TB, BA, BB = ev('tA'), ev('tB'), ev('bA'), ev('bB')
    good_t = fits['tA'][1] & fits['tB'][1] if TA is not None and TB is not None else np.zeros(n, bool)
    good_b = fits['bA'][1] & fits['bB'][1] if BA is not None and BB is not None else np.zeros(n, bool)
    if good_t.sum() < max(6, 0.25 * n) and good_b.sum() >= 6:
        both = good_b & ~np.isnan(tA) & ~np.isnan(tB) & (np.abs(tA - (BA if BA is not None else 0)) > 0)
        # use raw top detections that agree with a constant offset to the bottom
        dA = np.nanmedian((BA - tA)[~np.isnan(tA)]); dB = np.nanmedian((BB - tB)[~np.isnan(tB)])
        TA, TB = BA - dA, BB - dB
        note = f'top from bottom (dA {dA:.0f}, dB {dB:.0f})'
    elif good_b.sum() < max(6, 0.25 * n) and good_t.sum() >= 6:
        dA = np.nanmedian((bA - TA)); dB = np.nanmedian((bB - TB))
        BA, BB = TA + dA, TB + dB
        note = 'bottom from top'
    else:
        note = ''
    at = (TB - TA) / (XB - XA); bt = TA - at * XA
    ab = (BB - BA) / (XB - XA); bb = BA - ab * XA
    res = dict(clip=clip, k0=k0, k1=k1, at=at.tolist(), bt=bt.tolist(), ab=ab.tolist(), bb=bb.tolist(),
               good_t=int(good_t.sum()), good_b=int(good_b.sum()), n=n, note=note,
               raw=dict(tA=np.nan_to_num(tA, nan=-1).tolist(), tB=np.nan_to_num(tB, nan=-1).tolist(),
                        bA=np.nan_to_num(bA, nan=-1).tolist(), bB=np.nan_to_num(bB, nan=-1).tolist()))
    result[si] = res
    H = (ab * 360 + bb) - (at * 360 + bt)
    print(f'#{si:2d} c{clip} k{k0}-{k1} n{n} top inl {good_t.sum():3d} raw {np.sum(~np.isnan(tA)):3d} | bot inl {good_b.sum():3d} raw {np.sum(~np.isnan(bA)):3d} | '
          f'topY@360 {(at*360+bt).min():.0f}..{(at*360+bt).max():.0f} H {H.min():.0f}..{H.max():.0f} {note} | {seg[6]}')
json.dump({str(k): v for k, v in result.items()}, open('data/track2.json', 'w'))
