"""Synthèse de la voix off (Kokoro, voix française ff_siwis), une phrase par fichier.
Usage : python3 tts.py <dossier> kokoro <vitesse>"""
import json, sys, os, soundfile as sf
import kokoro_onnx
S = sys.argv[1]; engine = sys.argv[2]; speed = float(sys.argv[3])
out = f"{S}/work/tts_{engine}"; os.makedirs(out, exist_ok=True)
k = kokoro_onnx.Kokoro(f"{S}/models/kokoro-v1.0.int8.onnx", f"{S}/models/voices-v1.0.bin")
for l in json.load(open(f"{S}/video/script.json")):
    a, sr = k.create(l["tts"], voice="ff_siwis", speed=speed, lang="fr-fr")
    sf.write(f"{out}/{l['id']}.wav", a, sr)
    print(l["id"], round(len(a) / sr, 2))
