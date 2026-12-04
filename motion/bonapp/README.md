# BonApp — vidéo motion design (iPhone 3D)

Vidéo verticale **1080×1920, 30 i/s, 17 s**, dans le style de la vidéo d'inspiration
(« Gamified Habit Tracker UI » : un iPhone qui flotte, bascule, plonge en gros plan
sur l'écran, tape sur des éléments, fait un tour complet puis revient de face).
L'écran du téléphone affiche **les vrais enregistrements d'écran de BonApp**.

| Fichier livré | Contenu |
|---|---|
| `out/bonapp.mp4` | musique + bruitages (version principale, sans voix) |
| `out/bonapp-voix-off.mp4` | la même avec la voix off française (voix « Tony », ElevenLabs) |

## Le montage

| Temps | Plan | Écran BonApp | Son |
|---|---|---|---|
| 0 → 2,2 s | téléphone de face qui flotte | « Fini le menu taché et les commandes sur un cahier » | intro musique |
| 2,2 → 2,9 s | bascule de profil | défile vers le tableau de bord | whoosh |
| 2,9 → 5,2 s | plongée en gros plan incliné | **nouvelle commande en direct** (191 500 F / 43), tap sur la commande #0427 | whoosh + tap |
| 5,2 → 7,0 s | travelling le long de l'écran | menu QR « Chez Yao », 0 FCFA / 1 clic, Espèces / Orange Money / Wave | whoosh, break musical |
| 7,0 → 8,5 s | recul, le téléphone tourne | « Le rush, c'est en cuisine. Pas dans ton cahier. » | montée |
| 8,8 s | zoom éclair | offre **Pro 35 000 FCFA** | **drop** de la musique |
| 9,84 s | gros plan | tap sur « Passer au Pro », la carte s'illumine | tap |
| 10,5 → 11,3 s | tour complet (whip) | → « Ton restaurant en ligne avant ce soir ! » | whip |
| 12,9 s | face caméra | tap sur « Créer mon restaurant » | tap |
| 13,9 → 17,2 s | le téléphone recule, carte de fin | logo BonApp, « Ton restaurant en ligne, avant ce soir ! », bouton « Commencer gratuitement » | impact |

Tous les temps forts tombent sur les temps de la musique (117,5 BPM).

## Refaire une vidéo de ce style

Prérequis : Node 22, ffmpeg, Chromium/Playwright (déjà présents dans l'environnement Claude Code).

1. **Enregistrements d'écran** — dans `sources.json`, indiquer le chemin des vidéos,
   le recadrage éventuel (`crop` pour enlever des bandes noires) et la plage utile (`from` / `to`).
2. **Extraire les images** — `npm install` puis `node extract.mjs` (images 60 i/s dans `cache/`).
3. **Monter** — tout se règle dans `timeline.js` :
   - `SCREEN` : quel moment de quel enregistrement afficher, et quand ;
   - `TAPS` : où et quand toucher l'écran (`u`, `v` de 0 à 1), bouton pressé, contour lumineux ;
   - `KEYS` : mouvements du téléphone et de la caméra (rotation, distance, point visé, flou) ;
   - `END` : textes de la carte de fin (le HTML est dans `index.html`) ;
   - `AUDIO`, `MUSIC`, `VOICE` : placement des sons, de la musique et de la voix off.
4. **Vérifier** quelques images : `node render.mjs --scale 0.5 --stills 1,4.8,9.9,16`
   (résultat dans `out/stills/`), ou prévisualiser en direct : `node server.mjs` puis ouvrir `/?play&scale=0.5`.
5. **Rendre** : `node render.mjs` (≈ 30 min sur 4 cœurs), puis `node mix.mjs` et `node mix.mjs --voice`.

## Sons

Générés avec ElevenLabs (flow « BonApp motion design — sons ») et rangés dans `audio/` :
`music.mp3` (afro-house 117,5 BPM, sans voix), `whoosh_a/b/c.mp3`, `whip.mp3`, `tap.mp3`,
`impact.mp3`, `voice.mp3` (voix off, voix « Tony – Punchy Ad (BonApp V07) »).

Texte de la voix off :
> Fini le menu taché. Fini le cahier. — Avec BonApp, les commandes arrivent en cuisine, en direct.
> — Menu QR code, paiement Mobile Money. — Prêt en dix minutes. — BonApp. Ton restaurant en ligne… avant ce soir !
