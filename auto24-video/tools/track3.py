import sys, json, numpy as np
sys.path.insert(0, 'tools')
exec(open('tools/track2.py').read().split('result = {}')[0])
MANUAL_D = {}   # seg -> (dA, dB) offsets bottom-top at x=100 / x=620, filled after visual checks
try: MANUAL_D = {int(k): v for k, v in json.load(open('data/manual_d.json')).items()}
except Exception: pass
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
        if t and abs(t[0]) < 0.2 and t[2] >= 10:
            tA[i], tB[i] = t[0] * XA + t[1], t[0] * XB + t[1]
        if b and abs(b[0]) < 0.12 and b[2] >= 12:
            bA[i], bB[i] = b[0] * XA + b[1], b[0] * XB + b[1]
    tt = np.arange(n) / n
    deg = 3 if n > 40 else 2
    cA, mA = poly_ransac(tt, bA, ~np.isnan(bA), deg)
    cB, mB = poly_ransac(tt, bB, ~np.isnan(bB), deg)
    BA, BB = np.polyval(cA, tt), np.polyval(cB, tt)
    dA_all = BA - tA; dB_all = BB - tB
    ok = ~np.isnan(dA_all) & ~np.isnan(dB_all)
    note = ''
    if si in MANUAL_D:
        dA, dB = MANUAL_D[si]; note = 'manual D'
    elif ok.sum() >= 4:
        mdA, mdB = np.median(dA_all[ok]), np.median(dB_all[ok])
        cons = ok & (np.abs(dA_all - mdA) < 10) & (np.abs(dB_all - mdB) < 10)
        dA, dB = float(np.median(dA_all[cons])), float(np.median(dB_all[cons]))
        note = f'D from {cons.sum()} frames (spread A {np.std(dA_all[cons]):.1f} B {np.std(dB_all[cons]):.1f})'
    else:
        dA, dB = 620.0, 560.0; note = 'DEFAULT D - check'
    TA, TB = BA - dA, BB - dB
    at = (TB - TA) / (XB - XA); bt = TA - at * XA
    ab = (BB - BA) / (XB - XA); bb = BA - ab * XA
    result[si] = dict(clip=clip, k0=k0, k1=k1, at=at.tolist(), bt=bt.tolist(), ab=ab.tolist(), bb=bb.tolist(),
                      dA=dA, dB=dB, bot_inl=int((mA & mB).sum()), n=n, note=note)
    print(f'#{si:2d} c{clip} k{k0}-{k1} n{n} bot inl {(mA&mB).sum():3d}/{n} raw {np.sum(~np.isnan(bA)):3d} | topraw {np.sum(~np.isnan(tA)):3d} | '
          f'D {dA:.0f}/{dB:.0f} | botY@360 {(ab*360+bb).min():.0f}..{(ab*360+bb).max():.0f} | {note} | {seg[6]}')
old = {}
try: old = json.load(open('data/track3.json'))
except Exception: pass
old.update({str(k): v for k, v in result.items()})
json.dump(old, open('data/track3.json', 'w'))
