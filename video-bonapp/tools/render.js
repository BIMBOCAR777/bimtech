#!/usr/bin/env node
/* BonApp TikTok — rendu image par image avec Chromium (Playwright) puis ffmpeg.
 *
 *   node tools/render.js video  <script.json> <build>      -> build/video.mp4 + build/events.json
 *   node tools/render.js stills <script.json> <build> 0.5,3,8   -> build/still_*.jpg (contrôle)
 *   node tools/render.js cover  <script.json> <out.jpg>     -> image de couverture
 */
"use strict";
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
let chromium;
try { ({ chromium } = require("playwright")); } catch (e) { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }

const ROOT = path.resolve(__dirname, "..");
const PLAYERS = { style1: path.join(ROOT, "engine", "player.html"), style2: path.join(ROOT, "style2", "player.html") };

async function open(script) {
  const PLAYER = "file://" + PLAYERS[(script && script.engine) || "style1"];
  const opts = {};
  if (process.env.CHROMIUM_PATH) opts.executablePath = process.env.CHROMIUM_PATH;
  const browser = await chromium.launch(opts);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { console.error("Erreur dans la page :", e.message); process.exitCode = 1; });
  page.on("console", (m) => { if (m.type() === "error") console.error("console:", m.text()); });
  await page.goto(PLAYER);
  await page.evaluate(() => document.fonts.ready);
  return { browser, page };
}

function readJSON(p) { return JSON.parse(fs.readFileSync(p, "utf8")); }

async function load(page, scriptPath, build) {
  const script = readJSON(scriptPath);
  const timing = readJSON(path.join(build, "timing.json"));
  const cfg = readJSON(path.join(ROOT, "config.json"));
  const info = await page.evaluate(([s, t, c]) => BA.load(s, t, c), [script, timing, cfg]);
  if (info.errors && info.errors.length) { console.error("Script à corriger :\n  " + info.errors.join("\n  ")); process.exitCode = 1; }
  // force le chargement des polices utilisées par la vidéo (emoji compris)
  await page.evaluate((T) => { for (let i = 0; i <= 10; i++) BA.seek((T * i) / 10); return document.fonts.ready; }, info.total);
  // toutes les polices déclarées (@font-face) chargées d'avance : sinon un texte qui n'apparaît qu'au milieu
  // de la vidéo (ex. l'ardoise écrite à la main) reste invisible le temps que sa police se charge
  await page.evaluate(() => Promise.all([...document.fonts].map((f) => f.load().catch(() => null))));
  await page.waitForTimeout(150);
  return { script, timing, cfg, info };
}

async function grab(cdp, quality = 92) {
  const r = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality, optimizeForSpeed: true });
  return Buffer.from(r.data, "base64");
}

async function video(scriptPath, build) {
  const { browser, page } = await open(readJSON(scriptPath));
  const { info, cfg } = await load(page, scriptPath, build);
  fs.writeFileSync(path.join(build, "events.json"), JSON.stringify({ sfx: info.sfx, overlays: info.overlays, music: info.music }, null, 1));
  const fps = cfg.fps || 30;
  const n = Math.ceil(info.total * fps);
  const out = path.join(build, "video.mp4");
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high", "-r", String(fps), out], { stdio: ["pipe", "inherit", "inherit"] });
  const cdp = await page.context().newCDPSession(page);
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => BA.seek(t), i / fps);
    const buf = await grab(cdp, 93);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await new Promise((r, j) => ff.on("close", (c) => (c === 0 ? r() : j(new Error("ffmpeg " + c)))));
  await browser.close();
  console.log(`  ${n} images en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

async function stills(scriptPath, build, times) {
  const { browser, page } = await open(readJSON(scriptPath));
  const { info } = await load(page, scriptPath, build);
  const cdp = await page.context().newCDPSession(page);
  const ts = times === "auto" ? [] : times.split(",").map(Number);
  if (times === "auto") { // une image au milieu de chaque beat + la dernière
    const tm = readJSON(path.join(build, "timing.json"));
    tm.beats.forEach((b) => ts.push(+(b.start + Math.min(b.dur * 0.6, b.dur - 0.1)).toFixed(2)));
  }
  for (const t of ts) {
    await page.evaluate((x) => BA.seek(x), t);
    fs.writeFileSync(path.join(build, `still_${String(t.toFixed(2)).padStart(6, "0")}.jpg`), await grab(cdp, 85));
  }
  await browser.close();
  console.log("  " + ts.length + " images de contrôle, durée " + info.total + " s");
}

async function cover(scriptPath, outFile) {
  const script = readJSON(scriptPath);
  const { browser, page } = await open(script);
  await page.evaluate((s) => BA.cover(s), script);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(100);
  await page.screenshot({ path: outFile, type: "jpeg", quality: 92 });
  await browser.close();
}

(async () => {
  const [mode, a, b, c] = process.argv.slice(2);
  if (mode === "video") await video(a, b);
  else if (mode === "stills") await stills(a, b, c || "auto");
  else if (mode === "cover") await cover(a, b);
  else { console.error("usage : render.js video|stills|cover ..."); process.exit(2); }
})().catch((e) => { console.error(e); process.exit(1); });
