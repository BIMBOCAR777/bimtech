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

Vidéo de référence en MP4 reçue et analysée (le 4 décembre). Toujours utile : de vraies photos de restos à Bamako.

## Série 2 : 30 épisodes au nouveau style (commencée le 4 décembre)

L'utilisateur envoie un **brief par épisode** (scènes, textes à l'écran, voix off, sons, légende, hashtags) : le suivre à la lettre.
Voix : Tony. Couleurs du brief : orange `#CF450C`, encre `#1A1410`, crème `#FBF7F1` ; menu client vert forêt `#1F4D3A` + crème ;
écran du restaurateur noir + or `#D4A84A`. Polices : Bricolage Grotesque (gras), Instrument Serif italique (mots-clés), Caveat (manuscrit).

**Formule virale tirée de la vidéo de référence** : accroche-paradoxe en question → boucle ouverte → ancrage local (Bamako,
maquis, samedi soir) → petite histoire avec prénoms, heures, chiffres → retournement → mécanisme simple en 3 étapes →
contraste (« Moins de cris. Plus de service. ») → à retenir → appel à l'action + épisode suivant.
Grammaire visuelle : la carte se remplit pièce par pièce, pilules de contexte, puces (chips), mot-clé en bloc orange serif
italique, compteurs, tampons, transitions en flou, 3 tuiles-icônes de résumé par scène, sous-titres par groupes de 4 mots
avec le mot-clé surligné.

| Épisode | Titre | État |
|---|---|---|
| EP01 | Le cahier du samedi soir | fait le 4 décembre (47,9 s) — à publier, textes dans `serie2/PUBLICATION.md` |
| EP02 | Le menu taché | fait le 8 décembre (45,3 s) |
| EP03 | Les comptes du soir | fait le 8 décembre (48,8 s) — chiffres du tableau de bord = démo (affiché à l'écran) |
| EP04 | BonApp en 60 secondes | fait le 8 décembre (44,7 s) |
| EP05 | Commencer à 0 franc | fait le 16 décembre (39,5 s) avec **Liam** (voix de base gratuite) — à refaire avec Tony après le Starter |
| EP06 | Starter, Pro ou Business ? | fait le 16 décembre (42,8 s), voix Liam — à refaire avec Tony |
| EP07 | Je crée un restaurant en 2 minutes | fait le 16 décembre (39,8 s), voix Liam — à refaire avec Tony. Chrono « 1:52 » à vérifier sur une vraie inscription |
| EP08 | Payer ton abonnement par Mobile Money | fait le 16 décembre (40,8 s), voix Liam — à refaire avec Tony. Page de paiement = maquette neutre ; faire un vrai paiement avant publication |

Calendrier de publication EP01-EP08 (du lundi 21 au mercredi 30 décembre, 10h00 en semaine car la série 1 occupe 15h30,
EP03 à 22h45, pas d'épisode à Noël) : dans `serie2/PUBLICATION.md`.

Le brief des 30 épisodes (scènes, textes, voix off, légendes), envoyé le 8 décembre, est rangé dans
`video-bonapp/serie2/brief/serie-tiktok-bonapp.md`. Voix off EP05 à EP30 : 20 629 caractères (≈ 20 600 crédits avec
`eleven_multilingual_v2`, 1 crédit par caractère) ; EP05 à EP16 ≈ 9 500 crédits, EP17 à EP30 ≈ 11 100 crédits.

**Nouveau compte ElevenLabs (16 décembre)** : l'utilisateur veut faire la suite avec un nouveau compte de 10 000 crédits
(= l'offre gratuite). Avant de générer : vérifier avec `account_get_usage` que le connecteur pointe bien sur ce compte,
que Tony y est (bibliothèque → « Mes voix »), et rappeler que l'offre gratuite n'a pas de licence commerciale. Durées : la voix de Tony sans blancs donne
≈ 45 s là où le brief annonce 53-57 s ; accepté comme pour EP01.

**Composants ajoutés pour EP02-EP04** (`style2/engine2b.js`, `style2/style2b.css`, icônes `style2/icons2.js`) :
dessins `papermenu` (menu papier taché, prix raturé au stylo), `reader`, `night` (23 h, la caisse), `bills`, `notifs`,
`slate` (ardoise), `worried`, `entrance` (devant le maquis), `qrtable` (QR posé à côté du piment), `taxi`, `img` (photo de plat) ;
composants `num` (gros numéro d'étape), `strikes` (liste barrée), `icon`, `admin` (téléphone du restaurateur noir et or :
modifier un prix, ajouter un plat, plat épuisé, inscription, fiche de commande « Encaissé »), `dash` (tableau de bord,
étiquette « Exemple de démo »), `cmenu` (menu client mis à jour en direct), `order` (scan → panier → sur place / à emporter /
livraison → valider), `track` (suivi du client). Statuts de commande sur la tablette : `"status": [[mot, texte, ton], …]`.
Données de démo : Maquis Chez Awa, CMD-0042 table 5, plats et prix du brief.

**Nouveau compte, état au 16 décembre** : la clé API du nouveau compte marche par le secret réseau sur l'hôte
**`api.elevenlabs.io`** (pas `api.us.`). Tony y est ajouté (« Mes voix »). Mais l'offre gratuite refuse les voix de la
bibliothèque par l'API (« paid_plan_required ») : l'utilisateur a d'abord voulu attendre le Starter, puis a choisi
de faire EP05-EP08 tout de suite avec **Liam** (`TX3LPaxmHKxFdv7VOQHJ`, voix de base, accent anglophone), clé `elevenlabs`
dans ces 4 scripts. Pour les refaire avec Tony : retirer cette clé et supprimer `.cache/tts/imports/EPxx_take.*`. Ensuite : `python3 -I tools/eleven_take.py EP05 EP06 EP07 EP08`
(une prise par épisode, vérifie les crédits avant, aucun nouvel essai automatique), puis `./build2.sh EP05 …`.

**Composants ajoutés pour EP05-EP08** (`style2/engine2c.js`, `style2/style2c.css`, icônes `style2/icons3.js`) :
dessins `kiosk` (petit maquis de jour), `wallet` (portefeuille sans carte → téléphone) ; composants `big` (panneau à gros texte),
`counters`, `plan` (fiche d'une formule, option `zoom`), `stairs` (escalier des formules), `chrono` (en haut à droite, sur
plusieurs scènes), `admin` + `alert` (limite atteinte), `web` (téléphone à plusieurs écrans : `home`, `plans`, `form`, `code`,
`space`, `pay`, `confirm`). Avec `"over": true`, le téléphone `web` reste d'une scène à l'autre ; chaque écran vise sa scène
avec `"scene": i` et le téléphone sort à `outScene` / `outAt`.

**Tester sans crédits** : `python3 -I tools/placeholder_take.py serie2/scripts/EPxx.json <dossier>` fabrique une voix provisoire
(bips calés sur la longueur des mots, ≈ la durée de Tony), puis `node tools/render.js stills serie2/scripts/EPxx.json <dossier> auto`.
Ne jamais écrire cette voix provisoire dans `.cache/tts/imports`.

**Fabriquer** :

```bash
cd video-bonapp
./build2.sh EP01            # -> serie2/videos/<file>, serie2/covers/, travail dans serie2/build/EP01/
```

- Script : `serie2/scripts/EPxx.json`, `"engine": "style2"` (lecteur `style2/player.html` + `style2/engine2.js`,
  icônes dessinées dans `style2/icons.js`, plats découpés dans `style2/img/`).
- Chaque élément apparaît **sur un mot de la voix** : `"at": "cahier"`, `"cahier+0.2"`, `"table#2"` (2ᵉ « table »),
  `"start"`, `"end-0.5"` ou un nombre (secondes après le début de la scène). Un mot introuvable arrête le rendu (liste d'erreurs).
- Horodatage des mots : `"words": true` dans le script.
- **Voix par le connecteur ElevenLabs** (quand la clé API ne marche pas) : générer toute la voix off en **une seule prise**
  avec Tony (`creative_generate_speech`, horodatage des mots), la télécharger dans
  `.cache/tts/imports/EPxx_tony.mp3` + `EPxx_tony.words.json` ; `build2.sh` la découpe alors par phrase
  (`audio.py import`) au lieu d'appeler l'API. EP01 a été fait ainsi (≈ 780 crédits).
- Vérifier la voix : `python3 tools/check_voice.py EP02 EP03` (Whisper, sherpa-onnx ; lit `serie2/build/EPxx/`).
  Dans un conteneur neuf : `pip install sherpa-onnx` puis télécharger le modèle (commande affichée par l'outil).
- Contrôle rapide de la mise en page avant la vidéo : `node tools/render.js stills serie2/scripts/EPxx.json serie2/build/EPxx auto`
  (après `audio.py import`). Toujours regarder : pas de carte vide pendant que la voix parle, rien qui se chevauche.
- Crédits ElevenLabs : une prise par épisode, `generations_count` **1** (sinon 2 prises facturées).

**Clé API (4 décembre)** : le secret réseau « Clé API ElevenLabs » de l'environnement contient l'**identifiant** de la clé,
pas la clé `sk_…` ; le proxy écrase l'en-tête `xi-api-key`, donc l'API répond « API key ID used as API key ».
L'utilisateur doit remplacer la valeur du secret (réglages de l'environnement → secrets réseau).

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
