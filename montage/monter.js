#!/usr/bin/env node
// Montage BIMDIGITAL : recadre la source en 9:16, pose l'habillage (accroche,
// signature, carte de fin) et prépare le son pour TikTok / statut WhatsApp.
//
//   node montage/monter.js montage/projets/bonapp-promo.json [--source x.mp4] [--sortie y.mp4]
//
// Besoin : ffmpeg, Node et Playwright (Chromium).

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const FPS = 30;
const W = 1080;
const H = 1920;

function lireArgs() {
  const args = process.argv.slice(2);
  const opts = { projet: null, source: null, sortie: null };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--source") opts.source = args[++i];
    else if (args[i] === "--sortie") opts.sortie = args[++i];
    else opts.projet = args[i];
  }
  if (!opts.projet) {
    console.error("Usage : node montage/monter.js montage/projets/<projet>.json [--source x.mp4] [--sortie y.mp4]");
    process.exit(1);
  }
  return opts;
}

function ffmpeg(args) {
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
}

async function rendreHabillage(habillage, duree, dossier) {
  const nbImages = Math.ceil(duree * FPS);
  const navigateur = await chromium.launch();
  const page = await navigateur.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto("file://" + path.join(__dirname, "identite", "habillage.html"));
  await page.evaluate((cfg) => window.init(cfg), { ...habillage, duree });

  let cleePrecedente = null;
  let fichierPrecedent = null;
  let rendues = 0;
  for (let i = 0; i < nbImages; i++) {
    const t = i / FPS;
    const cle = await page.evaluate((x) => window.seek(x), t);
    const fichier = path.join(dossier, String(i).padStart(5, "0") + ".png");
    if (cle === cleePrecedente) {
      fs.linkSync(fichierPrecedent, fichier); // image identique : pas de nouvelle capture
    } else {
      await page.screenshot({ path: fichier, omitBackground: true });
      rendues++;
    }
    cleePrecedente = cle;
    fichierPrecedent = fichier;
  }
  await navigateur.close();
  console.log(`Habillage : ${nbImages} images (${rendues} rendues).`);
  return nbImages;
}

async function main() {
  const opts = lireArgs();
  const fichierProjet = path.resolve(opts.projet);
  const dossierProjet = path.dirname(fichierProjet);
  const projet = JSON.parse(fs.readFileSync(fichierProjet, "utf8"));
  const source = path.resolve(opts.source || path.join(dossierProjet, projet.source));
  const sortie = path.resolve(opts.sortie || path.join(dossierProjet, projet.sortie));
  if (!fs.existsSync(source)) throw new Error("Source introuvable : " + source);
  fs.mkdirSync(path.dirname(sortie), { recursive: true });

  const { cadrage: c, video, audio, habillage } = projet;
  const fondu = audio.fondu_raccord || 0;
  const duree = audio.morceaux.reduce((s, [a, b]) => s + (b - a), 0) - fondu * (audio.morceaux.length - 1);
  console.log(`Durée finale : ${duree.toFixed(2)} s`);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "montage-"));
  try {
    await rendreHabillage(habillage, duree, tmp);

    // Son (1re passe, à part pour éviter tout blocage entre flux) : morceaux de la
    // musique source, chacun lu comme une entrée séparée, raccords en fondu, volume TikTok.
    const son = path.join(tmp, "son.wav");
    const entreesSon = [];
    audio.morceaux.forEach(([a, b]) => entreesSon.push("-ss", String(a), "-t", (b - a).toFixed(3), "-i", source));
    const filtresSon = [];
    let courant = "[0:a]";
    for (let i = 1; i < audio.morceaux.length; i++) {
      filtresSon.push(`${courant}[${i}:a]acrossfade=d=${fondu}:c1=qsin:c2=qsin[x${i}]`);
      courant = `[x${i}]`;
    }
    filtresSon.push(
      `${courant}afade=t=in:d=0.06,afade=t=out:st=${(duree - 0.3).toFixed(3)}:d=0.3,` +
        `loudnorm=I=${audio.loudness_lufs || -14}:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:level=disabled,` +
        `apad=whole_dur=${duree.toFixed(3)},atrim=duration=${duree.toFixed(3)}[a]`
    );
    ffmpeg([...entreesSon, "-vn", "-filter_complex", filtresSon.join(";"), "-map", "[a]", "-c:a", "pcm_s16le", son]);

    // Image (2e passe) : la source joue jusqu'à 1 s après l'arrivée de la carte de fin, puis se fige dessous.
    const dureeImage = habillage.fin.debut + 1;
    const filtres = [
      `[0:v]trim=start=${video.debut}:duration=${dureeImage},setpts=PTS-STARTPTS,` +
        `crop=${c.largeur}:${c.hauteur}:${c.x}:${c.y},scale=${W}:${H}:flags=lanczos,setsar=1,fps=${FPS},` +
        `tpad=stop_mode=clone:stop_duration=${Math.ceil(duree)},trim=duration=${duree.toFixed(3)}[fond]`,
      `[1:v]format=rgba[calque]`,
      `[fond][calque]overlay=0:0:format=auto:eof_action=repeat,format=yuv420p[v]`,
    ];

    ffmpeg([
      "-an", "-i", source,
      "-framerate", String(FPS), "-i", path.join(tmp, "%05d.png"),
      "-i", son,
      "-filter_complex", filtres.join(";"),
      "-map", "[v]", "-map", "2:a",
      "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high", "-pix_fmt", "yuv420p",
      "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
      "-r", String(FPS),
      "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
      "-movflags", "+faststart",
      sortie,
    ]);

    // Couverture (1re image avec l'accroche) pour TikTok.
    const couverture = sortie.replace(/\.mp4$/, "-couverture.jpg");
    ffmpeg(["-ss", "0.5", "-i", sortie, "-frames:v", "1", "-q:v", "2", couverture]);

    console.log("Vidéo : " + sortie);
    console.log("Couverture : " + couverture);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
