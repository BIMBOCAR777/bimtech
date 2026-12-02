# BonApp × TikTok : 30 vidéos motion design

- **[`30-videos-tiktok-bonapp.md`](30-videos-tiktok-bonapp.md)** (et la version **PDF**) : analyse de ce qui fait marcher une vidéo TikTok, la recette appliquée à BonApp, le calendrier des 30 jours (7 décembre 2026 → 5 janvier 2027), les 30 scripts scène par scène, le suivi des résultats, et les outils utilisés pour la vidéo de 40 s.
- **[`voix-off-30-videos.json`](voix-off-30-videos.json)** : la voix off des 30 vidéos, au même format que `video-bonapp/video/script.json` (champ `tts` = texte prononcé, avec « Bon app » pour que le nom soit bien dit), plus l'accroche, l'animation et la légende de chaque vidéo.
- **`src/`** : le contenu (`data.py`, `analyse.md`) et les scripts qui régénèrent le document (`python3 src/build.py <dossier>` puis `node src/pdf.js <dossier>`).

Le pipeline vidéo (voix, animation, musique, rendu) est sur la branche `claude/friendly-planck-j3556e`, dossier `video-bonapp/`.
