// Mixage : musique + bruitages calés sur la timeline (+ voix off en option), puis
// assemblage avec la vidéo muette.
//   node mix.mjs                → out/bonapp.mp4          (musique + sons)
//   node mix.mjs --voice        → out/bonapp-voix-off.mp4 (musique + sons + voix off)
// Les sons sont dans audio/<nom>.mp3 ; la voix off dans audio/voice.mp3
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { AUDIO, MUSIC, VOICE, DURATION } from './timeline.js';

const here = path.dirname(new URL(import.meta.url).pathname);
const A = (f) => path.join(here, 'audio', f);
const withVoice = process.argv.includes('--voice');
const video = path.join(here, 'out', 'bonapp-silent.mp4');
const out = path.join(here, 'out', withVoice ? 'bonapp-voix-off.mp4' : 'bonapp.mp4');

// Instant du pic d'un son (fenêtres de 10 ms) pour le caler précisément.
function peakOf(file) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-']);
  const x = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const hop = 80;
  let best = 0;
  let bi = 0;
  for (let i = 0; i + hop <= x.length; i += hop) {
    let e = 0;
    for (let j = i; j < i + hop; j++) e += x[j] * x[j];
    if (e > best) { best = e; bi = i; }
  }
  return bi / 8000;
}

const inputs = [];
const filters = [];
const labels = [];
let idx = 0;
const add = (file) => { inputs.push('-i', file); return idx++; };

// musique
const mi = add(A(`${MUSIC.file}.mp3`));
filters.push(
  `[${mi}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=${Math.round(MUSIC.offset * 1000)}:all=1,` +
  `volume=${MUSIC.gain}dB,atrim=0:${DURATION},afade=t=out:st=${DURATION - MUSIC.fadeOut}:d=${MUSIC.fadeOut}[music]`,
);

// bruitages
for (const [k, cue] of AUDIO.entries()) {
  const f = A(`${cue.file}.mp3`);
  const delay = Math.max(0, cue.at - peakOf(f));
  const i = add(f);
  filters.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=${Math.round(delay * 1000)}:all=1,volume=${cue.gain}dB[s${k}]`);
  labels.push(`[s${k}]`);
}

let musicBus = '[music]';
if (withVoice) {
  const vl = [];
  const vf = A('voice.mp3');
  if (!existsSync(vf)) throw new Error(`voix off manquante : ${vf}`);
  for (const [k, v] of VOICE.entries()) {
    const i = add(vf);
    filters.push(
      `[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=${v.from}:${v.to},asetpts=PTS-STARTPTS,` +
      `afade=t=in:d=0.015,afade=t=out:st=${(v.to - v.from - 0.03).toFixed(3)}:d=0.03,` +
      `adelay=${Math.round(v.at * 1000)}:all=1,volume=1dB[v${k}]`,
    );
    vl.push(`[v${k}]`);
  }
  filters.push(`${vl.join('')}amix=inputs=${vl.length}:normalize=0,asplit=2[voice][key]`);
  // la musique baisse automatiquement sous la voix
  filters.push(`[music][key]sidechaincompress=threshold=0.03:ratio=5:attack=25:release=350[mduck]`);
  musicBus = '[mduck]';
  labels.push('[voice]');
}

filters.push(
  `${musicBus}${labels.join('')}amix=inputs=${labels.length + 1}:normalize=0,atrim=0:${DURATION}[mix]`,
);

// 1) mixage brut en WAV
const wav = path.join(here, 'out', withVoice ? 'mix-voix.wav' : 'mix.wav');
execFileSync('ffmpeg', [
  '-v', 'error', '-y', ...inputs, '-filter_complex', filters.join(';'), '-map', '[mix]', '-c:a', 'pcm_f32le', wav,
], { stdio: 'inherit' });

// 2) volume ramené à −14 LUFS (réseaux sociaux), crêtes limitées à −1 dB
const { stderr } = spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
const lufs = parseFloat(stderr.match(/I:\s+(-?[\d.]+) LUFS/g).pop().match(/-?[\d.]+/)[0]);
const gain = -14 - lufs;
console.log(`sonie mesurée ${lufs.toFixed(1)} LUFS → correction ${gain.toFixed(1)} dB`);

// 3) assemblage avec la vidéo
execFileSync('ffmpeg', [
  '-v', 'error', '-y', '-i', video, '-i', wav,
  '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.89:attack=3:release=60:level=false`,
  '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '12M', '-bufsize', '24M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
  '-t', String(DURATION), '-movflags', '+faststart', out,
], { stdio: 'inherit' });
console.log('→', out);
