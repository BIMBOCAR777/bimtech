#!/usr/bin/env python3
"""BonApp TikTok — tout l'audio d'une vidéo.

  audio.py tts  <script.json> <dossier_build>   voix off ligne par ligne + timing.json
  audio.py mix  <script.json> <dossier_build>   musique + bruitages + voix -> mix.wav
  audio.py ipa  <script.json>                   affiche la prononciation (phonèmes) de chaque ligne

La voix : Kokoro (hors ligne) ou ta voix clonée ElevenLabs (config.json -> tts_engine). La musique et les bruitages sont générés ici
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
    (r"\bDing\b", "Dinng"),
    (r"(\d)\s?F\b", r"\1 francs"),
    (r"\bresto\b", "resto"),
    (r"[«»“”\"]", ""),
    (r"\s*…|\.\.\.", ","),
    (r"\s+", " "),
]


# Avec ElevenLabs (vraie voix clonée), on touche le moins possible au texte.
PRON_ELEVEN = [
    (r"Écris TIKTOK sur WhatsApp", "Écris : TikTok, sur WhatsApp"),
    (r"\bCFA\b", "C.F.A."),
    (r"\bTIKTOK\b", "TikTok"),
    (r"\bBonApp\b", "Bon App"),
    (r"\bPOV\b", "P.O.V."),
    (r"\bQR\b", "Q.R."),
    (r"\b3G\b", "trois G"),
    (r"(\d)\s?F\b", r"\1 francs"),
    (r"[«»“”\"]", ""),
    (r"\.\.\.", "…"),
    (r"\s+", " "),
]


def template_vars(cfg):
    """Valeurs à compléter dans config.json (prix, temps mesuré en 3G...)."""
    return {
        "price": cfg.get("price_after_trial") or "tarif à compléter",
        "test3g": cfg.get("test_3g_seconds") or "temps à compléter",
        **cfg.get("tts_vars", {}),
    }


def numbers_in_words(text):
    """« 2 500 francs » -> « deux mille cinq cents francs », « 36 % » -> « trente-six pour cent »."""
    try:
        from num2words import num2words
    except ImportError:
        return text
    text = re.sub(r"(\d)\s?%", r"\1 pour cent", text)
    return re.sub(r"\d{1,3}(?:[\s\u00A0\u202F]\d{3})+|\d+",
                  lambda m: num2words(int(re.sub(r"\D", "", m.group())), lang="fr"), text)


def tts_text(beat, cfg):
    text = beat.get("tts") or beat.get("vo", "")
    for key, val in template_vars(cfg).items():
        text = text.replace("{" + key + "}", str(val))
    if not beat.get("tts"):
        for pat, rep in (PRON_ELEVEN if cfg.get("tts_engine") == "elevenlabs" else PRON):
            text = re.sub(pat, rep, text)
    if cfg.get("tts_engine") == "elevenlabs":
        text = numbers_in_words(text)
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


def squeeze_pauses(x, max_pause=0.18, thr=0.012, with_map=False):
    """Raccourcit les silences internes trop longs (après « : », « ? », virgules...).
    with_map=True : rend aussi les morceaux gardés [(début d'origine, fin d'origine, nouveau début)] en échantillons."""
    w = int(0.01 * SR)
    env = np.convolve(np.abs(x), np.ones(w) / w, "same") > thr
    out, i, n = [], 0, len(x)
    keep = int(max_pause * SR)
    segs, pos = [], 0

    def add(a, b):
        nonlocal pos
        out.append(x[a:b])
        segs.append((a, b, pos))
        pos += b - a

    while i < n:
        j = i
        if not env[i]:
            while j < n and not env[j]:
                j += 1
            if j - i > keep and i > 0 and j < n:
                h = keep // 2  # on garde le début et la fin du silence (respiration naturelle)
                add(i, i + h)
                add(j - (keep - h), j)
            else:
                add(i, j)
        else:
            while j < n and env[j]:
                j += 1
            add(i, j)
        i = j
    y = np.concatenate(out) if out else x
    return (y, segs) if with_map else y


def remap_time(t, segs):
    """Temps (en s) de l'audio d'origine -> temps après squeeze_pauses."""
    s = t * SR
    best = 0.0
    for a, b, p in segs:
        if s < a:
            break
        best = p + min(s, b) - a
    return best / SR


def words_from_alignment(al, offset, segs):
    """Caractères horodatés par ElevenLabs -> mots [{w, t, e}] dans le temps de la phrase finale."""
    words, cur, t0, t1 = [], "", None, None
    for ch, a, b in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                words.append((cur, t0, t1))
            cur, t0 = "", None
            continue
        if t0 is None:
            t0 = a
        cur += ch
        t1 = b
    if cur:
        words.append((cur, t0, t1))
    return [{"w": w, "t": round(max(0.0, remap_time(a - offset, segs)), 3), "e": round(max(0.0, remap_time(b - offset, segs)), 3)}
            for w, a, b in words]


def trim(x, thr=0.012, pad=0.02, tail=None):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x[:1]
    a = max(0, idx[0] - int(pad * SR))
    b = min(len(x), idx[-1] + int((tail if tail is not None else pad * 2) * SR))
    return x[a:b]


# ---------------------------------------------------------------- voix off
# Trois moteurs possibles (config.json -> "tts_engine") :
#   "elevenlabs" : ta propre voix clonée sur ElevenLabs (le plus naturel) ;
#   "kokoro"     : voix française ff_siwis, hors ligne, celle de la vidéo de présentation ;
#   "piper"      : ancienne voix de secours (plus robotique).
# Chaque phrase générée est gardée dans .cache/tts/ : refaire une vidéo ne coûte
# rien tant que le texte ne change pas (utile avec ElevenLabs, payé au caractère).
ENGINE_SPEED = {"kokoro": (1.12, 1.22), "piper": (1.11, 1.16), "elevenlabs": (1.08, 1.15)}
EQ = {
    # même traitement que la vidéo de présentation
    "kokoro": "highpass=f=90,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.0:g=3.5,"
              "equalizer=f=9000:t=h:w=1:g=2,acompressor=threshold=-20dB:ratio=3.5:attack=4:release=80:makeup=4",
    "piper": "highpass=f=75,equalizer=f=220:t=q:w=1.2:g=1.5,equalizer=f=3200:t=q:w=1.4:g=3,"
             "acompressor=threshold=-20dB:ratio=3.5:attack=4:release=70:makeup=4",
    # une voix ElevenLabs est déjà propre : juste un peu de présence et une compression douce
    "elevenlabs": "highpass=f=70,equalizer=f=3000:t=q:w=1.2:g=1.5,"
                  "acompressor=threshold=-18dB:ratio=2.5:attack=5:release=90:makeup=2",
}


def engine_name(cfg):
    return cfg.get("tts_engine", "kokoro")


def voice_paths(cfg):
    name = cfg.get("voice", "fr_FR-tom-medium")
    d = os.path.join(ROOT, ".cache", "voices", "vits-piper-" + name)
    return os.path.join(d, name + ".onnx")


class Kokoro:
    def __init__(self, cfg):
        import kokoro_onnx
        d = os.path.join(ROOT, ".cache", "kokoro")
        self.k = kokoro_onnx.Kokoro(os.path.join(d, "kokoro-v1.0.int8.onnx"), os.path.join(d, "voices-v1.0.bin"))
        self.voice = cfg.get("kokoro_voice", "ff_siwis")

    def key(self):
        return f"kokoro|{self.voice}"

    def say(self, text, speed, prev, nxt, out, seed=None):
        import soundfile as sf
        a, sr = self.k.create(text, voice=self.voice, speed=speed, lang="fr-fr")
        sf.write(out, a, sr)


class Piper:
    def __init__(self, cfg):
        from piper import PiperVoice
        self.v = PiperVoice.load(voice_paths(cfg))
        self.cfg = cfg

    def key(self):
        return f"piper|{self.cfg.get('voice')}"

    def say(self, text, speed, prev, nxt, out, seed=None):
        from piper import SynthesisConfig
        with wave.open(out, "wb") as w:
            self.v.synthesize_wav(text, w, syn_config=SynthesisConfig(
                speaker_id=self.cfg.get("voice_speaker"), length_scale=1 / speed,
                noise_scale=0.6, noise_w_scale=0.75))


class ElevenLabs:
    """API ElevenLabs. La clé est lue dans ELEVENLABS_API_KEY ; dans l'environnement
    cloud de Claude, elle est ajoutée automatiquement par le proxy."""

    def __init__(self, cfg):
        e = cfg.get("elevenlabs", {})
        self.host = e.get("host", "api.us.elevenlabs.io")
        self.voice_id = e.get("voice_id", "") or self.find_cloned_voice()
        self.model = e.get("model_id", "eleven_multilingual_v2")
        self.settings = {"stability": 0.55, "similarity_boost": 0.8, "style": 0.35,
                         "use_speaker_boost": True, **e.get("voice_settings", {})}

    def api(self, path, body=None, accept="application/json"):
        import urllib.request
        req = urllib.request.Request(f"https://{self.host}{path}", method="POST" if body else "GET",
                                     data=json.dumps(body).encode() if body else None, headers={
            "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy"),
            "Content-Type": "application/json", "Accept": accept})
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()

    def find_cloned_voice(self):
        """Pas de voice_id dans config.json : on prend la voix clonée du compte."""
        voices = json.loads(self.api("/v1/voices"))["voices"]
        mine = [v for v in voices if v.get("category") == "cloned"]
        if len(mine) != 1:
            names = ", ".join(f"{v['name']} ({v['voice_id']})" for v in mine) or "aucune"
            sys.exit(f"ElevenLabs : choisir la voix dans config.json -> elevenlabs.voice_id. Voix trouvées : {names}")
        print(f"ElevenLabs : voix « {mine[0]['name']} » ({mine[0]['voice_id']})", file=sys.stderr)
        return mine[0]["voice_id"]

    def key(self):
        return f"eleven|{self.voice_id}|{self.model}|{json.dumps(self.settings, sort_keys=True)}"

    def say(self, text, speed, prev, nxt, out, seed=None, align_out=None):
        import time
        import base64
        body = {"text": text, "model_id": self.model,
                "voice_settings": {**self.settings, "speed": round(speed, 3)}}
        if seed:
            body["seed"] = int(seed)
        # les phrases voisines aident la voix à garder le même ton d'une phrase à l'autre
        if prev:
            body["previous_text"] = prev
        if nxt:
            body["next_text"] = nxt
        # avec align_out : on demande aussi l'horodatage de chaque caractère (sous-titres mot par mot)
        stamped = "/with-timestamps" if align_out else ""
        path = f"/v1/text-to-speech/{self.voice_id}{stamped}?output_format=mp3_44100_128"
        for attempt in range(4):
            try:
                data = self.api(path, body, accept="application/json" if align_out else "audio/mpeg")
                if align_out:
                    js = json.loads(data)
                    data = base64.b64decode(js["audio_base64"])
                    with open(align_out, "w", encoding="utf-8") as f:
                        json.dump(js.get("alignment") or js.get("normalized_alignment"), f, ensure_ascii=False)
                break
            except Exception as err:  # quota, réseau...
                if attempt == 3:
                    raise SystemExit(f"ElevenLabs : échec ({err})")
                time.sleep(2 ** attempt * 2)
        mp3 = out[:-4] + ".mp3"
        with open(mp3, "wb") as f:
            f.write(data)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, out], check=True)
        os.unlink(mp3)


ENGINES = {"kokoro": Kokoro, "piper": Piper, "elevenlabs": ElevenLabs}


def synth_lines(texts, cfg, speed, outdir, seeds=None, want_words=False):
    import hashlib
    eng_name = engine_name(cfg)
    eng = None
    cache = os.path.join(ROOT, ".cache", "tts")
    os.makedirs(cache, exist_ok=True)
    files, durs, wordlists = [], [], []
    spoken = [t for t in texts if t]
    for i, text in enumerate(texts):
        out = os.path.join(outdir, f"vo_{i:02d}.wav")
        if not text:
            files.append(None)
            durs.append(0.0)
            wordlists.append([])
            continue
        j = spoken.index(text)
        prev = spoken[j - 1] if j > 0 else ""
        nxt = spoken[j + 1] if j + 1 < len(spoken) else ""
        if eng is None:
            eng = ENGINES[eng_name](cfg)
        seed = (seeds or [None] * len(texts))[i]
        h = hashlib.sha1(f"{eng.key()}|{speed:.3f}|{prev}|{text}|{nxt}{'|' + str(seed) if seed else ''}".encode()).hexdigest()[:16]
        cached = os.path.join(cache, f"{eng_name}_{h}.wav")
        align = cached[:-4] + ".align.json"
        stamped = want_words and eng_name == "elevenlabs"
        if not os.path.exists(cached) or (stamped and not os.path.exists(align)):
            raw = os.path.join(cache, f"raw_{h}_{os.getpid()}.wav")
            if stamped:
                eng.say(text, speed, prev, nxt, raw, seed, align_out=align)
            else:
                eng.say(text, speed, prev, nxt, raw, seed) if seed else eng.say(text, speed, prev, nxt, raw)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", EQ[eng_name] + ",aresample=44100",
                            "-ac", "1", "-ar", str(SR), cached], check=True)
            os.unlink(raw)
        x0 = read_wav(cached)
        x = trim(x0, pad=0.02, tail=0.05)
        loud = np.where(np.abs(x0) > 0.012)[0]
        offset = max(0, loud[0] - int(0.02 * SR)) / SR if len(loud) else 0.0  # ce que trim() a coupé au début
        x, segs = squeeze_pauses(x, cfg.get("max_pause", 0.18), with_map=True)
        if want_words:
            if os.path.exists(align):
                wl = words_from_alignment(load_json(align), offset, segs)
            else:  # pas d'horodatage (autre moteur) : répartition au prorata des lettres
                toks, tot = text.split(), max(1, len(text.replace(" ", "")))
                d, acc, wl = len(x) / SR, 0, []
                for tk in toks:
                    a = acc / tot * d
                    acc += len(tk)
                    wl.append({"w": tk, "t": round(a, 3), "e": round(acc / tot * d, 3)})
            wordlists.append(wl)
        else:
            wordlists.append([])
        f = int(0.008 * SR)  # micro-fondus : pas de clic au début ni à la fin
        x[:f] *= np.linspace(0, 1, f)
        x[-f:] *= np.linspace(1, 0, f)
        x = x / (np.max(np.abs(x)) + 1e-9) * 0.89
        write_wav(out, x)
        files.append(os.path.basename(out))
        durs.append(len(x) / SR)
    return (files, durs, wordlists) if want_words else (files, durs)


def layout(script, durs, cfg=None):
    """Place chaque ligne dans le temps. Retourne la liste des « beats »."""
    beats, t = [], 0.0
    lead = script.get("lead", 0.08)
    # pause courte entre deux phrases : la voix enchaîne
    gap0 = script.get("gap", (cfg or {}).get("gap", 0.06))
    for i, b in enumerate(script["beats"]):
        vo_off = lead if i == 0 else 0.0
        vo = durs[i]
        if vo > 0:
            dur = vo_off + vo + b.get("gap", gap0) + b.get("hold", 0)
        else:
            dur = b.get("dur", 1.0)
        dur = max(dur, b.get("min", 0))
        beats.append({"start": round(t, 3), "dur": round(dur, 3), "vo_off": vo_off, "vo": round(vo, 3)})
        t += dur
    tail = script.get("tail", 0.7)
    beats[-1]["dur"] = round(beats[-1]["dur"] + tail, 3)
    total = beats[-1]["start"] + beats[-1]["dur"]
    return beats, round(total, 3)


def display_words(shown, spoken):
    """Mots affichés (« BonApp », « QR ») <- mots prononcés horodatés (« Bon App », « Q.R. »)."""
    import difflib
    import unicodedata
    toks = shown.split()

    def norm(w):
        w = unicodedata.normalize("NFD", w.lower())
        return "".join(c for c in w if c.isalnum())
    a, b = [norm(w) for w in toks], [norm(w["w"]) for w in spoken]
    out = [None] * len(toks)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            for k in range(i2 - i1):
                out[i1 + k] = (spoken[j1 + k]["t"], spoken[j1 + k]["e"])
        elif op == "replace":
            t0, t1 = spoken[j1]["t"], spoken[j2 - 1]["e"]
            n = i2 - i1
            for k in range(n):
                out[i1 + k] = (t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n)
    last = 0.0
    for k in range(len(out)):  # mot sans équivalent : collé au précédent
        if out[k] is None:
            out[k] = (last, last + 0.05)
        last = out[k][1]
    return [{"w": w, "t": round(t, 3), "e": round(e, 3)} for w, (t, e) in zip(toks, out)]


def script_config(cfg, script):
    """Une vidéo peut avoir sa propre voix : clés "tts_engine" et "elevenlabs" dans son script."""
    cfg = json.loads(json.dumps(cfg))
    if script.get("tts_engine"):
        cfg["tts_engine"] = script["tts_engine"]
    el = script.get("elevenlabs") or {}
    vs = {**cfg.get("elevenlabs", {}).get("voice_settings", {}), **el.get("voice_settings", {})}
    cfg["elevenlabs"] = {**cfg.get("elevenlabs", {}), **el, "voice_settings": vs}
    return cfg


def cmd_tts(script_path, build):
    script = load_json(script_path)
    cfg = script_config(config(), script)
    os.makedirs(build, exist_ok=True)
    texts = [tts_text(b, cfg) for b in script["beats"]]
    eng = engine_name(cfg)
    base, fastest = ENGINE_SPEED[eng]
    sp = script.get("speed", cfg.get("speed", {}).get(eng, base))
    seeds = [b.get("seed") for b in script["beats"]]
    ww = bool(script.get("words"))  # sous-titres mot par mot (style 2)
    res = synth_lines(texts, cfg, sp, build, seeds, want_words=ww)
    files, durs = res[0], res[1]
    beats, total = layout(script, durs, cfg)
    target = script.get("target")
    # Trop long par rapport à la durée visée ? On accélère un peu la voix (jamais trop).
    if target and total > target + 2.5 and sp < fastest:
        sp2 = min(fastest, sp * total / (target + 1.5))
        res = synth_lines(texts, cfg, sp2, build, seeds, want_words=ww)
        files, durs = res[0], res[1]
        beats, total = layout(script, durs, cfg)
        sp = sp2
    for i, (b, f, txt) in enumerate(zip(beats, files, texts)):
        b["file"] = f
        b["tts"] = txt
        if ww:
            b["words"] = display_words(script["beats"][i].get("vo", ""), res[2][i])
    timing = {"beats": beats, "total": total, "engine": eng, "speed": round(sp, 3)}
    with open(os.path.join(build, "timing.json"), "w", encoding="utf-8") as f:
        json.dump(timing, f, ensure_ascii=False, indent=1)
    who = cfg["elevenlabs"].get("voice_name", "") if eng == "elevenlabs" else cfg.get("kokoro_voice", "")
    timing["voice"] = who
    with open(os.path.join(build, "timing.json"), "w", encoding="utf-8") as f:
        json.dump(timing, f, ensure_ascii=False, indent=1)
    print(f"{script['id']}: {total:.1f} s (cible {target} s, voix {eng} {who}, vitesse {sp:.2f})")


def cmd_import(script_path, build, audio_path, words_path):
    """Voix off faite d'une seule prise (ex. générée par la connexion ElevenLabs du compte) :
    on la découpe phrase par phrase grâce au temps de chaque mot, puis même traitement que synth_lines
    (silences raccourcis, 0,06 s entre deux phrases) et timing.json avec les mots."""
    script = load_json(script_path)
    cfg = script_config(config(), script)
    os.makedirs(build, exist_ok=True)
    texts = [tts_text(b, cfg) for b in script["beats"]]
    eng = engine_name(cfg)
    tmp = os.path.join(build, "import_eq.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", audio_path, "-af", EQ[eng] + ",aresample=44100", "-ac", "1", "-ar", str(SR), tmp], check=True)
    x = read_wav(tmp)
    os.unlink(tmp)
    toks = []  # « ? » et « : » sont des mots à part chez ElevenLabs : on les recolle au mot d'avant
    for w in load_json(words_path):
        if not any(c.isalnum() for c in w["text"]) and toks:
            toks[-1]["text"] += w["text"]
            toks[-1]["end"] = w["end"]
        else:
            toks.append(dict(w))
    k, files, durs, wls = 0, [], [], []
    for i, text in enumerate(texts):
        n = len([t for t in text.split() if any(c.isalnum() for c in t)])
        ws = toks[k:k + n]
        k += n
        first = re.sub(r"\W", "", text.split()[0].lower())
        if not ws or not re.sub(r"\W", "", ws[0]["text"].lower()).startswith(first[:3]):
            sys.exit(f"import : la phrase {i} ne correspond pas aux mots horodatés ({text[:40]}...)")
        a0 = max(0.0, ws[0]["start"] - 0.03)
        nxt = toks[k]["start"] if k < len(toks) else len(x) / SR
        b0 = min(ws[-1]["end"] + 0.08, (ws[-1]["end"] + nxt) / 2)
        seg = x[int(a0 * SR):int(b0 * SR)].copy()
        loud = np.where(np.abs(seg) > 0.012)[0]
        offset = max(0, loud[0] - int(0.02 * SR)) / SR if len(loud) else 0.0
        seg = trim(seg, pad=0.02, tail=0.05)
        seg, segs = squeeze_pauses(seg, cfg.get("max_pause", 0.18), with_map=True)
        f = int(0.008 * SR)
        seg[:f] *= np.linspace(0, 1, f)
        seg[-f:] *= np.linspace(1, 0, f)
        seg = seg / (np.max(np.abs(seg)) + 1e-9) * 0.89
        out = os.path.join(build, f"vo_{i:02d}.wav")
        write_wav(out, seg)
        files.append(os.path.basename(out))
        durs.append(len(seg) / SR)
        rel = {"characters": [], "character_start_times_seconds": [], "character_end_times_seconds": []}
        wl = [{"w": w["text"], "t": round(max(0.0, remap_time(w["start"] - a0 - offset, segs)), 3),
               "e": round(max(0.0, remap_time(w["end"] - a0 - offset, segs)), 3)} for w in ws]
        wls.append(wl)
    beats, total = layout(script, durs, cfg)
    for i, (b, fl, txt) in enumerate(zip(beats, files, texts)):
        b["file"] = fl
        b["tts"] = txt
        b["words"] = display_words(script["beats"][i].get("vo", ""), wls[i])
    who = cfg["elevenlabs"].get("voice_name", "")
    timing = {"beats": beats, "total": total, "engine": eng, "speed": 1.0, "voice": who, "source": os.path.basename(audio_path)}
    with open(os.path.join(build, "timing.json"), "w", encoding="utf-8") as fh:
        json.dump(timing, fh, ensure_ascii=False, indent=1)
    print(f"{script['id']}: {total:.1f} s (prise unique {os.path.basename(audio_path)}, voix {who})")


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


def _slow_env(n, rate, rng, smooth=0.06):
    """Enveloppe aléatoire lissée (syllabes, scintillement)."""
    k = max(1, int(SR / rate))
    pts = rng.random(n // k + 2)
    e = np.repeat(pts, k)[:n]
    w = int(smooth * SR)
    return np.convolve(e, np.ones(w) / w, "same")


def sfx_crowd(d=6.0):
    """Brouhaha de salle : plusieurs voix « floues » + fond."""
    rng = np.random.default_rng(7)
    n = int(d * SR)
    out = filt(noise(d), lo=250, hi=1800) * 0.25
    for v in range(9):
        f0 = rng.uniform(350, 1100)
        voice = filt(noise(d), lo=f0 * 0.7, hi=f0 * 1.6)
        env = np.clip(_slow_env(n, rng.uniform(3.5, 6.5), rng) * 1.6 - 0.45, 0, 1)
        out += voice * env * rng.uniform(0.5, 1.0)
    f = int(0.5 * SR)
    out[:f] *= np.linspace(0, 1, f)
    out[-f:] *= np.linspace(1, 0, f)
    return norm(out, 0.5)


def sfx_sizzle(d=6.0):
    """Grésillement du grill : souffle aigu + petits crépitements."""
    rng = np.random.default_rng(11)
    n = int(d * SR)
    out = filt(noise(d), lo=2500, hi=9000) * (0.35 + 0.25 * _slow_env(n, 9, rng))
    for _ in range(int(d * 22)):
        at = int(rng.uniform(0, d - 0.01) * SR)
        ln = int(rng.uniform(0.002, 0.008) * SR)
        out[at:at + ln] += rng.uniform(-1, 1, ln) * rng.uniform(0.4, 1.0)
    f = int(0.4 * SR)
    out[:f] *= np.linspace(0, 1, f)
    out[-f:] *= np.linspace(1, 0, f)
    return norm(filt(out, lo=1200), 0.5)


def sfx_scribble(d=0.75):
    """Stylo qui rature : frottements rapides."""
    rng = np.random.default_rng(3)
    n = int(d * SR)
    t = np.arange(n) / SR
    strokes = np.abs(np.sin(2 * np.pi * 7.5 * t)) ** 0.6
    out = filt(noise(d), lo=1800, hi=6500) * strokes * (0.6 + 0.4 * _slow_env(n, 20, rng))
    f = int(0.03 * SR)
    out[:f] *= np.linspace(0, 1, f)
    out[-f * 3:] *= np.linspace(1, 0, f * 3)
    return norm(out, 0.6)


SFX = {
    "ding": sfx_ding, "whoosh": sfx_whoosh, "swoosh": sfx_swoosh, "pop": sfx_pop, "click": sfx_click,
    "tick": sfx_tick, "buzz": sfx_buzz, "impact": sfx_impact, "stamp": sfx_stamp, "riser": sfx_riser,
    "cash": sfx_cash, "notif": sfx_notif, "success": sfx_success, "fail": sfx_fail, "rewind": sfx_rewind,
    "powerdown": sfx_powerdown, "ring": sfx_ring, "type": sfx_type, "glass": sfx_glass, "drop": sfx_drop,
    "crowd": sfx_crowd, "sizzle": sfx_sizzle, "scribble": sfx_scribble,
}
SFX_GAIN = {"whoosh": 0.35, "swoosh": 0.3, "tick": 0.5, "click": 0.55, "type": 0.5, "pop": 0.5,
            "ding": 0.8, "impact": 0.8, "drop": 0.95, "riser": 0.45, "ring": 0.5,
            "crowd": 0.32, "sizzle": 0.16, "scribble": 0.45}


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
    ev = load_json(events_path) if os.path.exists(events_path) else {}
    if ev.get("music"):
        script = {**script, "music": ev["music"]}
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
    elif cmd == "import":
        cmd_import(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5])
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
