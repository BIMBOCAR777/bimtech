import json, sys, numpy as np, soundfile as sf
S = sys.argv[1]; SR = 48000
from scipy.signal import resample_poly
lines = json.load(open(f"{S}/video/script.json"))
def trim(a, sr, thr=0.012):
    env = np.convolve(np.abs(a), np.ones(int(sr*0.01))/int(sr*0.01), "same")
    idx = np.where(env > thr)[0]
    s = max(0, idx[0] - int(0.02*sr)); e = min(len(a), idx[-1] + int(0.06*sr))
    return a[s:e]
def gaps(a, sr, thr=0.012, min_gap=0.12):
    env = np.convolve(np.abs(a), np.ones(int(sr*0.01))/int(sr*0.01), "same") > thr
    out = []; i = 0; n = len(env)
    while i < n:
        if not env[i]:
            j = i
            while j < n and not env[j]: j += 1
            if (j - i)/sr >= min_gap and i > 0 and j < n: out.append(((i)/sr, (j)/sr))
            i = j
        else: i += 1
    return out
t = 0.45; segs = []; timings = []
for l in lines:
    a, sr = sf.read(f"{S}/work/tts_kokoro/{l['id']}.wav", dtype="float32")
    a = resample_poly(a, SR, sr).astype("float32")
    a = trim(a, SR)
    # tiny fades
    f = int(0.008*SR); a[:f] *= np.linspace(0,1,f); a[-f:] *= np.linspace(1,0,f)
    d = len(a)/SR
    timings.append({"id": l["id"], "scene": l["scene"], "text": l["text"], "start": round(t,3), "end": round(t+d,3), "gaps": [(round(t+g0,3), round(t+g1,3)) for g0,g1 in gaps(a, SR)]})
    segs.append((t, a)); t += d + l["pause"]
total = t + 2.6
buf = np.zeros(int(total*SR), dtype="float32")
for st, a in segs:
    i = int(st*SR); buf[i:i+len(a)] += a
sf.write(f"{S}/work/voice_raw.wav", buf, SR)
# scenes
scenes = {}
for tm in timings:
    sc = tm["scene"]; scenes.setdefault(sc, {"first": tm["start"], "last": tm["end"]}); scenes[sc]["last"] = tm["end"]
sc_list = []
keys = sorted(scenes)
for i,k in enumerate(keys):
    start = 0.0 if i == 0 else round(scenes[k]["first"] - 0.28, 3)
    sc_list.append({"scene": k, "start": start})
for i in range(len(sc_list)):
    sc_list[i]["end"] = sc_list[i+1]["start"] if i+1 < len(sc_list) else round(total,3)
json.dump({"duration": round(total,3), "lines": timings, "scenes": sc_list}, open(f"{S}/video/timings.json","w"), indent=1, ensure_ascii=False)
print("total", round(total,2))
for s in sc_list: print(s)
for tm in timings: print(tm["id"], tm["start"], tm["end"], tm["gaps"])

# ---- word timings for captions ----
import re
V = re.compile(r"[aeiouyàâäéèêëîïôöùûüœ]+", re.I)
def weight(w):
    return max(1, len(V.findall(w))) + 0.35
data = json.load(open(f"{S}/video/timings.json"))
script = {l["id"]: l for l in json.load(open(f"{S}/video/script.json"))}
for tm in data["lines"]:
    raw = script[tm["id"]]["tts"]
    toks = raw.split()
    words = []  # [text, punct_after]
    for tk in toks:
        if re.fullmatch(r"[!?:;.,…]+", tk) and words: words[-1][1] += " " + tk
        else:
            m = re.match(r"^(.*?)([!?:;.,…]*)$", tk); words.append([m.group(1), m.group(2)])
    # merge tts spellings back to brand spellings
    merged = []
    i = 0
    while i < len(words):
        w, p = words[i]
        if w.lower() == "bon" and i+1 < len(words) and words[i+1][0].lower() == "app":
            merged.append(["BonApp", words[i+1][1]]); i += 2; continue
        if w.lower() == "ouatsape": w = "WhatsApp"
        merged.append([w, p]); i += 1
    words = merged
    wts = [weight(w) for w, _ in words]; tot = sum(wts)
    cum = np.cumsum([0] + wts) / tot
    s, e = tm["start"], tm["end"]
    # naive times
    naive = s + cum * (e - s)
    # internal phrase boundaries (punctuation after word i, not last)
    bidx = [i for i, (w, p) in enumerate(words[:-1]) if re.search(r"[,;:!?.…]", p)]
    assign = {}
    for g0, g1 in tm["gaps"]:
        if not bidx: break
        best = min(bidx, key=lambda i: abs(naive[i+1] - g0))
        assign[best] = (g0, g1)
    # build phrases
    cuts = sorted(assign)
    bounds = []; prev = 0; ps = s
    for c in cuts:
        bounds.append((prev, c, ps, assign[c][0])); prev = c + 1; ps = assign[c][1]
    bounds.append((prev, len(words) - 1, ps, e))
    out = []
    for a, b, t0, t1 in bounds:
        ww = wts[a:b+1]; cc = np.cumsum([0] + ww) / sum(ww)
        for k in range(a, b + 1):
            out.append({"w": words[k][0] + words[k][1], "t0": round(t0 + cc[k-a]*(t1-t0), 3), "t1": round(t0 + cc[k-a+1]*(t1-t0), 3)})
    tm["words"] = out
json.dump(data, open(f"{S}/video/timings.json", "w"), indent=1, ensure_ascii=False)
open(f"{S}/video/timings.js", "w").write("window.TIMINGS = " + json.dumps(data, ensure_ascii=False) + ";\n")
