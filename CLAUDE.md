# Consignes du projet (BonApp / BIMDIGITAL)

- Répondre en français.

## Vidéos BonApp (`video-bonapp/`)

- **Toujours une voix off sur chaque vidéo.** Jamais de vidéo avec seulement de la musique.
- La voix doit être **dynamique, naturelle, pas robotique**, et **enchaîner les phrases** sans coupure
  (pause de 0,12 s entre deux phrases, pas de longues pauses `hold`).
- Voix à utiliser, dans cet ordre :
  1. la **voix clonée de l'utilisateur sur ElevenLabs** dès qu'elle est configurée (`tts_engine: "elevenlabs"`, `elevenlabs.voice_id` dans `config.json`, clé API jamais écrite dans le dépôt) ;
  2. sinon **Kokoro, voix française `ff_siwis`, vitesse 1.12** (celle de la vidéo de présentation).
  Ne plus utiliser Piper (trop robotique).
- Avant de livrer : vérifier la voix par transcription automatique (Whisper, `.cache/sherpa-onnx-whisper-small`)
  et regarder quelques images de chaque vidéo.
- Fabrication : `video-bonapp/build.sh` (un script JSON par vidéo dans `video-bonapp/scripts/`).
- Format : 1080 × 1920, 30 i/s, sous-titres intégrés, musique et bruitages générés (pas de son sous droits).
