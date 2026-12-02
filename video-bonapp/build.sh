#!/usr/bin/env bash
# Régénère toute la vidéo BonApp : voix off -> timings -> animation -> musique/bruitages -> MP4.
# Prérequis : python3, node 18+, ffmpeg, Chromium via Playwright (require('playwright')).
set -euo pipefail
S="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$S/models" "$S/work" "$S/video/parts"
cd "$S/models"
pip install -q kokoro-onnx soundfile numpy scipy sherpa-onnx
[ -f kokoro-v1.0.int8.onnx ] || curl -sL -o kokoro-v1.0.int8.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx
[ -f voices-v1.0.bin ] || curl -sL -o voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
cd "$S/video" && [ -d node_modules ] || npm install --silent gsap @fontsource/bricolage-grotesque @fontsource/inter

# 1. Voix off (une phrase = un fichier) puis assemblage + timings mot à mot
python3 "$S/tools/tts.py" "$S" kokoro 1.12
python3 "$S/tools/voice.py" "$S"
ffmpeg -hide_banner -loglevel error -y -i "$S/work/voice_raw.wav" -af "highpass=f=90,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.0:g=3.5,equalizer=f=9000:t=h:w=1:g=2,acompressor=threshold=-20dB:ratio=3.5:attack=4:release=80:makeup=4,loudnorm=I=-15:TP=-1.5:LRA=7" -ar 48000 "$S/work/voice.wav"

# 2. Repères des bruitages (exportés par l'animation) puis musique + mixage
node "$S/tools/render.js" "$S/video" stills 0 "$S/work"
python3 "$S/tools/build_audio.py" "$S/video"
ffmpeg -hide_banner -loglevel error -y -i "$S/video/audio_premix.wav" -af "loudnorm=I=-14:TP=-1.2:LRA=9" -ar 48000 "$S/video/audio_mix.wav"

# 3. Rendu image par image (3 processus en parallèle) puis assemblage
cd "$S/video"
N=$(python3 -c "import json,math; print(math.ceil(json.load(open('timings.json'))['duration']*30))")
A=$((N/3)); B=$((2*N/3))
node "$S/tools/render.js" "$S/video" video parts/p0.mp4 0 $A &
node "$S/tools/render.js" "$S/video" video parts/p1.mp4 $A $B &
node "$S/tools/render.js" "$S/video" video parts/p2.mp4 $B $N &
wait
printf "file 'p0.mp4'\nfile 'p1.mp4'\nfile 'p2.mp4'\n" > parts/list.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i parts/list.txt -i audio_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$S/BonApp_motion_design.mp4"
echo "OK -> $S/BonApp_motion_design.mp4"
