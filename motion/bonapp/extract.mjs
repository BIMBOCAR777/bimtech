// Extrait les images des enregistrements d'écran (60 i/s) vers cache/frames/<nom>/NNNN.jpg
// Usage : node extract.mjs            (toutes les sources de sources.json)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const sources = JSON.parse(readFileSync(path.join(here, 'sources.json'), 'utf8'));
const manifest = {};

for (const [name, src] of Object.entries(sources)) {
  if (name.startsWith('_')) continue;
  const out = path.join(here, 'cache', 'frames', name);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const filters = [];
  if (src.crop) filters.push(`crop=${src.crop}`);
  filters.push('fps=60');
  execFileSync('ffmpeg', [
    '-v', 'error', '-y',
    '-ss', String(src.from), '-to', String(src.to), '-i', src.file,
    '-vf', filters.join(','), '-q:v', '2', path.join(out, '%04d.jpg'),
  ], { stdio: 'inherit' });
  const count = readdirSync(out).filter((f) => f.endsWith('.jpg')).length;
  manifest[name] = { from: src.from, fps: 60, count };
  console.log(`${name}: ${count} images`);
}
writeFileSync(path.join(here, 'cache', 'frames', 'manifest.json'), JSON.stringify(manifest, null, 2));
