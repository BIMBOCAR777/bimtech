# -*- coding: utf-8 -*-
# Données des 30 scripts TikTok BonApp (source unique -> Markdown, PDF, e-mail)

PILIERS = {
    "P1": ("Galères de resto", "Problème vécu → solution BonApp. Le restaurateur se reconnaît et partage à ses collègues.", "Partages, rétention"),
    "P2": ("BonApp en 20 secondes", "Démo d'une fonction, en montrant le résultat dès la 1re seconde.", "Compréhension, visites du profil"),
    "P3": ("Conseils de pro", "Une astuce utile de gestion de resto, BonApp en simple signature.", "Enregistrements, abonnements"),
    "P4": ("Côté clients", "Humour et vécu des clients de restos. Le grand public amplifie et envoie la vidéo à son resto préféré.", "Partages, commentaires, portée"),
    "P5": ("Vos questions & coulisses", "Objections, prix, preuves, histoire de BonApp. Le format qui transforme les vues en messages WhatsApp.", "Messages WhatsApp, confiance"),
}

WA = "Écris TIKTOK sur WhatsApp, le numéro est dans la bio."

S = {}

# ---------------- P1 · Galères de resto ----------------
S["ticket"] = dict(
    pilier="P1", titre="Le ticket perdu", duree="20 s", signal="Partages entre restaurateurs",
    accroche="Gros texte « TABLE 4 : 35 MIN » qui clignote en rouge, un ticket papier s'envole hors du cadre.",
    seq=[
        ("0–2 s", "Table 4 attend depuis 35 minutes.", "« TABLE 4 : 35 MIN » + chrono rouge, ticket papier qui s'envole"),
        ("2–6 s", "Sa commande ? Perdue entre la salle et la cuisine.", "Le ticket glisse sous le frigo, point d'interrogation géant"),
        ("6–12 s", "Deux commandes perdues par jour à 3 000 francs, c'est 180 000 francs par mois.", "Calcul animé : 2 × 3 000 F × 30 jours → compteur jusqu'à « 180 000 F / mois »"),
        ("12–17 s", "Avec BonApp, le client commande sur son téléphone, et la cuisine reçoit tout en temps réel.", "Téléphone : scan QR → ticket numérique qui file vers l'écran cuisine, « DING »"),
        ("17–20 s", "Plus aucun ticket perdu. " + WA, "Logo BonApp + « Essai gratuit 1 mois »"),
    ],
    cta="Envoie cette vidéo à un patron de resto qui perd encore des tickets.",
    legende="Restaurant à Bamako : combien te coûtent les tickets perdus ? 🧾",
    hashtags=["#restaurantbamako", "#bamako", "#mali", "#restaurateur"],
    prod="Réutilise les scènes « tickets » et « compteur » de la première vidéo. Le 180 000 F est un calcul d'exemple (on dit « deux commandes perdues par jour »), pas une statistique.",
)
S["rush"] = dict(
    pilier="P1", titre="12h59 / 13h00", duree="15 s", signal="Revisionnages (la fin boucle sur le début)",
    accroche="Horloge géante « 12:59 », salle vide, musique très calme : le contraste prépare le « drop ».",
    seq=[
        ("0–2 s", "12h59. Tout est calme.", "Horloge 12:59, salle vide, musique douce"),
        ("2–4 s", "13 heures.", "DROP musical : 13:00, des dizaines d'icônes clients apparaissent d'un coup, tickets qui pleuvent"),
        ("4–8 s", "Dix tables, trois serveurs, un seul cahier…", "Compteurs « 10 tables · 3 serveurs · 1 cahier », le cahier tremble"),
        ("8–13 s", "Avec BonApp, chaque table commande elle-même, et la cuisine voit tout arriver dans l'ordre.", "QR codes qui s'allument sur 10 tables → file de commandes bien rangée sur l'écran cuisine"),
        ("13–15 s", "Le rush, sans le stress.", "« Le rush sans le stress » puis retour à 12:59 (boucle)"),
    ],
    cta="Tague un collègue qui vit ça tous les midis.",
    legende="Le rush de midi dans un restaurant à Bamako, tu connais ? 😅",
    hashtags=["#restaurantbamako", "#bamako", "#malitiktok", "#restaurant"],
    prod="Soigner le « drop » son + image à 2 s : c'est ce qui retient. La dernière image doit raccorder avec la première pour que la vidéo tourne en boucle sans coupure visible.",
)
S["delestage"] = dict(
    pilier="P1", titre="Délestage en plein service", duree="20 s", signal="Identification locale, partages",
    accroche="Écran qui passe au noir d'un coup, ampoule qui s'éteint, texte « DÉLESTAGE » en blanc.",
    seq=[
        ("0–2 s", "Coupure de courant. En plein service.", "Écran noir, ampoule qui s'éteint, « DÉLESTAGE »"),
        ("2–6 s", "La caisse s'éteint. L'ordinateur aussi.", "Icônes caisse et ordinateur qui s'éteignent l'une après l'autre"),
        ("6–12 s", "BonApp, lui, tourne sur ton téléphone, avec ta connexion mobile. Le courant coupe ? Les commandes continuent.", "Un téléphone s'allume dans le noir, les commandes continuent d'arriver"),
        ("12–17 s", "Pas besoin de caisse, pas besoin d'ordinateur : ton resto tient dans ta poche.", "« 0 ordinateur · 0 caisse » + téléphone en héros"),
        ("17–20 s", "Essaie un mois gratuit. " + WA, "CTA WhatsApp"),
    ],
    cta="Commente « DÉLESTAGE » si ça t'est déjà arrivé en plein service.",
    legende="Délestage en plein service au resto : la solution tient dans ta poche 📱",
    hashtags=["#bamako", "#mali", "#restaurantbamako", "#delestage"],
    prod="Ce script parle de coupure de COURANT (le téléphone a sa batterie et sa data), pas de coupure d'INTERNET. Ne pas promettre le fonctionnement sans internet tant que le mode hors ligne n'est pas terminé.",
)
S["oublie"] = dict(
    pilier="P1", titre="Le client oublié", duree="20 s", signal="Identification, rétention",
    accroche="Avatar d'un client seul à table + chrono « 40:00 » qui clignote.",
    seq=[
        ("0–2 s", "Ce client a commandé il y a 40 minutes.", "Client seul à table, chrono « 40:00 » rouge"),
        ("2–6 s", "La cuisine ? Elle n'a jamais reçu la commande.", "Écran cuisine vide, « 0 commande »"),
        ("6–9 s", "Résultat : il part. Et il ne reviendra pas.", "Le client se lève et sort, une étoile tombe et se casse"),
        ("9–15 s", "Avec BonApp, chaque commande arrive en cuisine en temps réel, avec une alerte sonore. Impossible de la rater.", "« DING » + carte commande « Table 7 · 2 poulets braisés »"),
        ("15–20 s", "Tes clients sont servis à l'heure, et ils reviennent. Essai gratuit d'un mois.", "Client souriant qui revient + CTA"),
    ],
    cta="Envoie ça à ton gérant.",
    legende="Pourquoi tes clients partent avant d'être servis 😬",
    hashtags=["#restaurantbamako", "#bamako", "#restaurateur", "#mali"],
    prod="Le son « ding » de l'écran cuisine doit être reconnaissable : le même dans toutes les vidéos, c'est la signature sonore de BonApp.",
)
S["piment"] = dict(
    pilier="P1", titre="J'avais dit SANS piment !", duree="15 s", signal="Humour, partages",
    accroche="Client en feu (emoji animé) + bulle « SANS PIMENT ?! » qui tremble.",
    seq=[
        ("0–2 s", "J'avais dit SANS piment !", "Client rouge, flammes, bulle qui tremble"),
        ("2–6 s", "Le serveur a mal entendu. La cuisine a mal lu.", "Téléphone arabe : la bulle se déforme entre salle et cuisine (« sans » → « cent » → « avec »)"),
        ("6–11 s", "Avec BonApp, ton client écrit lui-même sa commande, et sa remarque arrive en cuisine, noir sur blanc.", "Écran client : « Remarque : sans piment » → ticket cuisine avec « SANS PIMENT » surligné"),
        ("11–15 s", "Plus de malentendus. BonApp.", "Client soulagé + logo"),
    ],
    cta="Tague l'ami qui demande toujours « sans piment ».",
    legende="Le serveur a mal entendu… encore 🌶️",
    hashtags=["#bamako", "#malitiktok", "#restaurantbamako", "#humour"],
    prod="À vérifier avant de publier : le champ « remarque / commentaire » existe bien dans la commande client et s'affiche en cuisine.",
)
S["cahier"] = dict(
    pilier="P1", titre="Les comptes de 23h", duree="20 s", signal="Identification du patron, enregistrements",
    accroche="Cahier ouvert, calculatrice, texte « 23H · LES COMPTES » ; une addition se barre en rouge.",
    seq=[
        ("0–2 s", "23 heures. Tu refais les comptes de la journée… à la main.", "Cahier, stylo, calculatrice, « 23H »"),
        ("2–7 s", "Et ça ne tombe jamais juste. Il manque 12 500 francs. Où sont-ils passés ?", "Total barré, « −12 500 F ? » en rouge"),
        ("7–14 s", "Avec BonApp, chaque commande est enregistrée. Ton total du jour s'affiche tout seul.", "Tableau de bord : chiffre du jour qui monte, liste des commandes"),
        ("14–18 s", "Tu fermes, tu regardes ton téléphone, c'est fini.", "Coche verte, lune, rideau qui se baisse"),
        ("18–20 s", "Teste BonApp gratuitement.", "CTA"),
    ],
    cta="Enregistre la vidéo et montre-la à ton associé.",
    legende="Les comptes du soir au cahier, c'est fini 📒",
    hashtags=["#restaurateur", "#bamako", "#entrepreneurmali", "#gestion"],
    prod="Montants illustratifs. Aligner l'écran « tableau de bord » sur l'écran réel de BonApp.",
)

# ---------------- P2 · BonApp en 20 secondes ----------------
S["ding"] = dict(
    pilier="P2", titre="De la table à la cuisine", duree="15 s", signal="Compréhension produit (résultat montré d'abord)",
    accroche="On commence par la FIN : l'écran cuisine s'allume, « DING », « NOUVELLE COMMANDE · TABLE 3 ».",
    seq=[
        ("0–2 s", "Ding ! Une commande vient d'arriver en cuisine.", "Écran cuisine qui s'allume, « NOUVELLE COMMANDE · TABLE 3 »"),
        ("2–5 s", "Et pourtant, personne n'a bougé. On rembobine.", "Effet rembobinage, image qui recule"),
        ("5–11 s", "Le client scanne le QR code sur la table, choisit ses plats, et valide.", "Scan QR → menu → panier → bouton « Commander »"),
        ("11–15 s", "La cuisine reçoit la commande en temps réel. C'est BonApp.", "Retour au « DING » (boucle)"),
    ],
    cta="Commente « DÉMO » et on te montre BonApp sur ton téléphone.",
    legende="Commande au QR code dans un restaurant à Bamako : voilà comment ça marche 📲",
    hashtags=["#restaurantbamako", "#bamako", "#qrcode", "#mali"],
    prod="La vidéo « produit » de référence : à épingler en haut du profil avec la vidéo motion design déjà réalisée et « Passer sur BonApp en 3 étapes ».",
)
S["etapes"] = dict(
    pilier="P2", titre="Passer sur BonApp en 3 étapes", duree="20 s", signal="Conversion (vidéo à épingler)",
    accroche="Un énorme « 3 » qui tombe au centre, « 3 ÉTAPES · 0 F ».",
    seq=[
        ("0–2 s", "Passer ton resto sur BonApp, c'est trois étapes.", "« 3 ÉTAPES »"),
        ("2–7 s", "Un : tu nous écris sur WhatsApp.", "Bulle WhatsApp « TIKTOK »"),
        ("7–12 s", "Deux : on installe ton menu et tes QR codes.", "Le menu se remplit, les QR codes s'impriment"),
        ("12–16 s", "Trois : on forme ton équipe. Gratuitement.", "Équipe + tampon « FORMATION OFFERTE »"),
        ("16–20 s", "Et tu testes un mois, gratuitement. " + WA, "« 1 MOIS GRATUIT » + CTA"),
    ],
    cta=WA,
    legende="Comment passer ton restaurant sur BonApp (installation et formation offertes) ✅",
    hashtags=["#restaurantbamako", "#bamako", "#entrepreneurmali", "#mali"],
    prod="À épingler. Mettre le numéro WhatsApp en clair à l'écran en plus de la bio.",
)
S["telecharger"] = dict(
    pilier="P2", titre="Ton client n'a rien à télécharger", duree="20 s", signal="Lever une objection, partages",
    accroche="Icône de boutique d'applis barrée, « 0 TÉLÉCHARGEMENT ».",
    seq=[
        ("0–2 s", "Ton client n'a aucune application à télécharger.", "Boutique d'applis barrée, « 0 téléchargement »"),
        ("2–7 s", "Il scanne le QR code avec l'appareil photo, et le menu s'ouvre directement.", "Appareil photo → menu BonApp qui s'ouvre"),
        ("7–13 s", "Les plats, les prix en francs CFA : il choisit, il commande.", "Menu qui défile, prix « 2 500 F »"),
        ("13–17 s", "Et ça marche aussi sur les petits téléphones Android.", "Petit téléphone Android"),
        ("17–20 s", "Simple pour lui, rentable pour toi. Essai gratuit d'un mois.", "CTA"),
    ],
    cta="Envoie ça au resto où tu manges tous les midis.",
    legende="Commander au resto sans télécharger d'appli, c'est possible à Bamako 📲",
    hashtags=["#bamako", "#restaurantbamako", "#qrcode", "#malitiktok"],
    prod="Avant de publier : tester sur un Android d'entrée de gamme et vérifier si le menu montre des photos (sinon enlever « les plats en photo »).",
)
S["livraison"] = dict(
    pilier="P2", titre="La livraison sans 15 appels", duree="20 s", signal="Compréhension produit",
    accroche="Un téléphone qui sonne, les badges d'appels manqués s'empilent jusqu'à « 15 ».",
    seq=[
        ("0–2 s", "Livraison : arrête de prendre les commandes au téléphone.", "Téléphone qui sonne, badge « 15 appels »"),
        ("2–6 s", "Le nom mal noté, l'adresse incomplète, le plat oublié…", "Trois bulles d'erreurs qui se barrent"),
        ("6–13 s", "Avec BonApp, ton client commande lui-même depuis son téléphone : les plats, l'adresse, le numéro. Tout est écrit.", "Formulaire livraison qui se remplit, noms de quartiers (ACI 2000, Badalabougou, Hamdallaye)"),
        ("13–17 s", "La commande arrive en cuisine, prête à préparer.", "Ticket « LIVRAISON · Badalabougou »"),
        ("17–20 s", "Moins d'appels, plus de commandes. BonApp.", "CTA"),
    ],
    cta="Commente « LIVRAISON » si tu livres déjà.",
    legende="Gérer la livraison de ton restaurant sans passer la journée au téléphone 🛵",
    hashtags=["#livraisonbamako", "#bamako", "#restaurantbamako", "#mali"],
    prod="Vérifier les champs réellement demandés au client en livraison et les reprendre tels quels.",
)
S["menu"] = dict(
    pilier="P2", titre="Ton menu modifié en 10 secondes", duree="15 s", signal="Compréhension produit",
    accroche="Chrono « 10 s » qui démarre + carte « Poulet braisé » barrée « RUPTURE ».",
    seq=[
        ("0–2 s", "Plus de poulet ? Retire-le du menu en dix secondes.", "Chrono 10 s, carte « Poulet braisé » barrée"),
        ("2–8 s", "Tu ouvres BonApp, tu touches le plat, tu le retires.", "Trois touches animées (doigt) dans le tableau de bord"),
        ("8–12 s", "Tes clients ne peuvent plus le commander. Fini les « désolé, y en a plus ».", "Menu client : le plat disparaît / devient gris"),
        ("12–15 s", "Pareil pour changer un prix. Simple. BonApp.", "Prix 2 500 F → 3 000 F"),
    ],
    cta="Enregistre pour le montrer à ton équipe.",
    legende="Plat en rupture ? Mets ton menu à jour en 10 secondes ⏱️",
    hashtags=["#restaurantbamako", "#bamako", "#astuceresto", "#mali"],
    prod="Vérifier si BonApp a une option « indisponible ». Sinon, montrer « modifier / retirer un plat », et chronométrer la vraie manip.",
)
S["dashboard"] = dict(
    pilier="P2", titre="Ta journée en un écran", duree="20 s", signal="Compréhension produit, visites du profil",
    accroche="Zoom arrière rapide sur le tableau de bord plein écran, chiffres qui défilent.",
    seq=[
        ("0–2 s", "Voilà ce que tu vois chaque soir avec BonApp.", "Tableau de bord plein écran"),
        ("2–7 s", "Tes ventes du jour.", "Chiffre qui monte jusqu'à « 187 500 F »"),
        ("7–11 s", "Tes plats les plus vendus.", "Top 3 en barres animées"),
        ("11–15 s", "Tes tables et tes commandes en cours.", "Plan de salle vert / orange"),
        ("15–20 s", "Tout ton resto, dans ta poche. Essai gratuit d'un mois.", "CTA"),
    ],
    cta="Commente « DÉMO » pour voir le vrai tableau de bord.",
    legende="Le tableau de bord de ton restaurant, dans ta poche 📊",
    hashtags=["#restaurateur", "#bamako", "#entrepreneurmali", "#gestion"],
    prod="Chiffres illustratifs. Ne montrer que les indicateurs qui existent vraiment dans BonApp.",
)

# ---------------- P3 · Conseils de pro ----------------
S["cout"] = dict(
    pilier="P3", titre="Combien te rapporte vraiment ton plat ?", duree="25 s", signal="Enregistrements",
    accroche="Assiette + « 2 500 F » + gros « ? » : « Combien il te rapporte vraiment ? »",
    seq=[
        ("0–2 s", "Tu vends ton plat 2 500 francs. Mais combien il te rapporte vraiment ?", "Assiette, « 2 500 F », « ? » géant"),
        ("2–9 s", "Additionne le prix de tous les ingrédients d'une portion. Disons 900 francs.", "Riz, poulet, huile, oignons tombent dans une balance → « 900 F »"),
        ("9–15 s", "Divise par le prix de vente : 900 sur 2 500, ça fait 36 %. C'est ton coût matière.", "Formule animée 900 ÷ 2 500 = 36 %"),
        ("15–21 s", "Beaucoup de restaurateurs visent autour de 30 %. Au-dessus, revois la portion ou le prix.", "Jauge : 30 % vert, 36 % orange"),
        ("21–25 s", "Enregistre cette vidéo, et calcule tes trois plats stars ce soir.", "« Enregistre » + petit logo BonApp"),
    ],
    cta="Enregistre et calcule tes 3 plats stars ce soir.",
    legende="Calculer le coût matière de ses plats (restaurant) : la méthode simple 🧮",
    hashtags=["#astuceresto", "#restaurateur", "#bamako", "#entrepreneurmali"],
    prod="Série « 1 conseil resto ». Le repère de 30 % est une règle courante, à présenter comme un repère et non une norme.",
)
S["chiffres"] = dict(
    pilier="P3", titre="Les 4 chiffres à regarder chaque soir", duree="25 s", signal="Enregistrements, abonnements",
    accroche="« 4 CHIFFRES · CHAQUE SOIR » avec 4 cases vides qui se remplissent ensuite.",
    seq=[
        ("0–2 s", "Quatre chiffres. Chaque soir. Sinon, tu pilotes ton resto à l'aveugle.", "4 cases vides, bandeau « à l'aveugle »"),
        ("2–7 s", "Un : tes ventes du jour.", "Case 1 : « 150 000 F »"),
        ("7–11 s", "Deux : ton nombre de commandes.", "Case 2 : « 60 »"),
        ("11–18 s", "Trois : ton panier moyen. Les ventes divisées par les commandes : 150 000 sur 60, 2 500 francs.", "Case 3 : formule → « 2 500 F »"),
        ("18–22 s", "Quatre : ton plat le plus vendu.", "Case 4 : trophée"),
        ("22–25 s", "Avec BonApp, ces chiffres sont dans ton tableau de bord. Enregistre !", "CTA enregistrer"),
    ],
    cta="Enregistre et regarde tes 4 chiffres ce soir.",
    legende="Les 4 chiffres qu'un patron de restaurant doit suivre chaque soir 📈",
    hashtags=["#astuceresto", "#restaurateur", "#gestion", "#bamako"],
    prod="Vérifier quels chiffres le tableau de bord donne réellement (panier moyen ?). Adapter la dernière phrase.",
)
S["vendre"] = dict(
    pilier="P3", titre="Vendre plus pendant les fêtes, sans nouveaux clients", duree="25 s", signal="Enregistrements",
    accroche="« +💰 SANS NOUVEAUX CLIENTS » + guirlande de fête.",
    seq=[
        ("0–2 s", "Vendre plus pendant les fêtes, sans un seul nouveau client ? Trois astuces.", "Titre + guirlande"),
        ("2–8 s", "Un : propose toujours une boisson. Toujours.", "1 : verre de bissap / gingembre"),
        ("8–14 s", "Deux : crée une formule. Un plat et une boisson, à un prix rond.", "2 : « Formule 3 000 F »"),
        ("14–20 s", "Trois : mets ton plat le plus rentable en haut du menu.", "3 : menu, plat en haut avec une étoile"),
        ("20–25 s", "Avec BonApp, tu changes ton menu QR en quelques secondes pour tester tout ça. Enregistre !", "CTA enregistrer"),
    ],
    cta="Enregistre pour le service de ce soir.",
    legende="3 astuces pour augmenter les ventes de ton restaurant pendant les fêtes 🎉",
    hashtags=["#astuceresto", "#restaurantbamako", "#bamako", "#fetes"],
    prod="Prix de la formule illustratif.",
)
S["checklist"] = dict(
    pilier="P3", titre="La check-list avant le rush", duree="25 s", signal="Enregistrements, partages à l'équipe",
    accroche="« CHECK-LIST AVANT-SERVICE » + 3 cases à cocher vides.",
    seq=[
        ("0–2 s", "La check-list à faire trente minutes avant le rush.", "Titre + 3 cases vides"),
        ("2–8 s", "Un : tes plats stars, déjà en mise en place.", "Case 1 cochée, bacs prêts"),
        ("8–13 s", "Deux : chaque serveur sait quelles tables il gère.", "Case 2 cochée, plan de salle en couleurs"),
        ("13–18 s", "Trois : un seul endroit où arrivent toutes les commandes.", "Case 3 cochée, écran cuisine"),
        ("18–25 s", "Avec BonApp, cet endroit, c'est l'écran cuisine. Enregistre, et partage à ton équipe.", "CTA enregistrer + partager"),
    ],
    cta="Partage à ton équipe avant le service.",
    legende="Check-list avant le rush : ce que les restos organisés font 30 min avant ✅",
    hashtags=["#astuceresto", "#restaurateur", "#bamako", "#cuisine"],
    prod="Couverture de vidéo très lisible (« CHECK-LIST RUSH ») : les vidéos à enregistrer sont revues depuis la grille du profil.",
)
S["menu_long"] = dict(
    pilier="P3", titre="Ton menu est trop long", duree="20 s", signal="Commentaires (débat), enregistrements",
    accroche="Un menu interminable qui défile vite, compteur « 40 PLATS ».",
    seq=[
        ("0–2 s", "Ton menu a 40 plats ? C'est peut-être ton problème.", "Menu qui défile sans fin, « 40 plats »"),
        ("2–8 s", "Plus de plats, c'est plus de stock, plus de pertes, et une cuisine plus lente.", "Icônes stock, poubelle, chrono"),
        ("8–14 s", "Garde les plats qui se vendent vraiment. Retire ceux que personne ne commande.", "Le menu fond à 12 plats"),
        ("14–20 s", "Avec BonApp, tu vois quels plats se vendent, et tu modifies ton menu en un clic.", "Top des ventes + plats retirés, CTA"),
    ],
    cta="D'accord ou pas d'accord ? Dis-le en commentaire.",
    legende="Un menu de restaurant trop long te coûte de l'argent. D'accord ? 🤔",
    hashtags=["#astuceresto", "#restaurateur", "#restaurantbamako", "#bamako"],
    prod="Format débat : répondre en vidéo aux meilleurs commentaires (fonction « répondre avec une vidéo »).",
)
S["reviennent"] = dict(
    pilier="P3", titre="Pourquoi tes clients ne reviennent pas", duree="25 s", signal="Commentaires, enregistrements",
    accroche="« ILS NE REVIENNENT PAS » + croix rouge sur une assiette : « Ce n'est pas la cuisine ».",
    seq=[
        ("0–2 s", "Tes clients ne reviennent pas ? Souvent, ce n'est pas la cuisine.", "Croix sur l'assiette, « pas la cuisine »"),
        ("2–8 s", "Raison numéro un : l'attente. Trop longue, et sans nouvelles.", "1 : chrono qui s'emballe"),
        ("8–13 s", "Raison numéro deux : l'erreur de commande.", "2 : mauvais plat barré"),
        ("13–18 s", "Raison numéro trois : l'addition qui n'arrive jamais.", "3 : client main levée"),
        ("18–25 s", "BonApp règle les deux premières : commande directe et cuisine en temps réel. Et chez toi, c'est quoi la raison numéro un ? Dis-le en commentaire.", "CTA commentaire"),
    ],
    cta="Dis en commentaire la raison n° 1 chez toi.",
    legende="3 raisons pour lesquelles les clients ne reviennent pas au restaurant 👀",
    hashtags=["#restaurateur", "#astuceresto", "#bamako", "#mali"],
    prod="On dit honnêtement que BonApp règle 2 problèmes sur 3 : ça rend le message crédible.",
)

# ---------------- P4 · Côté clients ----------------
S["5clients"] = dict(
    pilier="P4", titre="Les 5 clients qu'on a tous dans un resto à Bamako", duree="25 s", signal="Partages, tags, commentaires",
    accroche="Titre + 5 avatars alignés qui apparaissent un par un.",
    seq=[
        ("0–2 s", "Les cinq clients qu'on a tous dans un resto à Bamako.", "Titre + 5 avatars"),
        ("2–6 s", "Le pressé : « Grand frère, ça arrive ? »", "1 : avatar + chrono"),
        ("6–10 s", "L'indécis, qui change trois fois de plat.", "2 : menu qui tourne"),
        ("10–14 s", "Le « comme d'habitude »… sans jamais dire ce que c'est.", "3 : bulle « comme d'hab ! », serveur perplexe"),
        ("14–18 s", "Le groupe qui partage l'addition en neuf.", "4 : addition ÷ 9"),
        ("18–22 s", "Et celui qui crie « Patron ! » toutes les deux minutes.", "5 : « PATRON ! » × 3"),
        ("22–25 s", "Toi, t'es lequel ? Tague ton pote.", "Question + petit logo BonApp"),
    ],
    cta="Tague l'ami qui est le n° 3.",
    legende="Les 5 clients qu'on a TOUS dans un resto à Bamako 😂 Tu es lequel ?",
    hashtags=["#bamako", "#malitiktok", "#humour", "#restaurantbamako"],
    prod="Aucune vente dans cette vidéo : c'est une vidéo de portée. BonApp n'apparaît qu'en signature. Version bambara à prévoir en priorité.",
)
S["envoie"] = dict(
    pilier="P4", titre="Envoie ça à ton resto préféré", duree="15 s", signal="Partages (le signal le plus fort)",
    accroche="Client qui tapote la table, chrono « 30:00 », texte « Tu attends encore ? »",
    seq=[
        ("0–2 s", "Tu adores ce resto, mais tu attends trente minutes à chaque fois ?", "Client qui tapote la table, chrono 30:00"),
        ("2–6 s", "Envoie-lui cette vidéo.", "Bouton « Partager » géant qui pulse"),
        ("6–12 s", "Avec BonApp, tu commandes depuis ta table, et la cuisine reçoit tout de suite.", "Démo éclair QR → DING"),
        ("12–15 s", "Envoie-la. Il te remerciera.", "Bouton partager + logo"),
    ],
    cta="Envoie la vidéo à ton resto préféré (WhatsApp, Messenger…).",
    legende="Envoie cette vidéo à ton resto préféré 👇",
    hashtags=["#bamako", "#restaurantbamako", "#malitiktok", "#mali"],
    prod="Le grand public devient notre commercial : chaque partage arrive directement chez un restaurateur. À relancer en statut WhatsApp.",
)
S["avant"] = dict(
    pilier="P4", titre="Commander au resto : avant / maintenant", duree="15 s", signal="Commentaires",
    accroche="Écran coupé en deux : « AVANT » à gauche, « MAINTENANT » à droite.",
    seq=[
        ("0–2 s", "Commander au resto : avant… et maintenant.", "Écran coupé en deux"),
        ("2–7 s", "Avant : tu lèves la main, tu attends, tu cries « S'il vous plaît ! »", "Gauche : main levée, chrono, serveur qui passe sans voir"),
        ("7–12 s", "Maintenant : tu scannes, tu choisis, c'est déjà en cuisine.", "Droite : scan → coche verte"),
        ("12–15 s", "Et ton resto, il est encore dans quelle colonne ?", "Question + logo"),
    ],
    cta="Réponds en commentaire : « avant » ou « maintenant » ?",
    legende="Commander au resto à Bamako : avant vs maintenant 📲",
    hashtags=["#bamako", "#malitiktok", "#restaurantbamako", "#qrcode"],
    prod="Format très court : vise un taux de vidéos vues en entier élevé.",
)
S["plat"] = dict(
    pilier="P4", titre="Le plat le plus commandé à Bamako ?", duree="15 s", signal="Commentaires",
    accroche="Un « ? » géant entouré de 5 plats qui tournent.",
    seq=[
        ("0–2 s", "C'est quoi le plat le plus commandé dans les restos de Bamako ?", "« ? » géant + 5 plats en orbite"),
        ("2–10 s", "Riz gras ? Tô ? Poulet braisé ? Capitaine braisé ? Fakoye ?", "Chaque plat sort avec son nom"),
        ("10–15 s", "Dis-le en commentaire. On te répond en vidéo !", "« COMMENTE » + flèche vers le bas"),
    ],
    cta="Commente ton plat. On répond en vidéo.",
    legende="Le plat le plus commandé à Bamako, c'est lequel ? 🍗🍚",
    hashtags=["#bamako", "#cuisinemalienne", "#malitiktok", "#mali"],
    prod="Prévoir une vidéo de réponse au meilleur commentaire (hors des 30). Ne pas annoncer un « vrai classement » sans données réelles des restos BonApp.",
)
S["pov"] = dict(
    pilier="P4", titre="POV : tu commandes sans attendre personne", duree="15 s", signal="Vidéos vues en entier, revisionnages (format « satisfaisant »)",
    accroche="« POV » + téléphone en vue subjective, sons de clic très nets.",
    seq=[
        ("0–2 s", "POV : t'as faim, et tu commandes sans attendre personne.", "« POV » + téléphone vu de face"),
        ("2–10 s", "Scan. Riz gras. Jus de gingembre. Valider.", "Chaque mot = un geste, un « clic » sonore, les plats tombent dans le panier"),
        ("10–13 s", "Et en cuisine : ding !", "Écran cuisine"),
        ("13–15 s", "Ton resto ne l'a pas encore ? Envoie-lui BonApp.", "CTA partager"),
    ],
    cta="Envoie la vidéo à ton resto.",
    legende="POV : tu commandes au resto sans attendre le serveur 😌",
    hashtags=["#pov", "#bamako", "#malitiktok", "#restaurantbamako"],
    prod="Très peu de voix, beaucoup de son : clics, « ding ». Le rythme doit être parfait.",
)
S["serveur"] = dict(
    pilier="P4", titre="Ton serveur mérite mieux que courir", duree="20 s", signal="Partages (serveurs → patrons)",
    accroche="Compteur de pas qui s'emballe au-dessus d'un serveur qui court.",
    seq=[
        ("0–2 s", "Ton serveur, il fait combien d'allers-retours par service ?", "Compteur de pas qui s'emballe"),
        ("2–7 s", "Prendre la commande, courir en cuisine, revenir, repartir…", "Aller-retour en boucle accélérée"),
        ("7–13 s", "BonApp ne remplace pas ton serveur. Il lui enlève les allers-retours inutiles.", "Le serveur s'arrête et souffle"),
        ("13–17 s", "Et il a enfin du temps pour tes clients.", "Serveur qui discute avec un client"),
        ("17–20 s", "Partage à ton équipe. BonApp.", "CTA"),
    ],
    cta="Serveurs : envoyez ça à votre patron.",
    legende="Ton serveur mérite mieux que courir toute la journée 🏃🏾",
    hashtags=["#serveur", "#restaurantbamako", "#bamako", "#mali"],
    prod="Message clé à garder : BonApp AIDE le personnel, il ne le remplace pas (sujet sensible).",
)

# ---------------- P5 · Vos questions & coulisses ----------------
S["origine"] = dict(
    pilier="P5", titre="Pourquoi on a créé BonApp", duree="30 s", signal="Confiance, abonnements",
    accroche="Carte du Mali qui zoome sur Bamako, texte « CRÉÉ ICI ».",
    seq=[
        ("0–2 s", "On a créé BonApp à Bamako. Pour une raison.", "Carte du Mali → point sur Bamako"),
        ("2–9 s", "Les logiciels de restaurant qu'on voyait étaient pensés pour ailleurs : chers, compliqués, gourmands en connexion.", "Trois icônes barrées"),
        ("9–17 s", "Nous, on voulait une appli pensée pour le Mali : les francs CFA, les petits téléphones, la 3G, et les coupures.", "Quatre icônes qui s'alignent en vert"),
        ("17–25 s", "Alors on l'a construite. Ici, à Bamako.", "Lignes de code → appli → restaurant"),
        ("25–30 s", "Abonne-toi : on te montre les coulisses.", "Bouton « S'abonner »"),
    ],
    cta="Abonne-toi pour suivre les coulisses.",
    legende="Pourquoi on a créé BonApp, une appli de restaurant pensée pour le Mali 🇲🇱",
    hashtags=["#entrepreneurmali", "#bamako", "#startup", "#mali"],
    prod="Idéalement avec la VRAIE voix du fondateur (pas de voix de synthèse) : c'est la vidéo de confiance. Si des restaurants pilotes ont participé, le dire et les remercier.",
)
S["prix"] = dict(
    pilier="P5", titre="« C'est combien, BonApp ? »", duree="20 s", signal="Messages WhatsApp",
    accroche="Bulle de commentaire « C'est combien ? » (format réponse à un commentaire), puis « 0 F » géant.",
    seq=[
        ("0–2 s", "« C'est combien, BonApp ? » On te répond.", "Bulle de commentaire"),
        ("2–7 s", "Pour commencer : zéro franc. Un mois gratuit pour tester.", "« 0 F » énorme"),
        ("7–12 s", "L'installation ? Offerte. La formation de ton équipe ? Offerte aussi.", "Deux tampons « OFFERT »"),
        ("12–17 s", "Après le mois d'essai : [TARIF À COMPLÉTER].", "Prix réel"),
        ("17–20 s", WA, "CTA WhatsApp"),
    ],
    cta=WA,
    legende="Le prix de BonApp, l'appli pour restaurants à Bamako 💬",
    hashtags=["#restaurantbamako", "#bamako", "#entrepreneurmali", "#mali"],
    prod="NE PAS publier sans le vrai tarif. Si une formule gratuite reste disponible après l'essai, le dire : c'est l'argument le plus fort. À publier en « réponse à un commentaire » dès qu'un vrai commentaire pose la question.",
)
S["equipe"] = dict(
    pilier="P5", titre="« Mon équipe n'est pas forte avec les applis »", duree="20 s", signal="Lever une objection, commentaires",
    accroche="Bulle de commentaire « Mon équipe ne saura pas utiliser ça ».",
    seq=[
        ("0–2 s", "« Mon équipe n'est pas forte avec les applis. »", "Bulle de commentaire"),
        ("2–7 s", "Ils utilisent WhatsApp ? Alors ils sauront utiliser BonApp.", "Logo WhatsApp → « = » → BonApp"),
        ("7–13 s", "De gros boutons, des commandes claires, et en cuisine, une alerte sonore.", "Zoom sur l'interface"),
        ("13–17 s", "Et on forme ton équipe, gratuitement.", "Tampon « FORMATION OFFERTE »"),
        ("17–20 s", "Une autre question ? Pose-la en commentaire.", "CTA commentaire"),
    ],
    cta="Pose ta question en commentaire.",
    legende="Ton équipe n'aime pas les applis ? Regarde 👀",
    hashtags=["#restaurateur", "#bamako", "#restaurantbamako", "#mali"],
    prod="Montrer de vraies captures d'écran de BonApp, pas une interface inventée.",
)
S["sanssmartphone"] = dict(
    pilier="P5", titre="« Et mes clients sans smartphone ? »", duree="20 s", signal="Lever une objection",
    accroche="Bulle de commentaire + vieux téléphone à touches.",
    seq=[
        ("0–2 s", "« Et mes clients qui n'ont pas de smartphone ? »", "Bulle + téléphone à touches"),
        ("2–8 s", "Pas de problème : ton serveur prend la commande dans BonApp, sur son téléphone.", "Serveur avec téléphone"),
        ("8–13 s", "Elle arrive en cuisine exactement comme les autres.", "Ticket identique en cuisine"),
        ("13–17 s", "QR code ou serveur : toutes tes commandes au même endroit.", "Deux flèches → un seul écran"),
        ("17–20 s", "BonApp s'adapte à tes clients. Essai gratuit.", "CTA"),
    ],
    cta="Une autre question ? En commentaire.",
    legende="Pas de smartphone ? Pas de problème pour commander 👌",
    hashtags=["#restaurantbamako", "#bamako", "#restaurateur", "#mali"],
    prod="À vérifier : la prise de commande par le serveur dans BonApp fonctionne en production.",
)
S["3g"] = dict(
    pilier="P5", titre="« Ça marche avec la 3G ? » Test en direct", duree="20 s", signal="Preuve, confiance",
    accroche="Badge « 3G » + chrono qui démarre, texte « TEST EN DIRECT ».",
    seq=[
        ("0–2 s", "« Ça marche avec la 3G ? » On teste en direct.", "Badge 3G + chrono"),
        ("2–10 s", "Petit téléphone Android, connexion 3G. On scanne, on commande…", "VRAIE capture d'écran filmée + chrono qui tourne"),
        ("10–15 s", "Et la commande arrive en cuisine en [X] secondes.", "Chrono arrêté sur le vrai temps mesuré"),
        ("15–20 s", "BonApp est pensé pour nos réseaux. " + WA, "CTA"),
    ],
    cta=WA,
    legende="Test : commander au resto avec BonApp en 3G sur un petit Android ⏱️",
    hashtags=["#bamako", "#mali", "#restaurantbamako", "#test"],
    prod="Vidéo hybride : capture d'écran réelle + habillage motion design. Mesurer le vrai temps, ne jamais l'inventer. Si le résultat est mauvais, corriger l'appli avant de publier.",
)
S["coulisses"] = dict(
    pilier="P5", titre="Coulisses : le voyage d'une commande", duree="25 s", signal="Abonnements (curieux, développeurs)",
    accroche="Téléphone → éclair → cuisine : « Ce qui se passe en un instant ».",
    seq=[
        ("0–2 s", "Ce qui se passe en un instant quand ton client commande.", "Téléphone → éclair → cuisine"),
        ("2–8 s", "Le téléphone envoie la commande à notre serveur sécurisé.", "Paquet qui voyage vers un nuage « serveur »"),
        ("8–14 s", "Chaque restaurant a son propre espace : personne d'autre ne voit tes commandes.", "Coffres séparés, un par resto"),
        ("14–20 s", "Et l'écran cuisine écoute en direct : dès qu'une commande arrive, ding !", "Ondes → écran cuisine, « DING »"),
        ("20–25 s", "Tout ça, codé à Bamako. Abonne-toi pour la suite des coulisses.", "Lignes de code + « Fait à Bamako »"),
    ],
    cta="Abonne-toi pour la suite.",
    legende="Les coulisses de BonApp : le voyage d'une commande, de la table à la cuisine 👨🏾‍💻",
    hashtags=["#codeenpublic", "#developpeur", "#bamako", "#entrepreneurmali"],
    prod="Reprend l'esprit de la série « Je code en public ». Peut se décliner en série : sécurité, mode hors ligne, sons d'alerte…",
)

# Ordre de priorité dans chaque pilier (semaine 1 → 6)
ORDRE = {
    "P1": ["ticket", "rush", "delestage", "oublie", "piment", "cahier"],
    "P2": ["ding", "etapes", "telecharger", "livraison", "menu", "dashboard"],
    "P3": ["cout", "chiffres", "vendre", "checklist", "menu_long", "reviennent"],
    "P4": ["5clients", "envoie", "avant", "plat", "pov", "serveur"],
    "P5": ["origine", "prix", "equipe", "sanssmartphone", "3g", "coulisses"],
}
