import subprocess, json, numpy as np, sys
import os
os.makedirs('render', exist_ok=True)
SR = 48000; TOTAL = 30.0; N = int(SR * TOTAL)
def load(path, ch):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).astype(np.float64)
db = lambda x: 10 ** (x / 20)

# ---- voice-over: take B, cut into 5 phrases placed on the edit
vo = load('audio/vo_B.mp3', 1)[:, 0]
CHUNKS = [(0.00, 3.61, 0.40), (3.61, 10.12, 4.20), (10.12, 16.00, 11.00), (16.00, 19.23, 17.25), (19.23, 22.05, 20.85)]
vo_t = np.zeros(N)
fade = int(0.008 * SR)
for s, e, T in CHUNKS:
    a = vo[int(s * SR):int(e * SR)].copy()
    a[:fade] *= np.linspace(0, 1, fade); a[-fade:] *= np.linspace(1, 0, fade)
    i0 = int(round(T * SR)); vo_t[i0:i0 + len(a)] += a
# gentle high-pass (2nd order, 80 Hz) on the voice
def hp(x, fc):
    from math import pi, tan, sqrt
    K = tan(pi * fc / SR); q = 1 / sqrt(2); norm = 1 / (1 + K / q + K * K)
    b0, b1, b2 = norm, -2 * norm, norm; a1 = 2 * (K * K - 1) * norm; a2 = (1 - K / q + K * K) * norm
    y = np.zeros_like(x); x1 = x2 = y1 = y2 = 0.0
    for i in range(len(x)):
        v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, x[i], y1, v; y[i] = v
    return y
try:
    from scipy.signal import butter, lfilter
    b, a = butter(2, 80 / (SR / 2), 'high'); vo_t = lfilter(b, a, vo_t)
except Exception:
    vo_t = hp(vo_t, 80)
vo_t *= db(6.0)

# ---- music with ducking under the voice
mus = load('audio/mus_ch2.mp3', 2)[:N]
if len(mus) < N: mus = np.vstack([mus, np.zeros((N - len(mus), 2))])
win = int(0.02 * SR)
env = np.sqrt(np.convolve(vo_t ** 2, np.ones(win) / win, mode='same'))
active = (20 * np.log10(env + 1e-12) > -42).astype(float)
look = int(0.06 * SR)
active = np.concatenate([active[look:], np.zeros(look)])          # start ducking 60 ms early
# hold short gaps (< 250 ms) so the music does not pump between words
hold = int(0.25 * SR); g = active.copy(); last = -10 ** 9
for i in np.flatnonzero(active):
    if 0 < i - last < hold: g[last:i] = 1
    last = i
# attack/release smoothing of the duck amount
att, rel = 1 - np.exp(-1 / (0.05 * SR)), 1 - np.exp(-1 / (0.35 * SR))
d = np.zeros(N); cur = 0.0
for i in range(0, N, 48):                                         # 1 ms steps
    tgt = g[i]; k = att if tgt > cur else rel
    cur += (tgt - cur) * (1 - (1 - k) ** 48); d[i:i + 48] = cur
DUCK = 10.5
mus_gain = db(-4.5) * db(-DUCK * d)
t = np.arange(N) / SR
fo = (t >= 28.7) & (t <= 30.0)
mus_gain[fo] *= 0.5 * (1 + np.cos(np.pi * (t[fo] - 28.7) / 1.3))
mus_out = mus * mus_gain[:, None]

# ---- sound effects (time = moment the peak should land)
sfx = np.zeros((N, 2))
def place(name, peak_at, peak_off, gain_db):
    a = load(f'audio/sfx/{name}.mp3', 2) * db(gain_db)
    i0 = int(round((peak_at - peak_off) * SR))
    j0 = max(0, -i0); i0 = max(0, i0); n = min(len(a) - j0, N - i0)
    if n > 0: sfx[i0:i0 + n] += a[j0:j0 + n]
place('whoosh1', 4.38, 0.396, -9)
place('whoosh3', 11.15, 0.366, -8)
place('tap3', 11.76, 0.213, -2)
place('whoosh4', 12.20, 0.418, -6)
place('whoosh1', 20.83, 0.396, -10)
place('whoosh3', 25.18, 0.366, -9)
place('hit3', 25.18, 0.075, -3)

mix = mus_out + sfx + vo_t[:, None]
import wave
pk = np.abs(mix).max()
print('pre-norm peak %.2f dBFS' % (20 * np.log10(pk)))
mix32 = (mix / max(1.0, pk) * 0.98).astype(np.float32)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                '-c:a', 'pcm_f32le', 'render/mix_raw.wav'], input=mix32.tobytes(), check=True)
np.save('render/duck.npy', d[::480])
