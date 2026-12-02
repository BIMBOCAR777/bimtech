"""Musique (afro-house synthétisée, sans droits) + bruitages + mixage avec la voix off.
Usage : python3 build_audio.py <dossier video>   (lit timings.json, cues.json, ../work/voice.wav)"""
import json, sys, numpy as np, soundfile as sf
from scipy import signal

D = sys.argv[1]
SR = 48000
T = json.load(open(f"{D}/timings.json"))
CUES = json.load(open(f"{D}/cues.json"))
DUR = T["duration"]
N = int(DUR * SR) + SR
rng = np.random.default_rng(7)

def tt(n): return np.arange(n) / SR
def noise(n): return rng.standard_normal(n).astype(np.float64)
def sos(kind, f, order=2):
    return signal.butter(order, f, btype=kind, fs=SR, output="sos")
def filt(x, kind, f, order=2): return signal.sosfilt(sos(kind, f, order), x)
def add(buf, x, t, g=1.0):
    i = int(round(t * SR))
    if i >= len(buf) or i + len(x) <= 0: return
    if i < 0: x = x[-i:]; i = 0
    j = min(len(buf), i + len(x)); buf[i:j] += g * x[: j - i]
def fade(x, a=0.003, r=0.01):
    a, r = int(a * SR), int(r * SR); x = x.copy()
    if a: x[:a] *= np.linspace(0, 1, a)
    if r: x[-r:] *= np.linspace(1, 0, r)
    return x
def hz(note):  # 'A4' -> Hz
    names = {"C": -9, "C#": -8, "D": -7, "D#": -6, "E": -5, "F": -4, "F#": -3, "G": -2, "G#": -1, "A": 0, "A#": 1, "B": 2}
    n, o = note[:-1], int(note[-1]); return 440.0 * 2 ** ((names[n] + 12 * (o - 4)) / 12)

# ---------------- instruments ----------------
def kick(g=1.0):
    n = int(0.5 * SR); t = tt(n)
    f = 46 + 120 * np.exp(-t / 0.032)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.17)
    c = filt(noise(n), "highpass", 2000) * np.exp(-t / 0.003) * 0.35
    return fade(np.tanh(1.8 * (s + c)) * g)
def clap():
    n = int(0.35 * SR); t = tt(n); x = filt(noise(n), "bandpass", [900, 4200])
    e = np.zeros(n)
    for d in (0, 0.009, 0.019): e += np.where(t >= d, np.exp(-(t - d) / 0.006), 0)
    e += np.where(t >= 0.025, np.exp(-(t - 0.025) / 0.11) * 0.55, 0)
    return fade(x * e * 0.9)
def hat(dec=0.035, g=1.0):
    n = int((dec * 6 + 0.02) * SR); t = tt(n)
    return fade(filt(noise(n), "highpass", 7500, 4) * np.exp(-t / dec) * g)
def shaker(g=1.0):
    n = int(0.09 * SR); t = tt(n); e = np.minimum(t / 0.006, 1) * np.exp(-t / 0.03)
    return fade(filt(noise(n), "bandpass", [5000, 11000]) * e * g)
def conga(f, g=1.0):
    n = int(0.3 * SR); t = tt(n); ff = f * (1 + 0.25 * np.exp(-t / 0.01))
    s = np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t / 0.09)
    s += filt(noise(n), "bandpass", [f * 2, f * 6]) * np.exp(-t / 0.008) * 0.3
    return fade(s * g)
def bass(f, dur, g=1.0):
    n = int((dur + 0.05) * SR); t = tt(n)
    s = 0.7 * np.sin(2 * np.pi * f * t) + 0.45 * signal.sawtooth(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f / 2 * t)
    s = filt(s, "lowpass", 1100)
    e = np.minimum(t / 0.004, 1) * (0.45 + 0.55 * np.exp(-t / 0.09)) * np.where(t < dur, 1, np.exp(-(t - dur) / 0.015))
    return fade(np.tanh(1.6 * s * e) * g)
def stab(notes, dur=0.2, g=1.0, cutoff=2600):
    n = int((dur + 0.25) * SR); t = tt(n); s = np.zeros(n)
    for nt in notes:
        f = hz(nt)
        for det in (-0.004, 0.0, 0.0045): s += signal.sawtooth(2 * np.pi * f * (1 + det) * t)
    s = filt(s / (3 * len(notes)), "lowpass", cutoff)
    e = np.minimum(t / 0.003, 1) * np.exp(-t / dur * 1.5)
    return fade(s * e * g)
def pad(notes, dur, g=1.0):
    n = int(dur * SR); t = tt(n); s = np.zeros(n)
    for nt in notes:
        f = hz(nt)
        for det in (-0.006, 0.0, 0.006): s += signal.sawtooth(2 * np.pi * f * (1 + det) * t + rng.uniform(0, 6))
    s = filt(s / (3 * len(notes)), "lowpass", 1400)
    e = np.minimum(t / 0.25, 1) * np.minimum((dur - t) / 0.3, 1).clip(0, 1)
    return s * e * g
def marimba(f, g=1.0):
    n = int(0.6 * SR); t = tt(n)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.28) + 0.35 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / 0.04) + 0.12 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t / 0.012)
    return fade(s * np.minimum(t / 0.002, 1) * g)

# ---------------- SFX ----------------
def sweep_noise(dur, f0, f1, peak=0.6, bands=10, q=0.9):
    n = int(dur * SR); t = tt(n); x = noise(n); out = np.zeros(n)
    fs = np.geomspace(f0, f1, bands)
    centers = np.linspace(0, 1, bands)
    pos = t / dur
    for fc, c in zip(fs, centers):
        lo, hi = fc / (1 + q), min(fc * (1 + q), SR / 2 - 100)
        b = filt(x, "bandpass", [lo, hi])
        w = np.exp(-((pos - c) ** 2) / (2 * (0.9 / bands) ** 2))
        out += b * w
    env = np.where(pos < peak, (pos / peak) ** 2, ((1 - pos) / (1 - peak)) ** 1.5)
    return fade(out * env, 0.005, 0.03)
def sfx_whoosh(): return sweep_noise(0.5, 250, 4500, 0.55) * 0.9
def sfx_swish(): return sweep_noise(0.26, 900, 7000, 0.5) * 0.7
def sfx_pop():
    n = int(0.12 * SR); t = tt(n); f = 300 + 700 * np.exp(-t / 0.012)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035) * 0.8)
def sfx_blip():
    n = int(0.1 * SR); t = tt(n)
    return fade(np.sin(2 * np.pi * 1320 * t) * np.exp(-t / 0.025) * 0.5 + np.sin(2 * np.pi * 2640 * t) * np.exp(-t / 0.01) * 0.15)
def sfx_tap():
    n = int(0.06 * SR); t = tt(n); f = 700 + 900 * np.exp(-t / 0.006)
    return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.012) * 0.7 + filt(noise(n), "highpass", 3000) * np.exp(-t / 0.002) * 0.3)
def sfx_click():
    n = int(0.04 * SR); t = tt(n)
    return fade(filt(noise(n), "bandpass", [1500, 6000]) * np.exp(-t / 0.003) * 0.8 + np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.008) * 0.3)
def sfx_hit():
    n = int(0.6 * SR); t = tt(n); f = 50 + 140 * np.exp(-t / 0.025)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2)
    s += filt(noise(n), "bandpass", [600, 5000]) * np.exp(-t / 0.05) * 0.5
    return fade(np.tanh(2 * s) * 0.8)
def sfx_thud():
    n = int(0.45 * SR); t = tt(n); f = 45 + 90 * np.exp(-t / 0.03)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.15) + filt(noise(n), "lowpass", 1500) * np.exp(-t / 0.02) * 0.4
    return fade(np.tanh(1.6 * s) * 0.75)
def sfx_impact():
    n = int(1.8 * SR); t = tt(n); f = 30 + 90 * np.exp(-t / 0.06)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.55)
    s += filt(noise(n), "lowpass", 2500) * np.exp(-t / 0.25) * 0.6
    s += filt(noise(n), "highpass", 4000) * np.exp(-t / 0.5) * 0.12
    return fade(np.tanh(2.2 * s) * 0.95, 0.001, 0.2)
def sfx_boom():
    n = int(1.6 * SR); t = tt(n); f = 32 + 80 * np.exp(-t / 0.07)
    return fade(np.tanh(2.0 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5)) * 0.95, 0.001, 0.2)
def sfx_drop():
    x = sfx_impact()
    n = int(2.2 * SR); t = tt(n)
    crash = filt(noise(n), "highpass", 5000) * np.exp(-t / 0.7) * 0.35
    out = np.zeros(max(len(x), n)); out[: len(x)] += x; out[:n] += crash
    return fade(out, 0.001, 0.3)
def sfx_riser(dur=0.62):
    n = int(dur * SR); t = tt(n); pos = t / dur
    s = filt(noise(n), "highpass", 2500) * pos ** 3 * 0.8
    f = 200 + 1400 * pos ** 2
    s += np.sin(2 * np.pi * np.cumsum(f) / SR) * pos ** 2 * 0.25
    return fade(s, 0.01, 0.004)
def sfx_sparkle():
    n = int(0.7 * SR); out = np.zeros(n)
    for k in range(7):
        f = rng.uniform(2500, 6000); d = 0.06 * k + rng.uniform(0, 0.03); m = int(0.25 * SR); t = tt(m)
        add(out, np.sin(2 * np.pi * f * t) * np.exp(-t / 0.05) * 0.18, d)
    return fade(out)
def sfx_beep():
    out = np.zeros(int(0.3 * SR))
    for d, f in ((0, 1760), (0.11, 2350)):
        m = int(0.08 * SR); t = tt(m); add(out, fade(np.sign(np.sin(2 * np.pi * f * t)) * 0.18 + np.sin(2 * np.pi * f * t) * 0.3, 0.002, 0.01), d)
    return out
def bell(f, dec=0.9, g=1.0, partials=((1, 1), (2.0, 0.4), (3.01, 0.25), (4.2, 0.12))):
    n = int(dec * 4 * SR); t = tt(n); s = np.zeros(n)
    for r, a in partials: s += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (dec / (r ** 0.6)))
    return fade(s * np.minimum(t / 0.002, 1) * g, 0.001, 0.05)
def sfx_success():
    out = np.zeros(int(1.2 * SR))
    add(out, bell(hz("E6"), 0.5, 0.35), 0); add(out, bell(hz("B6"), 0.7, 0.35), 0.1)
    return out
def sfx_notif():
    out = np.zeros(int(1.0 * SR))
    for k, nt in enumerate(("E5", "G#5", "B5")): add(out, marimba(hz(nt), 0.55), k * 0.07)
    return out
def sfx_ding():
    desk = ((1, 1), (2.32, 0.5), (4.25, 0.25), (6.63, 0.1))
    out = np.zeros(int(2.4 * SR))
    add(out, bell(2093, 0.9, 0.55, desk), 0); add(out, bell(2093, 0.8, 0.35, desk), 0.22)
    return out
def sfx_paper():
    n = int(0.45 * SR); out = np.zeros(n)
    for k in range(26):
        d = rng.uniform(0, 0.38); m = int(rng.uniform(0.004, 0.02) * SR); t = tt(m)
        add(out, filt(noise(m), "bandpass", [1500, 9000]) * np.exp(-t / 0.004) * rng.uniform(0.2, 0.6), d)
    return out
def sfx_counter(dur=1.15):
    out = np.zeros(int((dur + 1.2) * SR)); t = 0.0; k = 0
    while t < dur:
        m = int(0.03 * SR); tm = tt(m); f = 1400 + 900 * (t / dur)
        add(out, np.sin(2 * np.pi * f * tm) * np.exp(-tm / 0.008) * 0.35, t); k += 1
        t += 0.045 + 0.035 * (t / dur)
    add(out, bell(hz("E6"), 0.6, 0.35), dur); add(out, bell(hz("G#6"), 0.6, 0.3), dur + 0.06)
    add(out, filt(noise(int(0.25 * SR)), "highpass", 4000) * np.exp(-tt(int(0.25 * SR)) / 0.06) * 0.25, dur)
    return out
def sfx_glitch():
    n = int(0.5 * SR); t = tt(n); out = np.zeros(n); pos = 0
    while pos < n:
        m = int(rng.uniform(0.015, 0.06) * SR); f = rng.choice([180, 330, 620, 1240, 2480]) * rng.uniform(0.9, 1.1)
        seg = np.sign(np.sin(2 * np.pi * f * tt(m))) * 0.25 if rng.random() < 0.6 else noise(m) * 0.25
        seg = np.round(seg * 6) / 6
        if rng.random() < 0.8: add(out, fade(seg, 0.001, 0.002), pos / SR)
        pos += m
    return fade(out * np.exp(-t / 0.4), 0.001, 0.05)
def sfx_clock(dur=1.35):
    out = np.zeros(int((dur + 0.2) * SR)); t = 0.0; k = 0
    while t < dur:
        m = int(0.03 * SR); tm = tt(m); f = 2400 if k % 2 == 0 else 1900
        add(out, filt(noise(m), "bandpass", [f * 0.8, f * 1.2]) * np.exp(-tm / 0.004) * 0.9, t); k += 1
        t += 0.25 - 0.12 * (t / dur)
    return out

SFX = {"whoosh": sfx_whoosh, "swish": sfx_swish, "pop": sfx_pop, "blip": sfx_blip, "tap": sfx_tap, "click": sfx_click, "hit": sfx_hit,
       "thud": sfx_thud, "impact": sfx_impact, "drop": sfx_drop, "riser": sfx_riser, "sparkle": sfx_sparkle, "beep": sfx_beep,
       "success": sfx_success, "drop_sub": sfx_boom, "notif": sfx_notif, "ding": sfx_ding, "paper": sfx_paper, "counter": sfx_counter, "glitch": sfx_glitch, "clock": sfx_clock}

# ---------------- arrangement ----------------
C = {}
for c in CUES:
    if c["type"].startswith("music_"): C[c["type"]] = c["t"]
t_stop, t_drop, t_fd, t_fu, t_end = C["music_stop"], C["music_drop"], C["music_filter_down"], C["music_filter_up"], C["music_end"]
BPM = 122.0; beat = 60 / BPM; step = beat / 4; bar = beat * 4
music = np.zeros(N)

# intro tension (avant le STOP)
intro = np.zeros(N)
grid0 = t_drop - np.ceil(t_drop / bar) * bar  # grille alignée sur le drop
k = 0
while grid0 + k * step < t_stop:
    t = grid0 + k * step
    if t >= 0:
        s16 = k % 16
        prog = t / t_stop
        if s16 % 2 == 0: add(intro, hat(0.02, 0.12 + 0.12 * prog), t)
        if t > 2.0 and s16 in (0, 3) and s16 % 1 == 0 and (k // 16) % 1 == 0:
            add(intro, kick(0.32 + 0.22 * prog), t)
        if t > 3.0 and s16 in (8, 11): add(intro, kick(0.25 + 0.18 * prog), t)
    k += 1
drone = pad(["A2", "E3", "A3"], t_stop + 0.2, 0.24) + pad(["C4"], t_stop + 0.2, 0.08)
add(intro, drone, 0)
add(intro, sfx_riser(t_stop - 3.3) * 0.18, 3.3)
ci = int(t_stop * SR); intro[ci:] = 0; intro[ci - 96: ci] *= np.linspace(1, 0, 96)
music += intro

# groove après le drop
prog_chords = [["A3", "C4", "E4"], ["F3", "A3", "C4"], ["C4", "E4", "G4"], ["G3", "B3", "D4"]]
roots = ["A2", "F2", "C3", "G2"]
lead = [[(0, "E5"), (3, "D5"), (6, "C5"), (8, "A4"), (10, "C5"), (12, "D5"), (14, "E5")], [(0, "G5"), (3, "E5"), (6, "D5"), (8, "C5"), (11, "A4"), (14, "C5")]]
groove_end = t_end
k = 0
while t_drop + k * step < groove_end:
    t = t_drop + k * step; s16 = k % 16; b = (k // 16); ci_ = b % 4
    energy = 1.0
    if s16 in (0, 4, 8, 12): add(music, kick(0.95), t)
    if s16 in (4, 12): add(music, clap(), t, 0.55)
    if s16 in (2, 6, 10, 14): add(music, hat(0.03, 0.42), t)
    if s16 == 14 and b % 2 == 1: add(music, hat(0.16, 0.22), t)
    add(music, shaker([0.5, 0.18, 0.32, 0.18][s16 % 4]), t, 0.5)
    if s16 in (3, 7, 10, 11, 15): add(music, conga(220 if s16 in (3, 10) else 330, 0.35), t)
    bp = {0: 2, 3: 1, 6: 2, 10: 1, 11: 1, 14: 2}
    if s16 in bp:
        f = hz(roots[ci_]) * (2 if s16 == 11 else 1)
        add(music, bass(f, bp[s16] * step * 0.9, 0.42), t)
    if s16 in (2, 6, 10, 14): add(music, stab(prog_chords[ci_], 0.16, 0.38), t)
    if b >= 2:
        for st, nt in lead[b % 2]:
            if st == s16: add(music, marimba(hz(nt), 0.22), t)
    k += 1
# accord final
fin = stab(["A3", "C4", "E4", "A4"], 0.9, 0.6, 3200) + 0
add(music, fin, t_end); add(music, kick(1.0), t_end); add(music, sfx_drop() * 0.6, t_end)
add(music, pad(["A3", "C4", "E4"], DUR - t_end + 0.5, 0.25), t_end)
fo = int((DUR - 1.2) * SR); music[fo:] *= np.linspace(1, 0, len(music) - fo) ** 1.5

# filtre « coupure réseau »
a, b_ = int(t_fd * SR), int(t_fu * SR)
lp = filt(music, "lowpass", 380, 4) * 0.8
x = np.zeros(N); x[a:b_] = 1
w = int(0.04 * SR); x = np.convolve(x, np.ones(w) / w, "same")
music = music * (1 - x) + lp * x

# ---------------- SFX bus ----------------
sfx = np.zeros(N)
for c in CUES:
    if c["type"] in SFX: add(sfx, SFX[c["type"]](), c["t"], c["gain"])

# ---------------- mix ----------------
voice, vsr = sf.read(f"{D}/../work/voice.wav")
if voice.ndim > 1: voice = voice.mean(1)
v = np.zeros(N); v[: min(N, len(voice))] = voice[:N]
# ducking de la musique sous la voix
env = np.sqrt(np.convolve(v ** 2, np.ones(int(0.03 * SR)) / int(0.03 * SR), "same"))
act = (env > 0.02).astype(float)
att, rel = np.exp(-1 / (0.012 * SR)), np.exp(-1 / (0.28 * SR))
g = np.zeros(N); cur = 0.0
for i in range(N):  # suiveur d'enveloppe
    tgt = act[i]; c = att if tgt > cur else rel; cur = tgt + (cur - tgt) * c; g[i] = cur
duck = 10 ** (-6.5 * g / 20)
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
music_n = music / (np.sqrt(np.mean(music[int(t_drop*SR):int(t_end*SR)] ** 2)) + 1e-9)
voice_rms = np.sqrt(np.mean(v[act > 0] ** 2))
lo = filt(music_n, "lowpass", 700, 4); hi = filt(music_n, "highpass", 4500, 4); mid = music_n - lo - hi
music_n = lo + hi + mid * 10 ** (-6 * g / 20)  # creux dans les médiums quand la voix parle
music_mix = music_n * voice_rms * 10 ** (-5 / 20) * duck
sfx_mix = sfx * voice_rms / (np.max(np.abs(sfx)) + 1e-9) * 2.2
sfx_mix = sfx_mix * 10 ** (-4.5 * g / 20)
mix = 1.12 * v + music_mix + sfx_mix
mix = np.tanh(mix / 0.95) * 0.95
sf.write(f"{D}/stems_music.wav", music_mix.astype(np.float32), SR)
sf.write(f"{D}/stems_sfx.wav", sfx_mix.astype(np.float32), SR)
sf.write(f"{D}/audio_premix.wav", mix.astype(np.float32), SR)
print("rms voice", rms_db(v[act > 0]), "music", rms_db(music_mix[int(t_drop*SR):int(t_end*SR)]), "sfx peak", 20*np.log10(np.max(np.abs(sfx_mix))))
