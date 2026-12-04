#!/usr/bin/env bash
# Installe ce qu'il faut une seule fois : la voix (Kokoro par défaut), les modules Python, Playwright.
set -euo pipefail
cd "$(dirname "$0")/.."
ENGINE=$(python3 -c "import json; print(json.load(open('config.json')).get('tts_engine','kokoro'))")
python3 -c "import numpy, soundfile" 2>/dev/null || pip install -q numpy soundfile
python3 -c "import num2words" 2>/dev/null || pip install -q --no-deps num2words
if [ "$ENGINE" = "kokoro" ]; then
  python3 -c "import kokoro_onnx" 2>/dev/null || pip install -q kokoro-onnx
  mkdir -p .cache/kokoro
  for f in kokoro-v1.0.int8.onnx voices-v1.0.bin; do
    [ -s ".cache/kokoro/$f" ] || { echo "Téléchargement de la voix Kokoro ($f)..."; curl -sSL -o ".cache/kokoro/$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"; }
  done
elif [ "$ENGINE" = "piper" ]; then
  VOICE=$(python3 -c "import json; print(json.load(open('config.json')).get('voice','fr_FR-tom-medium'))")
  if [ ! -f ".cache/voices/vits-piper-$VOICE/$VOICE.onnx" ]; then
    mkdir -p .cache/voices
    curl -sSL "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-$VOICE.tar.bz2" | tar xj -C .cache/voices
  fi
  python3 -c "import piper" 2>/dev/null || pip install -q piper-tts
fi
command -v ffmpeg >/dev/null || { echo "Il faut installer ffmpeg"; exit 1; }
node -e "require('playwright')" 2>/dev/null || [ -d /opt/node-tools/node_modules/playwright ] || npm install -g playwright
