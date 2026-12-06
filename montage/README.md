# Identité de montage BIMDIGITAL

Règles appliquées à toutes nos vidéos courtes (TikTok @bimtech1, statut WhatsApp, Reels).
Elles reprennent la charte de la page de vente (`landing/index.html`).

## La charte

| Élément | Règle |
|---|---|
| **Format** | 1080 × 1920 (9:16), 30 i/s, H.264 + AAC, 15 à 30 s |
| **Couleurs** | Rouge `#D62828` (principal), rouge foncé `#A91E1E`, crème `#FFF3E0`, encre `#1F1A17`, gris `#5E544D` |
| **Polices** | Titres : League Spartan 800. Textes : Poppins 500 / 600. Motion design BonApp : DM Sans + Caveat Brush (accent manuscrit). Toutes dans `identite/polices/`, licence OFL |
| **Signature** | Pastille « BIM**DIGITAL** » en haut à gauche, du moment où l'accroche part jusqu'à la carte de fin |
| **Son** | Musique de la source, raccords sur la mesure, −14 LUFS, pic sous −1,5 dB |

### Structure d'une vidéo

1. **Accroche (0 → 2 s)** : surtitre rouge (« Restaurateurs de Bamako ») + carte crème avec une question.
   Le mot clé est en rouge. Elle est lisible dès la 1ʳᵉ image (sert de couverture TikTok).
2. **Démonstration** : la vidéo source, recadrée plein écran, sans barre de téléphone ni boutons de lecteur.
3. **Carte de fin (≈ 3 s)** : panneau rouge qui monte du bas, « BIMDIGITAL », le slogan,
   une carte blanche avec **un seul** appel à l'action, puis @bimtech1.
   Le coup fort de la musique tombe sur l'arrivée du panneau.

### Règles de mise en page

- Rien d'important dans les **220 px du haut** (onglets TikTok), les **420 px du bas** (légende)
  ni la **colonne de droite** à partir du milieu de l'écran (boutons j'aime / commentaires).
- Animations : entrée en ease-out franc (≈ 0,35 à 0,55 s), sortie plus rapide (≈ 0,2 s). Pas d'effet gratuit.
- Typographie française : espace insécable avant `?` `!` `:` et à l'intérieur des « guillemets ».
- Toujours un appel à l'action à la fin (règle d'or n° 5 de la stratégie de contenu).

## Monter une nouvelle vidéo

1. Mettre la vidéo brute dans `montage/sources/` (ce dossier n'est pas envoyé sur GitHub).
2. Copier `projets/bonapp-promo.json` et changer :
   - `cadrage` : la zone à garder dans la source (x, y, largeur, hauteur en 9:16) ;
   - `video.debut` : l'instant de la source qui ouvre la vidéo ;
   - `audio.morceaux` : les passages de musique à garder (en secondes de la source) ;
   - `habillage` : les textes et les instants de l'accroche, de la signature et de la carte de fin.
3. Lancer :

   ```sh
   node montage/monter.js montage/projets/mon-projet.json
   ```

   La vidéo et sa couverture sortent dans `montage/sorties/`.

Aperçu animé de l'habillage seul : servir le dossier `montage/` (par ex. `npx serve montage`)
puis ouvrir `identite/habillage.html?apercu`.

Besoin : Node, Playwright (Chromium) et ffmpeg.

## Motion design « téléphone 3D » (sans voix off)

Pour montrer l'intérieur d'une app à partir d'un simple enregistrement d'écran :
les écrans sont posés dans un téléphone 3D sur fond chaud, un détail sort de l'écran en carte agrandie,
un titre court (« Tes commandes / *en temps réel* ») par écran, puis une carte produit et la carte de fin BIMDIGITAL.

1. Mettre l'enregistrement d'écran dans `montage/sources/`.
2. Copier `projets/bonapp-interieur.json` et régler `motion` :
   - `scenes` : pour chaque écran, l'instant de la source (`source.t`), la zone utile (`ecranZone`, sans la barre du navigateur),
     les zones à **flouter** (`flous` : noms et numéros des clients, e-mails), la carte agrandie (`carte.zone`) et le titre ;
   - les coupes tombent sur la mesure de la musique (ici 2,035 s) ;
   - `son` : les morceaux de musique et les effets (`whoosh` aux coupes, `pop` à l'arrivée des cartes, `ding`, `montee`, `envol`),
     synthétisés par `motion/son.py`.
3. Vérifier la mise en page sur quelques images, puis lancer le rendu complet (il enchaîne avec l'habillage) :

   ```sh
   node montage/motion.js montage/projets/mon-projet.json --apercu 1,3.5,8 /tmp/apercu
   node montage/motion.js montage/projets/mon-projet.json
   ```

Besoin en plus : Python 3 avec NumPy.

**Données personnelles** : avant toute publication, vérifier sur l'aperçu que les noms, numéros et e-mails des clients sont floutés.

## Vidéos montées

| Vidéo | Source | Durée |
|---|---|---|
| `sorties/bonapp-promo-bimdigital-9x16.mp4` | Enregistrement d'écran de la vidéo promo BonApp (06/12/2026) | 17 s |
| `sorties/bonapp-interieur-bimdigital-9x16.mp4` | Motion design « À l'intérieur de BonApp » d'après l'enregistrement d'écran de l'app (06/12/2026), musique de la promo | 28 s |
