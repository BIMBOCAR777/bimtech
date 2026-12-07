# Vidéo promo Auto24 — 30 secondes (format vertical)

**Fichier : [`auto24-30s.mp4`](auto24-30s.mp4)**
1080×1920 (9:16), 30 images/s, H.264 + AAC, durée 30,0 s.
Son normalisé à −14 LUFS (crête −1 dBTP), le standard de TikTok, Instagram et WhatsApp.

Montage des enregistrements d'écran du site Auto24, avec la voix off de Tony
(ElevenLabs), des sous-titres synchronisés mot à mot et un carton final d'appel à l'action.

## Le message

La vidéo dit clairement que l'on peut **commander directement sur le site**,
et qu'on est alors **mis en relation avec un expert Auto 24 qui valide la commande avec le client**.
C'est dit par la voix off (0:11–0:17), écrit en sous-titres, puis repris sur le carton final.

### Texte de la voix off (voix de Tony)

> Auto 24 ! L'automobile du monde, livrée à Bamako.
> Neuve ou d'occasion, choisissez votre voiture dans notre catalogue…
> ou faites-la importer des États-Unis, de Dubaï ou de Chine.
> Commandez directement sur le site : vous êtes mis en relation avec un expert Auto 24,
> qui valide votre commande avec vous.
> Achat, transport, dédouanement : on s'occupe de tout.
> Auto 24. De la commande… aux clés !

## Déroulé

| Temps | Image (extraits du site) | Voix off |
|---|---|---|
| 0:00 – 0:02 | Le logo AUTO24 qui se dessine | « Auto 24 ! » |
| 0:02 – 0:04 | Accueil : « L'automobile du monde, livrée à Bamako. » | « L'automobile du monde, livrée à Bamako. » |
| 0:04 – 0:08 | « Le catalogue, prêt à partir » puis la grille des véhicules | « Neuve ou d'occasion, choisissez votre voiture dans notre catalogue… » |
| 0:08 – 0:11 | Importation sur commande, « Quelle origine choisir ? », le port | « …ou faites-la importer des États-Unis, de Dubaï ou de Chine. » |
| 0:11 – 0:13 | Clic sur « Je suis intéressé » : le panneau « Votre demande, en 20 secondes » s'ouvre | « Commandez directement sur le site : vous êtes mis en relation… » |
| 0:13 – 0:15 | « Le monde entier, un seul interlocuteur. » | « …avec un expert Auto 24, » |
| 0:15 – 0:17 | Le formulaire WhatsApp, l'aperçu du message et le bouton « Envoyer sur WhatsApp » | « qui valide votre commande avec vous. » |
| 0:17 – 0:21 | Vente de véhicules, Transport & dédouanement, « Votre voiture, devant chez vous » | « Achat, transport, dédouanement : on s'occupe de tout. » |
| 0:21 – 0:25 | « Tout, de la commande aux clés. », puis la Camaro et la Mustang | « Auto 24. De la commande… aux clés ! » |
| 0:25 – 0:30 | Carton final : logo, « Commandez directement sur le site. », « Un expert Auto 24 valide votre commande avec vous. », bouton « Commander maintenant → » | musique |

## À compléter

- **Adresse du site** : un emplacement est prévu sous le bouton du carton final.
  Mettre l'adresse dans `URL = None` en haut de `tools/build_video.py`, puis relancer l'étape 4 ci-dessous.
- **Logo** : le logo utilisé a été découpé dans le pied de page du site.
  Si vous avez le fichier officiel (PNG transparent), remplacez `hi/logo_auto24_clean.png`.

## Comment c'est fabriqué

- **Redressement de l'écran** : les vidéos ont été filmées au téléphone face à l'écran de l'ordinateur.
  Pour chaque image, le haut de la page (sous la barre du navigateur) et le bas de l'écran sont détectés,
  puis la page est redressée (perspective et tremblements verticaux corrigés) et affichée à plat dans une carte arrondie.
- **Montage en rythme** : les coupes tombent sur les temps forts de la musique (123,7 BPM),
  avec un léger zoom d'impact sur les changements de section et des mouvements de caméra lents (Ken Burns) dans chaque plan.
- **Sous-titres** : synchronisés mot à mot sur la voix (le mot prononcé est surligné en rouge Auto24).
- **Mixage** : voix +6 dB avec filtre passe-haut à 80 Hz ; musique baissée de 10,5 dB sous la voix ;
  whooshes sur les changements de section, un clic sur « Je suis intéressé » et un impact sur le carton final.

## Refaire le rendu

Prérequis : Python 3 avec `numpy`, `opencv-python-headless` et `pillow`, plus `ffmpeg` (avec soxr) et la police Inter
(`/usr/share/fonts/opentype/inter/`, paquet `fonts-inter`). Toutes les commandes se lancent depuis ce dossier.

1. Placer les 5 enregistrements d'écran d'origine dans `sources/`. Ils ne sont pas versionnés.

   | Fichier | Durée | Contenu |
   |---|---|---|
   | `clip1.mov` | 3,7 s | intro : logo, puis « L'automobile du monde » |
   | `clip2.mov` | 28,6 s | catalogue et clic sur « Je suis intéressé » |
   | `clip3.mov` | 30,5 s | page À propos (« Le monde entier, un seul interlocuteur »), le port, « Votre voiture, devant chez vous » |
   | `clip4.mov` | 19,9 s | page Services : « Tout, de la commande aux clés », Camaro, importation, vente, transport |
   | `clip5.mov` | 11,5 s | formulaire WhatsApp et Mustang |

2. Audio : `python tools/build_audio.py`, puis `python tools/master_audio.py`.
3. Suivi de l'écran : déjà calculé dans `data/track_final.json`.
   À refaire seulement si l'on change les extraits dans `tools/edl.py` :
   `python tools/track3.py 8` (numéro du plan), puis `python tools/finalize_track.py 8`.
4. Image : `python tools/build_video.py video render/auto24-30s.mp4`.
   Pour un aperçu rapide de quelques images : `python tools/build_video.py stills 3.2,14.6,26.2`.

Le découpage (quel extrait, à quelle vitesse, à quel moment) est dans `tools/edl.py` ;
les cadrages, les sous-titres et le carton final sont dans `tools/build_video.py` ;
le mixage est dans `tools/build_audio.py`.
