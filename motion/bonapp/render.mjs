// Rendu de la vidéo image par image (Chromium headless + Three.js) puis encodage H.264.
//   node render.mjs                         → out/bonapp-silent.mp4 (1080×1920, 30 i/s)
//   node render.mjs --stills 1,3.8,9.9      → out/stills/*.png (contrôle rapide)
//   node render.mjs --scale 0.5 --every 2   → brouillon rapide
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { startServer } from './server.mjs';

// Playwright est préinstallé globalement (require le trouve via NODE_PATH)
const { chromium } = createRequire(import.meta.url)('playwright');

const here = path.dirname(new URL(import.meta.url).pathname);
const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : def;
};
const scale = parseFloat(arg('scale', '1'));
const every = parseInt(arg('every', '1'), 10);
const stills = arg('stills', null);
const out = arg('out', path.join(here, 'out', scale === 1 ? 'bonapp-silent.mp4' : 'draft-silent.mp4'));

const server = await startServer(0);
const port = server.address().port;
const browser = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'],
});
const W = Math.round(1080 * scale);
const H = Math.round(1920 * scale);
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
page.on('pageerror', (e) => console.log('[page error]', e.message));
await page.goto(`http://127.0.0.1:${port}/index.html?scale=${scale}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
const { fps, duration } = await page.evaluate(() => ({ fps: window.FPS, duration: window.DURATION }));

const shot = () => page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: W, height: H } });

if (stills) {
  const dir = path.join(here, 'out', 'stills');
  mkdirSync(dir, { recursive: true });
  for (const t of stills.split(',').map(Number)) {
    const t0 = Date.now();
    const n = await page.evaluate((tt) => window.renderAt(tt), t);
    writeFileSync(path.join(dir, `t${t.toFixed(2)}.png`), await shot());
    console.log(`t=${t}s  sous-images=${n}  ${Date.now() - t0} ms`);
  }
} else {
  mkdirSync(path.dirname(out), { recursive: true });
  const ff = spawn('ffmpeg', [
    '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps / every), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', String(fps), '-movflags', '+faststart', out,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const total = Math.round(duration * fps);
  const from = Math.round(parseFloat(arg('from', '0')) * fps);
  const to = Math.min(total, Math.round(parseFloat(arg('to', String(duration))) * fps));
  const t0 = Date.now();
  for (let f = from; f < to; f += every) {
    const n = await page.evaluate((tt) => window.renderAt(tt), f / fps);
    const buf = await shot();
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 30 === 0) {
      const el = (Date.now() - t0) / 1000;
      console.log(`image ${f}/${to}  (${(f / fps).toFixed(1)} s)  sous-images=${n}  ${el.toFixed(0)} s écoulées`);
    }
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log('→', out);
}
await browser.close();
server.close();
