# Assemble data/track_final.json from the per-method tracking results.
# Shots 7 and 13 use the local LOESS tracker (track4), all others the RANSAC cubic tracker (track3).
# Hr (rectified page height) = median distance between the bottom and top lines at x = 360.
import json, sys, numpy as np
T3 = json.load(open('data/track3.json')); T4 = json.load(open('data/track4.json'))
USE_T4 = {'7', '13'}
only = sys.argv[1].split(',') if len(sys.argv) > 1 else sorted(T3, key=int)
try: F = json.load(open('data/track_final.json'))
except Exception: F = {}
for k in only:
    e = dict((T4 if k in USE_T4 else T3)[k])
    at, bt, ab, bb = (np.array(e[x]) for x in ('at', 'bt', 'ab', 'bb'))
    e['Hr'] = int(round(float(np.median((ab * 360 + bb) - (at * 360 + bt)))))
    F[k] = e
    print(f'shot {k}: k{e["k0"]}-{e["k0"] + e["n"] - 1} Hr {e["Hr"]} ({"track4" if k in USE_T4 else "track3"})')
json.dump(F, open('data/track_final.json', 'w'))
