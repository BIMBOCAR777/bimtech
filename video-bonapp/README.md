# BonApp · 30 vidéos TikTok

Les 30 vidéos du plan « BonApp TikTok » (le PDF), fabriquées automatiquement :
motion design + voix off en français + musique et bruitages, au format TikTok (1080 × 1920, 30 i/s).

| Dossier | Contenu |
|---|---|
| `videos/` | les 30 vidéos MP4, prêtes à publier |
| `covers/` | une couverture JPG par vidéo |
| `PUBLICATION.md` | calendrier, légende, action demandée, points à vérifier et voix off de chaque vidéo |
| `scripts/V01.json` … `V30.json` | le script de chaque vidéo (voix off mot pour mot du PDF + animations) |
| `config.json` | les infos à compléter (numéro WhatsApp, tarif, test 3G) |
| `engine/`, `tools/` | le moteur qui fabrique les vidéos |

## Ce qu'il reste à compléter

Les fichiers dont le nom finit par `_A-COMPLETER` attendent une information. **Ne pas les publier tels quels.**

| Vidéo | Info manquante | Dans `config.json` |
|---|---|---|
| V07 · Passer sur BonApp en 3 étapes | numéro WhatsApp affiché en clair | `whatsapp_display` (ex. `"+223 70 00 00 00"`) |
| V10 · C'est combien, BonApp ? | le vrai tarif après le mois d'essai | `price_after_trial` (ex. `"10 000 F par mois"`) |
| V25 · Ça marche avec la 3G ? | le temps réellement mesuré + la capture filmée | `test_3g_seconds` (ex. `"4"`) et `capture_3g` (ex. `"assets/test3g.mp4"`) |

Une fois `config.json` rempli, refaire seulement les vidéos concernées :

```bash
./build.sh V07 V10 V25
```

Le numéro WhatsApp, une fois rempli, apparaît aussi à la fin de toutes les vidéos « Écris TIKTOK sur WhatsApp ».

## Refaire une vidéo ou les 30

```bash
./build.sh            # les 30 (environ 20 minutes)
./build.sh V03        # une seule
JOBS=3 ./build.sh     # 3 vidéos en parallèle
```

Le premier lancement installe ce qu'il faut (`tools/setup.sh`) : Python 3, `ffmpeg`, Node.js avec Playwright (Chromium),
`kokoro-onnx` et la voix française Kokoro (téléchargée dans `.cache/`).
Il faut aussi les polices **Inter / Inter Display** et **Noto Color Emoji** installées sur la machine
(sous Debian/Ubuntu : `apt install fonts-inter fonts-noto-color-emoji`).

## La voix off

**Chaque vidéo a une voix off**, dynamique, sans blancs : 0,06 s entre deux phrases (`gap` dans `config.json`)
et les silences à l'intérieur d'une phrase raccourcis à 0,18 s maximum (`max_pause`).
Le moteur se choisit dans `config.json`, champ `tts_engine` :

| `tts_engine` | Voix | Remarque |
|---|---|---|
| `"elevenlabs"` (actuel) | **Tony - Punchy Ad**, voix française à accent africain de la bibliothèque ElevenLabs : **voix par défaut de toutes les prochaines vidéos** | ID de la voix dans `elevenlabs.voice_id`, clé API dans la variable `ELEVENLABS_API_KEY` (jamais dans un fichier du dépôt) |
| `"kokoro"` | voix française « ff_siwis », vitesse 1.12 | hors ligne, gratuite ; c'est la voix de la vidéo de présentation |
| `"piper"` | ancienne voix | plus robotique, à éviter |

**Une voix différente pour une vidéo** : dans son script, ajouter par exemple
`"elevenlabs": { "voice_id": "HED8WUouCB5s7fYahzQG", "voice_name": "BIM 2", "voice_settings": { "style": 0.0 } }`.
Voix utilisées : Kokoro (V01, V02), « BIM » (V03, V04), « BIM 2 » (V05, V06, avec `style` à 0),
**« Tony - Punchy Ad » (V07 et toutes les suivantes : c'est la voix par défaut de `config.json`)**. La colonne « Voix off » de `PUBLICATION.md` indique la voix de chaque vidéo.

**Vérifier la voix** : `python3 tools/check_voice.py V05` affiche, phrase par phrase, ce que la transcription automatique entend.
Des mots en plus = la voix a « inventé » : ajouter `"seed": 7` (ou un autre nombre) sur cette phrase dans le script et refaire la vidéo.

Réglages ElevenLabs (`config.json` → `elevenlabs.voice_settings`) : `stability` plus bas = voix plus vivante mais
moins nette (0.55 : bon équilibre pour ta voix), `style` plus haut = plus d'énergie. Avec ElevenLabs, les nombres sont
écrits en lettres avant la synthèse (« 2 500 » → « deux mille cinq cents »), sinon la voix les prononce mal. Chaque phrase générée est gardée dans `.cache/tts/` : refaire une vidéo ne consomme
des crédits ElevenLabs que pour les phrases modifiées. Les 30 vidéos font environ 8 200 caractères de voix off.

Après un changement de voix : `ELEVENLABS_API_KEY=... ./build.sh` (les 30) ou `./build.sh V05 V06` (seulement celles-là).

## Modifier une vidéo

Tout est dans `scripts/Vxx.json`. Chaque « beat » est une phrase de voix off :

```json
{ "vo": "Table 4 attend depuis 35 minutes.", "scene": "clock", "p": { "v": "35:00", "run": true } }
```

- `vo` : le texte dit **et** affiché en sous-titres. `tts` (optionnel) : la façon de le prononcer, si la voix se trompe.
- `scene` : le décor animé (`title`, `clock`, `counter`, `phone`, `kitchen`, `flow`, `dashboard`, `list`, `icons`, `cta`…).
  Un beat sans `scene` continue la scène précédente.
- Dans les textes : `*mot*` = couleur du pilier, `!mot!` = rouge, `+mot+` = vert, `_mot_` = jaune, `|` = retour à la ligne.

Les prononciations corrigées pour toutes les vidéos (WhatsApp, TIKTOK, BonApp, 3G…) sont dans `tools/audio.py`
(liste `PRON` pour Kokoro, `PRON_ELEVEN` pour ElevenLabs).

## À savoir avant de publier

- **Voix de synthèse ou clonée** : activer « contenu généré par IA » sur TikTok (une voix clonée reste générée par IA). Pour V05 (pourquoi BonApp) le PDF conseille la vraie voix du fondateur.
- **Interfaces** : les écrans BonApp montrés sont des maquettes animées. Le PDF demande de vraies captures pour V13 ; à vérifier aussi pour
  V09, V17, V18, V21, V22, V26, V27 (voir « À vérifier » dans `PUBLICATION.md`).
- **Chiffres** : montants et quantités illustratifs (180 000 F, 187 500 F, 12 500 F, formule 3 000 F…), comme indiqué dans le PDF.
- Le son « ding » de la cuisine est le même dans toutes les vidéos (signature sonore).
