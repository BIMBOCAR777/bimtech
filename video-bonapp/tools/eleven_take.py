#!/usr/bin/env python3
"""Voix off d'un épisode de la série 2 en UNE seule prise par l'API ElevenLabs (avec l'horodatage des mots).

    python3 -I tools/eleven_take.py EP05 EP06 ...

Écrit .cache/tts/imports/EPxx_take.mp3 et EPxx_take.words.json (le format que lit `audio.py import`,
donc build2.sh s'en sert tout seul). Une prise déjà faite n'est jamais refaite.
Pas de nouvel essai automatique : un appel = une prise facturée.
La clé n'est jamais écrite ici : ELEVENLABS_API_KEY, ou le secret réseau de l'environnement
(hôte ELEVEN_HOST, par défaut api.elevenlabs.io)."""
import base64
import json
import os
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import audio  # noqa: E402

HOST = os.environ.get("ELEVEN_HOST", "api.elevenlabs.io")


def api(path, body=None):
    req = urllib.request.Request(f"https://{HOST}{path}", method="POST" if body else "GET",
                                 data=json.dumps(body).encode() if body else None, headers={
        "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy"),
        "Content-Type": "application/json", "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.loads(r.read())


def words_from_alignment(al):
    """Caractères horodatés -> mots (coupés aux espaces), comme ceux du connecteur."""
    out, cur = [], None
    for ch, a, b in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                out.append(cur)
            cur = None
            continue
        if cur is None:
            cur = {"text": ch, "start": round(a, 3), "end": round(b, 3)}
        else:
            cur["text"] += ch
            cur["end"] = round(b, 3)
    if cur:
        out.append(cur)
    return out


def main(ids):
    cfg0 = audio.config()
    jobs = []
    for i in ids:
        sp = os.path.join(ROOT, "serie2", "scripts", f"{i}.json")
        script = audio.load_json(sp)
        cfg = audio.script_config(dict(cfg0), script)
        text = " ".join(audio.tts_text(b, cfg) for b in script["beats"])
        dst = os.path.join(ROOT, ".cache", "tts", "imports", f"{i}_take")
        jobs.append((i, cfg, text, dst))
    todo = [j for j in jobs if not os.path.exists(j[3] + ".mp3")]
    need = sum(len(j[2]) for j in todo)
    sub = api("/v1/user/subscription")
    left = sub["character_limit"] - sub["character_count"]
    print(f"Crédits restants : {left} ; besoin : {need} ({', '.join(j[0] for j in todo) or 'rien'})")
    if need > left:
        sys.exit("Pas assez de crédits : rien n'est généré.")
    os.makedirs(os.path.join(ROOT, ".cache", "tts", "imports"), exist_ok=True)
    for i, cfg, text, dst in todo:
        e = cfg["elevenlabs"]
        settings = {"stability": 0.55, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True,
                    **e.get("voice_settings", {}), "speed": cfg.get("speed", {}).get("elevenlabs", 1.08)}
        body = {"text": text, "model_id": e.get("model_id", "eleven_multilingual_v2"), "voice_settings": settings}
        try:
            js = api(f"/v1/text-to-speech/{e['voice_id']}/with-timestamps?output_format=mp3_44100_128", body)
        except Exception as err:  # pas de nouvel essai : on s'arrête et on regarde
            sys.exit(f"{i} : échec ElevenLabs ({err}) ; vérifier les crédits avant de relancer.")
        with open(dst + ".mp3", "wb") as f:
            f.write(base64.b64decode(js["audio_base64"]))
        al = js.get("alignment") or js.get("normalized_alignment")
        with open(dst + ".words.json", "w", encoding="utf-8") as f:
            json.dump(words_from_alignment(al), f, ensure_ascii=False)
        print(f"{i} : prise faite ({len(text)} caractères) -> {os.path.relpath(dst, ROOT)}.mp3")


if __name__ == "__main__":
    main(sys.argv[1:])
