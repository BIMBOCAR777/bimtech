#!/usr/bin/env bash
# BonApp TikTok — série 2 (nouveau style : carte, mots-clés, icônes, sous-titres mot par mot).
#   ./build2.sh EP01 EP02     fabrique ces épisodes -> serie2/videos/ et serie2/covers/
set -euo pipefail
cd "$(dirname "$0")"
./tools/setup.sh
mkdir -p serie2/videos serie2/covers serie2/build
for id in "$@"; do
  s="serie2/scripts/$id.json"
  b="serie2/build/$id"
  mkdir -p "$b"
  file=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['file'])" "$s")
  # voix : une prise entière déjà faite (connecteur ElevenLabs, avec l'horodatage des mots) si elle existe,
  # sinon l'API ElevenLabs phrase par phrase (clé ELEVENLABS_API_KEY)
  imp=".cache/tts/imports/${id}_take"   # prise faite par tools/eleven_take.py (API)
  [ -f "$imp.mp3" ] || imp=".cache/tts/imports/${id}_tony"   # prise faite par le connecteur
  if [ -f "$imp.mp3" ] && [ -f "$imp.words.json" ]; then
    python3 -I tools/audio.py import "$s" "$b" "$imp.mp3" "$imp.words.json"
  else
    python3 -I tools/audio.py tts "$s" "$b"
  fi
  node tools/render.js video "$s" "$b"
  python3 -I tools/audio.py mix "$s" "$b"
  python3 -I tools/audio.py final "$s" "$b" "serie2/videos/$file"
  # couverture : la première image (l'accroche est déjà à l'écran)
  ffmpeg -v error -y -ss 0.5 -i "serie2/videos/$file" -frames:v 1 -q:v 2 "serie2/covers/${file%.mp4}.jpg"
  echo "✅ serie2/videos/$file"
done
