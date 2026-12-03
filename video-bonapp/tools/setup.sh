#!/usr/bin/env bash
# Installe ce qu'il faut une seule fois : la voix française Piper et le module Python.
set -euo pipefail
cd "$(dirname "$0")/.."
VOICE=$(python3 -c "import json; print(json.load(open('config.json')).get('voice','fr_FR-tom-medium'))")
if [ ! -f ".cache/voices/vits-piper-$VOICE/$VOICE.onnx" ]; then
  echo "Téléchargement de la voix $VOICE..."
  mkdir -p .cache/voices
  curl -sSL "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-$VOICE.tar.bz2" | tar xj -C .cache/voices
fi
python3 -c "import piper" 2>/dev/null || pip install -q piper-tts numpy
command -v ffmpeg >/dev/null || { echo "Il faut installer ffmpeg"; exit 1; }
node -e "require('playwright')" 2>/dev/null || [ -d /opt/node-tools/node_modules/playwright ] || npm install -g playwright
