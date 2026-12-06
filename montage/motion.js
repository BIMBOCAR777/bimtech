#!/usr/bin/env node
// Motion design BIMDIGITAL « téléphone 3D » à partir d'un enregistrement d'écran d'app.
//
//   node montage/motion.js montage/projets/<projet>.json
//   node montage/motion.js montage/projets/<projet>.json --apercu 1.2,3.5,8 dossier/
//     (rend seulement les images de ces instants, en JPG, pour vérifier la mise en page)
//
// 1. extrait les écrans utiles de la vidéo de l'app (motion.source) ;
// 2. rend chaque image avec motion/scene.html (Playwright) ;
// 3. fabrique la bande-son (motion/son.py : musique + effets) ;
// 4. assemble la vidéo motion (chemin "source" du projet, un .mov de travail dans sources/) ;
// 5. lance monter.js pour poser l'habillage BIMDIGITAL (accroche, signature, carte de fin).

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const FPS_SOURCE = 25;

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: "inherit" });
}

async function main() {
  const fichierProjet = path.resolve(process.argv[2] || "");
  const iApercu = process.argv.indexOf("--apercu");
  const apercu = iApercu > 0 ? { temps: process.argv[iApercu + 1].split(",").map(Number), dossier: path.resolve(process.argv[iApercu + 2] || "apercu") } : null;
  if (!process.argv[2] || !fs.existsSync(fichierProjet)) {
    console.error("Usage : node montage/motion.js montage/projets/<projet>.json");
    process.exit(1);
  }
  const dossierProjet = path.dirname(fichierProjet);
  const projet = JSON.parse(fs.readFileSync(fichierProjet, "utf8"));
  const m = projet.motion;
  const sourceApp = path.resolve(dossierProjet, m.source);
  const sortieMotion = path.resolve(dossierProjet, projet.source);
  fs.mkdirSync(path.dirname(sortieMotion), { recursive: true });
  const fps = m.fps || 30;

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "motion-"));
  try {
    // 1. Écrans de l'app
    const images = path.join(tmp, "app");
    const scenes = [];
    for (const s of m.scenes) {
      const sc = { ...s };
      if (s.source) {
        const d = path.join(images, s.id);
        fs.mkdirSync(d, { recursive: true });
        if (s.source.type === "video") {
          run("ffmpeg", ["-v", "error", "-y", "-ss", String(s.source.de), "-to", String(s.source.a), "-i", sourceApp,
            "-vf", `fps=${FPS_SOURCE}`, "-q:v", "2", path.join(d, "%05d.jpg")]);
        } else {
          run("ffmpeg", ["-v", "error", "-y", "-ss", String(s.source.t), "-i", sourceApp, "-frames:v", "1", "-q:v", "2", path.join(d, "00001.jpg")]);
        }
        sc.nbImages = fs.readdirSync(d).length;
      }
      scenes.push(sc);
    }

    // 2. Rendu image par image
    const rendu = path.join(tmp, "rendu");
    fs.mkdirSync(rendu);
    const nb = Math.round(m.duree * fps);
    const aRendre = apercu ? apercu.temps.map((t) => Math.round(t * fps)) : [...Array(nb).keys()];
    const navigateur = await chromium.launch();
    const page = await navigateur.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => console.error("Erreur page :", e.message));
    await page.goto("file://" + path.join(__dirname, "motion", "scene.html"));
    await page.evaluate((cfg) => window.init(cfg), { scenes, images: "file://" + images, fpsSource: FPS_SOURCE });
    const t0 = Date.now();
    if (apercu) fs.mkdirSync(apercu.dossier, { recursive: true });
    for (const i of aRendre) {
      await page.evaluate(([t, k]) => window.seek(t, k), [i / fps, i]);
      const nom = apercu ? path.join(apercu.dossier, `t${(i / fps).toFixed(2)}.jpg`) : path.join(rendu, String(i).padStart(5, "0") + ".jpg");
      await page.screenshot({ path: nom, type: "jpeg", quality: 95 });
      if (i % 120 === 0) console.log(`  image ${i}/${nb} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    }
    await navigateur.close();
    if (apercu) { console.log("Aperçu : " + apercu.dossier); return; }
    console.log(`Rendu : ${nb} images en ${((Date.now() - t0) / 1000).toFixed(0)} s.`);

    // 3. Bande-son
    const son = path.join(tmp, "son.wav");
    run("python3", [path.join(__dirname, "motion", "son.py"), fichierProjet, son]);

    // 4. Vidéo motion (avec le son, avant habillage)
    run("ffmpeg", ["-v", "error", "-y", "-framerate", String(fps), "-i", path.join(rendu, "%05d.jpg"), "-i", son,
      "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p",
      "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
      "-c:a", "pcm_s16le", "-shortest", sortieMotion]);
    console.log("Vidéo motion : " + sortieMotion);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // 5. Habillage BIMDIGITAL
  run("node", [path.join(__dirname, "monter.js"), fichierProjet]);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
