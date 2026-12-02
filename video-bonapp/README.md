# Vidéo motion design BonApp

**Fichier final : [`BonApp_motion_design.mp4`](BonApp_motion_design.mp4)**, 40 s, vertical 1080×1920 (TikTok, Reels, statut WhatsApp), 30 i/s, voix off en français, musique et bruitages, sous-titres intégrés.
Image de couverture : [`cover.png`](cover.png).

## Déroulé (voix off)

| Temps | Scène | Voix off |
|---|---|---|
| 0–5 s | Le problème | « Votre restaurant est débordé ? Des commandes perdues ! Cuisine sous pression ! Des clients qui attendent ! » |
| 5–10 s | Révélation | « Stop ! Voici BonApp ! L'application qui gère votre restaurant, pensée pour le Mali. » |
| 10–16 s | 01 · Commande | « Vos clients scannent le QR code, et commandent depuis leur téléphone, à table ou en livraison. » |
| 16–21 s | 02 · Cuisine | « En cuisine, la commande arrive en temps réel, avec une alerte sonore ! Fini les papiers perdus ! » |
| 21–25 s | 03 · Tableau de bord | « Ventes, menu, tables : vous pilotez tout, depuis un seul tableau de bord. » |
| 25–29 s | 04 · Hors ligne | « La connexion coupe ? Pas de panique ! BonApp continue de fonctionner. » |
| 29–34 s | Offre | « Testez BonApp gratuitement, pendant un mois ! Installation et formation offertes ! » |
| 34–40 s | Appel à l'action | « BonApp : votre restaurant passe en mode pro ! Écrivez-nous vite sur WhatsApp ! » |

## Modifier la vidéo

- **Ajouter ton numéro WhatsApp** sous le bouton final : dans `video/index.html`, remplir `window.CONTACT = "+223 …";`, puis relancer `./build.sh`.
- **Changer le texte de la voix off** : modifier `video/script.json` (champ `tts` = texte prononcé, « Bon app » pour que le nom soit bien dit). Les animations et sous-titres se recalent automatiquement sur la nouvelle voix.
- **Tout régénérer** : `./build.sh` (python3, node, ffmpeg et Playwright requis ; il télécharge le modèle de voix au premier lancement).

## Comment c'est fait

- Voix : synthèse vocale Kokoro (voix française), traitée (EQ, compression), vérifiée phrase par phrase avec une transcription automatique.
- Animation : `video/index.html` + `video/anim.js` (GSAP), capturée image par image avec Playwright (`tools/render.js`).
- Son : musique afro-house et bruitages générés par code (`tools/build_audio.py`), donc sans droits d'auteur ; la musique baisse automatiquement quand la voix parle.
- Aperçu dans un navigateur : ouvrir `video/index.html` après un `./build.sh` (clic pour lancer avec le son).

## Série TikTok : 30 vidéos

Le dossier `tiktok/` contient l'analyse de ce qui marche sur TikTok appliquée à BonApp et les 30 scripts (voix off seconde par seconde, déroulé motion design, légende, hashtags, calendrier du 7 décembre au 15 janvier) :

- `tiktok/BonApp_TikTok_30_videos.pdf` : version à lire ou à imprimer
- `tiktok/BonApp_TikTok_30_videos.md` : même contenu, modifiable
- `tiktok/source/` : les scripts sont dans `scripts_data.py`. Pour régénérer le Markdown et le HTML : `python3 gen.py <dossier>` (nécessite `pip install markdown`), puis `node pdf.js <dossier>/doc.html <sortie>.pdf` pour le PDF.
