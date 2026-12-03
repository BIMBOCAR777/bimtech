# Consignes du projet (BonApp / BIMDIGITAL)

- Répondre en français.

## Vidéos BonApp (`video-bonapp/`)

- **Toujours une voix off sur chaque vidéo.** Jamais de vidéo avec seulement de la musique.
- La voix doit être **dynamique, naturelle, pas robotique**, et **tout doit s'enchaîner, sans blancs** :
  0,06 s entre deux phrases (`gap`), silences internes raccourcis à 0,18 s max (`max_pause`), pas de longues pauses `hold`.
- Voix à utiliser, dans cet ordre :
  1. **la voix clonée de l'utilisateur sur ElevenLabs, « BIM »** (`tts_engine: "elevenlabs"`, voice_id `XarN0a69t2qNP98zCW6S`,
     hôte `api.us.elevenlabs.io`, modèle `eleven_multilingual_v2`, stabilité 0.55, style 0.35, vitesse 1.08).
     La clé API n'est **jamais** écrite dans le dépôt : variable `ELEVENLABS_API_KEY` ou secret réseau de l'environnement.
     Pour ElevenLabs, les nombres sont écrits en lettres avant la synthèse (« 2 500 » se prononçait mal) ;
  2. sinon **Kokoro, voix française `ff_siwis`, vitesse 1.12** (celle de la vidéo de présentation).
  Ne plus utiliser Piper (trop robotique).
- Avant de livrer : vérifier la voix par transcription automatique (Whisper, `.cache/sherpa-onnx-whisper-small`)
  et regarder quelques images de chaque vidéo.
- Fabrication : `video-bonapp/build.sh` (un script JSON par vidéo dans `video-bonapp/scripts/`).
- Format : 1080 × 1920, 30 i/s, sous-titres intégrés, musique et bruitages générés (pas de son sous droits).
