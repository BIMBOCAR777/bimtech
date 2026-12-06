#!/usr/bin/env python3
"""Bande-son d'un motion design BIMDIGITAL : musique + effets sonores.

    python3 montage/motion/son.py projet.json sortie.wav

Le projet donne, sous "motion.son" :
  - "musique": {"fichier", "morceaux": [[debut, fin], ...] (s), "fondu"}
    Les morceaux sont mis bout à bout avec un fondu à puissance constante.
  - "effets": [{"type": "whoosh"|"pop"|"ding"|"montee"|"envol", "t": s, "gain_db": dB}, ...]
    Les effets sont synthétisés ici (pas de banque de sons externe).
"""
import json
import math
import os
import subprocess
import sys
import wave

import numpy as np

SR = 48000
RNG = np.random.default_rng(7)


def lire_musique(fichier, debut, fin):
    brut = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", f"{debut}", "-t", f"{fin - debut}", "-i", fichier,
         "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
        check=True, capture_output=True).stdout
    return np.frombuffer(brut, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def assembler(morceaux, fondu):
    n_f = int(fondu * SR)
    sortie = morceaux[0]
    for m in morceaux[1:]:
        if n_f <= 0:
            sortie = np.concatenate([sortie, m])
            continue
        x = np.linspace(0, 1, n_f)[:, None]
        mix = sortie[-n_f:] * np.cos(x * math.pi / 2) + m[:n_f] * np.sin(x * math.pi / 2)
        sortie = np.concatenate([sortie[:-n_f], mix, m[n_f:]])
    return sortie


def passe_bande(x, fc, q):
    """Filtre passe-bande résonant (biquad) dont la fréquence varie dans le temps."""
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    bloc = 32
    for i0 in range(0, len(x), bloc):
        f = float(np.clip(fc[i0], 40, SR * 0.45))
        w0 = 2 * math.pi * f / SR
        alpha = math.sin(w0) / (2 * q)
        a0 = 1 + alpha
        b0, b2 = alpha / a0, -alpha / a0
        a1, a2 = -2 * math.cos(w0) / a0, (1 - alpha) / a0
        for i in range(i0, min(i0 + bloc, len(x))):
            xi = x[i]
            yi = b0 * xi + b2 * x2 - a1 * y1 - a2 * y2
            x2, x1, y2, y1 = x1, xi, y1, yi
            y[i] = yi
    return y


def stereo(mono, pan_de=0.0, pan_a=0.0):
    p = np.linspace(pan_de, pan_a, len(mono))  # -1 gauche … +1 droite
    g = (p + 1) * math.pi / 4
    return np.stack([mono * np.cos(g), mono * np.sin(g)], axis=1)


def whoosh(duree=0.55, montant=False):
    n = int(duree * SR)
    t = np.linspace(0, 1, n)
    bruit = RNG.standard_normal(n)
    if montant:
        fc = 300 * (12 ** t)
    else:
        fc = 500 + 2600 * np.sin(math.pi * np.clip(t * 1.1, 0, 1)) ** 2
    s = passe_bande(bruit, fc, 1.4) + 0.35 * passe_bande(bruit, fc * 2.2, 2.0)
    pic = 0.72
    env = np.where(t < pic, (t / pic) ** 2.2, np.exp(-(t - pic) / 0.07))
    s = s * env
    s /= np.max(np.abs(s)) + 1e-9
    return stereo(s, 0.7, -0.7)  # de droite à gauche, comme le glissé à l'image


def pop():
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    f = 320 + 700 * np.exp(-t / 0.018)
    phase = 2 * math.pi * np.cumsum(f) / SR
    s = np.sin(phase) * np.exp(-t / 0.045) * (1 - np.exp(-t / 0.0015))
    clic = RNG.standard_normal(n) * np.exp(-t / 0.002) * 0.25
    s = s + clic
    return stereo(s / (np.max(np.abs(s)) + 1e-9))


def ding():
    n = int(1.1 * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for retard, f in ((0.0, 1568.0), (0.11, 2093.0)):
        tt = np.clip(t - retard, 0, None)
        on = (t >= retard).astype(float)
        e = np.exp(-tt / 0.32) * (1 - np.exp(-tt / 0.002)) * on
        s += e * (np.sin(2 * math.pi * f * tt) + 0.25 * np.sin(2 * math.pi * 2 * f * tt) + 0.1 * np.sin(2 * math.pi * 3.01 * f * tt))
    return stereo(s / (np.max(np.abs(s)) + 1e-9))


def montee(duree=1.5):
    n = int(duree * SR)
    t = np.linspace(0, 1, n)
    bruit = RNG.standard_normal(n)
    s = passe_bande(bruit, 250 * (24 ** t), 2.2)
    s *= t ** 2.5
    s /= np.max(np.abs(s)) + 1e-9
    return stereo(s, -0.3, 0.3)


EFFETS = {
    # nom : (fabrique, décalage : l'instant "t" tombe sur le point fort de l'effet)
    "whoosh": (lambda: whoosh(), 0.55 * 0.72),
    "envol": (lambda: whoosh(0.8, montant=True), 0.8 * 0.72),
    "pop": (pop, 0.004),
    "ding": (ding, 0.0),
    "montee": (lambda: montee(), 1.5),
}


def main():
    projet = json.load(open(sys.argv[1], encoding="utf-8"))
    sortie = sys.argv[2]
    dossier = os.path.dirname(os.path.abspath(sys.argv[1]))
    son = projet["motion"]["son"]
    mus = son["musique"]
    fichier = os.path.normpath(os.path.join(dossier, mus["fichier"]))
    pistes = [lire_musique(fichier, a, b) for a, b in mus["morceaux"]]
    mix = assembler(pistes, mus.get("fondu", 0.03)) * 10 ** (mus.get("gain_db", 0) / 20)
    n_total = int(projet["motion"]["duree"] * SR)
    if len(mix) < n_total:
        mix = np.concatenate([mix, np.zeros((n_total - len(mix), 2))])
    mix = mix[:n_total]

    cache = {}
    for e in son.get("effets", []):
        fab, decal = EFFETS[e["type"]]
        if e["type"] not in cache:
            cache[e["type"]] = fab()
        s = cache[e["type"]] * 10 ** (e.get("gain_db", -14) / 20)
        i0 = int((e["t"] - decal) * SR)
        if i0 < 0:
            s, i0 = s[-i0:], 0
        i1 = min(n_total, i0 + len(s))
        mix[i0:i1] += s[: i1 - i0]

    crete = np.max(np.abs(mix))
    if crete > 0.98:
        mix *= 0.98 / crete
    pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
    with wave.open(sortie, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"Bande-son : {n_total / SR:.2f} s, {len(son.get('effets', []))} effets → {sortie}")


if __name__ == "__main__":
    main()
