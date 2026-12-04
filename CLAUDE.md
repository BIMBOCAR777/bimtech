# Mémoire du projet (BonApp / BIMDIGITAL)

Ce fichier sert de mémoire pour les prochaines tâches : le relire avant toute nouvelle vidéo.

- **Toujours répondre en français.**
- Projet : BonApp, application pour restaurants à Bamako (Mali). Compte TikTok « BONAPP | App pour restaurants ».
- Série de 30 vidéos TikTok décrite dans le PDF « BonApp TikTok 30 vidéos » ; les scripts (voix off mot pour mot du PDF
  + animations) sont dans `video-bonapp/scripts/V01.json` … `V30.json`.

## Voix off : TONY pour toutes les vidéos à venir

**Décision de l'utilisateur : toutes les vidéos à venir se font avec la voix de Tony (V07 à V30 sont déjà faites avec elle).**

| Réglage | Valeur |
|---|---|
| Voix | **« Tony - Punchy Ad & Social »**, bibliothèque ElevenLabs (ajoutée au compte de l'utilisateur) |
| voice_id | `fsYODoWLWYJ5ai6CAN3M` |
| Style | voix d'homme française, accent africain léger, souriante, faite pour la pub et les réseaux |
| Moteur | ElevenLabs, hôte `api.us.elevenlabs.io`, modèle `eleven_multilingual_v2` |
| voice_settings | stabilité 0.55, similarity_boost 0.8, style 0.35 |
| Vitesse | 1.08 (montée automatique jusqu'à 1.15 si la vidéo dépasse sa durée cible) |

C'est la voix par défaut de `video-bonapp/config.json` : une vidéo **sans** clé `elevenlabs` dans son script prend Tony.
Ne pas changer de voix sans que l'utilisateur le demande.

Voix des vidéos déjà faites (figées dans leur script, pour qu'elles gardent leur voix si on les refait) :

| Vidéos | Voix |
|---|---|
| V01, V02 | Kokoro `ff_siwis` (hors ligne) — à refaire avec Tony si l'utilisateur le demande |
| V03, V04 | « BIM », voix clonée de l'utilisateur (`XarN0a69t2qNP98zCW6S`) |
| V05, V06 | « BIM 2 », 2ᵉ voix clonée (`HED8WUouCB5s7fYahzQG`), **style 0** (à 0.35 elle invente des mots) |
| V07 | Tony |
| V08 → V30 | Tony (refaites le 3 décembre) |

## Style visuel des prochaines vidéos (décidé le 4 décembre)

**Décision de l'utilisateur : les prochaines vidéos s'inspirent du style de `video-bonapp/references/style_01_carte-mots-cles.png`**
(capture d'une vidéo du compte « Saran » sur Teliman). On reprend le **style**, pas la marque : logo BonApp, vrais écrans BonApp.
La voix reste Tony.

- Fond gris très clair, un peu bleuté ; en bas, un sol en perspective avec une grille fine (effet studio 3D).
- Logo de la marque en haut, au centre.
- Une grande **carte crème** qui flotte : coins arrondis, texture de petits points, ombre douce.
- Une **pilule bleu électrique**, texte blanc gras, qui donne le contexte (ex. « aujourd'hui, dans la rue »).
- Une **vraie photo**, coins arrondis et ombre (pas d'illustration).
- Phrases courtes en sans-serif (gris foncé, puis mot gras). Le **mot-clé** en **serif italique blanc dans un grand bloc bleu** ;
  un 2ᵉ mot surligné en serif italique sur fond gris-bleu.
- Logo d'entreprise dans une tuile blanche arrondie avec ombre.
- **Sous-titre un mot à la fois**, gros, noir, centré sous la carte.
- En bas, **3 tuiles-icônes blanches façon appli** (épingle rouge, moto, flèche rouge), un mot-clé sous chacune : le résumé
  de ce qui vient d'être dit.
- Couleurs relevées : bleu électrique ≈ `#1F24F0`, rouge ≈ `#E8264B`, orange ≈ `#F5A21E`, crème ≈ `#F7F3EC`, fond ≈ `#E8E9EF`.
- Polices : Inter (installée) + une serif italique élégante (Instrument Serif ou Playfair Display italique, **à installer** :
  le conteneur n'a que DejaVu/Liberation/FreeSerif).

**Adaptation à BonApp** (images-test : `video-bonapp/style2/frames.html`, polices dans `video-bonapp/assets/fonts/`) :
le bleu de la référence devient l'**orange BonApp**. Identité relevée sur le site (`references/bonapp_site_*.png`) :

- Couleurs : orange `#CE4710`, crème `#FAF5EF`, texte `#1D1613`, vert « En direct » `#3F7855`.
- Logo : carré orange arrondi avec une cloche blanche, puis « BonApp » en gras.
- Signature du site : « Fini le menu taché et les commandes sur ~~un cahier~~ *BonApp !* » (rayure orange + écriture manuscrite).
- Messages du site : « Pour maquis, fast-foods, restos et traiteurs », « Gratuit pour démarrer », « Sans carte bancaire »,
  « Prêt en 10 minutes », paiement Mobile Money (Wave) ou espèces.
- Écrans réels : tableau de bord « Commandes du jour » (ventes, nombre de commandes, colonnes Nouvelles / En cuisine),
  notification « Nouvelle commande · Table 4 · 6 500 F · payé par Wave », menu client « Chez Yao » (Plats, Grillades,
  Boissons ; Attiéké poisson 3 000 F, Poulet braisé 4 500 F, Alloco 1 000 F, Jus de bissap 500 F).

En attente de l'utilisateur : la **vidéo de référence en MP4** (le lien TikTok est bloqué par le réseau du conteneur) pour le
rythme et les animations ; idéalement aussi de vraies photos de restos à Bamako.

## Règles de la voix

- **Toujours une voix off sur chaque vidéo.** Jamais de vidéo avec seulement de la musique.
- Voix **dynamique, naturelle, pas robotique**, et **tout s'enchaîne, sans blancs** :
  0,06 s entre deux phrases (`gap`), silences internes raccourcis à 0,18 s max (`max_pause`), pas de longues pauses `hold`.
- Prononciation pour ElevenLabs (`PRON_ELEVEN` dans `tools/audio.py`) : nombres écrits en lettres avant la synthèse
  (« 2 500 » se prononçait mal), « Écris : TikTok, sur WhatsApp », « C.F.A. », « Bon App ».
- Une vidéo peut avoir sa propre voix : clé `"elevenlabs": {"voice_id", "voice_name", "voice_settings"}` dans son script.
- Une phrase ratée (mots inventés) se refait avec `"seed": <nombre>` sur le beat : nouvelle prise, même texte.
- Ne plus utiliser Piper. Kokoro (`ff_siwis`, vitesse 1.12) seulement en secours si ElevenLabs est inaccessible.

## Clé API ElevenLabs

- **Jamais écrite dans le dépôt** ni dans un fichier commité. Elle se passe par la variable `ELEVENLABS_API_KEY`
  ou par un secret réseau de l'environnement cloud (hôte `api.us.elevenlabs.io`, en-tête `xi-api-key`).
- Ne jamais demander à l'utilisateur de la coller dans la discussion : ouvrir le formulaire sécurisé (request_credential).
- Les phrases générées sont gardées dans `video-bonapp/.cache/tts/` : refaire une vidéo ne coûte des crédits que pour
  les phrases modifiées. Abonnement Starter : environ 38 000 caractères par mois ; une vidéo ≈ 250 à 400 caractères.

## Fabriquer et vérifier

```bash
cd video-bonapp
ELEVENLABS_API_KEY=... JOBS=3 ./build.sh V08 V09 V10   # voix + animation + son -> videos/, covers/, PUBLICATION.md
python3 tools/check_voice.py V08 V09 V10               # transcription Whisper de chaque phrase
```

Avant de livrer, pour chaque vidéo :
1. `check_voice.py` : des **mots en plus** = raté de la voix, à refaire (seed ou reformulation) ;
   un mot mal entendu à cause de l'accent est normal.
2. Regarder quelques images (bande de 10 images avec ffmpeg) : **pas d'écran vide pendant que la voix parle**,
   sous-titres lisibles, rien qui déborde.
3. Commiter sur la branche de travail, pousser, envoyer les vidéos à l'utilisateur.

Format : 1080 × 1920, 30 i/s, sous-titres intégrés, musique et bruitages générés par le code (pas de son sous droits).

## À compléter par l'utilisateur (ne pas publier sans)

| Vidéo | Info manquante (`video-bonapp/config.json`) |
|---|---|
| V07 et toutes les fins « Écris TIKTOK sur WhatsApp » | numéro WhatsApp : `whatsapp_display` |
| V10 | tarif après le mois d'essai : `price_after_trial` |
| V25 | temps mesuré en 3G : `test_3g_seconds` + vraie capture filmée : `capture_3g` |

Rappels de publication : activer « contenu généré par IA » sur TikTok (voix de synthèse ou clonée) ; les écrans BonApp
sont des maquettes (vraies captures demandées pour V13) ; les montants sont illustratifs. Calendrier dans `PUBLICATION.md`
(première publication : lundi 7 décembre, V01).

Quand le tarif (V10) ou le temps 3G (V25) seront connus : remplir `config.json`, puis refaire seulement ces vidéos
(`./build.sh V10 V25`) ; la voix ne régénère que la phrase qui change.
