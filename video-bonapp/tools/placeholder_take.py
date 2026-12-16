"""Prise provisoire pour caler un épisode AVANT d'avoir la vraie voix (aucun crédit ElevenLabs).

    python3 -I tools/placeholder_take.py serie2/scripts/EP05.json /chemin/build_test

Fabrique, dans le dossier de travail donné (jamais dans .cache/tts/imports), un son « bip » par mot et des
horodatages de mots au rythme approximatif de Tony, puis lance `audio.py import` dessus. On peut ensuite
contrôler la mise en page : `node tools/render.js stills <script> <build> auto`.
Les temps sont approximatifs : refaire le contrôle avec la vraie voix avant de livrer.
"""
import json
import os
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import audio  # noqa: E402

SR = 44100


def main(script_path, build):
    script = audio.load_json(script_path)
    cfg = audio.script_config(audio.config(), script)
    os.makedirs(build, exist_ok=True)
    words, chunks, t = [], [], 0.05
    for b in script["beats"]:
        for tok in audio.tts_text(b, cfg).split():
            letters = sum(c.isalnum() for c in tok)
            if not letters:  # ponctuation seule : collée au mot d'avant par l'import
                continue
            d = 0.06 + 0.049 * letters
            words.append({"text": tok, "start": round(t, 3), "end": round(t + d, 3)})
            chunks.append((t, d))
            t += d + 0.035
            if tok[-1] in ".?!…":
                t += 0.3
            elif tok[-1] in ",;:":
                t += 0.12
    x = np.zeros(int((t + 0.3) * SR), dtype=np.float32)
    for a, d in chunks:
        n = int(d * SR)
        k = np.arange(n) / SR
        x[int(a * SR):int(a * SR) + n] = 0.25 * np.sin(2 * np.pi * 180 * k) * np.hanning(n) ** 0.3
    wav = os.path.join(build, "placeholder.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    wj = os.path.join(build, "placeholder.words.json")
    with open(wj, "w", encoding="utf-8") as fh:
        json.dump(words, fh, ensure_ascii=False)
    audio.cmd_import(script_path, build, wav, wj)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
