// node render.js <dir> stills t1,t2,...  |  node render.js <dir> video <out.mp4> [from] [to]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const [dir, mode, a1, a2, a3] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await page.goto('file://' + dir + '/index.html?render=1');
  await page.waitForFunction('window.READY === true', null, { timeout: 30000 });
  const dur = await page.evaluate('window.DURATION');
  fs.writeFileSync(dir + '/cues.json', JSON.stringify(await page.evaluate('window.CUES'), null, 1));
  if (mode === 'stills') {
    for (const t of a1.split(',').map(Number)) {
      await page.evaluate(t => window.seek(t), t);
      await page.screenshot({ path: `${a2 || dir + '/stills'}/t${t.toFixed(2)}.png` });
    }
  } else {
    const fps = 30, N = Math.ceil(dur * fps);
    const from = a2 ? +a2 : 0, to = a3 ? +a3 : N;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(fps), a1], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let i = from; i < to; i++) {
      await page.evaluate(t => window.seek(t), i / fps);
      const buf = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if ((i - from) % 150 === 0) console.log(`frame ${i}/${to} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
