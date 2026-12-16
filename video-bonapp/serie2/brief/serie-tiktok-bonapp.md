# BonApp, étape par étape : 30 scripts vidéo TikTok (9:16)

Version 1.0 du 2026-12-03. Source pour l'agent vidéo : `serie-tiktok-bonapp.json` (même contenu, ce fichier est sa version lisible).

**Public :** Restaurateurs au Mali : maquis, fast-foods, restaurants de quartier, traiteurs. On leur parle en tutoyant, comme sur le site BonApp.

## Guide de production

**Format :** 9:16, 1080x1920, 30 i/s, 50 à 60 s. Garder tout texte et élément important entre x = 60 et x = 960 px, et entre y = 220 et y = 1550 px (la colonne de droite et le bas de l'écran sont couverts par l'interface TikTok).

### Voix (ElevenLabs)
- **Voix :** Voix clonée du fondateur de BonApp, à choisir par son nom dans le compte ElevenLabs (ne pas utiliser une voix de la bibliothèque).
- **Modèle suggéré :** `eleven_multilingual_v2` ; réglages suggérés : stability 0.45, similarity_boost 0.8, style 0.15, use_speaker_boost oui
- **Ton :** Un restaurateur qui parle à un autre restaurateur : chaleureux, énergique mais posé, sourire dans la voix, phrases courtes. Petite pause (0,3 s) après la première phrase de chaque épisode.
- **Texte :** Le champ voix_off_complete de chaque épisode, tel quel. Les nombres et « francs CFA » y sont déjà écrits en toutes lettres pour une lecture correcte.
- **Prononciation :** BonApp → bon-app (comme le début de « bon appétit »). Si la voix lit mal, envoyer « Bon App » à la place. ; QR code → ku-erre code ; PDF / CSV → pé-dé-èf / cé-esse-vé ; Wave → ouève ; Moov Money / Mobi Cash → mouv mo-né / mobi cache ; attiéké, bissap, alloco, capitaine → prononciation locale habituelle

### Identité visuelle
- **Logo :** Carré orange #CF450C aux coins arrondis contenant une cloche de service blanche (fichier source : src/components/landing/brand.tsx, composant Cloche), suivi du mot « BonApp » en Bricolage Grotesque, couleur encre #1A1410.
- **Couleurs marketing :** creme `#FBF7F1`, encre `#1A1410`, orange_piment `#CF450C`, blanc `#FFFFFF`
- **Couleurs de l'application :** espace_restaurateur_sombre : noir #0D0D12 et or #C9A84C, texte ivoire #FAF8F5 ; carte_client : vert forêt et crème (reprendre les couleurs de l'enregistrement d'écran réel)
- **Polices :** titres : Bricolage Grotesque, texte_et_sous_titres : DM Sans, notes_manuscrites : Caveat, chiffres : DM Mono
- **Icônes :** Icônes au trait, style Lucide.

### Personnages et décor
- **Awa** (patronne du Maquis Chez Awa) : Femme malienne d'environ 35 ans, foulard et tunique en wax orange et vert, assurée, souriante, toujours son smartphone à la main.
- **Moussa** (cuisinier) : Homme d'environ 30 ans, t-shirt noir, tablier orange, bandana, travaille au grill à charbon.
- **Fanta** (serveuse) : Femme d'environ 25 ans, tresses, t-shirt crème, tablier orange ; un cahier taché dans les épisodes « avant », un smartphone dans les épisodes « avec BonApp ».
- **Ibrahim** (client habitué) : Homme d'environ 28 ans, chemise claire, smartphone récent.
- Personnages fictifs, toujours la même apparence d'un épisode à l'autre (créer une image de référence par personnage avant de commencer). Ne ressembler à aucune personne réelle.
- **Décor :** Maquis Chez Awa (restaurant fictif) à Bamako : cour en plein air, tables en bois et chaises en plastique, nappes en wax, guirlandes d'ampoules, grill à charbon qui fume, enseigne peinte à la main. Cuisine : carrelage, glacière, étagères, une tablette fixée au mur. Lumière chaude du soir, sauf mention contraire.

### Données de démonstration
- Restaurant : Maquis Chez Awa (fictif), Bamako
- Plats : Attiéké poisson 2 500 F, Poulet braisé 3 500 F, Capitaine braisé 5 000 F, Riz gras 1 500 F, Alloco 1 000 F, Jus de bissap 1 000 F, Jus de gingembre 1 000 F
- Commande type : CMD-0042, table 5 ; téléphones : Toujours masqués : +223 •• •• •• •• ; email : awa@example.com

### Types de plans
- **REEL** : Scène de vie dans le maquis (tournage réel ou vidéo générée). Aucun logo de marque réelle lisible. Aucun texte généré dans l'image : tout le texte vient des incrustations.
- **APP** : Écran de l'application BonApp, présenté dans un téléphone (ou une tablette pour la cuisine) au centre de l'image, légèrement incliné, sur fond crème #FBF7F1 ou par-dessus la scène réelle floutée. Zoom doux sur la zone touchée, cercle de toucher visible. Source, par ordre de préférence : 1) enregistrement d'écran réel de l'application avec un restaurant de démonstration rempli avec les données de démo ; 2) extrait de public/videos/bonapp-demo.mp4 ; 3) maquette fidèle qui ne montre que les éléments décrits.
- **MOTION** : Animation graphique : typographie et icônes sur fond uni (crème, encre ou orange), mouvements rapides et nets (0,2 à 0,4 s).

### Habillage
- **Badge episode** : En haut à gauche pendant toute la vidéo, à y ≈ 230 px : pastille crème avec le logo et « Ép. NN/30 ».
- **Texte ecran** : Le champ texte_ecran de chaque scène, en titre : Bricolage Grotesque gras, 64 à 88 px, dans le tiers haut de la zone sûre (y ≈ 300 à 500 px), sur pastille crème ou orange. Apparition au début de la scène.
- **Sous titres** : Sous-titres de toute la voix off, synchronisés mot à mot : DM Sans gras (800), 58 à 64 px, blanc avec contour noir de 6 px, 2 à 4 mots par ligne, 2 lignes au plus, centrés à y ≈ 1250 px. Le mot prononcé passe en orange #CF450C. Ne jamais cacher le texte à l'écran ni la zone touchée de l'application.
- **Accroche** : Le champ accroche est affiché en grand dès la première image (0 s) et reste visible au moins 2,5 s.
- **Transitions** : Coupes franches sur le rythme de la voix ; un « whoosh » seulement pour passer de « avant » (cahier) à « avec BonApp ».

### Son
- **Musique :** Instrumental afro-pop léger, libre de droits, 95 à 110 BPM, 20 dB sous la voix, baissée automatiquement quand la voix parle.
- **Effets :** nouvelle commande : public/sounds/notification.mp3 (le vrai son de BonApp) ; reservation : public/sounds/reservation.mp3 ; interface : petits clics discrets ; transition : whoosh court
- **Niveaux :** Mix final à -14 LUFS intégrés, crête vraie à -1 dBTP au plus.

### ⚠️ Règles de vérité (ne jamais enfreindre)
- Le client ne paie PAS sa commande en Mobile Money dans BonApp : il paie au restaurant (espèces). Le paiement mobile des clients est « bientôt ». Seul l'abonnement du restaurateur se paie en Orange Money, Wave, Moov Money ou Mobi Cash.
- Pas de connexion par numéro de téléphone ni par SMS : clients, restaurateurs et employés se connectent par email.
- Pas de mode hors ligne, pas de module Livreurs (le livreur montré est celui du restaurant), pas d'impression automatique de tickets.
- Pas de baisse automatique des stocks à chaque commande, pas d'échange des points de fidélité contre des cadeaux.
- Pas de faux témoignages, pas de chiffres inventés sur les clients de BonApp (nombre de restaurants, hausse des ventes…). Les chiffres des tableaux de bord sont des exemples de démo.
- Prix des formules exacts : Gratuit 0, Starter 15 000, Pro 35 000, Business 75 000 FCFA par mois, avec les limites indiquées dans les épisodes 5 et 6.
- Numéros au format malien (+223), jamais +225. Interface en français, montants en FCFA.
- Aucun logo de marque tierce dessiné ou généré (Orange Money, Wave, Moov Money, Mobi Cash, partenaire de paiement) : seulement leur nom écrit, ou un vrai enregistrement d'écran.
- Ne rien montrer dans l'application qui ne soit pas décrit dans le champ visuel. En cas de doute, montrer moins.

### Étapes pour l'agent
- 1. Lire production (ce bloc) en entier, puis créer une image de référence pour chaque personnage et pour le décor.
- 2. Pour chaque épisode, générer la voix off avec ElevenLabs à partir de voix_off_complete, en une seule fois, avec les horodatages (génération « with timestamps ») pour retrouver le début et la fin de chaque phrase de scène. À défaut, générer chaque scènes[].voix_off séparément et les mettre bout à bout avec 0,25 s de silence.
- 3. Caler chaque scène sur la durée réelle de sa voix off (les champs debut_s et fin_s ne sont que des estimations).
- 4. Produire les images de chaque scène selon type et visuel, en respectant identite_visuelle, personnages_recurrents, decor et donnees_de_demo.
- 5. Ajouter l'habillage : badge d'épisode, accroche, texte_ecran, sous-titres mot à mot.
- 6. Ajouter la musique et les effets du champ son de chaque scène.
- 7. Contrôler : durée entre 50 et 60 s ; si plus court, allonger légèrement les plans sans toucher à la voix ; si plus long, monter la vitesse de la voix de 5 % au plus, sinon signaler l'épisode au lieu de couper du texte.
- 8. Vérifier chaque règle de regles_de_verite et la liste verifier_avant_publication de l'épisode. Un point non vérifié = épisode mis de côté, pas publié.
- 9. Exporter (voir export) et produire aussi les sous-titres en .srt et une vignette.

### Export
- **Video** : MP4 H.264, 1080x1920, 30 i/s, 12 à 16 Mbit/s ; audio AAC 48 kHz, 320 kbit/s.
- **Nom fichier** : bonapp_epNN_<slug>.mp4 (champ fichier de chaque épisode)
- **Sous titres** : Même nom en .srt
- **Vignette** : Image 1080x1920 : fond crème, « Ép. NN » en orange, titre de l'épisode en Bricolage Grotesque, logo en bas.
- **Légende TikTok** : Champ legende, suivi de « Lien dans la bio. » et des hashtags.
- **Appel à l'action** : « Lien dans la bio » : mettre dans la bio du compte TikTok le lien d'inscription de BonApp (page /register-restaurant du site en ligne).

### Ressources du dépôt
- src/assestBonapp/BonApp_film_28s_1080p60.mp4, BonAppmotion.mp4, BonAppmotion_voixoff.mp4 : vidéos BonApp existantes, référence de style
- public/videos/bonapp-demo.mp4 : démonstration de l'application (20 s)
- public/sounds/notification.mp3 et reservation.mp3 : sons de l'application
- src/components/landing/brand.tsx : logo

## Sommaire

| # | Bloc | Titre | Mots | Durée estimée |
|---|---|---|---|---|
| 1 | Le problème et la promesse | Le cahier du samedi soir | 136 | 54 s |
| 2 | Le problème et la promesse | Le menu taché | 135 | 54 s |
| 3 | Le problème et la promesse | Les comptes du soir | 143 | 57 s |
| 4 | Le problème et la promesse | BonApp en 60 secondes | 133 | 53 s |
| 5 | Le problème et la promesse | Commencer à 0 franc | 135 | 54 s |
| 6 | Le problème et la promesse | Starter, Pro ou Business ? | 132 | 53 s |
| 7 | Démarrer | Je crée un restaurant en 2 minutes | 137 | 55 s |
| 8 | Démarrer | Payer ton abonnement par Mobile Money | 138 | 55 s |
| 9 | Démarrer | Ajouter ton premier plat | 133 | 53 s |
| 10 | Démarrer | Organiser ta carte | 129 | 51 s |
| 11 | Démarrer | Plat épuisé ? Un clic | 137 | 55 s |
| 12 | Démarrer | Imprimer tes QR codes | 137 | 54 s |
| 13 | Côté client | Ce que voit ton client | 131 | 52 s |
| 14 | Côté client | Sur place, à emporter ou livraison | 134 | 54 s |
| 15 | Côté client | Le compte client | 135 | 54 s |
| 16 | Côté client | Et le paiement ? | 133 | 53 s |
| 17 | Côté client | Le suivi en direct | 137 | 55 s |
| 18 | Côté client | La fidélité | 134 | 53 s |
| 19 | Pendant le service | Ça sonne en cuisine | 136 | 54 s |
| 20 | Pendant le service | De reçue à servie | 137 | 55 s |
| 21 | Pendant le service | Appeler ton client en un clic | 134 | 54 s |
| 22 | Pendant le service | Ton serveur et BonApp | 143 | 57 s |
| 23 | Pendant le service | Les réservations | 136 | 54 s |
| 24 | Gérer | Ton équipe : 5 rôles | 143 | 57 s |
| 25 | Gérer | Un employé s'en va | 135 | 54 s |
| 26 | Gérer | Les stocks | 137 | 55 s |
| 27 | Gérer | Ton tableau de bord | 133 | 53 s |
| 28 | Gérer | Tes chiffres pour ton comptable | 140 | 56 s |
| 29 | Gérer | Réglages, aide et sécurité | 136 | 55 s |
| 30 | Récap | Le récap : range le cahier ce soir | 134 | 54 s |

---

## Épisode 01/30 · Le cahier du samedi soir

- **Bloc :** Le problème et la promesse
- **Objectif :** Faire reconnaître la galère des commandes perdues au rush, puis montrer la commande qui arrive directement en cuisine.
- **Accroche (dès 0 s) :** Ton cahier t'a encore fait perdre un client ?
- **Fichier :** `bonapp_ep01_le-cahier-du-samedi-soir.mp4` · 136 mots · ≈ 54 s

### Scène 1 · 0,0 à 5,7 s · REEL
- **Visuel :** Samedi soir, 21 h, maquis bondé à Bamako : guirlandes, grill à charbon qui fume, tables pleines. Fanta (serveuse) griffonne dans un cahier taché, tourne la tête et crie vers la cuisine. Caméra à l'épaule, rythme nerveux.
- **Texte à l'écran :** Ton cahier t'a encore fait perdre un client ?
- **Voix off :** Samedi soir, ton maquis est plein. Et ta serveuse note tout dans un cahier.
- **Son :** Brouhaha de salle, grésillement du grill.

### Scène 2 · 5,7 à 15,2 s · REEL
- **Visuel :** Gros plan sur le cahier : lignes raturées à la main « T5 : poulet braisé (piment ?) », « Livraison Kader… payé ?? ». En arrière-plan flou, Moussa (cuisinier) lève les bras, perplexe.
- **Texte à l'écran :** T5 : poulet braisé… piment ??
- **Voix off :** Table cinq, poulet braisé… avec ou sans piment ? Plus personne ne sait. Et la commande de la table huit, elle, a tout simplement disparu.
- **Son :** Bruit de stylo qui rature.

### Scène 3 · 15,2 à 20,9 s · REEL
- **Visuel :** Ibrahim (client) seul à sa table, regarde sa montre, soupire, se lève et s'en va. Plan large, la chaise vide reste.
- **Texte à l'écran :** 1 commande oubliée = 1 client perdu
- **Voix off :** Résultat : un client attend quarante minutes, il se lève, et il ne revient jamais.
- **Son :** Musique qui se coupe net.

### Scène 4 · 20,9 à 30,8 s · APP
- **Visuel :** Le cahier se referme en transition (fondu sur le logo BonApp). Puis main d'Ibrahim qui scanne le QR code posé sur la table ; la carte BonApp s'ouvre (menu client, thème vert forêt et crème), il touche « Ajouter au Panier » sur Poulet braisé.
- **Texte à l'écran :** Le client commande lui-même
- **Voix off :** Avec BonApp, c'est ton client qui commande. Il scanne le QR code de sa table, il choisit ses plats sur son téléphone, et il valide.
- **Son :** Whoosh de transition, puis petits clics d'interface.

### Scène 5 · 30,8 à 42,6 s · APP
- **Visuel :** Écran des commandes de l'espace restaurateur (thème sombre noir et or) sur une tablette en cuisine : une nouvelle carte de commande glisse en haut : « CMD-0042 · Table 5 · Poulet braisé ×1 · note : sans piment ».
- **Texte à l'écran :** Direct en cuisine. Rien ne se perd.
- **Voix off :** La commande arrive directement sur l'écran de la cuisine, avec le numéro de table et les détails. Rien ne se perd, rien ne s'efface. Même au plus fort du rush.
- **Son :** Son de notification BonApp (public/sounds/notification.mp3).

### Scène 6 · 42,6 à 47,1 s · REEL
- **Visuel :** Moussa sourit, attrape le poulet sur le grill. Awa (patronne) traverse la salle calmement, sourire. Lumière chaude.
- **Texte à l'écran :** Moins de cris. Plus de service.
- **Voix off :** Ton équipe arrête de crier, et toi, tu arrêtes de courir.
- **Son :** La musique reprend, plus légère.

### Scène 7 · 47,1 à 54,3 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Le menu taché ».
- **Texte à l'écran :** BonApp · Gratuit pour commencer
- **Voix off :** BonApp, c'est gratuit pour commencer. Prochain épisode : le menu taché qu'il faut toujours réimprimer. Abonne-toi pour la suite.
- **Son :** Petit « ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Samedi soir, ton maquis est plein. Et ta serveuse note tout dans un cahier. Table cinq, poulet braisé… avec ou sans piment ? Plus personne ne sait. Et la commande de la table huit, elle, a tout simplement disparu. Résultat : un client attend quarante minutes, il se lève, et il ne revient jamais. Avec BonApp, c'est ton client qui commande. Il scanne le QR code de sa table, il choisit ses plats sur son téléphone, et il valide. La commande arrive directement sur l'écran de la cuisine, avec le numéro de table et les détails. Rien ne se perd, rien ne s'efface. Même au plus fort du rush. Ton équipe arrête de crier, et toi, tu arrêtes de courir. BonApp, c'est gratuit pour commencer. Prochain épisode : le menu taché qu'il faut toujours réimprimer. Abonne-toi pour la suite.

**Légende TikTok :** Le cahier de commandes, c'est fini 📒❌ Épisode 1/30 de la série BonApp. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #maquis

---

## Épisode 02/30 · Le menu taché

- **Bloc :** Le problème et la promesse
- **Objectif :** Montrer le coût et la honte du menu papier, puis la carte en ligne modifiable en un clic.
- **Accroche (dès 0 s) :** Le poulet a augmenté. Ton menu, lui, non.
- **Fichier :** `bonapp_ep02_le-menu-tache.mp4` · 135 mots · ≈ 54 s

### Scène 1 · 0,0 à 6,1 s · REEL
- **Visuel :** Gros plan sur un menu papier plastifié, taché de sauce rouge, coins cornés. Une main pose une assiette dessus.
- **Texte à l'écran :** Le poulet a augmenté. Ton menu, lui, non.
- **Voix off :** Le prix du poulet a encore augmenté au marché. Et toi, tu retournes chez l'imprimeur ?
- **Son :** Bruit de marché en fond.

### Scène 2 · 6,1 à 14,9 s · REEL
- **Visuel :** Awa rature au stylo « 3 000 » et écrit « 3 500 » à côté. Ibrahim plisse les yeux en lisant le menu raturé.
- **Texte à l'écran :** Prix raturés au stylo 😬
- **Voix off :** En attendant, tes clients lisent des prix raturés au stylo, sur un menu taché de sauce. Franchement, ça ne donne pas envie.
- **Son :** Grattement de stylo.

### Scène 3 · 14,9 à 23,3 s · MOTION
- **Visuel :** Fond encre #1A1410. Trois lignes s'empilent en Bricolage Grotesque blanc : « Nouveau prix → réimpression », « Nouveau plat → réimpression », « Plat épuisé → personne n'est au courant ». Chaque ligne barrée en orange.
- **Texte à l'écran :** Réimprimer = temps + argent perdus
- **Voix off :** Nouveau plat, plat épuisé, nouveau prix : à chaque fois, c'est la même galère. Et le même billet à donner à l'imprimeur.
- **Son :** Trois « tocs » rythmés.

### Scène 4 · 23,3 à 30,5 s · APP
- **Visuel :** Téléphone d'Awa, espace restaurateur BonApp, page Carte : elle touche « Poulet braisé », change le prix 3 000 → 3 500 FCFA, appuie sur Enregistrer. Coche verte.
- **Texte à l'écran :** Changer un prix : 5 secondes
- **Voix off :** Avec BonApp, ta carte est en ligne. Tu l'ouvres sur ton téléphone, tu changes le prix, tu enregistres.
- **Son :** Clics d'interface, petit son de validation.

### Scène 5 · 30,5 à 39,6 s · APP
- **Visuel :** Écran partagé : à gauche le téléphone d'Awa, à droite le téléphone d'Ibrahim à table (carte client) ; le prix du Poulet braisé passe à 3 500 F instantanément.
- **Texte à l'écran :** À jour sur toutes les tables
- **Voix off :** C'est à jour sur toutes les tables, en une seconde. Et le QR code, lui, ne change jamais : tu l'imprimes une seule fois.
- **Son :** Whoosh léger.

### Scène 6 · 39,6 à 47,6 s · APP
- **Visuel :** Awa ajoute « Plat du jour : Riz gras · 1 500 F » avec une photo appétissante ; puis désactive « Capitaine braisé » (interrupteur de disponibilité).
- **Texte à l'écran :** Plat du jour ✅ · Épuisé ❌
- **Voix off :** Un plat du jour ? Tu l'ajoutes avec une photo. Plus de capitaine ? Tu le retires de la carte d'un clic.

### Scène 7 · 47,6 à 54,1 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Les comptes du soir ».
- **Texte à l'écran :** Fini les menus tachés
- **Voix off :** Fini les menus tachés. Prochain épisode : les comptes du soir qui ne tombent jamais juste. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Le prix du poulet a encore augmenté au marché. Et toi, tu retournes chez l'imprimeur ? En attendant, tes clients lisent des prix raturés au stylo, sur un menu taché de sauce. Franchement, ça ne donne pas envie. Nouveau plat, plat épuisé, nouveau prix : à chaque fois, c'est la même galère. Et le même billet à donner à l'imprimeur. Avec BonApp, ta carte est en ligne. Tu l'ouvres sur ton téléphone, tu changes le prix, tu enregistres. C'est à jour sur toutes les tables, en une seconde. Et le QR code, lui, ne change jamais : tu l'imprimes une seule fois. Un plat du jour ? Tu l'ajoutes avec une photo. Plus de capitaine ? Tu le retires de la carte d'un clic. Fini les menus tachés. Prochain épisode : les comptes du soir qui ne tombent jamais juste. Abonne-toi.

**Légende TikTok :** Ton menu papier te coûte plus cher que tu crois 🧾 Épisode 2/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #menudigital #QRcode

---

## Épisode 03/30 · Les comptes du soir

- **Bloc :** Le problème et la promesse
- **Objectif :** Faire ressentir le flou des comptes de fin de service, puis montrer que chaque commande est enregistrée et que l'encaissement est suivi.
- **Accroche (dès 0 s) :** Combien tu as vraiment vendu aujourd'hui ?
- **Fichier :** `bonapp_ep03_les-comptes-du-soir.mp4` · 143 mots · ≈ 57 s

### Scène 1 · 0,0 à 4,5 s · REEL
- **Visuel :** 23 h, salle vide, chaises retournées. Awa seule à une table, compte des billets de francs CFA à la lumière d'une ampoule, calculatrice et cahier ouverts.
- **Texte à l'écran :** Combien tu as VRAIMENT vendu aujourd'hui ?
- **Voix off :** Vingt-trois heures. Le service est fini, et c'est l'heure de compter.
- **Son :** Silence, tic-tac d'horloge.

### Scène 2 · 4,5 à 12,9 s · REEL
- **Visuel :** Gros plans successifs : liasse de billets, téléphone avec notifications de transfert mobile (sans logo réel lisible), ardoise « crédit Bakary : 4 500 ». Awa se frotte le front.
- **Texte à l'écran :** Les comptes ne tombent jamais juste
- **Voix off :** Des billets, des transferts sur le téléphone, le crédit d'un habitué… Et comme chaque soir, les comptes ne tombent pas juste.

### Scène 3 · 12,9 à 20,5 s · MOTION
- **Visuel :** Fond crème. Deux points d'interrogation géants orange ; textes : « Quel plat te rapporte ? » et « À quelle heure c'est le rush ? ».
- **Texte à l'écran :** Quel plat te rapporte ? À quelle heure c'est le rush ?
- **Voix off :** Et tu ne sais toujours pas quel plat te rapporte vraiment, ni à quelle heure tu vends le plus.
- **Son :** Deux « pops ».

### Scène 4 · 20,5 à 30,4 s · APP
- **Visuel :** Tableau de bord BonApp (espace restaurateur) : tuiles « Chiffre du jour : 187 500 F », « Commandes : 64 », « Panier moyen : 2 930 F ». Les chiffres s'animent en comptant.
- **Texte à l'écran :** Chaque commande est enregistrée
- **Voix off :** Avec BonApp, chaque commande est enregistrée automatiquement. Ton tableau de bord te donne le chiffre du jour, le nombre de commandes et ton panier moyen.
- **Son :** Petits clics de compteur.

### Scène 5 · 30,4 à 39,2 s · APP
- **Visuel :** Fiche d'une commande : statut de paiement « En attente » (orange) ; le doigt de Fanta touche le bouton « Encaissé » ; le statut devient « Payé » (vert).
- **Texte à l'écran :** « Encaissé » → Payé ✅
- **Voix off :** Quand un client paie, ton serveur appuie sur « Encaissé ». Tu sais exactement ce qui est payé, et ce qui ne l'est pas.
- **Son :** Son de caisse discret.

### Scène 6 · 39,2 à 51,8 s · APP
- **Visuel :** Liste « Plats les plus vendus » : 1. Poulet braisé, 2. Attiéké poisson, 3. Jus de bissap, avec barres horizontales.
- **Texte à l'écran :** Tes plats stars ⭐
- **Voix off :** Et tu vois enfin tes plats stars, ceux qui font vraiment tourner ta maison. Le soir, tu compares ta caisse avec BonApp, et tu sais tout de suite s'il manque quelque chose.

### Scène 7 · 51,8 à 57,1 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : BonApp en 60 secondes ».
- **Texte à l'écran :** Fini les nuits à recompter
- **Voix off :** Fini les nuits à recompter. Prochain épisode : BonApp expliqué en une minute. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Vingt-trois heures. Le service est fini, et c'est l'heure de compter. Des billets, des transferts sur le téléphone, le crédit d'un habitué… Et comme chaque soir, les comptes ne tombent pas juste. Et tu ne sais toujours pas quel plat te rapporte vraiment, ni à quelle heure tu vends le plus. Avec BonApp, chaque commande est enregistrée automatiquement. Ton tableau de bord te donne le chiffre du jour, le nombre de commandes et ton panier moyen. Quand un client paie, ton serveur appuie sur « Encaissé ». Tu sais exactement ce qui est payé, et ce qui ne l'est pas. Et tu vois enfin tes plats stars, ceux qui font vraiment tourner ta maison. Le soir, tu compares ta caisse avec BonApp, et tu sais tout de suite s'il manque quelque chose. Fini les nuits à recompter. Prochain épisode : BonApp expliqué en une minute. Abonne-toi.

**Légende TikTok :** Le soir, tes comptes tombent juste ? 💸 Épisode 3/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #gestion #entrepreneur

**À vérifier avant publication :**
- Les chiffres affichés (187 500 F, 64 commandes, 2 930 F) sont des exemples : les montrer comme une démo, pas comme les résultats d'un vrai client.

---

## Épisode 04/30 · BonApp en 60 secondes

- **Bloc :** Le problème et la promesse
- **Objectif :** Donner la vue d'ensemble en 5 étapes numérotées : créer, imprimer, le client commande, la cuisine prépare, le patron suit.
- **Accroche (dès 0 s) :** Ton resto entier dans ton téléphone. En 60 secondes.
- **Fichier :** `bonapp_ep04_bonapp-en-60-secondes.mp4` · 133 mots · ≈ 53 s

### Scène 1 · 0,0 à 5,3 s · REEL
- **Visuel :** Awa devant l'entrée de son maquis en fin d'après-midi, tient son téléphone vers la caméra, sourire confiant.
- **Texte à l'écran :** Ton resto entier dans ton téléphone
- **Voix off :** BonApp, c'est ton restaurant entier dans ton téléphone. Je t'explique en une minute.
- **Son :** Musique afro légère qui démarre.

### Scène 2 · 5,3 à 13,3 s · APP
- **Visuel :** Gros chiffre « 1 » en orange à gauche. Écran : formulaire d'inscription BonApp rempli, puis page Carte avec trois plats et leurs photos.
- **Texte à l'écran :** 1 · Tu crées ta carte
- **Voix off :** Un : tu crées ton espace gratuitement, et tu ajoutes tes plats avec leurs photos et leurs prix en francs CFA.

### Scène 3 · 13,3 à 19,8 s · REEL
- **Visuel :** Gros chiffre « 2 ». Main qui pose un QR code plastifié « Table 5 » sur une table, juste à côté du pot de piment.
- **Texte à l'écran :** 2 · Un QR code par table
- **Voix off :** Deux : tu imprimes un QR code par table, et tu le poses à côté du piment.

### Scène 4 · 19,8 à 27,4 s · APP
- **Visuel :** Gros chiffre « 3 ». Téléphone du client : scan, carte, panier, choix « Sur place (Table) / À emporter / Livraison », bouton « Valider ma commande ».
- **Texte à l'écran :** 3 · Le client commande
- **Voix off :** Trois : ton client scanne, il choisit sur place, à emporter ou en livraison, et il valide depuis son téléphone.
- **Son :** Clics d'interface.

### Scène 5 · 27,4 à 35,8 s · APP
- **Visuel :** Gros chiffre « 4 ». Écran des commandes en cuisine : la commande arrive, puis passe « En préparation » puis « Prête » ; en incrustation, la page de suivi du client qui change d'étape.
- **Texte à l'écran :** 4 · La cuisine prépare, le client suit
- **Voix off :** Quatre : la commande sonne en cuisine. Ton équipe la passe en préparation, puis prête, et ton client suit tout en direct.
- **Son :** Son de notification BonApp.

### Scène 6 · 35,8 à 44,6 s · APP
- **Visuel :** Gros chiffre « 5 ». Tableau de bord : chiffre du jour, plats les plus vendus. Awa le consulte dans un taxi.
- **Texte à l'écran :** 5 · Tu suis tout, partout
- **Voix off :** Cinq : toi, tu suis tes ventes, ton équipe et ta carte, où que tu sois. Même quand tu n'es pas au restaurant.

### Scène 7 · 44,6 à 53,4 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Commencer à 0 franc ».
- **Texte à l'écran :** Pas besoin d'informaticien
- **Voix off :** Pas besoin d'informaticien : ton téléphone suffit. Dans cette série, je te montre chaque étape, une par une. Abonne-toi pour ne rien rater.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> BonApp, c'est ton restaurant entier dans ton téléphone. Je t'explique en une minute. Un : tu crées ton espace gratuitement, et tu ajoutes tes plats avec leurs photos et leurs prix en francs CFA. Deux : tu imprimes un QR code par table, et tu le poses à côté du piment. Trois : ton client scanne, il choisit sur place, à emporter ou en livraison, et il valide depuis son téléphone. Quatre : la commande sonne en cuisine. Ton équipe la passe en préparation, puis prête, et ton client suit tout en direct. Cinq : toi, tu suis tes ventes, ton équipe et ta carte, où que tu sois. Même quand tu n'es pas au restaurant. Pas besoin d'informaticien : ton téléphone suffit. Dans cette série, je te montre chaque étape, une par une. Abonne-toi pour ne rien rater.

**Légende TikTok :** BonApp expliqué en 1 minute ⏱️ Épisode 4/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #digital

---

## Épisode 05/30 · Commencer à 0 franc

- **Bloc :** Le problème et la promesse
- **Objectif :** Présenter la formule Gratuite (pour toujours, sans carte bancaire) et ses limites exactes, et rassurer sur le passage à la formule du dessus.
- **Accroche (dès 0 s) :** 0 franc. Pour toujours.
- **Fichier :** `bonapp_ep05_commencer-a-0-franc.mp4` · 135 mots · ≈ 54 s

### Scène 1 · 0,0 à 8,4 s · MOTION
- **Visuel :** Fond orange #CF450C. « 0 FCFA » énorme en blanc (Bricolage Grotesque), qui tombe et rebondit. Sous-titre « pour toujours ».
- **Texte à l'écran :** 0 FCFA · pour toujours
- **Voix off :** Zéro franc CFA. Pas un essai de quinze jours, pas de carte bancaire. La formule Gratuite de BonApp, c'est pour toujours.
- **Son :** Impact sourd quand le chiffre tombe.

### Scène 2 · 8,4 à 16,8 s · APP
- **Visuel :** Grille des formules BonApp (fond crème), la carte « Gratuit » mise en surbrillance : « Menu digital par QR code · Écran cuisine et ventes du jour · Encaissement en espèces ».
- **Texte à l'écran :** Menu QR · Écran cuisine · Ventes du jour
- **Voix off :** Avec elle, tu as ton menu digital avec QR code, l'écran des commandes pour ta cuisine, et tes ventes du jour.

### Scène 3 · 16,8 à 25,6 s · MOTION
- **Visuel :** Quatre compteurs apparaissent un par un en DM Mono : « 15 plats », « 100 commandes / mois », « 10 tables », « 2 comptes équipe ».
- **Texte à l'écran :** 15 plats · 100 commandes/mois · 10 tables · 2 comptes
- **Voix off :** Tu peux mettre jusqu'à quinze plats, recevoir cent commandes par mois, équiper dix tables, avec deux comptes pour ton équipe, toi compris.
- **Son :** Quatre « tics ».

### Scène 4 · 25,6 à 34,7 s · REEL
- **Visuel :** Petit maquis de quartier, une dizaine de tables, une vendeuse sourit derrière son comptoir.
- **Texte à l'écran :** Parfait pour démarrer
- **Voix off :** Pour un petit maquis, ou pour essayer avec ta vraie carte, c'est largement suffisant. Tu testes avec tes vrais clients, sans aucun risque.

### Scène 5 · 34,7 à 47,3 s · APP
- **Visuel :** Message de l'espace restaurateur : « Limite de 15 plats atteinte avec la formule Gratuit. Passez à la formule Starter (50 plats) depuis la page Abonnement. »
- **Texte à l'écran :** Tu grandis ? Tu changes de formule
- **Voix off :** Et le jour où tu grandis, BonApp te prévient quand tu atteins une limite. Tu passes à la formule du dessus, et tu ne perds rien de ce que tu as créé.

### Scène 6 · 47,3 à 53,8 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Starter, Pro ou Business ? ».
- **Texte à l'écran :** Commence gratuitement ce soir
- **Voix off :** Commence gratuitement, ce soir. Prochain épisode : Starter, Pro et Business, laquelle est faite pour toi ? Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Zéro franc CFA. Pas un essai de quinze jours, pas de carte bancaire. La formule Gratuite de BonApp, c'est pour toujours. Avec elle, tu as ton menu digital avec QR code, l'écran des commandes pour ta cuisine, et tes ventes du jour. Tu peux mettre jusqu'à quinze plats, recevoir cent commandes par mois, équiper dix tables, avec deux comptes pour ton équipe, toi compris. Pour un petit maquis, ou pour essayer avec ta vraie carte, c'est largement suffisant. Tu testes avec tes vrais clients, sans aucun risque. Et le jour où tu grandis, BonApp te prévient quand tu atteins une limite. Tu passes à la formule du dessus, et tu ne perds rien de ce que tu as créé. Commence gratuitement, ce soir. Prochain épisode : Starter, Pro et Business, laquelle est faite pour toi ? Abonne-toi.

**Légende TikTok :** Oui, c'est vraiment gratuit. Pour toujours. 🆓 Épisode 5/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #gratuit #maquis

---

## Épisode 06/30 · Starter, Pro ou Business ?

- **Bloc :** Le problème et la promesse
- **Objectif :** Présenter les trois formules payantes avec leurs prix et limites exacts (lib/plans.ts), sans inventer de popularité ni de fonctions.
- **Accroche (dès 0 s) :** 500 francs par jour. Le prix d'un jus de bissap.
- **Fichier :** `bonapp_ep06_starter-pro-ou-business.mp4` · 132 mots · ≈ 53 s

### Scène 1 · 0,0 à 6,5 s · MOTION
- **Visuel :** Un verre de jus de bissap à gauche, à droite « Starter · 15 000 FCFA / mois » puis « = 500 F / jour ».
- **Texte à l'écran :** 500 F/jour = le prix d'un bissap
- **Voix off :** Quinze mille francs CFA par mois, soit cinq cents francs par jour. C'est la formule Starter.
- **Son :** Glouglou de verre.

### Scène 2 · 6,5 à 16,8 s · MOTION
- **Visuel :** Carte « Starter » : « 50 plats · 500 commandes/mois · 25 tables · 5 comptes équipe », puis deux badges qui s'ajoutent : « Statistiques semaine et mois », « Gestion des stocks ».
- **Texte à l'écran :** Starter : + statistiques + stocks
- **Voix off :** Tu passes à cinquante plats, cinq cents commandes par mois, vingt-cinq tables et cinq comptes équipe. Et tu débloques les statistiques et la gestion des stocks.

### Scène 3 · 16,8 à 31,7 s · MOTION
- **Visuel :** Carte « Pro · 35 000 FCFA / mois » en sombre : « 200 plats · 2 000 commandes/mois · 60 tables · 15 comptes », badges « Réservations », « Fichier clients et fidélité », « Exports PDF et CSV ».
- **Texte à l'écran :** Pro : réservations, clients, exports
- **Voix off :** Trente-cinq mille francs, c'est Pro, pour les restos qui tournent tous les jours : deux cents plats, deux mille commandes, soixante tables, quinze comptes. Avec les réservations, le fichier clients et la fidélité, et les exports pour ton comptable.

### Scène 4 · 31,7 à 38,9 s · MOTION
- **Visuel :** Carte « Business · 75 000 FCFA / mois » : « Plats et commandes illimités · Tables illimitées · 99 comptes équipe · Support WhatsApp prioritaire ».
- **Texte à l'écran :** Business : illimité
- **Voix off :** Soixante-quinze mille francs, c'est Business : plats, commandes et tables illimités, jusqu'à quatre-vingt-dix-neuf comptes, et le support WhatsApp prioritaire.

### Scène 5 · 38,9 à 47,7 s · APP
- **Visuel :** Page Abonnement de BonApp : les 4 formules côte à côte, la formule actuelle en sombre avec son statut.
- **Texte à l'écran :** Chaque formule = tout celle du dessous + plus
- **Voix off :** Chaque formule contient tout ce qu'a celle du dessous. Et quand ton resto grandit, tu changes de formule depuis ta page Abonnement.

### Scène 6 · 47,7 à 52,6 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Je crée un restaurant en 2 minutes ».
- **Texte à l'écran :** Gratuit · Starter · Pro · Business
- **Voix off :** Prochain épisode : je crée un restaurant devant toi, en deux minutes. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Quinze mille francs CFA par mois, soit cinq cents francs par jour. C'est la formule Starter. Tu passes à cinquante plats, cinq cents commandes par mois, vingt-cinq tables et cinq comptes équipe. Et tu débloques les statistiques et la gestion des stocks. Trente-cinq mille francs, c'est Pro, pour les restos qui tournent tous les jours : deux cents plats, deux mille commandes, soixante tables, quinze comptes. Avec les réservations, le fichier clients et la fidélité, et les exports pour ton comptable. Soixante-quinze mille francs, c'est Business : plats, commandes et tables illimités, jusqu'à quatre-vingt-dix-neuf comptes, et le support WhatsApp prioritaire. Chaque formule contient tout ce qu'a celle du dessous. Et quand ton resto grandit, tu changes de formule depuis ta page Abonnement. Prochain épisode : je crée un restaurant devant toi, en deux minutes. Abonne-toi.

**Légende TikTok :** Quelle formule BonApp pour ton resto ? 🤔 Épisode 6/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #prix #entrepreneur

**À vérifier avant publication :**
- Ne pas dire « la plus populaire » pour Pro tant qu'il n'y a pas de chiffres réels.
- Vérifier dans l'application comment se fait un changement de formule quand un abonnement payé est en cours.

---

## Épisode 07/30 · Je crée un restaurant en 2 minutes

- **Bloc :** Démarrer
- **Objectif :** Montrer l'inscription réelle pas à pas : formule, formulaire, code à 6 chiffres par email, arrivée dans l'espace.
- **Accroche (dès 0 s) :** Je crée un restaurant en 2 minutes. Regarde.
- **Fichier :** `bonapp_ep07_je-cree-un-restaurant-en-2-minutes.mp4` · 137 mots · ≈ 55 s

### Scène 1 · 0,0 à 3,4 s · APP
- **Visuel :** Enregistrement d'écran de téléphone : page d'accueil BonApp (fond crème, titre « Fini le menu taché… »), le doigt touche « Commencer gratuitement ». Chrono 0:00 en incrustation, en haut à droite.
- **Texte à l'écran :** Je crée un resto en 2 min ⏱️
- **Voix off :** Je crée un restaurant devant toi. Chrono lancé.
- **Son :** Tic-tac de chrono en fond.

### Scène 2 · 3,4 à 8,7 s · APP
- **Visuel :** Choix de la formule : le doigt touche « Gratuit ».
- **Texte à l'écran :** Étape 1 · la formule
- **Voix off :** Sur le site BonApp, je choisis ma formule. Pour l'exemple, je prends Gratuit.

### Scène 3 · 8,7 à 17,5 s · APP
- **Visuel :** Formulaire « Créer mon restaurant » : Nom du restaurant « Maquis Chez Awa », nom du gérant « Awa », téléphone (8 chiffres, masqué), email « awa@example.com », mot de passe (points). Le doigt valide.
- **Texte à l'écran :** Étape 2 · nom, téléphone, email
- **Voix off :** Je remplis le nom du restaurant, mon nom, mon numéro malien, mon email, et un mot de passe d'au moins huit caractères.
- **Son :** Bruits de clavier.

### Scène 4 · 17,5 à 32,4 s · APP
- **Visuel :** Écran « Entre le code à 6 chiffres reçu par email ». Une notification d'email glisse en haut avec un code (ex. 4 8 2 7 1 9) ; le doigt tape les 6 chiffres.
- **Texte à l'écran :** Étape 3 · le code à 6 chiffres
- **Voix off :** BonApp m'envoie un code à six chiffres par email. Je le tape, et mon compte est confirmé. Ce code prouve que l'email est bien à moi. Pas reçu ? Le bouton « Renvoyer le code » apparaît au bout d'une minute.
- **Son :** Son de notification email.

### Scène 5 · 32,4 à 44,2 s · APP
- **Visuel :** Arrivée dans l'espace restaurateur : tableau de bord, menu latéral (Tableau de bord, Commandes, Carte, Employés…), page Carte avec les catégories déjà créées.
- **Texte à l'écran :** Mon espace est prêt ✅
- **Voix off :** Et voilà mon espace : tableau de bord, commandes, carte, équipe. Mes premières catégories sont même déjà prêtes. Il ne me reste qu'à ajouter mes plats et imprimer mes QR codes.
- **Son :** Son de validation.

### Scène 6 · 44,2 à 48,0 s · MOTION
- **Visuel :** Le chrono s'arrête sur « 1:52 » en grand, orange.
- **Texte à l'écran :** 1 min 52
- **Voix off :** Moins de deux minutes, sans informaticien, depuis mon téléphone.
- **Son :** « Ding » du chrono.

### Scène 7 · 48,0 à 54,8 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Payer ton abonnement par Mobile Money ».
- **Texte à l'écran :** Formule payante ? Une étape de plus
- **Voix off :** Si tu choisis une formule payante, il reste une étape : le paiement. C'est le prochain épisode. Abonne-toi.

**Voix off complète (à envoyer à ElevenLabs) :**

> Je crée un restaurant devant toi. Chrono lancé. Sur le site BonApp, je choisis ma formule. Pour l'exemple, je prends Gratuit. Je remplis le nom du restaurant, mon nom, mon numéro malien, mon email, et un mot de passe d'au moins huit caractères. BonApp m'envoie un code à six chiffres par email. Je le tape, et mon compte est confirmé. Ce code prouve que l'email est bien à moi. Pas reçu ? Le bouton « Renvoyer le code » apparaît au bout d'une minute. Et voilà mon espace : tableau de bord, commandes, carte, équipe. Mes premières catégories sont même déjà prêtes. Il ne me reste qu'à ajouter mes plats et imprimer mes QR codes. Moins de deux minutes, sans informaticien, depuis mon téléphone. Si tu choisis une formule payante, il reste une étape : le paiement. C'est le prochain épisode. Abonne-toi.

**Légende TikTok :** Ton restaurant en ligne en moins de 2 minutes 🚀 Épisode 7/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #tuto #digital

**À vérifier avant publication :**
- Filmer une vraie inscription avec un compte de démonstration, puis supprimer ce restaurant de test.
- Mesurer le vrai temps : n'afficher « 1:52 » que si c'est le temps réel.

---

## Épisode 08/30 · Payer ton abonnement par Mobile Money

- **Bloc :** Démarrer
- **Objectif :** Montrer le paiement de l'abonnement par SASPay (Orange Money, Wave, Moov Money, Mobi Cash) et l'activation de la formule.
- **Accroche (dès 0 s) :** Pas de carte bancaire ? Pas de problème.
- **Fichier :** `bonapp_ep08_payer-ton-abonnement-par-mobile-money.mp4` · 138 mots · ≈ 55 s

### Scène 1 · 0,0 à 8,0 s · REEL
- **Visuel :** Awa, téléphone en main, fouille son portefeuille sans carte bancaire, hausse les épaules en souriant.
- **Texte à l'écran :** Pas de carte bancaire ? Pas de problème.
- **Voix off :** Pas de carte bancaire ? Aucun problème : ton abonnement BonApp se paie avec ton téléphone. Et c'est réglé en deux minutes.

### Scène 2 · 8,0 à 15,2 s · APP
- **Visuel :** Page Abonnement de BonApp : la formule choisie (Pro) en sombre avec le statut « Paiement en attente » et le bouton « Payer ».
- **Texte à l'écran :** Page Abonnement → « Payer »
- **Voix off :** Si tu as choisi Starter, Pro ou Business, BonApp t'amène sur ta page Abonnement. Tu appuies sur « Payer ».
- **Son :** Clic.

### Scène 3 · 15,2 à 27,4 s · APP
- **Visuel :** Page de paiement sécurisée du partenaire de paiement : choix entre Orange Money, Wave, Moov Money, Mobi Cash. (Enregistrement réel de l'écran ; si maquette, page neutre « Paiement sécurisé » sans imiter de logo.)
- **Texte à l'écran :** Orange Money · Wave · Moov Money · Mobi Cash
- **Voix off :** Tu arrives sur la page de paiement sécurisée de notre partenaire. Tu choisis Orange Money, Wave, Moov Money ou Mobi Cash. Pas besoin de compte en banque : ton compte mobile suffit.

### Scène 4 · 27,4 à 31,5 s · APP
- **Visuel :** Le téléphone affiche une demande de confirmation de paiement ; le doigt confirme.
- **Texte à l'écran :** Tu confirmes sur ton téléphone
- **Voix off :** Tu confirmes sur ton téléphone, comme pour n'importe quel paiement.
- **Son :** Bip de confirmation.

### Scène 5 · 31,5 à 42,6 s · APP
- **Visuel :** Retour sur BonApp : statut « Actif », l'espace restaurateur s'ouvre ; une notification « Paiement reçu » apparaît.
- **Texte à l'écran :** Formule activée ✅
- **Voix off :** Dès que le paiement est confirmé, ta formule s'active, ton espace s'ouvre, et ta facture est créée. Pas besoin de nous envoyer une capture d'écran : tout est automatique.
- **Son :** Son de validation.

### Scène 6 · 42,6 à 51,7 s · APP
- **Visuel :** Retour sur la grille des formules, le doigt survole « Passer au Gratuit ».
- **Texte à l'écran :** Pas prêt ? Passe au Gratuit
- **Voix off :** Pas prêt à payer aujourd'hui ? Tu peux passer à la formule Gratuite, et changer plus tard. Tes plats et tes réglages restent là.

### Scène 7 · 51,7 à 55,1 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Ajouter ton premier plat ».
- **Texte à l'écran :** Abonnement payé en 1 minute
- **Voix off :** Prochain épisode : on ajoute notre premier plat. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Pas de carte bancaire ? Aucun problème : ton abonnement BonApp se paie avec ton téléphone. Et c'est réglé en deux minutes. Si tu as choisi Starter, Pro ou Business, BonApp t'amène sur ta page Abonnement. Tu appuies sur « Payer ». Tu arrives sur la page de paiement sécurisée de notre partenaire. Tu choisis Orange Money, Wave, Moov Money ou Mobi Cash. Pas besoin de compte en banque : ton compte mobile suffit. Tu confirmes sur ton téléphone, comme pour n'importe quel paiement. Dès que le paiement est confirmé, ta formule s'active, ton espace s'ouvre, et ta facture est créée. Pas besoin de nous envoyer une capture d'écran : tout est automatique. Pas prêt à payer aujourd'hui ? Tu peux passer à la formule Gratuite, et changer plus tard. Tes plats et tes réglages restent là. Prochain épisode : on ajoute notre premier plat. Abonne-toi.

**Légende TikTok :** L'abonnement BonApp se paie en Mobile Money 📱 Épisode 8/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #OrangeMoney #Wave #MobileMoney

**À vérifier avant publication :**
- Faire un vrai paiement de bout en bout avant de publier (le dossier du 28/10 indique qu'il n'avait pas encore été fait).
- Filmer la vraie page du partenaire de paiement plutôt que d'en dessiner une.

---

## Épisode 09/30 · Ajouter ton premier plat

- **Bloc :** Démarrer
- **Objectif :** Montrer l'ajout d'un plat complet (photo, prix, catégorie, description, temps de préparation, ingrédients) et le rendu côté client.
- **Accroche (dès 0 s) :** Un plat en ligne en 30 secondes. Chrono.
- **Fichier :** `bonapp_ep09_ajouter-ton-premier-plat.mp4` · 133 mots · ≈ 53 s

### Scène 1 · 0,0 à 9,9 s · REEL
- **Visuel :** Awa photographie une assiette d'attiéké poisson posée près d'une fenêtre, lumière naturelle, avec son téléphone.
- **Texte à l'écran :** Un plat en ligne en 30 s ⏱️
- **Voix off :** Premier plat. Je prends mon attiéké poisson en photo, à la lumière du jour : c'est bien plus appétissant. Pas besoin de photographe : ton téléphone suffit.
- **Son :** Déclic d'appareil photo.

### Scène 2 · 9,9 à 13,7 s · APP
- **Visuel :** Espace restaurateur, page Carte : le doigt touche le bouton d'ajout d'un plat.
- **Texte à l'écran :** Carte → Ajouter un plat
- **Voix off :** Dans BonApp, j'ouvre ma carte et j'ajoute un plat.
- **Son :** Clic.

### Scène 3 · 13,7 à 22,1 s · APP
- **Visuel :** Formulaire du plat rempli champ par champ : Nom « Attiéké poisson », Prix « 2 500 » FCFA, Catégorie « Plats », Description « Poisson braisé, attiéké, oignons et piment à part », Temps de préparation « 15 min », Ingrédients, photo importée.
- **Texte à l'écran :** Nom · Prix · Catégorie · Photo
- **Voix off :** Le nom, le prix en francs CFA, la catégorie. Une petite description, le temps de préparation, les ingrédients, et ma photo.
- **Son :** Bruits de clavier.

### Scène 4 · 22,1 à 28,9 s · APP
- **Visuel :** Le doigt appuie sur Enregistrer ; le plat apparaît dans la liste de la carte avec sa photo.
- **Texte à l'écran :** Enregistré. Déjà en ligne.
- **Voix off :** J'enregistre. C'est tout : il est déjà en ligne. Pas de validation à attendre, pas d'imprimeur à appeler.
- **Son :** Son de validation.

### Scène 5 · 28,9 à 37,3 s · APP
- **Visuel :** Téléphone d'un client : la fiche du plat dans la carte BonApp (thème vert forêt et crème) avec la photo, le prix, la description, le temps de préparation et le bouton « Ajouter au Panier ».
- **Texte à l'écran :** Ce que voit ton client 👀
- **Voix off :** Voilà ce que voit ton client : la photo, le prix, la description. Une belle photo, c'est un plat qui se vend.

### Scène 6 · 37,3 à 48,4 s · MOTION
- **Visuel :** Encadré « Astuce » sur fond crème, icône d'ampoule orange : « Indique les ingrédients ».
- **Texte à l'écran :** Astuce : indique les ingrédients
- **Voix off :** Petite astuce : indique bien les ingrédients. Le client qui ne supporte pas le piment te dira merci. Et ton cuisinier aussi : il n'aura pas à refaire le plat.

### Scène 7 · 48,4 à 53,3 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Organiser ta carte ».
- **Texte à l'écran :** Ton premier plat est en ligne
- **Voix off :** Prochain épisode : organiser ta carte pour que tes clients s'y retrouvent. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Premier plat. Je prends mon attiéké poisson en photo, à la lumière du jour : c'est bien plus appétissant. Pas besoin de photographe : ton téléphone suffit. Dans BonApp, j'ouvre ma carte et j'ajoute un plat. Le nom, le prix en francs CFA, la catégorie. Une petite description, le temps de préparation, les ingrédients, et ma photo. J'enregistre. C'est tout : il est déjà en ligne. Pas de validation à attendre, pas d'imprimeur à appeler. Voilà ce que voit ton client : la photo, le prix, la description. Une belle photo, c'est un plat qui se vend. Petite astuce : indique bien les ingrédients. Le client qui ne supporte pas le piment te dira merci. Et ton cuisinier aussi : il n'aura pas à refaire le plat. Prochain épisode : organiser ta carte pour que tes clients s'y retrouvent. Abonne-toi.

**Légende TikTok :** Ajouter un plat sur BonApp, c'est 30 secondes 🍽️ Épisode 9/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #tuto #menudigital #attieke

**À vérifier avant publication :**
- Vérifier les libellés exacts du formulaire d'ajout de plat dans l'application avant de les afficher.

---

## Épisode 10/30 · Organiser ta carte

- **Bloc :** Démarrer
- **Objectif :** Montrer les catégories (déjà créées à l'inscription), leur réorganisation par glisser-déposer, et donner des conseils de carte.
- **Accroche (dès 0 s) :** Une carte en bazar, c'est un client qui hésite.
- **Fichier :** `bonapp_ep10_organiser-ta-carte.mp4` · 129 mots · ≈ 51 s

### Scène 1 · 0,0 à 6,5 s · REEL
- **Visuel :** Ibrahim fait défiler une longue carte sur son téléphone, l'air perdu, soupire.
- **Texte à l'écran :** Carte en bazar = client qui hésite
- **Voix off :** Une carte en bazar, c'est un client qui fait défiler, qui hésite, et qui commande moins.

### Scène 2 · 6,5 à 15,6 s · APP
- **Visuel :** Espace restaurateur, page Carte : liste des catégories. Le doigt renomme une catégorie et en crée une nouvelle « Grillades ».
- **Texte à l'écran :** Ta carte par catégories
- **Voix off :** Dans BonApp, ta carte est rangée par catégories. Tu en as déjà quatre au départ, et tu les adaptes : grillades, plats, accompagnements, boissons.

### Scène 3 · 15,6 à 22,8 s · APP
- **Visuel :** Le doigt fait glisser la catégorie « Grillades » en première position (glisser-déposer).
- **Texte à l'écran :** Glisse pour changer l'ordre
- **Voix off :** Tu changes leur ordre en les faisant glisser. Mets en premier ce que tu veux vendre le plus.
- **Son :** Petit son de glissement.

### Scène 4 · 22,8 à 33,5 s · APP
- **Visuel :** Carte client : onglets de catégories en haut avec leurs icônes ; le doigt touche « Boissons » et la page saute aux jus.
- **Texte à l'écran :** Le client va droit au but
- **Voix off :** Côté client, chaque catégorie a son onglet. Ton client saute directement aux boissons ou aux grillades, sans tout faire défiler. Moins il cherche, plus vite il commande.

### Scène 5 · 33,5 à 46,5 s · MOTION
- **Visuel :** Trois conseils numérotés sur fond crème, en Caveat orange façon note manuscrite : « 1. Des noms simples », « 2. Une photo par plat », « 3. Pas trop de plats par catégorie ».
- **Texte à l'écran :** 3 conseils pour une carte qui vend
- **Voix off :** Trois conseils : des noms simples, une photo pour chaque plat, et pas trop de plats dans une même catégorie. Et si un plat ne se vend jamais, retire-le : une carte courte, ça rassure.
- **Son :** Trois « pops ».

### Scène 6 · 46,5 à 51,4 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Plat épuisé ? Un clic ».
- **Texte à l'écran :** Une carte claire vend plus
- **Voix off :** Prochain épisode : un plat épuisé en plein service ? Un seul clic. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Une carte en bazar, c'est un client qui fait défiler, qui hésite, et qui commande moins. Dans BonApp, ta carte est rangée par catégories. Tu en as déjà quatre au départ, et tu les adaptes : grillades, plats, accompagnements, boissons. Tu changes leur ordre en les faisant glisser. Mets en premier ce que tu veux vendre le plus. Côté client, chaque catégorie a son onglet. Ton client saute directement aux boissons ou aux grillades, sans tout faire défiler. Moins il cherche, plus vite il commande. Trois conseils : des noms simples, une photo pour chaque plat, et pas trop de plats dans une même catégorie. Et si un plat ne se vend jamais, retire-le : une carte courte, ça rassure. Prochain épisode : un plat épuisé en plein service ? Un seul clic. Abonne-toi.

**Légende TikTok :** Une carte bien rangée, c'est plus de commandes 📋 Épisode 10/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #menudigital #astuce

**À vérifier avant publication :**
- Vérifier les noms des 4 catégories créées à l'inscription et le glisser-déposer dans l'application.

---

## Épisode 11/30 · Plat épuisé ? Un clic

- **Bloc :** Démarrer
- **Objectif :** Montrer la mise en rupture d'un plat (aussi par le cuisinier) et la modification de prix instantanée.
- **Accroche (dès 0 s) :** Plus de capitaine à 20 h ? Un clic.
- **Fichier :** `bonapp_ep11_plat-epuise-un-clic.mp4` · 137 mots · ≈ 55 s

### Scène 1 · 0,0 à 8,0 s · REEL
- **Visuel :** 20 h, cuisine : Moussa ouvre la glacière, plus de poisson capitaine. Il grimace vers la caméra.
- **Texte à l'écran :** Plus de capitaine à 20 h ? 🐟
- **Voix off :** Vingt heures. Il n'y a plus de capitaine. Avant, il fallait prévenir chaque serveur, et quelqu'un le commandait quand même.

### Scène 2 · 8,0 à 13,7 s · APP
- **Visuel :** Espace restaurateur, page Carte : le doigt bascule l'interrupteur de disponibilité de « Capitaine braisé » sur désactivé.
- **Texte à l'écran :** 1 clic → plat épuisé
- **Voix off :** Avec BonApp, tu ouvres ta carte et tu désactives le plat. Un seul clic.
- **Son :** Clic d'interrupteur.

### Scène 3 · 13,7 à 24,4 s · APP
- **Visuel :** Téléphone client : le Capitaine braisé n'est plus proposé à la commande.
- **Texte à l'écran :** Plus personne ne peut le commander
- **Voix off :** Il n'est plus proposé à tes clients, sur toutes les tables. Personne ne peut plus le commander. Plus de serveur gêné qui revient dire « désolé, c'est fini ».

### Scène 4 · 24,4 à 31,2 s · APP
- **Visuel :** Téléphone de Moussa (compte cuisinier) : même geste depuis son propre compte.
- **Texte à l'écran :** Ton cuisinier peut le faire lui-même
- **Voix off :** Et ton cuisinier peut le faire lui-même depuis son compte. C'est lui qui voit le stock fondre.

### Scène 5 · 31,2 à 41,9 s · APP
- **Visuel :** Awa modifie le prix du Poulet braisé, enregistre ; coche verte.
- **Texte à l'écran :** Prix modifié = partout, tout de suite
- **Voix off :** Même chose pour les prix : le poulet augmente au marché ? Tu modifies, et c'est à jour partout, tout de suite. Pas besoin de toucher aux QR codes.
- **Son :** Son de validation.

### Scène 6 · 41,9 à 51,0 s · APP
- **Visuel :** Le lendemain (incrustation « Le lendemain »), le doigt réactive le Capitaine braisé.
- **Texte à l'écran :** Le lendemain : réactivé
- **Voix off :** Le capitaine est revenu le lendemain ? Tu le réactives, et il réapparaît sur la carte. Ta carte suit ta cuisine, en temps réel.

### Scène 7 · 51,0 à 54,8 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Imprimer tes QR codes ».
- **Texte à l'écran :** Ta carte suit ton service
- **Voix off :** Prochain épisode : imprimer tes QR codes de table. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Vingt heures. Il n'y a plus de capitaine. Avant, il fallait prévenir chaque serveur, et quelqu'un le commandait quand même. Avec BonApp, tu ouvres ta carte et tu désactives le plat. Un seul clic. Il n'est plus proposé à tes clients, sur toutes les tables. Personne ne peut plus le commander. Plus de serveur gêné qui revient dire « désolé, c'est fini ». Et ton cuisinier peut le faire lui-même depuis son compte. C'est lui qui voit le stock fondre. Même chose pour les prix : le poulet augmente au marché ? Tu modifies, et c'est à jour partout, tout de suite. Pas besoin de toucher aux QR codes. Le capitaine est revenu le lendemain ? Tu le réactives, et il réapparaît sur la carte. Ta carte suit ta cuisine, en temps réel. Prochain épisode : imprimer tes QR codes de table. Abonne-toi.

**Légende TikTok :** Plat épuisé en plein service ? Un clic suffit ✅ Épisode 11/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #astuce #cuisine

**À vérifier avant publication :**
- Vérifier si un plat désactivé disparaît de la carte client ou s'affiche comme indisponible, et filmer ce qui se passe vraiment.

---

## Épisode 12/30 · Imprimer tes QR codes

- **Bloc :** Démarrer
- **Objectif :** Montrer le générateur de QR codes par table dans les paramètres, l'impression et la pose sur les tables.
- **Accroche (dès 0 s) :** Ce petit carré remplace ton menu papier.
- **Fichier :** `bonapp_ep12_imprimer-tes-qr-codes.mp4` · 137 mots · ≈ 54 s

### Scène 1 · 0,0 à 5,7 s · REEL
- **Visuel :** Macro sur un QR code plastifié « Table 5 · Maquis Chez Awa », posé à côté d'un pot de piment.
- **Texte à l'écran :** Ce petit carré = ton nouveau menu
- **Voix off :** Ce petit carré, c'est ton nouveau menu. Et tu ne le réimprimeras plus jamais.

### Scène 2 · 5,7 à 15,2 s · APP
- **Visuel :** Espace restaurateur, Paramètres → générateur de QR codes : le doigt choisit le nombre de tables.
- **Texte à l'écran :** Paramètres → QR codes
- **Voix off :** Dans les paramètres de BonApp, tu ouvres le générateur de QR codes. Tu indiques tes tables, et BonApp crée un QR code pour chacune.

### Scène 3 · 15,2 à 28,6 s · APP
- **Visuel :** Aperçu de la planche de QR codes : « Table 1 », « Table 2 »… avec le nom du restaurant.
- **Texte à l'écran :** 1 QR code = 1 numéro de table
- **Voix off :** Chaque QR code porte le numéro de sa table. Quand un client le scanne, sa commande arrive en cuisine avec le bon numéro. Pas de confusion entre la table deux et la table douze.

### Scène 4 · 28,6 à 33,5 s · REEL
- **Visuel :** Imprimerie de quartier : la planche sort de l'imprimante, puis passe à la plastifieuse.
- **Texte à l'écran :** Imprime · plastifie · pose
- **Voix off :** Tu les imprimes chez toi, ou chez l'imprimeur du quartier. Conseil : plastifie-les.
- **Son :** Bruit d'imprimante.

### Scène 5 · 33,5 à 45,7 s · REEL
- **Visuel :** Fanta pose un QR code sur chaque table de la salle, en enfilade, plan large.
- **Texte à l'écran :** 10 tables en Gratuit → illimité en Business
- **Voix off :** Le nombre de tables dépend de ta formule : dix en Gratuit, et jusqu'à illimité en Business. Tu ajoutes des tables plus tard ? Tu génères les nouveaux QR codes en quelques secondes.

### Scène 6 · 45,7 à 54,5 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Ce que voit ton client ».
- **Texte à l'écran :** Ton restaurant est prêt ✅
- **Voix off :** Ton restaurant est prêt. Dans le prochain épisode, on passe de l'autre côté : ce que voit ton client quand il scanne. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Ce petit carré, c'est ton nouveau menu. Et tu ne le réimprimeras plus jamais. Dans les paramètres de BonApp, tu ouvres le générateur de QR codes. Tu indiques tes tables, et BonApp crée un QR code pour chacune. Chaque QR code porte le numéro de sa table. Quand un client le scanne, sa commande arrive en cuisine avec le bon numéro. Pas de confusion entre la table deux et la table douze. Tu les imprimes chez toi, ou chez l'imprimeur du quartier. Conseil : plastifie-les. Le nombre de tables dépend de ta formule : dix en Gratuit, et jusqu'à illimité en Business. Tu ajoutes des tables plus tard ? Tu génères les nouveaux QR codes en quelques secondes. Ton restaurant est prêt. Dans le prochain épisode, on passe de l'autre côté : ce que voit ton client quand il scanne. Abonne-toi.

**Légende TikTok :** Tes QR codes de table en 2 minutes 🖨️ Épisode 12/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #QRcode #tuto

**À vérifier avant publication :**
- Vérifier dans l'application comment le générateur imprime ou télécharge les QR codes, et l'emplacement exact dans les paramètres.

---

## Épisode 13/30 · Ce que voit ton client

- **Bloc :** Côté client
- **Objectif :** Faire vivre l'expérience client : scan sans application, carte claire, ajout au panier sans compte.
- **Accroche (dès 0 s) :** Mets-toi à la place de ton client.
- **Fichier :** `bonapp_ep13_ce-que-voit-ton-client.mp4` · 131 mots · ≈ 52 s

### Scène 1 · 0,0 à 7,2 s · REEL
- **Visuel :** Ibrahim s'assoit à une table du maquis, remarque le QR code, sort son téléphone. Vue subjective.
- **Texte à l'écran :** Mets-toi à la place de ton client
- **Voix off :** Mets-toi à la place de ton client. Il s'assoit, il voit le QR code, il sort son téléphone.

### Scène 2 · 7,2 à 14,8 s · APP
- **Visuel :** Appareil photo du téléphone qui vise le QR code, un lien s'affiche, la carte BonApp s'ouvre (thème vert forêt et crème).
- **Texte à l'écran :** Pas d'appli à télécharger
- **Voix off :** Il scanne avec l'appareil photo. Pas d'application à télécharger : ta carte s'ouvre directement. Ça marche sur n'importe quel smartphone.
- **Son :** Petit son de scan.

### Scène 3 · 14,8 à 27,8 s · APP
- **Visuel :** Carte client : nom du restaurant en haut, onglets de catégories, photos des plats, prix et temps de préparation.
- **Texte à l'écran :** Photos · prix · temps de préparation
- **Voix off :** Il voit le nom de ton restaurant, tes catégories, les photos de tes plats, les prix et le temps de préparation. Exactement comme une appli de livraison, mais avec ta carte à toi.

### Scène 4 · 27,8 à 35,4 s · APP
- **Visuel :** Le doigt ouvre la fiche de l'Attiéké poisson (description, ingrédients), puis touche « Ajouter au Panier » ; le compteur du panier passe à 1.
- **Texte à l'écran :** Ajouter au panier, sans compte
- **Voix off :** Il ouvre un plat pour voir les ingrédients, et il l'ajoute au panier, sans même avoir besoin d'un compte.
- **Son :** Petit « pop » d'ajout.

### Scène 5 · 35,4 à 42,2 s · MOTION
- **Visuel :** Trois mots barrés un à un sur fond crème : « Attendre le serveur », « Prix raturés », « Menu taché ».
- **Texte à l'écran :** Plus d'attente · plus de prix raturés
- **Voix off :** Il n'attend plus qu'un serveur soit libre pour commander, et il ne lit plus de prix raturés.
- **Son :** Trois traits de feutre.

### Scène 6 · 42,2 à 47,9 s · REEL
- **Visuel :** Ibrahim sourit, montre son écran à son ami en face.
- **Texte à l'écran :** Ton client choisit tranquillement
- **Voix off :** Il prend son temps, il regarde les photos, et souvent, il ajoute une boisson.

### Scène 7 · 47,9 à 52,4 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Sur place, à emporter ou livraison ».
- **Texte à l'écran :** Une carte qui donne faim
- **Voix off :** Prochain épisode : le panier, et les trois façons de commander. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Mets-toi à la place de ton client. Il s'assoit, il voit le QR code, il sort son téléphone. Il scanne avec l'appareil photo. Pas d'application à télécharger : ta carte s'ouvre directement. Ça marche sur n'importe quel smartphone. Il voit le nom de ton restaurant, tes catégories, les photos de tes plats, les prix et le temps de préparation. Exactement comme une appli de livraison, mais avec ta carte à toi. Il ouvre un plat pour voir les ingrédients, et il l'ajoute au panier, sans même avoir besoin d'un compte. Il n'attend plus qu'un serveur soit libre pour commander, et il ne lit plus de prix raturés. Il prend son temps, il regarde les photos, et souvent, il ajoute une boisson. Prochain épisode : le panier, et les trois façons de commander. Abonne-toi.

**Légende TikTok :** Ce que vit ton client quand il scanne ton QR code 📱 Épisode 13/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #QRcode #menudigital #client

---

## Épisode 14/30 · Sur place, à emporter ou livraison

- **Bloc :** Côté client
- **Objectif :** Montrer le panier et les 3 modes de service, la table remplie automatiquement, les frais de livraison et le recalcul des prix par le serveur.
- **Accroche (dès 0 s) :** 3 façons de commander. Toutes dans BonApp.
- **Fichier :** `bonapp_ep14_sur-place-a-emporter-ou-livraison.mp4` · 134 mots · ≈ 54 s

### Scène 1 · 0,0 à 7,2 s · APP
- **Visuel :** Panier du client : « Attiéké poisson ×1 · 2 500 F », « Jus de bissap ×1 · 1 000 F », total « 3 500 F ».
- **Texte à l'écran :** 3 façons de commander
- **Voix off :** Ton client a rempli son panier : un attiéké poisson, un jus de bissap. Trois mille cinq cents francs.

### Scène 2 · 7,2 à 15,2 s · APP
- **Visuel :** Page « Validation de votre Commande », section « Mode de service » : trois boutons « Sur place (Table) », « À emporter », « Livraison » ; le doigt les survole un par un.
- **Texte à l'écran :** Sur place · À emporter · Livraison
- **Voix off :** Au moment de valider, il choisit comment il veut manger : sur place, à sa table, à emporter, ou en livraison.
- **Son :** Trois clics.

### Scène 3 · 15,2 à 24,3 s · APP
- **Visuel :** « Sur place (Table) » sélectionné : le numéro de table 5 est déjà rempli.
- **Texte à l'écran :** La table se remplit toute seule
- **Voix off :** Sur place, le numéro de table vient tout seul du QR code. Il n'a rien à taper. Ta cuisine sait exactement où servir.

### Scène 4 · 24,3 à 32,7 s · APP
- **Visuel :** « Livraison » sélectionné : le récapitulatif affiche « Sous-total plats », « Frais de livraison », « Total à régler ».
- **Texte à l'écran :** Livraison : frais ajoutés au total
- **Voix off :** En livraison, les frais de livraison s'ajoutent au total, et tout est calculé par BonApp, pas par le téléphone du client.

### Scène 5 · 32,7 à 39,9 s · APP
- **Visuel :** Écran des commandes en cuisine : chaque carte affiche son type ; le doigt filtre sur « Livraison ».
- **Texte à l'écran :** En cuisine : filtre par type
- **Voix off :** Dans ta cuisine, chaque commande affiche son type. Tu peux même filtrer : seulement les livraisons, ou seulement l'emporté.

### Scène 6 · 39,9 à 46,7 s · MOTION
- **Visuel :** Cadenas orange sur fond crème : « Prix relus sur ta carte = zéro triche ».
- **Texte à l'écran :** Impossible de tricher sur le prix 🔒
- **Voix off :** Et les prix sont toujours relus sur ta carte par BonApp : impossible de tricher sur le total.

### Scène 7 · 46,7 à 53,5 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Le compte client ».
- **Texte à l'écran :** 1 carte · 3 façons de vendre
- **Voix off :** Prochain épisode : pourquoi ton client crée un compte, et pourquoi c'est une bonne nouvelle pour toi. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Ton client a rempli son panier : un attiéké poisson, un jus de bissap. Trois mille cinq cents francs. Au moment de valider, il choisit comment il veut manger : sur place, à sa table, à emporter, ou en livraison. Sur place, le numéro de table vient tout seul du QR code. Il n'a rien à taper. Ta cuisine sait exactement où servir. En livraison, les frais de livraison s'ajoutent au total, et tout est calculé par BonApp, pas par le téléphone du client. Dans ta cuisine, chaque commande affiche son type. Tu peux même filtrer : seulement les livraisons, ou seulement l'emporté. Et les prix sont toujours relus sur ta carte par BonApp : impossible de tricher sur le total. Prochain épisode : pourquoi ton client crée un compte, et pourquoi c'est une bonne nouvelle pour toi. Abonne-toi.

**Légende TikTok :** Sur place, à emporter ou en livraison : ton client choisit 🛵 Épisode 14/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #livraison #commande

**À vérifier avant publication :**
- Vérifier ce que le client remplit en livraison (adresse, téléphone) et comment les frais de livraison sont fixés.

---

## Épisode 15/30 · Le compte client

- **Bloc :** Côté client
- **Objectif :** Expliquer pourquoi la commande exige un compte (nom et numéro réels), les 50 points de bienvenue, et le compte unique pour tous les restaurants BonApp.
- **Accroche (dès 0 s) :** Une commande sans nom ni numéro ? Plus jamais.
- **Fichier :** `bonapp_ep15_le-compte-client.mp4` · 135 mots · ≈ 54 s

### Scène 1 · 0,0 à 6,8 s · REEL
- **Visuel :** Sur le comptoir, un sac de commande à emporter attend. Fanta regarde l'heure, personne ne vient.
- **Texte à l'écran :** Commande fantôme 👻
- **Voix off :** Une commande préparée, et personne pour la récupérer. Pas de nom, pas de numéro. Ça te parle ?

### Scène 2 · 6,8 à 15,9 s · APP
- **Visuel :** Page de validation : encadré « Votre compte client » avec deux onglets « Créer mon compte » et « J'ai déjà un compte ».
- **Texte à l'écran :** Pour valider : un compte
- **Voix off :** Sur BonApp, ton client regarde la carte et remplit son panier librement. Mais pour valider, il crée un compte, ou il se connecte.

### Scène 3 · 15,9 à 27,7 s · APP
- **Visuel :** Formulaire rempli : nom, numéro de téléphone malien (masqué), email, mot de passe ; bouton « Créer mon compte et commander ».
- **Texte à l'écran :** Nom · numéro · email · mot de passe
- **Voix off :** Il donne son nom, son numéro, son email et un mot de passe. Ça prend trente secondes, et son panier l'attend. Et pour lui, c'est fait une fois pour toutes.
- **Son :** Bruits de clavier.

### Scène 4 · 27,7 à 31,1 s · APP
- **Visuel :** Animation « +50 points » qui s'envole vers le profil du client.
- **Texte à l'écran :** +50 points de bienvenue 🎁
- **Voix off :** En cadeau, il reçoit cinquante points de fidélité.
- **Son :** Son de pièces.

### Scène 5 · 31,1 à 41,0 s · APP
- **Visuel :** Écran des commandes en cuisine : carte de commande avec le nom « Ibrahim K. » et le numéro masqué.
- **Texte à l'écran :** Un vrai nom. Un vrai numéro.
- **Voix off :** Pour toi, ça change tout : chaque commande a un vrai nom et un vrai numéro. Et BonApp bloque ceux qui envoient des commandes en rafale.

### Scène 6 · 41,0 à 49,8 s · MOTION
- **Visuel :** Un seul compte (icône de profil) relié par des traits à trois devantures de restaurants différents.
- **Texte à l'écran :** 1 compte = tous les restos BonApp
- **Voix off :** S'il a déjà un compte dans un autre restaurant BonApp, il se connecte simplement, sans tout recommencer. Un compte, tous les restos.

### Scène 7 · 49,8 à 53,9 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Et le paiement ? ».
- **Texte à l'écran :** Fini les commandes fantômes
- **Voix off :** Prochain épisode : et le paiement, comment ça se passe ? Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Une commande préparée, et personne pour la récupérer. Pas de nom, pas de numéro. Ça te parle ? Sur BonApp, ton client regarde la carte et remplit son panier librement. Mais pour valider, il crée un compte, ou il se connecte. Il donne son nom, son numéro, son email et un mot de passe. Ça prend trente secondes, et son panier l'attend. Et pour lui, c'est fait une fois pour toutes. En cadeau, il reçoit cinquante points de fidélité. Pour toi, ça change tout : chaque commande a un vrai nom et un vrai numéro. Et BonApp bloque ceux qui envoient des commandes en rafale. S'il a déjà un compte dans un autre restaurant BonApp, il se connecte simplement, sans tout recommencer. Un compte, tous les restos. Prochain épisode : et le paiement, comment ça se passe ? Abonne-toi.

**Légende TikTok :** Pourquoi tes clients créent un compte (et pourquoi c'est bien pour toi) 🙋 Épisode 15/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #client #astuce

**À vérifier avant publication :**
- Le client crée son compte avec un email : la connexion par numéro de téléphone n'est pas active, ne pas la montrer.

---

## Épisode 16/30 · Et le paiement ?

- **Bloc :** Côté client
- **Objectif :** Dire honnêtement que le client paie au restaurant (espèces) aujourd'hui, montrer le bouton « Encaissé », et annoncer le paiement mobile client comme « bientôt » sans le montrer comme disponible.
- **Accroche (dès 0 s) :** Et le paiement ? Je te dis la vérité.
- **Fichier :** `bonapp_ep16_et-le-paiement.mp4` · 133 mots · ≈ 53 s

### Scène 1 · 0,0 à 7,2 s · MOTION
- **Visuel :** Fond encre #1A1410, texte blanc qui s'écrit : « Et le paiement ? ».
- **Texte à l'écran :** Et le paiement ? 🤔
- **Voix off :** On me demande souvent : avec BonApp, comment le client paie sa commande ? Je vais te dire la vérité.

### Scène 2 · 7,2 à 15,6 s · APP
- **Visuel :** Écran client « Commande envoyée » avec la mention du règlement au restaurant.
- **Texte à l'écran :** Aujourd'hui : paiement au restaurant
- **Voix off :** Aujourd'hui, ton client paie directement au restaurant, en espèces, comme d'habitude. Rien ne change, ni pour lui, ni pour ta caisse.

### Scène 3 · 15,6 à 22,1 s · APP
- **Visuel :** Fiche de la commande dans l'espace restaurateur : paiement « En attente » ; le doigt de Fanta touche « Encaissé » ; le statut devient « Payé ».
- **Texte à l'écran :** « Encaissé » → Payé ✅
- **Voix off :** Quand il paie, ton serveur ouvre la commande et appuie sur « Encaissé ». Elle passe en payée.
- **Son :** Son de caisse.

### Scène 4 · 22,1 à 31,2 s · MOTION
- **Visuel :** Bulle de dialogue « J'ai déjà payé ! » barrée, remplacée par une coche verte « Payé ».
- **Texte à l'écran :** Fini les « j'ai déjà payé »
- **Voix off :** Fini les « j'ai déjà payé » impossibles à vérifier : tu vois d'un coup d'œil ce qui est réglé, et ce qui ne l'est pas.

### Scène 5 · 31,2 à 42,7 s · MOTION
- **Visuel :** Badge « Bientôt » sur fond crème, à côté des mots « Paiement mobile de tes clients ».
- **Texte à l'écran :** Paiement mobile client : BIENTÔT
- **Voix off :** Et le paiement mobile directement depuis la commande ? Il arrive bientôt. Je préfère te le dire franchement, plutôt que de te promettre un truc qui ne marche pas encore.

### Scène 6 · 42,7 à 49,2 s · MOTION
- **Visuel :** Rappel : « Ton abonnement BonApp, lui, se paie déjà en Mobile Money ».
- **Texte à l'écran :** L'abonnement, lui, se paie déjà en Mobile Money
- **Voix off :** Ton abonnement BonApp, lui, se paie déjà en Orange Money, Wave, Moov Money ou Mobi Cash.

### Scène 7 · 49,2 à 53,3 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Le suivi en direct ».
- **Texte à l'écran :** Simple et honnête
- **Voix off :** Prochain épisode : ton client suit sa commande en direct. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> On me demande souvent : avec BonApp, comment le client paie sa commande ? Je vais te dire la vérité. Aujourd'hui, ton client paie directement au restaurant, en espèces, comme d'habitude. Rien ne change, ni pour lui, ni pour ta caisse. Quand il paie, ton serveur ouvre la commande et appuie sur « Encaissé ». Elle passe en payée. Fini les « j'ai déjà payé » impossibles à vérifier : tu vois d'un coup d'œil ce qui est réglé, et ce qui ne l'est pas. Et le paiement mobile directement depuis la commande ? Il arrive bientôt. Je préfère te le dire franchement, plutôt que de te promettre un truc qui ne marche pas encore. Ton abonnement BonApp, lui, se paie déjà en Orange Money, Wave, Moov Money ou Mobi Cash. Prochain épisode : ton client suit sa commande en direct. Abonne-toi.

**Légende TikTok :** Le paiement sur BonApp, sans langue de bois 💬 Épisode 16/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #paiement #transparence

**À vérifier avant publication :**
- Ne JAMAIS montrer un client qui paie sa commande en Mobile Money dans BonApp : ce n'est pas encore disponible.
- Vérifier le texte exact de l'écran « Commande envoyée ».

---

## Épisode 17/30 · Le suivi en direct

- **Bloc :** Côté client
- **Objectif :** Montrer la page de suivi qui change d'étape en direct quand la cuisine avance, et l'historique dans le profil.
- **Accroche (dès 0 s) :** « Ma commande, elle arrive ? » Plus besoin de demander.
- **Fichier :** `bonapp_ep17_le-suivi-en-direct.mp4` · 137 mots · ≈ 55 s

### Scène 1 · 0,0 à 9,5 s · REEL
- **Visuel :** Ibrahim lève la main et interpelle Fanta qui passe avec un plateau ; elle soupire.
- **Texte à l'écran :** « Ma commande, elle arrive ? »
- **Voix off :** « Excuse-moi, ma commande, elle arrive ? » Ta serveuse entend ça cinquante fois par soir. Et à chaque fois, elle doit courir en cuisine pour demander.
- **Son :** Brouhaha de salle.

### Scène 2 · 9,5 à 16,3 s · APP
- **Visuel :** Page de suivi du client : étape « Commande confirmée » cochée.
- **Texte à l'écran :** Commande confirmée ✅
- **Voix off :** Avec BonApp, dès qu'il valide, ton client arrive sur sa page de suivi. Sa commande est confirmée.

### Scène 3 · 16,3 à 25,1 s · APP
- **Visuel :** Écran partagé : à gauche Moussa touche « En préparation » sur l'écran des commandes ; à droite la page du client passe automatiquement à « En cuisine ».
- **Texte à l'écran :** Ça change tout seul, en direct
- **Voix off :** Quand ta cuisine passe la commande en préparation, son écran change tout seul, en direct. Il n'a même pas besoin de rafraîchir.
- **Son :** Whoosh.

### Scène 4 · 25,1 à 33,5 s · APP
- **Visuel :** Suite de l'écran partagé : « Prête », puis en livraison « En cours de livraison ».
- **Texte à l'écran :** Prête ? En livraison ? Il le voit.
- **Voix off :** Prête ? Il le voit. En livraison ? Il le voit aussi. Il sait quand lever les yeux pour voir arriver son plat.

### Scène 5 · 33,5 à 40,7 s · APP
- **Visuel :** Profil du client → « Mes commandes » : la commande du jour en haut de la liste.
- **Texte à l'écran :** Toutes ses commandes dans son profil
- **Voix off :** Il retrouve toutes ses commandes dans son profil, et il peut suivre celle du jour à tout moment.

### Scène 6 · 40,7 à 50,2 s · REEL
- **Visuel :** Fanta passe tranquillement entre les tables ; Ibrahim regarde son téléphone, serein.
- **Texte à l'écran :** Moins de questions, plus de service
- **Voix off :** Ton équipe est moins dérangée, ton client est rassuré. Tout le monde gagne du temps. Et ta salle reste calme, même un samedi soir.

### Scène 7 · 50,2 à 54,7 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : La fidélité ».
- **Texte à l'écran :** Ton client sait. Toujours.
- **Voix off :** Prochain épisode : la fidélité, ou comment reconnaître enfin tes habitués. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> « Excuse-moi, ma commande, elle arrive ? » Ta serveuse entend ça cinquante fois par soir. Et à chaque fois, elle doit courir en cuisine pour demander. Avec BonApp, dès qu'il valide, ton client arrive sur sa page de suivi. Sa commande est confirmée. Quand ta cuisine passe la commande en préparation, son écran change tout seul, en direct. Il n'a même pas besoin de rafraîchir. Prête ? Il le voit. En livraison ? Il le voit aussi. Il sait quand lever les yeux pour voir arriver son plat. Il retrouve toutes ses commandes dans son profil, et il peut suivre celle du jour à tout moment. Ton équipe est moins dérangée, ton client est rassuré. Tout le monde gagne du temps. Et ta salle reste calme, même un samedi soir. Prochain épisode : la fidélité, ou comment reconnaître enfin tes habitués. Abonne-toi.

**Légende TikTok :** Ton client suit sa commande en direct 📍 Épisode 17/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #suivi #client

**À vérifier avant publication :**
- Filmer les vrais libellés des étapes de la page de suivi pour une commande sur place et pour une livraison.

---

## Épisode 18/30 · La fidélité

- **Bloc :** Côté client
- **Objectif :** Expliquer les points (50 à l'inscription, 1 point par tranche de 1 000 F, crédités automatiquement) et le fichier clients de la formule Pro, sans promettre d'échange de points.
- **Accroche (dès 0 s) :** Ton meilleur client, tu le connais vraiment ?
- **Fichier :** `bonapp_ep18_la-fidelite.mp4` · 134 mots · ≈ 53 s

### Scène 1 · 0,0 à 7,6 s · REEL
- **Visuel :** Un vendredi soir, Ibrahim entre ; Awa le salue chaleureusement, poignée de main.
- **Texte à l'écran :** Ton meilleur client, tu le connais vraiment ?
- **Voix off :** Ton meilleur client, celui qui vient tous les vendredis… tu sais combien il a dépensé chez toi cette année ?

### Scène 2 · 7,6 à 18,7 s · APP
- **Visuel :** Profil du client : solde de points ; animation « +50 » puis « +3 ».
- **Texte à l'écran :** 50 points + 1 point / 1 000 F
- **Voix off :** Avec BonApp, chaque client a ses points de fidélité : cinquante à l'inscription, puis un point par tranche de mille francs dépensée. Il voit son solde dans son profil.
- **Son :** Son de pièces.

### Scène 3 · 18,7 à 30,5 s · APP
- **Visuel :** Écran des commandes : la commande passe à la dernière étape (servie) ; en incrustation, le solde du client augmente.
- **Texte à l'écran :** Crédités automatiquement
- **Voix off :** Les points se créditent tout seuls, dès que la commande est servie ou livrée. Ton équipe n'a rien à faire. Pas de carte en carton à tamponner, pas de cahier.

### Scène 4 · 30,5 à 39,6 s · APP
- **Visuel :** Espace restaurateur, page Clients : liste avec nom, nombre de visites, total dépensé, solde de points.
- **Texte à l'écran :** Formule Pro : ton fichier clients
- **Voix off :** Et avec la formule Pro, tu as ton fichier clients : qui vient, à quelle fréquence, ce qu'il commande, et son solde de points.

### Scène 5 · 39,6 à 48,0 s · REEL
- **Visuel :** Awa pose un jus de bissap offert devant Ibrahim, clin d'œil.
- **Texte à l'écran :** Chouchoute tes habitués 🧡
- **Voix off :** Tu sais enfin qui sont tes habitués. À toi de les chouchouter : un jus offert, un petit mot, et ils reviennent.

### Scène 6 · 48,0 à 53,3 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Ça sonne en cuisine ».
- **Texte à l'écran :** Tes habitués, enfin reconnus
- **Voix off :** Prochain épisode : on passe en cuisine, au moment où la commande sonne. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Ton meilleur client, celui qui vient tous les vendredis… tu sais combien il a dépensé chez toi cette année ? Avec BonApp, chaque client a ses points de fidélité : cinquante à l'inscription, puis un point par tranche de mille francs dépensée. Il voit son solde dans son profil. Les points se créditent tout seuls, dès que la commande est servie ou livrée. Ton équipe n'a rien à faire. Pas de carte en carton à tamponner, pas de cahier. Et avec la formule Pro, tu as ton fichier clients : qui vient, à quelle fréquence, ce qu'il commande, et son solde de points. Tu sais enfin qui sont tes habitués. À toi de les chouchouter : un jus offert, un petit mot, et ils reviennent. Prochain épisode : on passe en cuisine, au moment où la commande sonne. Abonne-toi.

**Légende TikTok :** Reconnais enfin tes clients fidèles ⭐ Épisode 18/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #fidelite #client

**À vérifier avant publication :**
- Ne pas dire que les points s'échangent contre des cadeaux ou des réductions : rien dans le code ne le prévoit.
- Vérifier les colonnes réelles de la page Clients.

---

## Épisode 19/30 · Ça sonne en cuisine

- **Bloc :** Pendant le service
- **Objectif :** Montrer l'arrivée d'une commande en cuisine : son, détails, notes, matériel minimal, notifications réglables.
- **Accroche (dès 0 s) :** Ce son-là, ton cuisinier va l'adorer.
- **Fichier :** `bonapp_ep19_ca-sonne-en-cuisine.mp4` · 136 mots · ≈ 54 s

### Scène 1 · 0,0 à 9,1 s · REEL
- **Visuel :** Cuisine du maquis, Moussa au grill ; le son retentit, il lève la tête vers une tablette fixée au mur.
- **Texte à l'écran :** Ce son-là, ton cuisinier va l'adorer 🔔
- **Voix off :** Ce petit son, c'est une nouvelle commande. Et ton cuisinier n'a plus besoin qu'on lui crie dessus. Pas de papier, pas de cris.
- **Son :** Son de notification BonApp (public/sounds/notification.mp3), bien audible.

### Scène 2 · 9,1 à 19,8 s · APP
- **Visuel :** Écran des commandes : carte « CMD-0042 · Table 5 · Poulet braisé ×2 · Jus de bissap ×2 · note : sans piment · 20:14 ».
- **Texte à l'écran :** Numéro · table · plats · notes
- **Voix off :** La commande s'affiche : son numéro, la table, les plats, les quantités, et les remarques du client, comme « sans piment ». Plus besoin de déchiffrer l'écriture d'un serveur pressé.

### Scène 3 · 19,8 à 28,9 s · REEL
- **Visuel :** Gros plan : une tablette ordinaire (ou un vieux téléphone) posée sur un support dans la cuisine.
- **Texte à l'écran :** Une tablette ou un vieux téléphone suffit
- **Voix off :** Pas besoin de matériel cher : une tablette ou un vieux téléphone posé en cuisine suffit. Pose-le à hauteur des yeux, près du passe-plat.

### Scène 4 · 28,9 à 37,3 s · APP
- **Visuel :** Cloche des notifications de l'espace restaurateur avec une pastille ; le panneau s'ouvre : « Nouvelle commande · Sur place · Table 5 » ; bouton de réglage du son.
- **Texte à l'écran :** Notification + son réglable
- **Voix off :** Une notification apparaît aussi dans BonApp, pour toi comme pour tes serveurs. Et tu règles le son, ou tu le coupes.

### Scène 5 · 37,3 à 49,1 s · APP
- **Visuel :** Samedi soir : plusieurs commandes arrivent à la suite et se rangent dans l'ordre d'arrivée.
- **Texte à l'écran :** Le rush, sans papier
- **Voix off :** Le samedi soir, quand ça s'enchaîne, chaque commande garde sa place, dans l'ordre. Rien ne se perd sous une pile de papiers. Même quand trois commandes tombent en même temps.
- **Son :** Plusieurs notifications espacées.

### Scène 6 · 49,1 à 54,0 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : De reçue à servie ».
- **Texte à l'écran :** Ta cuisine, enfin au calme
- **Voix off :** Prochain épisode : les étapes de chaque commande, de reçue à servie. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Ce petit son, c'est une nouvelle commande. Et ton cuisinier n'a plus besoin qu'on lui crie dessus. Pas de papier, pas de cris. La commande s'affiche : son numéro, la table, les plats, les quantités, et les remarques du client, comme « sans piment ». Plus besoin de déchiffrer l'écriture d'un serveur pressé. Pas besoin de matériel cher : une tablette ou un vieux téléphone posé en cuisine suffit. Pose-le à hauteur des yeux, près du passe-plat. Une notification apparaît aussi dans BonApp, pour toi comme pour tes serveurs. Et tu règles le son, ou tu le coupes. Le samedi soir, quand ça s'enchaîne, chaque commande garde sa place, dans l'ordre. Rien ne se perd sous une pile de papiers. Même quand trois commandes tombent en même temps. Prochain épisode : les étapes de chaque commande, de reçue à servie. Abonne-toi.

**Légende TikTok :** Le son préféré de ta cuisine 🔔 Épisode 19/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #cuisine #commande

**À vérifier avant publication :**
- Ne pas promettre de notification quand le téléphone est verrouillé tant que les notifications push ne sont pas vérifiées en production.

---

## Épisode 20/30 · De reçue à servie

- **Bloc :** Pendant le service
- **Objectif :** Montrer les étapes d'une commande en un clic chacune, le chronomètre, les onglets de suivi et la synchronisation avec le client.
- **Accroche (dès 0 s) :** Ta table 5 attend depuis combien de temps ?
- **Fichier :** `bonapp_ep20_de-recue-a-servie.mp4` · 137 mots · ≈ 55 s

### Scène 1 · 0,0 à 7,2 s · APP
- **Visuel :** Carte de commande « Table 5 » avec un chronomètre qui défile (12:34).
- **Texte à l'écran :** Ta table 5 attend depuis… ⏱️
- **Voix off :** Ta table cinq attend depuis combien de temps ? Avant, personne ne savait. Maintenant, chaque commande a son chronomètre.
- **Son :** Tic-tac.

### Scène 2 · 7,2 à 14,8 s · APP
- **Visuel :** Le doigt de Moussa fait passer la commande « En préparation ».
- **Texte à l'écran :** 1 clic : en préparation
- **Voix off :** Le cuisinier prend la commande : un clic, elle passe en préparation. Toute l'équipe sait qu'elle est prise en main.
- **Son :** Clic.

### Scène 3 · 14,8 à 21,6 s · APP
- **Visuel :** Le doigt la passe à « Prête » ; sur le téléphone de Fanta, la commande apparaît comme prête.
- **Texte à l'écran :** 1 clic : prête
- **Voix off :** Les plats sont prêts ? Un clic. Ta serveuse le voit tout de suite, sans courir en cuisine.
- **Son :** Clic + petit son.

### Scène 4 · 21,6 à 30,7 s · APP
- **Visuel :** Dernier clic : commande servie / livrée, elle passe dans l'onglet « Livrées ».
- **Texte à l'écran :** 1 clic : servie ✅
- **Voix off :** Servie ou livrée ? Dernier clic. La commande est terminée, et le client gagne ses points. Elle quitte la liste des commandes en cours.
- **Son :** Son de validation.

### Scène 5 · 30,7 à 36,4 s · APP
- **Visuel :** Écran partagé avec la page de suivi du client qui change d'étape à chaque clic.
- **Texte à l'écran :** Le client suit chaque étape
- **Voix off :** Et à chaque clic, ton client voit l'étape changer sur son téléphone, en direct.

### Scène 6 · 36,4 à 49,8 s · APP
- **Visuel :** Onglets en haut de l'écran des commandes : « En cours », « En attente », « En préparation », « Livrées », « Annulées », avec leurs compteurs.
- **Texte à l'écran :** Ton service d'un seul coup d'œil
- **Voix off :** En haut, des onglets te montrent ce qui attend, ce qui cuit, ce qui est parti. Tu vois tout ton service d'un coup d'œil. Une commande qui traîne ? Tu la repères tout de suite.

### Scène 7 · 49,8 à 54,7 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Appeler ton client en un clic ».
- **Texte à l'écran :** Chaque commande a sa place
- **Voix off :** Prochain épisode : ton client ne vient pas ? Appelle-le en un clic. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Ta table cinq attend depuis combien de temps ? Avant, personne ne savait. Maintenant, chaque commande a son chronomètre. Le cuisinier prend la commande : un clic, elle passe en préparation. Toute l'équipe sait qu'elle est prise en main. Les plats sont prêts ? Un clic. Ta serveuse le voit tout de suite, sans courir en cuisine. Servie ou livrée ? Dernier clic. La commande est terminée, et le client gagne ses points. Elle quitte la liste des commandes en cours. Et à chaque clic, ton client voit l'étape changer sur son téléphone, en direct. En haut, des onglets te montrent ce qui attend, ce qui cuit, ce qui est parti. Tu vois tout ton service d'un coup d'œil. Une commande qui traîne ? Tu la repères tout de suite. Prochain épisode : ton client ne vient pas ? Appelle-le en un clic. Abonne-toi.

**Légende TikTok :** De la commande à l'assiette, étape par étape 🍗 Épisode 20/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #cuisine #service

**À vérifier avant publication :**
- Filmer les vrais libellés des boutons de statut dans l'écran des commandes.

---

## Épisode 21/30 · Appeler ton client en un clic

- **Bloc :** Pendant le service
- **Objectif :** Montrer le nom et le numéro du client sur chaque commande en ligne et l'appel direct, utile pour l'emporté et la livraison.
- **Accroche (dès 0 s) :** La commande est prête… et le client a disparu.
- **Fichier :** `bonapp_ep21_appeler-ton-client-en-un-clic.mp4` · 134 mots · ≈ 54 s

### Scène 1 · 0,0 à 8,0 s · REEL
- **Visuel :** Un sac à emporter sur le comptoir, horloge murale qui avance de 20 minutes en accéléré.
- **Texte à l'écran :** Prête depuis 20 min… et personne 😩
- **Voix off :** La commande à emporter est prête depuis vingt minutes… et le client n'est toujours pas là. Et le plat refroidit.
- **Son :** Tic-tac accéléré.

### Scène 2 · 8,0 à 17,1 s · APP
- **Visuel :** Fiche de la commande : nom « Ibrahim K. », numéro affiché au format malien (masqué), icône de téléphone.
- **Texte à l'écran :** Nom + numéro sur chaque commande
- **Voix off :** Sur BonApp, chaque commande en ligne affiche le nom et le numéro du client. Pas besoin de lui demander son numéro au comptoir.

### Scène 3 · 17,1 à 23,9 s · APP
- **Visuel :** Le doigt touche le numéro ; l'écran d'appel du téléphone s'ouvre.
- **Texte à l'écran :** 1 clic = l'appel part
- **Voix off :** Tu appuies sur le numéro, et ton téléphone l'appelle directement. Pas de numéro à recopier, pas d'erreur.
- **Son :** Tonalité d'appel.

### Scène 4 · 23,9 à 31,1 s · REEL
- **Visuel :** Un livreur à moto à un carrefour de Bamako, regarde autour de lui ; Awa au téléphone le guide.
- **Texte à l'écran :** Livraison : plus de maison introuvable
- **Voix off :** En livraison, c'est encore plus utile : ton livreur ne trouve pas la maison ? Un appel, et c'est réglé.
- **Son :** Bruit de moto au ralenti.

### Scène 5 · 31,1 à 41,4 s · REEL
- **Visuel :** Moussa montre la glacière vide à Awa, qui appelle aussitôt le client.
- **Texte à l'écran :** Un doute ? Appelle AVANT de cuisiner
- **Voix off :** Un doute sur une commande, un plat épuisé à remplacer ? Tu appelles le client avant de cuisiner, pas après. Un client prévenu reste un client content.

### Scène 6 · 41,4 à 49,0 s · MOTION
- **Visuel :** Icône de téléphone avec « +223 » et une coche.
- **Texte à l'écran :** Numéro contrôlé à la commande
- **Voix off :** Et comme chaque numéro est contrôlé au moment de la commande, tu sais que c'est un vrai numéro malien.

### Scène 7 · 49,0 à 53,5 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Ton serveur et BonApp ».
- **Texte à l'écran :** Ton client, à un clic
- **Voix off :** Prochain épisode : ce que ton serveur peut faire avec BonApp. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> La commande à emporter est prête depuis vingt minutes… et le client n'est toujours pas là. Et le plat refroidit. Sur BonApp, chaque commande en ligne affiche le nom et le numéro du client. Pas besoin de lui demander son numéro au comptoir. Tu appuies sur le numéro, et ton téléphone l'appelle directement. Pas de numéro à recopier, pas d'erreur. En livraison, c'est encore plus utile : ton livreur ne trouve pas la maison ? Un appel, et c'est réglé. Un doute sur une commande, un plat épuisé à remplacer ? Tu appelles le client avant de cuisiner, pas après. Un client prévenu reste un client content. Et comme chaque numéro est contrôlé au moment de la commande, tu sais que c'est un vrai numéro malien. Prochain épisode : ce que ton serveur peut faire avec BonApp. Abonne-toi.

**Légende TikTok :** Ton client ne vient pas ? Appelle-le en un clic 📞 Épisode 21/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #livraison #astuce

**À vérifier avant publication :**
- Ne pas afficher de vrai numéro de client : masquer ou utiliser un numéro fictif.

---

## Épisode 22/30 · Ton serveur et BonApp

- **Bloc :** Pendant le service
- **Objectif :** Montrer la saisie d'une commande en salle par le serveur (+ Nouvelle commande), l'encaissement, et ce que le rôle Serveur voit.
- **Accroche (dès 0 s) :** Ton client n'a pas de smartphone ? Aucun problème.
- **Fichier :** `bonapp_ep22_ton-serveur-et-bonapp.mp4` · 143 mots · ≈ 57 s

### Scène 1 · 0,0 à 6,1 s · REEL
- **Visuel :** Un vieux monsieur à une table avec un téléphone à touches ; Fanta s'approche avec son smartphone, souriante.
- **Texte à l'écran :** Pas de smartphone ? Aucun problème.
- **Voix off :** Ton client n'a pas de smartphone, ou il préfère commander de vive voix ? Aucun problème.

### Scène 2 · 6,1 à 15,6 s · APP
- **Visuel :** Téléphone de Fanta, écran des commandes : bouton « + Nouvelle commande » ; fenêtre : « Sur place (Table) » → table 3, ajout de « Riz gras ×1 » et « Jus de gingembre ×1 ».
- **Texte à l'écran :** « + Nouvelle commande »
- **Voix off :** Ta serveuse ouvre BonApp sur son téléphone, appuie sur « Nouvelle commande », choisit la table et ajoute les plats. Pas de bon papier à recopier.
- **Son :** Clics.

### Scène 3 · 15,6 à 24,7 s · APP
- **Visuel :** La commande apparaît dans l'écran de la cuisine, au milieu des commandes passées par QR code.
- **Texte à l'écran :** Une seule file en cuisine
- **Voix off :** La commande part en cuisine exactement comme les autres. Une seule file, pour toutes les commandes. Ta cuisine ne fait pas la différence.
- **Son :** Son de notification BonApp.

### Scène 4 · 24,7 à 35,0 s · APP
- **Visuel :** Fin du repas : fiche de la commande, le doigt touche « Encaissé ».
- **Texte à l'écran :** « Encaissé » à la fin du repas
- **Voix off :** À la fin du repas, elle encaisse, et elle appuie sur « Encaissé ». La commande est marquée payée. Le soir, tu sais ce qui a été encaissé.
- **Son :** Son de caisse.

### Scène 5 · 35,0 à 44,5 s · MOTION
- **Visuel :** Menu du compte Serveur : « Commandes », « Réservations » visibles ; « Tableau de bord », « Statistiques », « Paramètres » grisés avec cadenas.
- **Texte à l'écran :** Le serveur voit l'essentiel, pas tes chiffres
- **Voix off :** Ton serveur ne voit que ce dont il a besoin : les commandes, les tables et les réservations. Pas ton chiffre d'affaires, pas tes réglages.

### Scène 6 · 44,5 à 54,0 s · APP
- **Visuel :** Connexion du serveur : il arrive directement sur l'écran des commandes.
- **Texte à l'écran :** Connexion → direct aux commandes
- **Voix off :** Quand il se connecte, il arrive directement sur l'écran des commandes. Rien à chercher. Même un nouveau serveur s'y retrouve dès le premier soir.

### Scène 7 · 54,0 à 57,0 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Les réservations ».
- **Texte à l'écran :** Ton serveur, plus rapide
- **Voix off :** Prochain épisode : les réservations de table. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Ton client n'a pas de smartphone, ou il préfère commander de vive voix ? Aucun problème. Ta serveuse ouvre BonApp sur son téléphone, appuie sur « Nouvelle commande », choisit la table et ajoute les plats. Pas de bon papier à recopier. La commande part en cuisine exactement comme les autres. Une seule file, pour toutes les commandes. Ta cuisine ne fait pas la différence. À la fin du repas, elle encaisse, et elle appuie sur « Encaissé ». La commande est marquée payée. Le soir, tu sais ce qui a été encaissé. Ton serveur ne voit que ce dont il a besoin : les commandes, les tables et les réservations. Pas ton chiffre d'affaires, pas tes réglages. Quand il se connecte, il arrive directement sur l'écran des commandes. Rien à chercher. Même un nouveau serveur s'y retrouve dès le premier soir. Prochain épisode : les réservations de table. Abonne-toi.

**Légende TikTok :** Ce que ton serveur fait avec BonApp 🧑‍🍳 Épisode 22/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #serveur #equipe

**À vérifier avant publication :**
- Vérifier le menu exact du compte Serveur (cadenas ou éléments masqués) avant de le montrer.

---

## Épisode 23/30 · Les réservations

- **Bloc :** Pendant le service
- **Objectif :** Montrer la demande de réservation du client, sa réception, la confirmation avec attribution d'une table et la vue des tables.
- **Accroche (dès 0 s) :** « Une table pour 6 samedi ? » Noté. Sans cahier.
- **Fichier :** `bonapp_ep23_les-reservations.mp4` · 136 mots · ≈ 54 s

### Scène 1 · 0,0 à 8,4 s · REEL
- **Visuel :** Awa au téléphone, coince le combiné contre l'épaule et note sur un bout de papier, qui s'envole.
- **Texte à l'écran :** « Une table pour 6 samedi ? » 📅
- **Voix off :** « Une table pour six, samedi à vingt heures ? » Avant, tu notais ça sur un bout de papier… que personne ne retrouvait.
- **Son :** Bruit de papier.

### Scène 2 · 8,4 à 19,1 s · APP
- **Visuel :** Téléphone du client, page Réservation : date, créneau horaire, nombre de couverts, zone (Salle, Terrasse).
- **Texte à l'écran :** Le client réserve lui-même
- **Voix off :** Avec BonApp, ton client peut réserver lui-même : la date, l'heure, le nombre de personnes, et la zone qu'il préfère. Même à minuit, quand ton restaurant est fermé.

### Scène 3 · 19,1 à 25,2 s · APP
- **Visuel :** Espace restaurateur : notification « Nouvelle réservation » ; page Réservations ; le doigt confirme et attribue une table.
- **Texte à l'écran :** Tu confirmes, tu attribues une table
- **Voix off :** La demande arrive dans ton espace. Tu la confirmes, et tu lui attribues une table.
- **Son :** Son de réservation BonApp (public/sounds/reservation.mp3).

### Scène 4 · 25,2 à 35,9 s · APP
- **Visuel :** Vue des tables : chacune avec son statut « Libre », « Occupée », « Réservée ».
- **Texte à l'écran :** Tables libres · occupées · réservées
- **Voix off :** Tu vois toutes les réservations du jour, et quelles tables sont libres, occupées ou réservées. Au moment du service, tu sais qui attendre, et à quelle table.

### Scène 5 · 35,9 à 43,9 s · APP
- **Visuel :** Fanta enregistre une réservation reçue par téléphone dans BonApp.
- **Texte à l'écran :** Réservation par téléphone ? Notée aussi
- **Voix off :** Un client appelle ? Ton serveur peut aussi enregistrer sa réservation lui-même dans BonApp. Toutes tes réservations sont au même endroit.

### Scène 6 · 43,9 à 50,4 s · MOTION
- **Visuel :** Deux icônes barrées : « Double réservation », « Table oubliée ».
- **Texte à l'écran :** Plus de double réservation
- **Voix off :** Plus de double réservation, plus de table oubliée. Ton samedi soir est organisé dès le vendredi.

### Scène 7 · 50,4 à 54,5 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Ton équipe : 5 rôles ».
- **Texte à l'écran :** Tes réservations, rangées
- **Voix off :** Prochain épisode : ton équipe sur BonApp, chacun son rôle. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> « Une table pour six, samedi à vingt heures ? » Avant, tu notais ça sur un bout de papier… que personne ne retrouvait. Avec BonApp, ton client peut réserver lui-même : la date, l'heure, le nombre de personnes, et la zone qu'il préfère. Même à minuit, quand ton restaurant est fermé. La demande arrive dans ton espace. Tu la confirmes, et tu lui attribues une table. Tu vois toutes les réservations du jour, et quelles tables sont libres, occupées ou réservées. Au moment du service, tu sais qui attendre, et à quelle table. Un client appelle ? Ton serveur peut aussi enregistrer sa réservation lui-même dans BonApp. Toutes tes réservations sont au même endroit. Plus de double réservation, plus de table oubliée. Ton samedi soir est organisé dès le vendredi. Prochain épisode : ton équipe sur BonApp, chacun son rôle. Abonne-toi.

**Légende TikTok :** Les réservations sans cahier 📅 Épisode 23/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #reservation #organisation

**À vérifier avant publication :**
- À vérifier avant publication : la page de réservation client enregistre-t-elle bien en production ? (le dossier la disait factice le 29/10, le code plus récent l'enregistre).
- Préciser la formule qui inclut les réservations (Pro selon lib/plans.ts, toutes selon une migration du 31/10) ou ne pas en parler.
- Vérifier que la vue des tables affiche les vraies tables du restaurant et pas des données d'exemple.

---

## Épisode 24/30 · Ton équipe : 5 rôles

- **Bloc :** Gérer
- **Objectif :** Montrer la création d'un compte employé par le patron et les 5 rôles avec leurs droits (matrice section 8.1 de CLAUDE.md).
- **Accroche (dès 0 s) :** Ton cuisinier n'a pas besoin de voir ta caisse.
- **Fichier :** `bonapp_ep24_ton-equipe-5-roles.mp4` · 143 mots · ≈ 57 s

### Scène 1 · 0,0 à 7,2 s · REEL
- **Visuel :** Awa, Fanta et Moussa côte à côte devant le comptoir, bras croisés, souriants (plan d'équipe).
- **Texte à l'écran :** Ton cuisinier n'a pas besoin de voir ta caisse
- **Voix off :** Ton cuisinier n'a pas besoin de voir ta caisse. Et ton serveur n'a pas à modifier tes prix.

### Scène 2 · 7,2 à 18,7 s · APP
- **Visuel :** Page Employés : formulaire d'ajout avec nom, email, mot de passe de départ, rôle (liste déroulante).
- **Texte à l'écran :** Tu crées les comptes de ton équipe
- **Voix off :** Dans BonApp, c'est toi qui crées les comptes de ton équipe : un nom, un email, un mot de passe de départ, et un rôle. L'employé n'a rien à installer.
- **Son :** Bruits de clavier.

### Scène 3 · 18,7 à 31,3 s · MOTION
- **Visuel :** Trois cartes de rôle apparaissent : « Propriétaire : tout », « Co-administrateur : presque tout, avec toi », « Gérant : service, carte, stocks ».
- **Texte à l'écran :** Propriétaire · Co-admin · Gérant
- **Voix off :** Il y a cinq rôles. Toi, le propriétaire. Le co-administrateur, ton bras droit, qui gère presque tout avec toi. Et le gérant, qui fait tourner le service, la carte et les stocks.

### Scène 4 · 31,3 à 38,1 s · MOTION
- **Visuel :** Deux cartes de plus : « Serveur : commandes, tables, réservations, encaissement », « Cuisinier : commandes, plats épuisés, stocks ».
- **Texte à l'écran :** Serveur · Cuisinier
- **Voix off :** Le serveur : commandes, tables, réservations et encaissement. Le cuisinier : les commandes, les plats épuisés et les stocks.

### Scène 5 · 38,1 à 47,2 s · MOTION
- **Visuel :** Cadenas orange : « Bloqué par le serveur, pas juste caché ».
- **Texte à l'écran :** Chacun voit ce qui le concerne 🔒
- **Voix off :** Chacun voit seulement ce qui le concerne. Et les actions sensibles sont bloquées par le serveur de BonApp, pas seulement cachées à l'écran.

### Scène 6 · 47,2 à 51,3 s · MOTION
- **Visuel :** Barre de 2 à 99 comptes selon la formule.
- **Texte à l'écran :** 2 comptes (Gratuit) → 99 (Business)
- **Voix off :** Deux comptes en Gratuit, toi compris, jusqu'à quatre-vingt-dix-neuf en Business.

### Scène 7 · 51,3 à 57,0 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Un employé s'en va ».
- **Texte à l'écran :** Chacun son rôle
- **Voix off :** Prochain épisode : un employé s'en va ? Tu lui coupes l'accès en une seconde. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Ton cuisinier n'a pas besoin de voir ta caisse. Et ton serveur n'a pas à modifier tes prix. Dans BonApp, c'est toi qui crées les comptes de ton équipe : un nom, un email, un mot de passe de départ, et un rôle. L'employé n'a rien à installer. Il y a cinq rôles. Toi, le propriétaire. Le co-administrateur, ton bras droit, qui gère presque tout avec toi. Et le gérant, qui fait tourner le service, la carte et les stocks. Le serveur : commandes, tables, réservations et encaissement. Le cuisinier : les commandes, les plats épuisés et les stocks. Chacun voit seulement ce qui le concerne. Et les actions sensibles sont bloquées par le serveur de BonApp, pas seulement cachées à l'écran. Deux comptes en Gratuit, toi compris, jusqu'à quatre-vingt-dix-neuf en Business. Prochain épisode : un employé s'en va ? Tu lui coupes l'accès en une seconde. Abonne-toi.

**Légende TikTok :** Chacun son rôle dans ton resto 👥 Épisode 24/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #equipe #gestion

**À vérifier avant publication :**
- Identifiant des employés : email seulement (le téléphone comme identifiant n'est pas actif).

---

## Épisode 25/30 · Un employé s'en va

- **Bloc :** Gérer
- **Objectif :** Montrer la désactivation immédiate d'un compte, la réactivation, la réinitialisation du mot de passe et le planning.
- **Accroche (dès 0 s) :** Il est parti. Mais il a encore accès à ton resto ?
- **Fichier :** `bonapp_ep25_un-employe-s-en-va.mp4` · 135 mots · ≈ 54 s

### Scène 1 · 0,0 à 7,6 s · REEL
- **Visuel :** Un serveur rend son tablier et franchit la porte du maquis, sac sur l'épaule (scène neutre, sans conflit).
- **Texte à l'écran :** Il est parti… il a encore accès ?
- **Voix off :** Un serveur quitte ton restaurant. Avec un cahier ou un mot de passe partagé, impossible de lui retirer l'accès.

### Scène 2 · 7,6 à 18,7 s · APP
- **Visuel :** Page Employés : le doigt touche « Désactiver » sur la fiche de l'employé ; le statut passe à désactivé.
- **Texte à l'écran :** 1 clic : accès coupé
- **Voix off :** Avec BonApp, tu ouvres la page Employés et tu désactives son compte. C'est immédiat : il n'a plus accès à rien. Même s'il connaît encore son mot de passe.
- **Son :** Clic sec.

### Scène 3 · 18,7 à 26,3 s · APP
- **Visuel :** Le doigt réactive le même compte ; statut « Actif ».
- **Texte à l'écran :** Il revient ? Réactivé
- **Voix off :** Il revient pour la saison ? Tu le réactives en un clic, avec le même compte et le même rôle.

### Scène 4 · 26,3 à 33,5 s · APP
- **Visuel :** Bouton de réinitialisation du mot de passe sur la fiche de l'employé.
- **Texte à l'écran :** Mot de passe oublié ? Tu le changes
- **Voix off :** Un employé a oublié son mot de passe ? Tu lui en donnes un nouveau depuis la même page.

### Scène 5 · 33,5 à 38,8 s · APP
- **Visuel :** Planning de la semaine d'un employé (jours et horaires).
- **Texte à l'écran :** Le planning de la semaine
- **Voix off :** Et tu peux même préparer le planning de la semaine de chaque employé.

### Scène 6 · 38,8 à 48,3 s · MOTION
- **Visuel :** Plusieurs clés (une par personne) au lieu d'une seule clé partagée.
- **Texte à l'écran :** 1 employé = 1 compte
- **Voix off :** Chacun a son propre compte : fini le mot de passe partagé par toute l'équipe. Et tu sais toujours qui a accès à ton restaurant.

### Scène 7 · 48,3 à 54,0 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Les stocks ».
- **Texte à l'écran :** Ton resto reste à toi
- **Voix off :** Prochain épisode : les stocks, pour ne plus tomber en rupture en plein service. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Un serveur quitte ton restaurant. Avec un cahier ou un mot de passe partagé, impossible de lui retirer l'accès. Avec BonApp, tu ouvres la page Employés et tu désactives son compte. C'est immédiat : il n'a plus accès à rien. Même s'il connaît encore son mot de passe. Il revient pour la saison ? Tu le réactives en un clic, avec le même compte et le même rôle. Un employé a oublié son mot de passe ? Tu lui en donnes un nouveau depuis la même page. Et tu peux même préparer le planning de la semaine de chaque employé. Chacun a son propre compte : fini le mot de passe partagé par toute l'équipe. Et tu sais toujours qui a accès à ton restaurant. Prochain épisode : les stocks, pour ne plus tomber en rupture en plein service. Abonne-toi.

**Légende TikTok :** Un employé part ? Coupe son accès en 1 clic 🔐 Épisode 25/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #securite #equipe

**À vérifier avant publication :**
- Vérifier les libellés des boutons de la page Employés (désactiver, réactiver, mot de passe, planning).

---

## Épisode 26/30 · Les stocks

- **Bloc :** Gérer
- **Objectif :** Montrer la liste des matières premières, les unités, les coûts, les seuils d'alerte et la mise à jour par le cuisinier, sans promettre de déduction automatique.
- **Accroche (dès 0 s) :** Plus d'huile à 19 h un vendredi ? Plus jamais.
- **Fichier :** `bonapp_ep26_les-stocks.mp4` · 137 mots · ≈ 55 s

### Scène 1 · 0,0 à 5,3 s · REEL
- **Visuel :** Vendredi 19 h : Moussa retourne un bidon d'huile vide, rien ne coule. Il regarde la caméra, désespéré.
- **Texte à l'écran :** Plus d'huile à 19 h un vendredi ? 😱
- **Voix off :** Vendredi, dix-neuf heures. Plus d'huile. Quelqu'un court au marché, et le service s'arrête.

### Scène 2 · 5,3 à 19,1 s · APP
- **Visuel :** Page Stocks : « Riz · 25 kg », « Huile · 5 l », « Poulet · 30 pcs », « Oignons · 8 kg », avec leur coût d'achat.
- **Texte à l'écran :** Kilos · litres · pièces
- **Voix off :** Dans BonApp, tu notes tes matières premières : le riz en kilos, l'huile en litres, le poulet à la pièce, avec leur prix d'achat. Tu sais enfin combien vaut ce qu'il y a sur tes étagères.

### Scène 3 · 19,1 à 26,7 s · APP
- **Visuel :** Le doigt fixe un seuil d'alerte sur « Huile » ; la ligne passe en rouge « stock critique ».
- **Texte à l'écran :** Seuil d'alerte → en rouge
- **Voix off :** Pour chaque produit, tu fixes un seuil d'alerte. Dès que le stock passe en dessous, il s'affiche en rouge.
- **Son :** Petite alerte sonore.

### Scène 4 · 26,7 à 35,8 s · APP
- **Visuel :** Vue filtrée : les produits sous le seuil en haut de la liste.
- **Texte à l'écran :** Ce qu'il faut racheter, d'un coup d'œil
- **Voix off :** Tu vois d'un coup d'œil ce qu'il faut racheter, avant le rush, pas pendant. Ta liste de courses est prête en dix secondes.

### Scène 5 · 35,8 à 42,6 s · APP
- **Visuel :** Téléphone de Moussa (compte cuisinier) : il met à jour la quantité d'oignons.
- **Texte à l'écran :** Le cuisinier met à jour
- **Voix off :** Ton cuisinier peut mettre à jour les quantités depuis son compte : c'est lui qui voit les étagères.

### Scène 6 · 42,6 à 49,1 s · MOTION
- **Visuel :** Badge « Dès la formule Starter · 15 000 FCFA/mois ».
- **Texte à l'écran :** Stocks : dès Starter
- **Voix off :** La gestion des stocks est incluse dès la formule Starter, à quinze mille francs par mois.

### Scène 7 · 49,1 à 54,8 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Ton tableau de bord ».
- **Texte à l'écran :** Plus jamais à sec
- **Voix off :** Prochain épisode : ton tableau de bord, pour savoir enfin ce que tu vends. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Vendredi, dix-neuf heures. Plus d'huile. Quelqu'un court au marché, et le service s'arrête. Dans BonApp, tu notes tes matières premières : le riz en kilos, l'huile en litres, le poulet à la pièce, avec leur prix d'achat. Tu sais enfin combien vaut ce qu'il y a sur tes étagères. Pour chaque produit, tu fixes un seuil d'alerte. Dès que le stock passe en dessous, il s'affiche en rouge. Tu vois d'un coup d'œil ce qu'il faut racheter, avant le rush, pas pendant. Ta liste de courses est prête en dix secondes. Ton cuisinier peut mettre à jour les quantités depuis son compte : c'est lui qui voit les étagères. La gestion des stocks est incluse dès la formule Starter, à quinze mille francs par mois. Prochain épisode : ton tableau de bord, pour savoir enfin ce que tu vends. Abonne-toi.

**Légende TikTok :** Ne tombe plus jamais en rupture en plein service 🛢️ Épisode 26/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #stock #gestion

**À vérifier avant publication :**
- Ne pas dire que les stocks baissent automatiquement à chaque commande : ce n'est pas documenté.

---

## Épisode 27/30 · Ton tableau de bord

- **Bloc :** Gérer
- **Objectif :** Montrer le tableau de bord du jour (chiffre, commandes, panier moyen, plats stars), inclus dans toutes les formules, consultable à distance.
- **Accroche (dès 0 s) :** Tu n'es pas au resto. Tu sais quand même tout.
- **Fichier :** `bonapp_ep27_ton-tableau-de-bord.mp4` · 133 mots · ≈ 53 s

### Scène 1 · 0,0 à 6,1 s · REEL
- **Visuel :** Awa au marché (ou à la maison), sort son téléphone le soir.
- **Texte à l'écran :** Pas au resto ce soir ?
- **Voix off :** Tu n'es pas au restaurant ce soir. Mais tu veux savoir comment ça se passe.
- **Son :** Ambiance de marché.

### Scène 2 · 6,1 à 16,8 s · APP
- **Visuel :** Tableau de bord : « Chiffre d'affaires du jour », « Commandes », « Panier moyen », chiffres qui s'animent.
- **Texte à l'écran :** Chiffre du jour · commandes · panier moyen
- **Voix off :** Tu ouvres BonApp. Le chiffre d'affaires du jour, le nombre de commandes, le panier moyen : tout est là, en direct. Même à l'autre bout de la ville.

### Scène 3 · 16,8 à 25,2 s · APP
- **Visuel :** Bloc « Plats les plus vendus » : Poulet braisé en tête ; un plat en bas de liste.
- **Texte à l'écran :** Tes plats stars ⭐ (et les flops)
- **Voix off :** Tu vois aussi tes plats les plus vendus. Le poulet braisé cartonne ? Mets-le en avant. Un plat ne sort jamais ? Retire-le.

### Scène 4 · 25,2 à 31,3 s · APP
- **Visuel :** Graphique des ventes de la journée (courbe).
- **Texte à l'écran :** Tes ventes, en un graphique
- **Voix off :** Et le graphique te montre comment ta journée avance, pour savoir quand renforcer ton équipe.

### Scène 5 · 31,3 à 37,4 s · MOTION
- **Visuel :** Badge « Inclus dans toutes les formules, même Gratuite ».
- **Texte à l'écran :** Inclus même en Gratuit
- **Voix off :** Ce tableau de bord du jour est inclus dans toutes les formules, même la Gratuite.

### Scène 6 · 37,4 à 46,5 s · REEL
- **Visuel :** Awa sourit, range son téléphone, reprend ses courses.
- **Texte à l'écran :** Tu sais. C'est tout.
- **Voix off :** Plus besoin d'appeler ton gérant toutes les heures : tu sais, c'est tout. Et si quelque chose cloche, tu le vois tout de suite.

### Scène 7 · 46,5 à 53,3 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Tes chiffres pour ton comptable ».
- **Texte à l'écran :** Ton resto dans ta poche
- **Voix off :** Prochain épisode : tes chiffres de la semaine et du mois, et les exports pour ton comptable. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Tu n'es pas au restaurant ce soir. Mais tu veux savoir comment ça se passe. Tu ouvres BonApp. Le chiffre d'affaires du jour, le nombre de commandes, le panier moyen : tout est là, en direct. Même à l'autre bout de la ville. Tu vois aussi tes plats les plus vendus. Le poulet braisé cartonne ? Mets-le en avant. Un plat ne sort jamais ? Retire-le. Et le graphique te montre comment ta journée avance, pour savoir quand renforcer ton équipe. Ce tableau de bord du jour est inclus dans toutes les formules, même la Gratuite. Plus besoin d'appeler ton gérant toutes les heures : tu sais, c'est tout. Et si quelque chose cloche, tu le vois tout de suite. Prochain épisode : tes chiffres de la semaine et du mois, et les exports pour ton comptable. Abonne-toi.

**Légende TikTok :** Tes ventes du jour, même quand tu n'es pas là 📊 Épisode 27/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #chiffres #gestion

**À vérifier avant publication :**
- Vérifier quel graphique affiche réellement le tableau de bord du jour (par heure ou autre).

---

## Épisode 28/30 · Tes chiffres pour ton comptable

- **Bloc :** Gérer
- **Objectif :** Montrer les statistiques par jour, semaine et mois (dès Starter) et les exports PDF et CSV (dès Pro).
- **Accroche (dès 0 s) :** Ton comptable te réclame les chiffres du mois ?
- **Fichier :** `bonapp_ep28_tes-chiffres-pour-ton-comptable.mp4` · 140 mots · ≈ 56 s

### Scène 1 · 0,0 à 6,1 s · REEL
- **Visuel :** Awa au téléphone, entourée de cahiers et de tickets ; la voix du comptable (inaudible) s'impatiente.
- **Texte à l'écran :** Ton comptable réclame les chiffres ? 📚
- **Voix off :** Ton comptable te réclame les chiffres du mois, et toi, tu fouilles dans des cahiers.

### Scène 2 · 6,1 à 14,5 s · APP
- **Visuel :** Page Statistiques : chiffre d'affaires par jour, semaine, mois (onglets), courbe.
- **Texte à l'écran :** Par jour · semaine · mois
- **Voix off :** Dans BonApp, la page Statistiques te donne ton chiffre d'affaires par jour, par semaine et par mois. Sans rien calculer toi-même.

### Scène 3 · 14,5 à 22,5 s · APP
- **Visuel :** Graphiques : heures de pointe, répartition par mode de paiement, meilleurs plats.
- **Texte à l'écran :** Heures de pointe · meilleurs plats
- **Voix off :** Tu compares tes semaines, tu repères tes meilleurs jours, tes heures de pointe, et les plats qui rapportent le plus.

### Scène 4 · 22,5 à 33,6 s · APP
- **Visuel :** Le doigt touche « Exporter » : choix PDF ou CSV ; le fichier se télécharge puis est partagé dans WhatsApp.
- **Texte à l'écran :** Export PDF ou CSV en 1 clic
- **Voix off :** Et en un clic, tu exportes un rapport en PDF, ou un fichier CSV qui s'ouvre dans Excel. Tu l'envoies à ton comptable par WhatsApp ou par email.
- **Son :** Son d'envoi.

### Scène 5 · 33,6 à 41,2 s · MOTION
- **Visuel :** Deux badges : « Statistiques : dès Starter », « Exports PDF et CSV : dès Pro ».
- **Texte à l'écran :** Stats : dès Starter · Exports : dès Pro
- **Voix off :** Les statistiques de la semaine et du mois sont incluses dès Starter, et les exports dès la formule Pro.

### Scène 6 · 41,2 à 50,7 s · MOTION
- **Visuel :** Texte qui s'écrit en Caveat orange : « Des décisions sur des chiffres, pas sur des impressions ».
- **Texte à l'écran :** Décide avec de vrais chiffres
- **Voix off :** Tu prends tes décisions sur de vrais chiffres, plus sur des impressions. Tu sais quand lancer une promo, et quel plat mettre en avant.

### Scène 7 · 50,7 à 56,0 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Réglages, aide et sécurité ».
- **Texte à l'écran :** Ton comptable va t'adorer
- **Voix off :** Prochain épisode : tes réglages, et de l'aide quand tu en as besoin. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> Ton comptable te réclame les chiffres du mois, et toi, tu fouilles dans des cahiers. Dans BonApp, la page Statistiques te donne ton chiffre d'affaires par jour, par semaine et par mois. Sans rien calculer toi-même. Tu compares tes semaines, tu repères tes meilleurs jours, tes heures de pointe, et les plats qui rapportent le plus. Et en un clic, tu exportes un rapport en PDF, ou un fichier CSV qui s'ouvre dans Excel. Tu l'envoies à ton comptable par WhatsApp ou par email. Les statistiques de la semaine et du mois sont incluses dès Starter, et les exports dès la formule Pro. Tu prends tes décisions sur de vrais chiffres, plus sur des impressions. Tu sais quand lancer une promo, et quel plat mettre en avant. Prochain épisode : tes réglages, et de l'aide quand tu en as besoin. Abonne-toi.

**Légende TikTok :** Tes chiffres prêts pour ton comptable en 1 clic 📈 Épisode 28/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #comptabilite #gestion

**À vérifier avant publication :**
- Vérifier les graphiques réellement présents sur la page Statistiques et le bouton d'export.

---

## Épisode 29/30 · Réglages, aide et sécurité

- **Bloc :** Gérer
- **Objectif :** Rassurer : support WhatsApp et appel depuis l'application, paramètres du restaurant, mot de passe oublié par code, mode clair et sombre, séparation des restaurants.
- **Accroche (dès 0 s) :** Et si je bloque, qui m'aide ?
- **Fichier :** `bonapp_ep29_reglages-aide-et-securite.mp4` · 136 mots · ≈ 55 s

### Scène 1 · 0,0 à 7,6 s · MOTION
- **Visuel :** Fond crème, bulle de pensée : « Et si je bloque ? ».
- **Texte à l'écran :** Et si je bloque, qui m'aide ? 🤷
- **Voix off :** « Et si je bloque, qui va m'aider ? » C'est la question que tout le monde pose avant de se lancer.

### Scène 2 · 7,6 à 16,0 s · APP
- **Visuel :** Menu du compte → « Centre d'aide » : boutons « Appeler » et « WhatsApp ».
- **Texte à l'écran :** Aide : appel ou WhatsApp
- **Voix off :** Dans BonApp, le centre d'aide est dans ton menu : tu nous appelles, ou tu nous écris sur WhatsApp, directement depuis l'application.

### Scène 3 · 16,0 à 24,4 s · APP
- **Visuel :** Paramètres du restaurant : adresse, numéro WhatsApp, horaires d'ouverture jour par jour, informations fiscales.
- **Texte à l'écran :** Ton resto, à ton image
- **Voix off :** Dans les paramètres, tu configures ton restaurant : ton adresse, ton numéro WhatsApp, tes horaires jour par jour, et tes informations fiscales.

### Scène 4 · 24,4 à 35,5 s · APP
- **Visuel :** Écran « Mot de passe oublié » : email → code à 6 chiffres → nouveau mot de passe.
- **Texte à l'écran :** Mot de passe oublié ? Code par email
- **Voix off :** Mot de passe oublié ? Tu reçois un code à six chiffres par email, tu choisis un nouveau mot de passe, et tes autres appareils sont déconnectés par sécurité.

### Scène 5 · 35,5 à 42,0 s · APP
- **Visuel :** L'interface bascule du mode clair au mode sombre.
- **Texte à l'écran :** Clair le jour · sombre le soir
- **Voix off :** BonApp suit aussi le réglage de ton téléphone : mode clair le jour, mode sombre le soir.

### Scène 6 · 42,0 à 48,5 s · MOTION
- **Visuel :** Plusieurs devantures de restaurants séparées par des murs ; cadenas sur chacune.
- **Texte à l'écran :** Chaque resto est séparé 🔒
- **Voix off :** Et chaque restaurant est séparé : les autres restaurants ne voient jamais tes commandes, ni tes chiffres.

### Scène 7 · 48,5 à 54,6 s · MOTION
- **Visuel :** Fond crème #FBF7F1. Logo BonApp (carré orange #CF450C aux coins arrondis, cloche blanche) au centre, mot « BonApp » en Bricolage Grotesque encre #1A1410. Dessous, pastille orange « Lien dans la bio » et petit texte « Épisode suivant : Le récap ».
- **Texte à l'écran :** Tu n'es jamais seul
- **Voix off :** Prochain épisode, le dernier de la série : on récapitule tout, et tu te lances. Abonne-toi.
- **Son :** « Ding » final.

**Voix off complète (à envoyer à ElevenLabs) :**

> « Et si je bloque, qui va m'aider ? » C'est la question que tout le monde pose avant de se lancer. Dans BonApp, le centre d'aide est dans ton menu : tu nous appelles, ou tu nous écris sur WhatsApp, directement depuis l'application. Dans les paramètres, tu configures ton restaurant : ton adresse, ton numéro WhatsApp, tes horaires jour par jour, et tes informations fiscales. Mot de passe oublié ? Tu reçois un code à six chiffres par email, tu choisis un nouveau mot de passe, et tes autres appareils sont déconnectés par sécurité. BonApp suit aussi le réglage de ton téléphone : mode clair le jour, mode sombre le soir. Et chaque restaurant est séparé : les autres restaurants ne voient jamais tes commandes, ni tes chiffres. Prochain épisode, le dernier de la série : on récapitule tout, et tu te lances. Abonne-toi.

**Légende TikTok :** Tu n'es jamais seul avec BonApp 🤝 Épisode 29/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #support #securite

**À vérifier avant publication :**
- Vérifier que le modèle d'email « Reset password » à code est bien installé dans Supabase avant de montrer le mot de passe oublié.
- Ne pas afficher le numéro du support à l'écran sans l'accord du fondateur.

---

## Épisode 30/30 · Le récap : range le cahier ce soir

- **Bloc :** Récap
- **Objectif :** Résumer toute la série en un montage rapide et appeler à l'inscription gratuite.
- **Accroche (dès 0 s) :** 30 épisodes. 1 minute. On récapitule.
- **Fichier :** `bonapp_ep30_le-recap-range-le-cahier-ce-soir.mp4` · 134 mots · ≈ 54 s

### Scène 1 · 0,0 à 3,4 s · REEL
- **Visuel :** Awa ferme le vieux cahier de commandes et le range dans un tiroir, qu'elle ferme d'un geste net.
- **Texte à l'écran :** 30 épisodes. 1 minute. Le récap.
- **Voix off :** Dernier épisode. On récapitule tout, en une minute.
- **Son :** Tiroir qui claque, musique qui démarre.

### Scène 2 · 3,4 à 12,2 s · APP
- **Visuel :** Montage rapide (1 s par plan) : inscription, ajout d'un plat avec photo, planche de QR codes.
- **Texte à l'écran :** Crée · ajoute · imprime
- **Voix off :** Tu crées ton restaurant en deux minutes. Tu ajoutes tes plats avec photos et prix. Tu imprimes un QR code par table.
- **Son :** Coupes rythmées sur la musique.

### Scène 3 · 12,2 à 19,8 s · APP
- **Visuel :** Montage rapide : scan, panier, choix du mode de service, page de suivi.
- **Texte à l'écran :** Le client scanne, commande, suit
- **Voix off :** Ton client scanne, il commande sur place, à emporter ou en livraison, et il suit sa commande en direct.

### Scène 4 · 19,8 à 27,0 s · APP
- **Visuel :** Montage rapide : commande qui sonne en cuisine, statuts, bouton « Encaissé », page Employés.
- **Texte à l'écran :** La cuisine suit · chacun son rôle
- **Voix off :** La commande sonne en cuisine. Ton équipe avance étape par étape, chacun avec son compte et son rôle.
- **Son :** Son de notification BonApp.

### Scène 5 · 27,0 à 34,6 s · APP
- **Visuel :** Montage rapide : tableau de bord, plats stars, stocks.
- **Texte à l'écran :** Tu suis tout, partout
- **Voix off :** Et toi, tu suis tes ventes, tes plats stars et tes stocks, depuis ton téléphone, où que tu sois.

### Scène 6 · 34,6 à 43,7 s · MOTION
- **Visuel :** « Gratuit pour toujours · Sans carte bancaire » en grand sur fond orange #CF450C.
- **Texte à l'écran :** Gratuit · sans carte bancaire
- **Voix off :** Tu commences gratuitement, sans carte bancaire. Et quand ton restaurant grandit, BonApp grandit avec toi. Pas de matériel à acheter : ton téléphone suffit.

### Scène 7 · 43,7 à 53,6 s · MOTION
- **Visuel :** Logo BonApp au centre, slogan « Le menu, les commandes et la caisse de ton restaurant, dans ta poche. », pastille « Lien dans la bio ».
- **Texte à l'écran :** Lien dans la bio 👆
- **Voix off :** Le lien est dans la bio. Range le cahier ce soir. BonApp : le menu, les commandes et la caisse de ton restaurant, dans ta poche.
- **Son :** « Ding » final, musique qui finit.

**Voix off complète (à envoyer à ElevenLabs) :**

> Dernier épisode. On récapitule tout, en une minute. Tu crées ton restaurant en deux minutes. Tu ajoutes tes plats avec photos et prix. Tu imprimes un QR code par table. Ton client scanne, il commande sur place, à emporter ou en livraison, et il suit sa commande en direct. La commande sonne en cuisine. Ton équipe avance étape par étape, chacun avec son compte et son rôle. Et toi, tu suis tes ventes, tes plats stars et tes stocks, depuis ton téléphone, où que tu sois. Tu commences gratuitement, sans carte bancaire. Et quand ton restaurant grandit, BonApp grandit avec toi. Pas de matériel à acheter : ton téléphone suffit. Le lien est dans la bio. Range le cahier ce soir. BonApp : le menu, les commandes et la caisse de ton restaurant, dans ta poche.

**Légende TikTok :** Le récap de la série BonApp. Range le cahier ce soir 📒➡️📱 Épisode 30/30. Lien dans la bio.

**Hashtags :** #BonApp #restaurant #Mali #Bamako #restaurateur #maquis

