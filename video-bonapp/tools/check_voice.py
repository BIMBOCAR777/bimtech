#!/usr/bin/env python3
"""Vérifie la voix off d'une vidéo par transcription automatique (Whisper small, hors ligne).

  python3 tools/check_voice.py V05 V06      (après ./build.sh)

Pour chaque phrase : le texte envoyé à la voix, puis ce que Whisper entend sur la voix seule.
Un mot mal entendu à cause de l'accent est normal ; des mots EN PLUS signalent un raté
de la synthèse (à régénérer : changer la phrase, ou baisser "style" dans le script).
"""
import difflib
import json
import os
import subprocess
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = os.path.join(ROOT, ".cache", "sherpa-onnx-whisper-small")
if not os.path.exists(M):
    sys.exit("Modèle absent : curl -sSL https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/"
             "sherpa-onnx-whisper-small.tar.bz2 | tar xj -C .cache   (et pip install sherpa-onnx)")
import sherpa_onnx  # noqa: E402

rec = sherpa_onnx.OfflineRecognizer.from_whisper(
    encoder=f"{M}/small-encoder.onnx", decoder=f"{M}/small-decoder.onnx", tokens=f"{M}/small-tokens.txt",
    language="fr", task="transcribe", num_threads=4)


def words(s):
    return [w for w in "".join(c.lower() if c.isalnum() else " " for c in s).split()]


for vid in sys.argv[1:]:
    b = os.path.join(ROOT, "serie2", "build", vid) if vid.startswith("EP") else os.path.join(ROOT, "build", vid)
    T = json.load(open(os.path.join(b, "timing.json"), encoding="utf-8"))
    print(f"== {vid} · {T['total']:.1f} s · voix {T.get('engine')} {T.get('voice', '')}")
    for i, bt in enumerate(T["beats"]):
        if not bt.get("file"):
            continue
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(b, bt["file"]), "-ac", "1", "-ar", "16000",
                              "-f", "f32le", "-"], capture_output=True).stdout
        x = np.concatenate([np.zeros(4000, "float32"), np.frombuffer(raw, dtype=np.float32), np.zeros(8000, "float32")])
        st = rec.create_stream()
        st.accept_waveform(16000, x)
        rec.decode_stream(st)
        heard = st.result.text.strip()
        a, h = words(bt["tts"]), words(heard)
        score = difflib.SequenceMatcher(None, a, h).ratio()
        extra = max(0, len(h) - len(a))
        flag = "  ⚠️ mots en plus ?" if extra >= 3 else ""
        print(f"  {i}. {bt['tts']}\n     → {heard}   [{score:.0%}]{flag}")
