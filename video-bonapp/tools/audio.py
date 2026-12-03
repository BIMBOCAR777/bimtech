#!/usr/bin/env python3
"""BonApp TikTok — tout l'audio d'une vidéo.

  audio.py tts  <script.json> <dossier_build>   voix off ligne par ligne + timing.json
  audio.py mix  <script.json> <dossier_build>   musique + bruitages + voix -> mix.wav
  audio.py ipa  <script.json>                   affiche la prononciation (phonèmes) de chaque ligne

La voix est Piper (hors ligne). La musique et les bruitages sont générés ici
(aucun son sous droits) : on peut donc les utiliser avec un compte Entreprise.
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import wave

import numpy as np

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def config():
    return load_json(os.path.join(ROOT, "config.json"))


# ---------------------------------------------------------------- prononciation
# Ce qu'on écrit à l'écran n'est pas toujours ce qu'il faut envoyer à la voix.
PRON = [
    (r"Écris TIKTOK sur WhatsApp", "Écris : Tik Tok. Sur Wattsap"),
    (r"\bTIKTOK\b", "Tik Tok"),
    (r"\bWhatsApp\b", "Wattsap"),
    (r"\bBonApp\b", "Bon app"),
    (r"\bPOV\b", "P O V"),
    (r"\bQR\b", "Q R"),
    (r"\b3G\b", "trois G"),
    (r"comme d'hab\b", "comme dab"),
    (r"\bFakoye\b", "Fako yé"),
    (r"(\d)\s?F\b", r"\1 francs"),
    (r"\bresto\b", "resto"),
    (r"[«»“”\"]", ""),
    (r"\s*…|\.\.\.", ","),
    (r"\s+", " "),
]


def template_vars(cfg):
    """Valeurs à compléter dans config.json (prix, temps mesuré en 3G...)."""
    return {
        "price": cfg.get("price_after_trial") or "tarif à compléter",
        "test3g": cfg.get("test_3g_seconds") or "temps à compléter",
        **cfg.get("tts_vars", {}),
    }


def tts_text(beat, cfg):
    text = beat.get("tts") or beat.get("vo", "")
    for key, val in template_vars(cfg).items():
        text = text.replace("{" + key + "}", str(val))
    if not beat.get("tts"):
        for pat, rep in PRON:
            text = re.sub(pat, rep, text)
    return text.strip()


# ---------------------------------------------------------------- wav helpers
def read_wav(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def trim(x, thr=0.012, pad=0.02):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x[:1]
    a = max(0, idx[0] - int(pad * SR))
    b = min(len(x), idx[-1] + int(pad * 2 * SR))
    return x[a:b]


# ---------------------------------------------------------------- voix off
def voice_paths(cfg):
    name = cfg.get("voice", "fr_FR-tom-medium")
    d = os.path.join(ROOT, ".cache", "voices", "vits-piper-" + name)
    return os.path.join(d, name + ".onnx")


def synth_lines(texts, cfg, length_scale, outdir):
    from piper import PiperVoice, SynthesisConfig
    voice = PiperVoice.load(voice_paths(cfg))
    files, durs = [], []
    for i, text in enumerate(texts):
        out = os.path.join(outdir, f"vo_{i:02d}.wav")
        if not text:
            files.append(None)
            durs.append(0.0)
            continue
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            raw_path = tmp.name
        with wave.open(raw_path, "wb") as w:
            voice.synthesize_wav(text, w, syn_config=SynthesisConfig(
                speaker_id=cfg.get("voice_speaker"), length_scale=length_scale,
                noise_scale=0.6, noise_w_scale=0.75))
        # voix « radio » : coupe le grave inutile, un peu de présence, compression douce
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-i", raw_path, "-af",
            "highpass=f=75,equalizer=f=220:t=q:w=1.2:g=1.5,equalizer=f=3200:t=q:w=1.4:g=3,"
            "acompressor=threshold=-20dB:ratio=3.5:attack=4:release=70:makeup=4,aresample=44100",
            "-ac", "1", "-ar", str(SR), out], check=True)
        os.unlink(raw_path)
        x = trim(read_wav(out))
        x = x / (np.max(np.abs(x)) + 1e-9) * 0.89
        write_wav(out, x)
        files.append(os.path.basename(out))
        durs.append(len(x) / SR)
    return files, durs


def layout(script, durs):
    """Place chaque ligne dans le temps. Retourne la liste des « beats »."""
    beats, t = [], 0.0
    lead = script.get("lead", 0.15)
    for i, b in enumerate(script["beats"]):
        vo_off = lead if i == 0 else 0.0
        vo = durs[i]
        if vo > 0:
            dur = vo_off + vo + b.get("gap", script.get("gap", 0.26)) + b.get("hold", 0)
        else:
            dur = b.get("dur", 1.0)
        dur = max(dur, b.get("min", 0))
        beats.append({"start": round(t, 3), "dur": round(dur, 3), "vo_off": vo_off, "vo": round(vo, 3)})
        t += dur
    tail = script.get("tail", 0.7)
    beats[-1]["dur"] = round(beats[-1]["dur"] + tail, 3)
    total = beats[-1]["start"] + beats[-1]["dur"]
    return beats, round(total, 3)


def cmd_tts(script_path, build):
    cfg = config()
    script = load_json(script_path)
    os.makedirs(build, exist_ok=True)
    texts = [tts_text(b, cfg) for b in script["beats"]]
    ls = script.get("speed", cfg.get("length_scale", 0.9))
    files, durs = synth_lines(texts, cfg, ls, build)
    beats, total = layout(script, durs)
    target = script.get("target")
    # Trop long par rapport à la durée visée ? On accélère un peu la voix (jamais trop).
    if target and total > target + 2.5 and ls > 0.86:
        ls2 = max(0.86, ls * (target + 1.5) / total)
        files, durs = synth_lines(texts, cfg, ls2, build)
        beats, total = layout(script, durs)
        ls = ls2
    for b, f, txt in zip(beats, files, texts):
        b["file"] = f
        b["tts"] = txt
    timing = {"beats": beats, "total": total, "length_scale": round(ls, 3)}
    with open(os.path.join(build, "timing.json"), "w", encoding="utf-8") as f:
        json.dump(timing, f, ensure_ascii=False, indent=1)
    print(f"{script['id']}: {total:.1f} s (cible {target} s, vitesse {ls:.2f})")


def cmd_ipa(script_path):
    from piper import PiperVoice
    cfg = config()
    script = load_json(script_path)
    voice = PiperVoice.load(voice_paths(cfg))
    for b in script["beats"]:
        t = tts_text(b, cfg)
        if t:
            print(t, "\n   ", " ".join("".join(s) for s in voice.phonemize(t)))


# ---------------------------------------------------------------- synthèse : outils
RNG = np.random.default_rng(2026)


def tt(d):
    return np.arange(int(round(d * SR))) / SR


def noise(d):
    return RNG.uniform(-1, 1, int(round(d * SR)))


def filt(x, lo=None, hi=None, order=2):
    """Filtre passe-haut / passe-bas doux, fait dans le domaine fréquentiel."""
    if len(x) < 4:
        return x
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR) + 1e-6
    h = np.ones_like(f)
    if hi:
        h *= 1 / np.sqrt(1 + (f / hi) ** (2 * order))
    if lo:
        h *= (f / lo) ** order / np.sqrt(1 + (f / lo) ** (2 * order))
    return np.fft.irfft(X * h, n)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) if len(x) else 0
    return x / m * peak if m > 0 else x


def env_ad(n, a=0.005, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def nf(note):
    """'A4' -> fréquence. Accepte les dièses (C#4)."""
    names = {"C": -9, "D": -7, "E": -5, "F": -4, "G": -2, "A": 0, "B": 2}
    m = re.match(r"([A-G])(#?)(-?\d)", note)
    semi = names[m.group(1)] + (1 if m.group(2) else 0) + (int(m.group(3)) - 4) * 12
    return 440 * 2 ** (semi / 12)


def osc_sin(f, d, phase=0):
    return np.sin(2 * np.pi * f * tt(d) + phase)


# ---------------------------------------------------------------- instruments
def kick(d=0.42):
    t = tt(d)
    f = 46 + 120 * np.exp(-t / 0.028)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.17)
    click = filt(noise(d), lo=1800) * np.exp(-t / 0.003) * 0.35
    return np.tanh(1.6 * (s + click)) * 0.95


def clap(d=0.3):
    t = tt(d)
    n = filt(noise(d), lo=900, hi=5200)
    e = np.zeros_like(t)
    for k, off in enumerate([0, 0.011, 0.022]):
        tt_ = np.clip(t - off, 0, None)
        e += (t >= off) * np.exp(-tt_ / (0.007 if k < 2 else 0.09))
    return norm(n * e, 0.8)


def hat(open_=False):
    d = 0.25 if open_ else 0.06
    t = tt(d)
    return norm(filt(noise(d), lo=7500) * np.exp(-t / (0.09 if open_ else 0.018)), 0.5)


def shaker():
    d = 0.09
    t = tt(d)
    e = np.minimum(1, t / 0.012) * np.exp(-t / 0.03)
    return norm(filt(noise(d), lo=4500, hi=13000) * e, 0.45)


def rim(f=1750):
    d = 0.08
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.012) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t / 0.008)
    s += filt(noise(d), lo=2000, hi=6000) * np.exp(-t / 0.004) * 0.4
    return norm(s, 0.55)


def bass(f, d):
    t = tt(d)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    e = np.minimum(1, t / 0.006) * (0.65 + 0.35 * np.exp(-t / 0.08))
    rel = np.clip((d - t) / 0.04, 0, 1)
    return np.tanh(1.7 * s * e * rel) * 0.6


def marimba(f, d=0.6):
    t = tt(d)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.32)
         + 0.35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / 0.05)
         + 0.08 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t / 0.015))
    return s * np.minimum(1, t / 0.002) * 0.6


def pad(freqs, d, bright=1400, attack=0.5):
    t = tt(d)
    s = np.zeros_like(t)
    for f in freqs:
        for det in (-0.12, 0.0, 0.13):
            ff = f * 2 ** (det / 12)
            ph = (ff * t + RNG.uniform()) % 1.0
            s += (2 * ph - 1)
    s = filt(s, lo=90, hi=bright)
    e = np.minimum(1, t / attack) * np.clip((d - t) / 0.4, 0, 1)
    return norm(s * e, 0.3)


def place(buf, x, at, gain=1.0):
    i = int(round(at * SR))
    if i >= len(buf) or i + len(x) <= 0:
        return
    # petit fondu de sortie : un son coupé net fait un « clic »
    f = min(len(x), int(0.015 * SR))
    if f > 1:
        x = x.copy()
        x[-f:] *= np.linspace(1, 0, f)
    if i < 0:
        x = x[-i:]
        i = 0
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * gain


# ---------------------------------------------------------------- musique
PROG = [("A2", ["A3", "C4", "E4"]), ("F2", ["F3", "A3", "C4"]),
        ("C3", ["G3", "C4", "E4"]), ("G2", ["G3", "B3", "D4"])]
RIFF = [  # (pas de 16e, note) sur 2 mesures, gamme pentatonique de la mineur
    [(0, "E5"), (3, "D5"), (6, "C5"), (8, "A4"), (10, "C5"), (12, "D5"), (14, "E5")],
    [(0, "G5"), (3, "E5"), (6, "D5"), (8, "C5"), (11, "D5"), (14, "A4")],
]


def render_mood(mood, d, bpm):
    step = 60 / bpm / 4
    n = int(d * SR) + SR
    L = {k: np.zeros(n) for k in ["kick", "clap", "perc", "hat", "bass", "keys", "pad", "tick"]}
    bars = int(d / (step * 16)) + 2
    K, C, H, S, R = kick(), clap(), hat(), shaker(), rim()
    HO = hat(True)
    for bar in range(bars):
        t0 = bar * 16 * step
        root, chord = PROG[bar % 4]
        swing = lambda s: t0 + s * step + (0.14 * step if s % 2 else 0)
        if mood in ("groove", "drop"):
            for s in (0, 6, 8, 14):
                place(L["kick"], K, swing(s), 1.0)
            for s in (4, 12):
                place(L["clap"], C, swing(s), 0.65)
            for s in (0, 3, 6, 10, 13):
                place(L["perc"], R, swing(s), 0.45 if s else 0.55)
            for s in (2, 10):
                place(L["hat"], HO, swing(s), 0.22)
        if mood in ("groove", "drop", "light"):
            for s in range(16):
                place(L["hat"], S, swing(s), 0.32 if s % 2 == 0 else 0.17)
            rf = nf(root)
            for s, mul, ln in ((0, 1, 2), (3, 1, 2), (6, 1.5, 2), (8, 1, 2), (11, 1, 1), (14, 2, 2)):
                place(L["bass"], bass(rf * mul, ln * step * 0.95), swing(s), 0.9 if mood != "light" else 0.6)
            for s, note in RIFF[bar % 2]:
                place(L["keys"], marimba(nf(note)), swing(s), 0.42)
            place(L["pad"], pad([nf(c) for c in chord], 16 * step + 0.3, attack=0.2), t0, 0.5)
        if mood == "tension":
            for s in range(0, 16, 2):
                place(L["tick"], rim(2600 if s % 4 == 0 else 2000), t0 + s * step, 0.3)
            for s in (0, 2, 8, 10):
                place(L["kick"], filt(kick(), hi=400), t0 + s * step, 0.55 if s in (0, 8) else 0.35)
            for s in range(0, 16, 2):
                place(L["bass"], bass(nf("A1"), step * 1.6), t0 + s * step, 0.55)
            chord_t = ["A2", "E3", "C4"] if bar % 2 == 0 else ["F2", "C3", "A3"]
            place(L["pad"], pad([nf(c) for c in chord_t], 16 * step + 0.4, bright=700, attack=0.8), t0, 0.7)
        if mood == "calm":
            place(L["pad"], pad([nf(c) for c in ["C4", "E4", "G4", "B4"]], 16 * step + 0.6, bright=1100, attack=1.0), t0, 0.6)
            for s, note in ((0, "E5"), (6, "G5"), (10, "B4")):
                place(L["keys"], marimba(nf(note), 0.8), t0 + s * step, 0.22)
            for s in range(0, 16, 4):
                place(L["hat"], S, t0 + s * step, 0.12)
    mixw = {"kick": 0.8, "clap": 0.42, "perc": 0.34, "hat": 0.4, "bass": 0.5, "keys": 0.36, "pad": 0.3, "tick": 0.4}
    out = sum(L[k] * mixw[k] for k in L)
    return out[: int(d * SR)]


def build_music(script, timing):
    total = timing["total"]
    n = int(total * SR) + 1
    out = np.zeros(n)
    sections = script.get("music", "groove")
    if isinstance(sections, str):
        sections = [[0, sections]]
    bpm = script.get("bpm", 104)
    beats = timing["beats"]
    starts = []
    for idx, mood in sections:
        if isinstance(idx, str) and idx.startswith("@"):
            idx = float(idx[1:])
        if isinstance(idx, int):
            t = beats[idx]["start"]
        else:
            t = float(idx)
        starts.append((t, mood))
    xf = 0.08
    for k, (t, mood) in enumerate(starts):
        end = starts[k + 1][0] if k + 1 < len(starts) else total
        if mood == "none" or end <= t:
            continue
        seg = render_mood(mood, end - t + xf + 0.5, bpm)[: int((end - t + xf) * SR)]
        e = np.ones(len(seg))
        fi = int(0.02 * SR)
        e[:fi] = np.linspace(0, 1, fi)
        fo = int(xf * SR)
        if k + 1 < len(starts):
            e[-fo:] = np.linspace(1, 0, fo)
        else:  # fin de vidéo : on laisse la musique jusqu'au bout pour la boucle
            fo2 = int(0.25 * SR)
            e[-fo2:] = np.linspace(1, 0.4, fo2)
        place(out, seg * e, t)
    return out


# ---------------------------------------------------------------- bruitages
def sfx_ding():
    """La signature sonore BonApp : « di-ding » clair de l'écran cuisine."""
    def bell(f, d):
        t = tt(d)
        s = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.55)
             + 0.45 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t / 0.25)
             + 0.25 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t / 0.12)
             + 0.12 * np.sin(2 * np.pi * f * 4.2 * t) * np.exp(-t / 0.05))
        return s * np.minimum(1, t / 0.0015)
    out = np.zeros(int(2.0 * SR))
    place(out, bell(nf("E6"), 1.85), 0.0, 0.7)
    place(out, bell(nf("B6"), 1.85), 0.11, 0.85)
    return norm(out, 0.9)


def sfx_whoosh(d=0.38, up=True):
    t = tt(d)
    n = noise(d)
    # balayage : on mélange un bruit grave et un bruit aigu selon le temps
    lo_n, hi_n = filt(n, lo=150, hi=900), filt(n, lo=1500, hi=7000)
    k = t / d if up else 1 - t / d
    s = lo_n * (1 - k) + hi_n * k * 0.7
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    return norm(s * e, 0.6)


def sfx_pop():
    t = tt(0.09)
    f = 900 * np.exp(-t / 0.03) + 280
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035)
    return norm(s, 0.7)


def sfx_click():
    t = tt(0.04)
    s = np.sin(2 * np.pi * 2400 * t) * np.exp(-t / 0.004) + filt(noise(0.04), lo=3000) * np.exp(-t / 0.002) * 0.6
    return norm(s, 0.75)


def sfx_tick():
    return norm(rim(3200) * 0.8, 0.55)


def sfx_buzz():
    t = tt(0.32)
    s = np.sign(np.sin(2 * np.pi * 140 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 147 * t)) * 0.5
    return norm(filt(s, hi=2500) * np.minimum(1, t / 0.01) * np.clip((0.32 - t) / 0.05, 0, 1), 0.5)


def sfx_impact():
    t = tt(1.0)
    f = 38 + 90 * np.exp(-t / 0.05)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.35)
    s += filt(noise(1.0), hi=2500) * np.exp(-t / 0.08) * 0.6
    return norm(np.tanh(2 * s), 0.95)


def sfx_stamp():
    t = tt(0.3)
    f = 70 + 140 * np.exp(-t / 0.02)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07)
    s += filt(noise(0.3), lo=300, hi=3000) * np.exp(-t / 0.025) * 0.8
    return norm(np.tanh(1.5 * s), 0.85)


def sfx_riser(d=0.9):
    t = tt(d)
    s = filt(noise(d), lo=800, hi=9000) * (t / d) ** 2
    s += np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / d) ** 2) / SR) * (t / d) ** 2 * 0.3
    return norm(s, 0.5)


def sfx_cash():
    out = np.zeros(int(0.9 * SR))
    place(out, marimba(nf("E6"), 0.5) * 0.7, 0)
    for k, f in enumerate([3800, 4500, 5200, 4100, 6000]):
        t = tt(0.25)
        place(out, np.sin(2 * np.pi * f * t) * np.exp(-t / 0.06) * 0.35, 0.06 + k * 0.035)
    return norm(out, 0.75)


def sfx_notif():
    out = np.zeros(int(0.5 * SR))
    place(out, marimba(nf("A5"), 0.4), 0)
    place(out, marimba(nf("E6"), 0.45), 0.08)
    return norm(out, 0.65)


def sfx_success():
    out = np.zeros(int(0.8 * SR))
    for k, n_ in enumerate(["C5", "E5", "G5", "C6"]):
        place(out, marimba(nf(n_), 0.5), k * 0.06)
    return norm(out, 0.7)


def sfx_fail():
    out = np.zeros(int(0.8 * SR))
    for k, n_ in enumerate(["E4", "C4"]):
        t = tt(0.32)
        s = np.sign(np.sin(2 * np.pi * nf(n_) * t)) * np.exp(-t / 0.25)
        place(out, filt(s, hi=1800), k * 0.2, 0.5)
    return norm(out, 0.5)


def sfx_rewind():
    d = 0.9
    t = tt(d)
    f = 300 + 1600 * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t))
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + filt(noise(d), lo=2000) * 0.3
    return norm(filt(s, hi=5000) * np.minimum(1, t / 0.03) * np.clip((d - t) / 0.1, 0, 1), 0.45)


def sfx_powerdown():
    d = 0.8
    t = tt(d)
    f = 420 * np.exp(-t / 0.25) + 30
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.4)
    s += filt(noise(d), lo=200, hi=1500) * np.exp(-t / 0.05) * 0.5
    return norm(s, 0.7)


def sfx_ring():
    d = 1.2
    t = tt(d)
    s = (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * (np.sin(2 * np.pi * 20 * t) > 0)
    e = ((t % 0.6) < 0.4).astype(float)
    return norm(s * e * np.minimum(1, t / 0.01), 0.35)


def sfx_type():
    out = np.zeros(int(0.7 * SR))
    for k in range(9):
        place(out, sfx_click() * RNG.uniform(0.4, 0.8), k * 0.07 + RNG.uniform(0, 0.02))
    return norm(out, 0.55)


def sfx_glass():
    d = 0.6
    t = tt(d)
    s = np.zeros_like(t)
    for f in RNG.uniform(2500, 7000, 12):
        st = RNG.uniform(0, 0.05)
        s += np.sin(2 * np.pi * f * t) * np.exp(-np.clip(t - st, 0, None) / 0.07) * (t >= st)
    s += filt(noise(d), lo=3000) * np.exp(-t / 0.03)
    return norm(s, 0.5)


def sfx_swoosh():
    return sfx_whoosh(0.25, True) * 0.7


def sfx_drop():
    """Le « drop » : impact grave + coup de clap."""
    out = sfx_impact() * 0.9
    place(out, clap(), 0, 0.5)
    return norm(out, 0.95)


SFX = {
    "ding": sfx_ding, "whoosh": sfx_whoosh, "swoosh": sfx_swoosh, "pop": sfx_pop, "click": sfx_click,
    "tick": sfx_tick, "buzz": sfx_buzz, "impact": sfx_impact, "stamp": sfx_stamp, "riser": sfx_riser,
    "cash": sfx_cash, "notif": sfx_notif, "success": sfx_success, "fail": sfx_fail, "rewind": sfx_rewind,
    "powerdown": sfx_powerdown, "ring": sfx_ring, "type": sfx_type, "glass": sfx_glass, "drop": sfx_drop,
}
SFX_GAIN = {"whoosh": 0.35, "swoosh": 0.3, "tick": 0.5, "click": 0.55, "type": 0.5, "pop": 0.5,
            "ding": 0.8, "impact": 0.8, "drop": 0.95, "riser": 0.45, "ring": 0.5}


# ---------------------------------------------------------------- mixage
def smooth_env(x, attack=0.03, release=0.25):
    blk = int(0.01 * SR)
    nb = len(x) // blk + 1
    padded = np.zeros(nb * blk)
    padded[: len(x)] = np.abs(x)
    lv = padded.reshape(nb, blk).max(axis=1)
    on = (lv > 0.03).astype(float)
    out = np.zeros(nb)
    a, r = 0.01 / attack, 0.01 / release
    v = 0.0
    for i in range(nb):
        v += (on[i] - v) * (a if on[i] > v else r)
        out[i] = v
    # anticipation : la musique baisse juste avant que la voix démarre
    out = np.maximum(out, np.concatenate([out[3:], np.zeros(3)]))
    return np.repeat(out, blk)[: len(x)]


def cmd_mix(script_path, build):
    script = load_json(script_path)
    timing = load_json(os.path.join(build, "timing.json"))
    events_path = os.path.join(build, "events.json")
    events = load_json(events_path)["sfx"] if os.path.exists(events_path) else []
    total = timing["total"]
    n = int(total * SR) + 1
    vo = np.zeros(n)
    for b in timing["beats"]:
        if b.get("file"):
            place(vo, read_wav(os.path.join(build, b["file"])), b["start"] + b.get("vo_off", 0))
    fx = np.zeros(n)
    cache = {}
    for e in events:
        name = e["name"]
        if name not in SFX:
            print("  bruitage inconnu :", name, file=sys.stderr)
            continue
        if name not in cache:
            cache[name] = SFX[name]()
        place(fx, cache[name], e["t"], e.get("vol", 1.0) * SFX_GAIN.get(name, 0.7))
    music = build_music(script, timing)
    music = music / (np.sqrt(np.mean(music ** 2)) + 1e-9) * 0.09  # niveau de base
    duck = smooth_env(vo)
    mus_gain = script.get("music_gain", 1.0) * (1.0 - 0.55 * duck)
    mix = vo * 0.95 + fx * 0.8 + music[:n] * mus_gain
    # fondu très court au début / à la fin pour éviter les clics
    f = int(0.01 * SR)
    mix[:f] *= np.linspace(0, 1, f)
    mix[-f:] *= np.linspace(1, 0, f)
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    write_wav(os.path.join(build, "mix.wav"), mix * 0.95)
    print(f"{script['id']}: mix ok ({len(events)} bruitages)")


def cmd_final(script_path, build, out):
    """Assemble image + son, volume normalisé pour TikTok (-14 LUFS)."""
    events_path = os.path.join(build, "events.json")
    overlays = load_json(events_path).get("overlays", []) if os.path.exists(events_path) else []
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", os.path.join(build, "video.mp4"), "-i", os.path.join(build, "mix.wav")]
    vf = None
    ov = [o for o in overlays if o.get("file") and os.path.exists(os.path.join(ROOT, o["file"]))]
    if ov:  # incruste une vraie capture d'écran filmée (ex. test 3G)
        chains, last = [], "0:v"
        for k, o in enumerate(ov):
            cmd += ["-i", os.path.join(ROOT, o["file"])]
            idx = k + 2
            chains.append(f"[{idx}:v]setpts=PTS-STARTPTS+{o['start']}/TB,scale={o['w']}:{o['h']}:force_original_aspect_ratio=increase,crop={o['w']}:{o['h']}[o{k}]")
            chains.append(f"[{last}][o{k}]overlay={o['x'] - o['w'] // 2}:{o['y'] - o['h'] // 2}:enable='between(t,{o['start']},{o['start'] + o['dur']})':eof_action=pass[v{k}]")
            last = f"v{k}"
        vf = ";".join(chains)
        cmd += ["-filter_complex", vf, "-map", f"[{last}]", "-map", "1:a", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p"]
    else:
        cmd += ["-map", "0:v", "-map", "1:a", "-c:v", "copy"]
    cmd += ["-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "tts":
        cmd_tts(sys.argv[2], sys.argv[3])
    elif cmd == "mix":
        cmd_mix(sys.argv[2], sys.argv[3])
    elif cmd == "final":
        cmd_final(sys.argv[2], sys.argv[3], sys.argv[4])
    elif cmd == "ipa":
        cmd_ipa(sys.argv[2])
    elif cmd == "demo":  # écoute rapide : tous les bruitages + 8 s de chaque ambiance
        out = sys.argv[2]
        os.makedirs(out, exist_ok=True)
        for k, fn in SFX.items():
            write_wav(os.path.join(out, f"sfx_{k}.wav"), fn())
        for mood in ["groove", "tension", "calm", "light"]:
            m = render_mood(mood, 8, 104)
            write_wav(os.path.join(out, f"music_{mood}.wav"), norm(m, 0.8))
    else:
        sys.exit(__doc__)
