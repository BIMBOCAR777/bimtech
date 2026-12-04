#!/usr/bin/env bash
# BonApp TikTok — fabrique les vidéos.
#   ./build.sh              les 30 vidéos
#   ./build.sh V01 V07      seulement celles-là
#   JOBS=3 ./build.sh       nombre de vidéos fabriquées en même temps (défaut : 2)
set -euo pipefail
cd "$(dirname "$0")"
./tools/setup.sh

ids=("$@")
if [ ${#ids[@]} -eq 0 ]; then
  ids=($(ls scripts/V*.json | xargs -n1 basename | sed 's/\.json$//'))
fi
mkdir -p videos covers build

one() {
  id="$1"
  s="scripts/$id.json"
  b="build/$id"
  mkdir -p "$b"
  slug=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['slug'])" "$s")
  todo=$(python3 tools/todo.py "$s")
  python3 -I tools/audio.py tts "$s" "$b"
  node tools/render.js video "$s" "$b"
  python3 -I tools/audio.py mix "$s" "$b"
  rm -f videos/"${id}"_*.mp4
  python3 -I tools/audio.py final "$s" "$b" "videos/${id}_${slug}${todo}.mp4"
  node tools/render.js cover "$s" "covers/${id}_${slug}.jpg"
  echo "✅ videos/${id}_${slug}${todo}.mp4"
}
export -f one
printf '%s\n' "${ids[@]}" | xargs -P "${JOBS:-2}" -I{} bash -c 'one "$@"' _ {}
python3 tools/publication.py > PUBLICATION.md
echo "Terminé. Vidéos dans videos/, couvertures dans covers/, calendrier dans PUBLICATION.md"
