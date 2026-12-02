# -*- coding: utf-8 -*-
"""Contenu : 30 scripts TikTok BonApp (motion design + voix off), numérotés dans l'ordre de publication."""

PLAYLISTS = {
    "G": "Les galères du resto",
    "P": "Patron, tu gères ?",
    "R": "BonApp répond",
}

# Gabarits de scènes réutilisables (à construire une fois dans anim.js, puis à recombiner)
TEMPLATES = [
    ("T1", "Texte choc", "Phrase d'accroche en très gros (3 à 6 mots), qui arrive avec un coup de zoom et un léger tremblement. Fond sombre, icônes qui tombent (tickets, billets, poulets…)."),
    ("T2", "Compteur", "Un chiffre qui défile et grossit (−5 000 F → −150 000 F, 0 barre de réseau, 47 messages…), avec un bruit de caisse ou de tic-tac."),
    ("T3", "Révélation", "Transition rapide (glissé, flash, « Stop », coupure de courant…) puis logo BonApp en petit en haut de l'écran. Jamais le logo dans les 2 premières secondes."),
    ("T4", "Téléphone démo", "Maquette de téléphone au centre qui montre l'écran BonApp concerné (menu, commande, ventes, stock…), un doigt animé qui touche, les éléments qui apparaissent un par un."),
    ("T5", "Salle ↔ cuisine", "Écran cuisine (tablette) + téléphone du serveur côte à côte, avec un ticket numérique qui voyage de l'un à l'autre et la sonnette."),
    ("T6", "Avant / Après", "Écran coupé en deux : à gauche le papier, le cahier ou le chaos (gris), à droite BonApp (couleurs de la marque)."),
    ("T7", "Carte finale", "Phrase d'appel à l'action + bouton « Écris-nous sur WhatsApp » + « Essai gratuit ». Toujours le même design pour que la marque soit reconnue."),
]

S = []  # liste des scripts


def add(**k):
    S.append(k)


# J1
add(n=1, date="Lun. 7 déc.", pl="G", hook_type="Chiffre choc",
    titre="Il manque 5 000 F. Encore.",
    aspect="Encaissement et ventes du jour", plan="Gratuit",
    ecran="Il manque 5 000 F. ENCORE. 😤",
    voix=[
        (1, "Le soir, tu comptes la caisse… et il manque cinq mille francs. Encore."),
        (2, "Cinq mille par jour, c'est cent cinquante mille francs par mois. Un salaire qui disparaît."),
        (3, "Avec BonApp, chaque commande est enregistrée, et chaque franc encaissé est noté."),
        (4, "Le soir, tu ouvres les ventes du jour : tu sais exactement ce que tu dois avoir en caisse."),
        (5, "Plus de doute. Plus de dispute."),
        (6, "Envoie cette vidéo à un patron qui recompte sa caisse tous les soirs."),
    ],
    scenes=[
        "T1 : billets qui s'envolent d'un tiroir-caisse, « −5 000 F » rouge qui clignote.",
        "T2 : un calendrier de 30 cases se remplit de « −5 000 », le total grossit jusqu'à « −150 000 F / mois » (tremblement).",
        "T3 : glissé rapide, logo BonApp, le téléphone monte du bas de l'écran.",
        "T4 : écran « Ventes du jour », les commandes s'empilent, le total se calcule.",
        "Tampon vert « Caisse juste ✓ ».",
        "T7 : « Envoie à un patron 📲 » + WhatsApp + Essai gratuit.",
    ],
    cta="Partage",
    legende="Ta caisse ne tombe jamais juste ? Voici comment savoir où passe l'argent de ton restaurant 👇",
    tags="#bamako #restaurantbamako #gestionrestaurant #caisse #BonApp",
    note="Le 5 000 F par jour est un exemple de calcul, pas une statistique.")

# J2
add(n=2, date="Mar. 8 déc.", pl="G", hook_type="Scène vécue",
    titre="Ce papier t'a coûté un plat",
    aspect="Prise de commande sur téléphone, envoyée en cuisine", plan="–",
    ecran="Ce papier vient de te coûter un plat 🧾",
    voix=[
        (1, "Ce bout de papier vient de te coûter un plat."),
        (2, "Le serveur écrit vite, la cuisine lit mal, et le poulet braisé devient un poisson frit. Tu paies les ingrédients deux fois."),
        (3, "Avec BonApp, le serveur prend la commande sur son téléphone."),
        (4, "Elle arrive directement en cuisine, écrite proprement, avec le numéro de table."),
        (5, "Zéro écriture illisible. Zéro plat refait."),
        (6, "Garde cette vidéo, et montre-la à ton équipe demain."),
    ],
    scenes=[
        "T1 : gros plan sur un ticket griffonné, les mots tremblent et deviennent illisibles.",
        "Icône poulet qui se transforme en poisson, « ×2 ingrédients » en rouge.",
        "T3 puis T4 : téléphone du serveur, le doigt touche « Poulet braisé », « Table 4 ».",
        "T5 : le ticket numérique file vers l'écran cuisine, sonnette.",
        "Deux mots barrés : « illisible », « refait ».",
        "T7 : « Garde la vidéo 🔖 » + WhatsApp + Essai gratuit.",
    ],
    cta="Enregistrer",
    legende="Commandes mal écrites, plats refaits : la solution pour ton restaurant à Bamako 👇",
    tags="#bamako #restaurantmali #serveur #gestionrestaurant #BonApp")

# J3
add(n=3, date="Mer. 9 déc.", pl="G", hook_type="Chiffre choc",
    titre="20 poulets achetés, 14 vendus, 0 en stock",
    aspect="Suivi du stock d'ingrédients", plan="Starter",
    ecran="20 poulets achetés. 14 vendus. 0 en stock. 🐔",
    voix=[
        (1, "Vingt poulets achetés. Quatorze vendus. Zéro en stock. Où sont passés les six autres ?"),
        (2, "Le stock, c'est là que l'argent d'un restaurant disparaît, sans bruit."),
        (3, "Avec BonApp, tu suis tes ingrédients dans l'application."),
        (4, "Tu compares ce qui est entré, ce qui a été vendu, et ce qui reste. L'écart saute aux yeux."),
        (5, "Tu achètes juste ce qu'il faut, et ta marge remonte."),
        (6, "Republie, pour que tous les restaurateurs la voient."),
    ],
    scenes=[
        "T2 : trois compteurs côte à côte « Achetés 20 », « Vendus 14 », « En stock 0 », puis un gros « ? ».",
        "Six poulets qui s'évaporent en fumée, pièces qui tombent.",
        "T3 : logo BonApp.",
        "T4 : écran stock, ligne « Poulet » avec entrées / ventes / reste, l'écart surligné en rouge.",
        "Flèche « marge » qui remonte.",
        "T7 : « Republie 🔁 » + WhatsApp + Essai gratuit.",
    ],
    cta="Republier",
    legende="Ton stock disparaît et tu ne sais pas où ? Gestion de stock pour restaurant au Mali 👇",
    tags="#bamako #restaurantbamako #stock #gestionrestaurant #BonApp",
    note="Si BonApp retire automatiquement les ingrédients à chaque plat vendu (recettes), dis-le : c'est encore plus fort. Sinon garde la phrase telle quelle.")

# J4
add(n=4, date="Jeu. 10 déc.", pl="R", hook_type="Interpellation",
    titre="BonApp, c'est que pour les grands restaurants ?",
    aspect="Pour quels restaurants (toutes tailles, formules)", plan="Toutes",
    ecran="Maquis, dibiterie, fast-food… cette vidéo est pour toi 👇",
    voix=[
        (1, "Maquis, dibiterie, fast-food, café, grillade : si tu vends à manger au Mali, regarde jusqu'au bout."),
        (2, "On nous demande : « BonApp, c'est seulement pour les grands restaurants ? » Non."),
        (3, "Les petits ont les mêmes galères : commandes oubliées, caisse qui ne tombe pas juste, stock qui disparaît."),
        (4, "BonApp s'adapte : une formule gratuite pour démarrer, et des formules plus complètes quand tu grandis."),
        (5, "Petit ou grand, tu gères comme un pro."),
        (6, "Écris en commentaire quel type de restaurant tu as."),
    ],
    scenes=[
        "T1 : les mots « Maquis », « Dibiterie », « Fast-food », « Café », « Grillade » tombent l'un après l'autre.",
        "Bulle de question + gros « NON » qui s'écrase.",
        "Trois icônes de galères qui s'allument une à une.",
        "T4 : quatre cartes de formules qui glissent (Gratuit, Starter, Pro, Business).",
        "Petit resto et grand resto qui reçoivent la même étoile « PRO ».",
        "T7 : bulle commentaire « Mon resto : … » + WhatsApp.",
    ],
    cta="Commentaire",
    legende="Application de gestion pour maquis, fast-food et restaurants à Bamako 🇲🇱",
    tags="#bamako #maquis #fastfood #restaurantmali #BonApp")

# J5
add(n=5, date="Ven. 11 déc.", pl="G", hook_type="Scène vécue",
    titre="Le ticket est tombé derrière le frigo",
    aspect="Écran cuisine en temps réel avec alerte sonore", plan="–",
    ecran="La table 7 attend depuis 40 min ⏳",
    voix=[
        (1, "La table sept attend depuis quarante minutes. Son ticket ? Tombé derrière le frigo."),
        (2, "En cuisine, un papier qui tombe, c'est un client oublié. Et un client oublié ne revient pas."),
        (3, "Avec BonApp, chaque commande arrive sur l'écran de la cuisine, avec une alerte sonore."),
        (4, "Les commandes s'affichent dans l'ordre d'arrivée. Impossible d'en oublier une."),
        (5, "Tes cuisiniers ne cherchent plus. Ils cuisinent."),
        (6, "Abonne-toi : demain, on te montre comment la salle sait quand c'est prêt."),
    ],
    scenes=[
        "T1 : horloge qui tourne vite au-dessus de « Table 7 », puis un ticket qui glisse derrière un frigo.",
        "Client qui se lève et sort (silhouette), porte qui claque.",
        "T3 : flash, logo BonApp.",
        "T5 : écran cuisine, les tickets arrivent avec « ding ! », numérotés dans l'ordre.",
        "Cuisinier (icône) qui coche un ticket.",
        "T7 : « Suite demain ➡️ Abonne-toi » + WhatsApp.",
    ],
    cta="Abonnement (suite demain)",
    legende="Commandes oubliées en cuisine ? Voici l'écran cuisine de BonApp 🔔",
    tags="#bamako #cuisine #restaurantbamako #gestionrestaurant #BonApp")

# J6
add(n=6, date="Sam. 12 déc.", pl="G", hook_type="Dialogue",
    titre="« C'est prêt ? » « Pas encore. »",
    aspect="Statuts « en préparation » et « prêt » visibles en salle", plan="–",
    ecran="« C'est prêt ? » « Pas encore. » ×20",
    voix=[
        (1, "« C'est prêt ? » « Pas encore. » Vingt fois par soir."),
        (2, "Ton serveur fait des allers-retours au lieu de servir, et les plats refroidissent au passe."),
        (3, "Avec BonApp, la cuisine touche « en préparation », puis « prêt »."),
        (4, "Le serveur le voit tout de suite sur son téléphone, et vient chercher le plat au bon moment."),
        (5, "Moins de pas. Des plats servis chauds."),
        (6, "Envoie ça à ton serveur qui court toute la soirée."),
    ],
    scenes=[
        "T1 : deux bulles de dialogue qui reviennent en boucle, compteur « ×20 ».",
        "Petit bonhomme qui fait des allers-retours de plus en plus vite, thermomètre du plat qui descend.",
        "T3 : logo BonApp.",
        "T5 : la cuisine touche « En préparation » (orange) puis « Prêt » (vert).",
        "Le téléphone du serveur vibre : « Table 3 : prêt ✓ ».",
        "T7 : « Envoie à ton serveur 🏃🏾 » + WhatsApp.",
    ],
    cta="Partage",
    legende="Salle et cuisine enfin connectées : ton serveur sait quand le plat est prêt 🍽️",
    tags="#bamako #serveur #restaurantmali #cuisine #BonApp")

# J7
add(n=7, date="Dim. 13 déc. (9 h)", pl="G", hook_type="Constat",
    titre="Ton menu papier est déjà faux",
    aspect="Menu digital par QR code, prix modifiables en quelques secondes", plan="–",
    ecran="Ton menu papier est déjà FAUX ❌",
    voix=[
        (1, "Les prix ont encore bougé au marché ? Ton menu papier est déjà faux."),
        (2, "Soit tu réimprimes tout, soit tu vends à perte, soit tu te disputes avec le client sur le prix."),
        (3, "Avec BonApp, ton menu est sur le téléphone de tes clients : ils scannent le QR code sur la table."),
        (4, "Un prix change ? Tu le modifies en quelques secondes, et il est à jour partout."),
        (5, "Plus d'impression. Plus de dispute."),
        (6, "Écris MENU en commentaire, et on t'envoie un exemple de menu BonApp."),
    ],
    scenes=[
        "T1 : menu papier avec des prix barrés au stylo, tampon rouge « FAUX ».",
        "Trois cartes qui défilent : « Réimprimer 🖨️ », « Vendre à perte 📉 », « Dispute 😤 ».",
        "T3 puis T4 : QR code sur une table, le téléphone scanne (trait lumineux), le menu s'ouvre avec photos.",
        "Le prix « 1 500 F » devient « 1 750 F », coche verte, ondes « à jour partout ».",
        "Imprimante barrée.",
        "T7 : bulle « MENU » + WhatsApp + Essai gratuit.",
    ],
    cta="Commentaire mot-clé (MENU)",
    legende="Menu QR code pour restaurant à Bamako : change tes prix en quelques secondes 📲",
    tags="#bamako #menuqrcode #restaurantbamako #mali #BonApp",
    note="Les prix montrés (1 500 → 1 750 F) sont des exemples.")

# J8
add(n=8, date="Lun. 14 déc.", pl="G", hook_type="Dialogue",
    titre="« C'est pas moi. »",
    aspect="Un accès par membre de l'équipe : qui a pris et encaissé quoi", plan="–",
    ecran="3 serveurs. 1 erreur. « C'est pas moi. » 🤷🏾‍♂️",
    voix=[
        (1, "Il manque de l'argent. Trois serveurs. Et tous disent : « C'est pas moi. »"),
        (2, "Quand tout le monde touche à tout sans laisser de trace, personne n'est responsable, et l'ambiance se gâte."),
        (3, "Dans BonApp, chaque membre de l'équipe a son propre accès."),
        (4, "Tu sais qui a pris quelle commande, et qui l'a encaissée."),
        (5, "Chacun répond de son travail. Et les bons serveurs sont enfin reconnus."),
        (6, "Envoie ça à un gérant qui vit cette situation."),
    ],
    scenes=[
        "T1 : trois silhouettes de serveurs, trois bulles « C'est pas moi » qui s'empilent.",
        "Nuage gris d'orage au-dessus de l'équipe.",
        "T3 : logo BonApp.",
        "T4 : écran avec trois profils (Awa, Moussa, Fanta), chaque commande porte un badge au nom du serveur.",
        "Étoile dorée sur le meilleur serveur.",
        "T7 : « Envoie à un gérant 📲 » + WhatsApp.",
    ],
    cta="Partage",
    legende="Erreurs de caisse et personne n'est responsable ? Un accès par serveur avec BonApp 👇",
    tags="#bamako #gerant #restaurantbamako #equipe #BonApp",
    note="Vérifie que l'historique « qui a encaissé » est bien visible dans l'appli. Les prénoms sont des exemples.")

# J9
add(n=9, date="Mar. 15 déc.", pl="P", hook_type="POV",
    titre="Tu es au mariage. Ton resto tourne comment ?",
    aspect="Suivi à distance : commandes et ventes en direct", plan="Gratuit",
    ecran="Tu n'es pas au resto. Tu sais ce qui s'y passe ? 👀",
    voix=[
        (1, "Tu es au mariage de ton cousin. Ton restaurant, lui, est ouvert. Il se passe quoi, là-bas ?"),
        (2, "Sans toi sur place, tu ne sais ni combien de clients sont venus, ni combien est entré en caisse."),
        (3, "Avec BonApp, tu ouvres ton téléphone, où que tu sois."),
        (4, "Tu vois les commandes en cours et les ventes du jour, en direct."),
        (5, "Tu ne surveilles plus ton restaurant. Tu le pilotes."),
        (6, "Identifie un patron qui ne prend jamais un jour de repos."),
    ],
    scenes=[
        "T1 : ambiance fête (confettis, musique), une bulle « Et le resto ? » apparaît.",
        "Restaurant dessiné avec un grand point d'interrogation, caisse floutée.",
        "T3 : logo BonApp.",
        "T4 : téléphone avec carte « En direct », commandes qui arrivent, ventes du jour qui montent.",
        "Volant de voiture / manette « Tu pilotes ».",
        "T7 : « Identifie un patron 👇 » + WhatsApp.",
    ],
    cta="Identification",
    legende="Suis ton restaurant depuis ton téléphone, même quand tu n'es pas là 📱",
    tags="#bamako #patron #restaurantmali #entrepreneurmali #BonApp")

# J10
add(n=10, date="Mer. 16 déc.", pl="P", hook_type="Mythe à casser",
    titre="Pas besoin d'une machine hors de prix",
    aspect="Formule gratuite, sur le téléphone que tu as déjà", plan="Gratuit",
    ecran="Logiciel de resto = machine hors de prix ? FAUX",
    voix=[
        (1, "Pour gérer son restaurant avec un logiciel, il faut acheter une machine hors de prix ? Faux."),
        (2, "Beaucoup de patrons pensent que c'est réservé aux grands restaurants."),
        (3, "BonApp marche sur le téléphone ou la tablette que tu as déjà."),
        (4, "Et il existe une formule gratuite, pour toujours : commandes, cuisine, encaissement et ventes du jour."),
        (5, "Tu commences sans rien acheter."),
        (6, "Écris GRATUIT en commentaire, et on t'explique comment démarrer."),
    ],
    scenes=[
        "T1 : une grosse caisse enregistreuse avec une étiquette de prix « ??? F » qui explose en « FAUX ».",
        "Grand restaurant brillant d'un côté, petit maquis de l'autre, cadenas sur le petit.",
        "T3 : le cadenas saute, logo BonApp.",
        "T4 : un téléphone Android simple, quatre fonctions qui s'allument, badge « 0 F ».",
        "Panier d'achat vide avec « Rien à acheter ».",
        "T7 : bulle « GRATUIT » + WhatsApp.",
    ],
    cta="Commentaire mot-clé (GRATUIT)",
    legende="Logiciel de gestion de restaurant gratuit, sur ton téléphone, à Bamako 🇲🇱",
    tags="#bamako #logicielrestaurant #gratuit #restaurantmali #BonApp",
    note="Vérifie la liste exacte des fonctions de la formule Gratuit sur ta page de prix avant de publier.")

# J11
add(n=11, date="Jeu. 17 déc.", pl="G", hook_type="Scène vécue",
    titre="Ça fait 15 minutes qu'il lève la main",
    aspect="Le client commande seul depuis sa table (QR code)", plan="–",
    ecran="Ça fait 15 min qu'il lève la main 🙋🏾‍♂️",
    voix=[
        (1, "Ça fait quinze minutes qu'il lève la main. Personne ne le voit."),
        (2, "Le samedi soir, tes serveurs ne peuvent pas être partout à la fois."),
        (3, "Avec BonApp, le client scanne le QR code sur sa table,"),
        (4, "choisit ses plats, et commande depuis son propre téléphone. La commande part directement en cuisine."),
        (5, "Tes serveurs servent, au lieu de courir après les commandes."),
        (6, "Envoie cette vidéo à ton gérant."),
    ],
    scenes=[
        "T1 : un bras levé qui fatigue, chronomètre « 15:00 ».",
        "Serveurs (icônes) qui courent dans tous les sens, aucun ne regarde la table.",
        "T3 puis T4 : QR code posé sur la table, scan.",
        "Le client touche « Commander », le ticket file vers la cuisine (T5).",
        "Serveur qui pose un plat avec le sourire.",
        "T7 : « Envoie à ton gérant 📲 » + WhatsApp + Essai gratuit.",
    ],
    cta="Partage",
    legende="Tes clients commandent depuis leur table avec un QR code : moins d'attente, plus de ventes 📲",
    tags="#bamako #qrcode #restaurantbamako #commande #BonApp")

# J12
add(n=12, date="Ven. 18 déc.", pl="R", hook_type="Chiffre choc",
    titre="Réseau : 0 barre. Clients : 12 tables.",
    aspect="Mode hors ligne : les commandes continuent quand la connexion coupe", plan="–",
    ecran="Réseau : 0 barre. Clients : 12 tables 📵",
    voix=[
        (1, "Réseau : zéro barre. Clients : douze tables."),
        (2, "Au Mali, la connexion coupe quand elle veut. Et ton service, lui, ne peut pas s'arrêter."),
        (3, "BonApp s'installe sur le téléphone comme une vraie application."),
        (4, "Si le réseau coupe, ton serveur continue d'enregistrer les commandes. Elles partent toutes seules dès que la connexion revient."),
        (5, "Pas de panique. Pas de commande perdue."),
        (6, "Ta connexion coupe combien de fois par jour ? Réponds en commentaire."),
    ],
    scenes=[
        "T2 : barres de réseau qui tombent à 0, compteur de tables qui monte à 12.",
        "Écran qui « grésille », icône de wifi barrée.",
        "T3 : logo BonApp, le téléphone s'allume.",
        "T4 : badge « Hors ligne » orange, les commandes s'empilent quand même, puis le réseau revient et tout part (flèches vertes).",
        "Gros « ✓ Rien perdu ».",
        "T7 : bulle « Combien de coupures ? » + WhatsApp.",
    ],
    cta="Commentaire (question)",
    legende="Restaurant au Mali et connexion qui coupe ? BonApp continue de prendre les commandes 📵",
    tags="#bamako #connexion #restaurantmali #gestionrestaurant #BonApp",
    note="À TESTER AVANT DE PUBLIER : ton mémoire note la prise de commande hors ligne comme « partielle ». Coupe le réseau d'un vrai téléphone, prends 3 commandes, rallume : si elles n'arrivent pas toutes, ne publie pas cette vidéo.")

# J13
add(n=13, date="Sam. 19 déc.", pl="G", hook_type="Scène vécue",
    titre="Deux familles, une seule table",
    aspect="Réservations dans l'application", plan="Pro",
    ecran="2 familles. 1 table. Même heure. 😬",
    voix=[
        (1, "Deux familles. Une seule table. Même heure."),
        (2, "La réservation était notée sur un bout de papier… que personne n'a retrouvé."),
        (3, "Avec BonApp, les réservations sont dans l'application."),
        (4, "Nom, heure, nombre de personnes : toute l'équipe voit le planning de la soirée."),
        (5, "Plus de double réservation. Plus de client vexé."),
        (6, "Envoie ça à quelqu'un qui organise un repas de fin d'année au restaurant."),
    ],
    scenes=[
        "T1 : deux groupes de silhouettes qui arrivent devant une même table, éclair entre les deux.",
        "Un post-it qui s'envole et disparaît.",
        "T3 : logo BonApp.",
        "T4 : planning du soir avec créneaux « 19 h · Famille Traoré · 6 pers. » qui se remplissent.",
        "Table avec une seule famille souriante, check vert.",
        "T7 : « Fêtes de fin d'année 🎉 Envoie à un organisateur » + WhatsApp.",
    ],
    cta="Partage",
    legende="Réservations de restaurant pour les fêtes : fini les doubles réservations 🎉",
    tags="#bamako #reservation #fetes #restaurantbamako #BonApp",
    note="À VÉRIFIER : les réservations sont annoncées dans la formule Pro. Assure-toi qu'elles sont en ligne avant de publier. Le nom de famille est un exemple.")

# J14
add(n=14, date="Dim. 20 déc. (9 h)", pl="P", hook_type="Affirmation",
    titre="Un menu sans photo",
    aspect="Menu avec photos, prix et description", plan="–",
    ecran="Ton menu sans photo te fait perdre des ventes 📸",
    voix=[
        (1, "Un menu sans photo, c'est un client qui commande toujours la même chose."),
        (2, "Il ne connaît pas ton capitaine braisé, ni ton jus de gingembre maison. Alors il ne les prend pas."),
        (3, "Avec BonApp, chaque plat a sa photo, son prix et sa description, sur le téléphone du client."),
        (4, "Il voit, il a faim, il commande. Et il découvre tes autres plats."),
        (5, "Une belle photo, c'est un vendeur qui ne se fatigue jamais."),
        (6, "Garde la vidéo, et demain, prends tes plats en photo à la lumière du jour."),
    ],
    scenes=[
        "T1 : menu texte gris et triste, le même plat coché encore et encore.",
        "Deux plats cachés sous un drap (capitaine, jus de gingembre), points d'interrogation.",
        "T3 puis T4 : le menu BonApp s'ouvre, les photos apparaissent une par une (pop-in).",
        "Panier qui se remplit : +1, +2, +3.",
        "Appareil photo + soleil : astuce « lumière du jour ».",
        "T7 : « Garde la vidéo 🔖 » + WhatsApp.",
    ],
    cta="Enregistrer",
    legende="Menu digital avec photos pour ton restaurant : tes clients commandent plus 📸",
    tags="#bamako #menudigital #restaurantmali #cuisinemalienne #BonApp",
    note="Vérifie que le champ description existe dans le menu BonApp, sinon enlève « et sa description ».")

# J15
add(n=15, date="Lun. 21 déc.", pl="G", hook_type="Chiffre choc",
    titre="Plus d'huile. 20 h. Salle pleine.",
    aspect="Alerte quand un ingrédient passe sous le seuil", plan="Starter",
    ecran="Plus d'huile. 20 h. Salle pleine. 🛢️",
    voix=[
        (1, "Plus d'huile. Vingt heures. Salle pleine."),
        (2, "Quelqu'un court au marché, les commandes s'arrêtent, et les clients s'impatientent."),
        (3, "BonApp te prévient avant : dès qu'un ingrédient passe sous ton seuil, tu as une alerte."),
        (4, "Huile, oignons, poulet, boissons : tu rachètes à temps, pas en panique."),
        (5, "Un service qui ne s'arrête jamais en plein rush."),
        (6, "Quel produit te manque toujours au pire moment ? Dis-le en commentaire."),
    ],
    scenes=[
        "T1 : bidon d'huile qui se vide en trois secondes, horloge « 20:00 », salle pleine.",
        "Silhouette qui court, tickets qui se figent.",
        "T3 : logo BonApp.",
        "T4 : jauge « Huile » qui descend, passe la ligne rouge, notification « Stock bas : huile ».",
        "Liste de courses qui se coche à l'avance.",
        "T7 : bulle « Mon produit : … » + WhatsApp.",
    ],
    cta="Commentaire (question)",
    legende="Rupture de stock en plein service ? BonApp t'alerte avant 🛢️",
    tags="#bamako #stock #restaurantbamako #cuisine #BonApp")

# J16
add(n=16, date="Mar. 22 déc.", pl="R", hook_type="Citation",
    titre="« L'informatique, c'est pas mon truc. »",
    aspect="Installation et formation offertes, sur place", plan="Toutes",
    ecran="« L'informatique, c'est pas mon truc. » 🙅🏾‍♂️",
    voix=[
        (1, "« Moi, l'informatique, c'est pas mon truc. »"),
        (2, "Tu as peur de perdre du temps, que ton équipe ne suive pas, ou de tout casser."),
        (3, "Avec BonApp, on vient chez toi."),
        (4, "On installe tout, et on forme ton équipe sur place. C'est offert."),
        (5, "Si ton serveur sait envoyer un message WhatsApp, il sait utiliser BonApp."),
        (6, "Tu connais un patron qui dit ça ? Identifie-le."),
    ],
    scenes=[
        "T1 : bulle de citation avec un ordinateur qui fume.",
        "Trois peurs qui apparaissent en icônes : sablier, équipe perdue, écran cassé.",
        "T3 : logo BonApp, petite moto qui arrive devant un restaurant.",
        "Tableau blanc « Formation », équipe autour d'un téléphone, badge « Offert ».",
        "T6 : à gauche l'icône WhatsApp, à droite BonApp, signe « = ».",
        "T7 : « Identifie un patron 👇 » + WhatsApp.",
    ],
    cta="Identification",
    legende="Pas à l'aise avec la technologie ? On installe BonApp et on forme ton équipe, sur place 🤝",
    tags="#bamako #formation #restaurantmali #patron #BonApp")

# J17
add(n=17, date="Mer. 23 déc.", pl="G", hook_type="Dialogue",
    titre="« Il reste une table pour six ? »",
    aspect="Plan de salle : tables libres et occupées d'un coup d'œil", plan="–",
    ecran="« Il reste une table pour 6 ? » 🤔",
    voix=[
        (1, "« Il reste une table pour six ? » Et ton serveur part faire le tour de la salle."),
        (2, "Pendant ce temps, la famille attend debout à l'entrée."),
        (3, "Avec BonApp, ton plan de salle est dans le téléphone."),
        (4, "Tables libres, occupées, en commande : tu le vois d'un coup d'œil, et tu places tes clients tout de suite."),
        (5, "Un accueil rapide. Une salle mieux remplie."),
        (6, "Abonne-toi pour la suite de la série."),
    ],
    scenes=[
        "T1 : bulle de question, serveur qui part en courant (traînée de mouvement).",
        "Famille debout à l'entrée, montre qui tourne.",
        "T3 : logo BonApp.",
        "T4 : plan de salle vu du dessus, tables vertes (libres) et rouges (occupées), une table de 6 clignote en vert.",
        "La famille s'assoit, check.",
        "T7 : « Série BonApp ➡️ Abonne-toi » + WhatsApp.",
    ],
    cta="Abonnement",
    legende="Plan de salle sur téléphone : place tes clients sans les faire attendre 🪑",
    tags="#bamako #plandesalle #restaurantbamako #accueil #BonApp",
    note="Vérifie les statuts de table affichés dans l'appli (libre, occupée, en commande) et garde seulement ceux qui existent.")

# J18
add(n=18, date="Jeu. 24 déc.", pl="G", hook_type="Chiffre choc",
    titre="19 h 30. 15 commandes. 1 cuisine.",
    aspect="Écran cuisine : commandes dans l'ordre, salle informée", plan="–",
    ecran="19 h 30. 15 commandes. 1 cuisine. 🔥",
    voix=[
        (1, "Dix-neuf heures trente. Quinze commandes en même temps. Une seule cuisine."),
        (2, "Les papiers s'empilent, on cuisine dans le désordre, et ce sont les premières tables qui attendent le plus."),
        (3, "Avec BonApp, l'écran cuisine affiche les commandes dans l'ordre d'arrivée."),
        (4, "Le chef sait quoi lancer maintenant, et la salle voit ce qui est prêt."),
        (5, "Même un soir de fête, ton service reste propre."),
        (6, "Bonnes fêtes aux restaurateurs qui travaillent ce soir. Partage-leur cette vidéo."),
    ],
    scenes=[
        "T2 : compteur de commandes 1 → 15 très vite, flammes stylisées.",
        "Tas de tickets qui s'effondre.",
        "T3 : logo BonApp avec une petite guirlande.",
        "T5 : colonne de tickets numérotés 1, 2, 3…, le premier passe au vert « prêt ».",
        "Chef (icône) calme, check.",
        "T7 : « Bonnes fêtes 🎄 Partage à un restaurateur » + WhatsApp.",
    ],
    cta="Partage",
    legende="Le rush des fêtes sans chaos en cuisine 🔥 Bonnes fêtes aux restaurateurs de Bamako",
    tags="#bamako #fetes #cuisine #restaurantbamako #BonApp")

# J19
add(n=19, date="Ven. 25 déc.", pl="R", hook_type="Citation",
    titre="« Ces applis, c'est pour l'Europe »",
    aspect="Pensé pour le Mali : FCFA, Android, connexion qui coupe", plan="Toutes",
    ecran="« Ces applis, c'est pour l'Europe. Pas pour Bamako. »",
    voix=[
        (1, "« Ces applications-là, c'est pour l'Europe. Pas pour Bamako. »"),
        (2, "Prix en euros, internet parfait, gros ordinateurs : la plupart des logiciels ne sont pas faits pour nous."),
        (3, "BonApp, si. Il est fait à Bamako, pour les restaurants du Mali."),
        (4, "Prix en francs CFA, téléphone Android, connexion qui coupe : tout a été pensé pour notre réalité."),
        (5, "Une appli d'ici, avec un support d'ici."),
        (6, "Republie si tu crois en la tech malienne."),
    ],
    scenes=[
        "T1 : bulle de citation sur fond de carte du monde.",
        "Trois étiquettes barrées : « € », « Wi-Fi parfait », « PC ».",
        "T3 : la carte zoome sur le Mali puis Bamako, logo BonApp.",
        "T4 : téléphone Android avec « F CFA », badge « Hors ligne » et écran BonApp.",
        "Drapeau du Mali discret 🇲🇱, poignée de main.",
        "T7 : « Republie 🇲🇱 » + WhatsApp.",
    ],
    cta="Republier",
    legende="Une application de gestion de restaurant faite à Bamako, pour le Mali 🇲🇱",
    tags="#bamako #mali #techmali #startupmali #BonApp",
    note="« Connexion qui coupe » renvoie au mode hors ligne : même vérification que pour la vidéo J12.")

# J20
add(n=20, date="Sam. 26 déc.", pl="G", hook_type="Citation",
    titre="« Désolé, y'en a plus. »",
    aspect="Retirer un plat épuisé du menu en un geste", plan="–",
    ecran="« Désolé, y'en a plus. » 😑",
    voix=[
        (1, "« Désolé, y'en a plus. » La phrase qui énerve tous les clients."),
        (2, "Il a choisi, il a attendu, et on revient lui dire que le plat est fini."),
        (3, "Dans BonApp, un plat est terminé ? Tu le désactives en un geste."),
        (4, "Il disparaît du menu de tes clients et de tes serveurs. Plus personne ne peut le commander."),
        (5, "Le client choisit seulement ce qui est disponible. Service propre."),
        (6, "Ça t'est déjà arrivé ? Raconte en commentaire."),
    ],
    scenes=[
        "T1 : bulle de citation, visage de client qui passe de 😊 à 😑.",
        "Sablier, puis assiette vide qui tourne.",
        "T3 : logo BonApp.",
        "T4 : liste du menu, un interrupteur « Disponible » passe sur « Épuisé », la ligne du plat se grise et disparaît.",
        "Client qui choisit un autre plat, check.",
        "T7 : bulle « Raconte 👇 » + WhatsApp.",
    ],
    cta="Commentaire (histoire)",
    legende="Plat épuisé ? Retire-le du menu de tes clients en un geste avec BonApp ✋",
    tags="#bamako #restaurantmali #menu #serviceclient #BonApp",
    note="Vérifie que l'interrupteur « disponible / épuisé » existe sur les plats.")

# J21
add(n=21, date="Dim. 27 déc. (9 h)", pl="R", hook_type="Citation",
    titre="« Mon téléphone n'a plus de place. »",
    aspect="Pas besoin du Play Store : s'installe depuis un lien (PWA)", plan="Toutes",
    ecran="« Mon téléphone n'a plus de place. » 📵",
    voix=[
        (1, "« Une application ? Mon téléphone n'a plus de place. »"),
        (2, "Photos, vidéos WhatsApp : la mémoire est pleine, et le Play Store refuse tout."),
        (3, "BonApp, tu n'as pas besoin de le télécharger sur le Play Store."),
        (4, "Tu ouvres le lien, tu l'ajoutes à ton écran d'accueil, et il s'ouvre comme une vraie application."),
        (5, "Même un petit téléphone Android suffit."),
        (6, "Envoie ça à quelqu'un qui supprime ses photos tous les mois."),
    ],
    scenes=[
        "T1 : barre de stockage rouge « 99 % plein ».",
        "Avalanche de photos et de vocaux, message « Espace insuffisant ».",
        "T3 : logo BonApp.",
        "T4 : lien qui s'ouvre, bouton « Ajouter à l'écran d'accueil », l'icône BonApp se pose parmi les autres.",
        "Petit téléphone avec un pouce levé.",
        "T7 : « Envoie à un ami 😅 » + WhatsApp.",
    ],
    cta="Partage",
    legende="Pas de place sur ton téléphone ? BonApp s'installe sans Play Store 📲",
    tags="#bamako #android #restaurantmali #application #BonApp",
    note="Teste l'installation sur un téléphone Android d'entrée de gamme avant de publier « même un petit téléphone suffit ».")

# J22
add(n=22, date="Lun. 28 déc.", pl="G", hook_type="Chiffre choc",
    titre="47 messages non lus, 3 sont des commandes",
    aspect="Commandes en livraison depuis le menu en ligne", plan="–",
    ecran="47 messages non lus. 3 sont des commandes. 📩",
    voix=[
        (1, "Quarante-sept messages WhatsApp non lus. Trois sont des commandes. Lesquelles ?"),
        (2, "Une commande noyée entre les vocaux et les stickers, c'est un client qui mange ailleurs."),
        (3, "Avec BonApp, ton client commande en livraison depuis ton menu en ligne."),
        (4, "La commande arrive directement en cuisine, avec le détail des plats. Rien ne se perd dans la discussion."),
        (5, "Tu gardes WhatsApp pour parler, pas pour chercher."),
        (6, "Écris LIVRAISON en commentaire si tu prends tes commandes sur WhatsApp."),
    ],
    scenes=[
        "T2 : badge de notifications qui monte à 47, bulles de vocaux et stickers qui défilent.",
        "Trois bulles « commande » qui se noient dans le flot.",
        "T3 : logo BonApp.",
        "T4 puis T5 : menu en ligne, bouton « Livraison », la commande arrive en cuisine avec les plats listés.",
        "T6 : à gauche le fil WhatsApp en désordre, à droite la commande BonApp nette.",
        "T7 : bulle « LIVRAISON » + WhatsApp.",
    ],
    cta="Commentaire mot-clé (LIVRAISON)",
    legende="Tu prends tes commandes de livraison sur WhatsApp ? Il y a plus simple 📦",
    tags="#bamako #livraison #restaurantbamako #commande #BonApp",
    note="Vérifie le parcours livraison (adresse et téléphone du client) dans l'appli avant de publier.")

# J23
add(n=23, date="Mar. 29 déc.", pl="P", hook_type="Scène vécue",
    titre="Premier jour du nouveau serveur",
    aspect="Menu et prix dans le téléphone du serveur, total calculé", plan="–",
    ecran="Nouveau serveur. Il ne connaît AUCUN prix. 😰",
    voix=[
        (1, "Premier jour du nouveau serveur. Il ne connaît aucun prix, aucun plat."),
        (2, "Il te demande toutes les deux minutes. Ou pire : il invente."),
        (3, "Avec BonApp, tout le menu est dans son téléphone, avec les prix exacts."),
        (4, "Il touche les plats, le total se calcule tout seul, et la commande part en cuisine."),
        (5, "Dès le premier jour, il travaille comme un ancien."),
        (6, "Abonne-toi si tu recrutes souvent."),
    ],
    scenes=[
        "T1 : badge « Nouveau » sur un serveur, points d'interrogation autour de lui.",
        "Bulles « C'est combien ? » qui s'accumulent, puis un prix inventé qui clignote en rouge.",
        "T3 : logo BonApp.",
        "T4 : le serveur touche 3 plats, le total s'additionne, la commande file en cuisine (T5).",
        "Badge « Nouveau » qui devient « Pro ».",
        "T7 : « Abonne-toi ➕ » + WhatsApp.",
    ],
    cta="Abonnement",
    legende="Former un nouveau serveur en une journée : le menu et les prix sont dans son téléphone 📱",
    tags="#bamako #serveur #recrutement #restaurantmali #BonApp")

# J24
add(n=24, date="Mer. 30 déc.", pl="P", hook_type="Scène vécue",
    titre="Ton associé veut les chiffres",
    aspect="Rapports exportés en PDF ou en tableau", plan="Pro",
    ecran="Ton associé veut les chiffres. Tu sors… le cahier 📒",
    voix=[
        (1, "Ton associé veut voir les chiffres de l'année. Et toi, tu sors… le cahier."),
        (2, "Des pages raturées, des additions à refaire, et une discussion qui commence mal."),
        (3, "Avec BonApp, tes ventes sont déjà rangées."),
        (4, "Tu exportes ton rapport en PDF ou en tableau, et tu l'envoies sur WhatsApp en quelques secondes."),
        (5, "Ton associé, ta banque ou ton comptable ont enfin des chiffres propres."),
        (6, "Envoie cette vidéo à ton associé. Il comprendra."),
    ],
    scenes=[
        "T1 : bulle « Les chiffres ? », un cahier corné qui tombe sur la table.",
        "Pages raturées qui défilent, calculatrice qui fume.",
        "T3 : logo BonApp.",
        "T4 : bouton « Exporter » → deux fichiers « PDF » et « Tableau », qui s'envolent vers une bulle WhatsApp.",
        "Trois icônes qui reçoivent le rapport : associé, banque, comptable.",
        "T7 : « Envoie à ton associé 🤝 » + WhatsApp.",
    ],
    cta="Partage",
    legende="Bilan de fin d'année de ton restaurant : des rapports propres en PDF 📊",
    tags="#bamako #bilan #comptabilite #restaurantmali #BonApp",
    note="Exports PDF et tableau (CSV) : formule Pro d'après ta page de prix.")

# J25
add(n=25, date="Jeu. 31 déc.", pl="R", hook_type="Question",
    titre="« Et si mon concurrent voyait mes chiffres ? »",
    aspect="Chaque restaurant a son espace fermé et protégé", plan="Toutes",
    ecran="Et si ton concurrent voyait tes chiffres ? 🔒",
    voix=[
        (1, "« Et si mon concurrent voyait mes chiffres ? » C'est souvent la première question des patrons."),
        (2, "Tes ventes, tes clients, ton menu : c'est ton business. Ça ne regarde personne."),
        (3, "Dans BonApp, chaque restaurant a son propre espace, fermé."),
        (4, "Des règles de sécurité empêchent un restaurant de voir les données d'un autre, même si tout le monde utilise la même application."),
        (5, "Tes chiffres restent à toi."),
        (6, "Tu as une autre question sur BonApp ? Pose-la en commentaire, on te répond en vidéo."),
    ],
    scenes=[
        "T1 : silhouette avec des jumelles qui regarde une vitrine de restaurant.",
        "Trois dossiers « Ventes », « Clients », « Menu » qui s'empilent.",
        "T3 : logo BonApp.",
        "T4 : plusieurs restaurants dans des bulles séparées, chacune avec un cadenas ; une flèche qui essaie de passer est bloquée.",
        "Gros cadenas qui se ferme, « À toi ».",
        "T7 : bulle « Ta question ? » + WhatsApp.",
    ],
    cta="Commentaire (question → réponse en vidéo)",
    legende="Tes données de restaurant sont-elles protégées ? Réponse en 30 secondes 🔒",
    tags="#bamako #securite #restaurantmali #donnees #BonApp")

# J26
add(n=26, date="Ven. 1er janv.", pl="P", hook_type="Prix",
    titre="500 F par jour",
    aspect="Formule Starter : 15 000 F par mois", plan="Starter",
    ecran="500 F par jour pour gérer ton resto 💰",
    voix=[
        (1, "Cinq cents francs par jour. C'est le prix de BonApp Starter."),
        (2, "À peine le prix d'un petit plat, pour un restaurant organisé du matin au soir."),
        (3, "Tu as les commandes, la cuisine en direct, l'encaissement, ton stock, et tes ventes de la semaine et du mois."),
        (4, "Et si tu veux juste essayer, la formule gratuite existe, sans limite de temps."),
        (5, "Combien te coûte une seule commande perdue ?"),
        (6, "Écris PRIX en commentaire, et on t'envoie toutes les formules."),
    ],
    scenes=[
        "T2 : pièce de 500 F qui tourne, « /jour ».",
        "Une assiette et la pièce sur une balance, équilibre.",
        "T3 puis T4 : cinq fonctions qui s'allument en liste.",
        "Carte « Gratuit · 0 F » qui glisse à côté.",
        "Ticket perdu avec « −2 500 F » (exemple).",
        "T7 : bulle « PRIX » + WhatsApp.",
    ],
    cta="Commentaire mot-clé (PRIX)",
    legende="Combien coûte une application de gestion de restaurant au Mali ? 500 F par jour 💰",
    tags="#bamako #prix #restaurantmali #logicielrestaurant #BonApp",
    note="Prix d'après ta page : Gratuit 0 F, Starter 15 000 F/mois, Pro 35 000 F/mois, Business 75 000 F/mois. Mets à jour si ça change.")

# J27
add(n=27, date="Sam. 2 janv.", pl="P", hook_type="Question",
    titre="Ton resto a fait combien en décembre ?",
    aspect="Ventes de la semaine et du mois, sans calcul", plan="Starter",
    ecran="Ton resto a fait combien en décembre ? 🤔",
    voix=[
        (1, "Question simple : ton restaurant a fait combien en décembre ? Pas « à peu près ». Combien ?"),
        (2, "La salle était pleine pendant les fêtes. Mais entre le loyer, les salaires et le marché, il reste quoi ?"),
        (3, "BonApp additionne tes ventes pour toi : par jour, par semaine, par mois."),
        (4, "Tu vois si ce mois-ci est meilleur que le précédent, sans cahier ni calculatrice."),
        (5, "Cette année, tu décides avec des chiffres, pas au feeling."),
        (6, "Mets cette vidéo en favori, et regarde-la à la fin de chaque mois."),
    ],
    scenes=[
        "T1 : grand point d'interrogation sur « Décembre », confettis qui retombent.",
        "Trois sacs qui se vident : « Loyer », « Salaires », « Marché ».",
        "T3 : logo BonApp.",
        "T4 : graphique de barres jour / semaine / mois qui pousse, comparaison « vs novembre ».",
        "« 2027 » avec un graphique qui monte.",
        "T7 : « Garde la vidéo 🔖 » + WhatsApp.",
    ],
    cta="Enregistrer",
    legende="Le chiffre d'affaires de ton restaurant, jour par jour et mois par mois 📈",
    tags="#bamako #chiffredaffaires #restaurantmali #gestion #BonApp",
    note="Statistiques de la semaine et du mois : formule Starter d'après ta page de prix. BonApp montre les ventes, pas le bénéfice : ne dis pas « gagné ».")

# J28
add(n=28, date="Dim. 3 janv. (9 h)", pl="P", hook_type="Conseil",
    titre="Tu ouvres ton resto ? Évite cette erreur",
    aspect="Bien démarrer dès le premier client", plan="Gratuit",
    ecran="Tu ouvres ton resto en 2027 ? Évite cette erreur ⚠️",
    voix=[
        (1, "Tu ouvres ton restaurant cette année ? Ne fais pas l'erreur de tout noter dans un cahier."),
        (2, "Six mois après, tu ne sais plus ce qui marche, ni où part l'argent."),
        (3, "Commence directement avec BonApp."),
        (4, "Ton menu, tes commandes et ta caisse sont organisés dès le premier client."),
        (5, "Les bonnes habitudes, c'est maintenant. Pas dans six mois."),
        (6, "Envoie cette vidéo à un ami qui veut ouvrir un restaurant."),
    ],
    scenes=[
        "T1 : panneau « Ouverture bientôt », un cahier qui arrive avec un panneau ⚠️.",
        "Calendrier qui saute 6 mois, cahier qui déborde de ratures.",
        "T3 : logo BonApp.",
        "T4 : trois blocs (Menu, Commandes, Caisse) qui s'emboîtent comme des briques.",
        "Ruban d'inauguration coupé.",
        "T7 : « Envoie à un futur restaurateur 📲 » + WhatsApp.",
    ],
    cta="Partage",
    legende="Ouvrir un restaurant à Bamako en 2027 : pars sur de bonnes bases 🚀",
    tags="#bamako #ouvrirunrestaurant #entrepreneurmali #restaurantmali #BonApp")

# J29
add(n=29, date="Lun. 4 janv.", pl="P", hook_type="Question",
    titre="Il vient chaque vendredi depuis deux ans",
    aspect="Fichier clients et fidélité", plan="Pro",
    ecran="Il vient chaque vendredi. Tu connais son prénom ? 🤝",
    voix=[
        (1, "Il vient chaque vendredi depuis deux ans. Tu connais son prénom ? Son plat préféré ?"),
        (2, "Tes clients fidèles sont ton vrai trésor. Mais sans liste, tu ne peux ni les remercier, ni les faire revenir."),
        (3, "BonApp garde la liste de tes clients et de leurs commandes."),
        (4, "Tu sais qui revient, ce qu'il aime, et tu peux le récompenser."),
        (5, "Un client reconnu, c'est un client qui ramène ses amis."),
        (6, "Ton client le plus fidèle vient depuis combien de temps ? Dis-le en commentaire."),
    ],
    scenes=[
        "T1 : calendrier, tous les vendredis s'allument, une silhouette revient chaque fois.",
        "Coffre au trésor rempli de visages de clients, cadenas « pas de liste ».",
        "T3 : logo BonApp.",
        "T4 : fiche client « Client fidèle · 104 visites · Plat préféré : riz gras », bouton « Récompenser ».",
        "Le client revient avec trois amis.",
        "T7 : bulle « Depuis … ans » + WhatsApp.",
    ],
    cta="Commentaire (question)",
    legende="Fidéliser les clients de ton restaurant : connais-les, récompense-les 🤝",
    tags="#bamako #fidelite #clients #restaurantmali #BonApp",
    note="À VÉRIFIER : « gestion des clients » est dans le prototype et la fidélité est annoncée dans la formule Pro. Ne publie que ce qui marche vraiment. La fiche client est un exemple.")

# J30
add(n=30, date="Mar. 5 janv.", pl="R", hook_type="Vote",
    titre="Tu choisis la prochaine fonction",
    aspect="Paiement mobile (bientôt) : la feuille de route avec les restaurateurs", plan="À venir",
    ecran="Tu choisis la prochaine fonction de BonApp 🗳️",
    voix=[
        (1, "Aujourd'hui, c'est toi qui décides de la prochaine fonction de BonApp."),
        (2, "Le paiement mobile arrive bientôt. Mais par lequel on commence ?"),
        (3, "Orange Money ? Moov Money ? Ou Wave ?"),
        (4, "Vote en commentaire. Le plus demandé passe en premier."),
        (5, "BonApp se construit avec les restaurateurs."),
        (6, "Abonne-toi pour voir le résultat du vote."),
    ],
    scenes=[
        "T1 : urne de vote qui tombe au centre, confettis.",
        "Badge « Bientôt » sur une icône de paiement mobile.",
        "Trois grosses cartes de couleur (orange, bleu, bleu clair) avec les noms en texte, sans logos officiels.",
        "Compteur de votes qui s'anime à côté de chaque carte.",
        "Mains qui construisent ensemble (briques).",
        "T7 : « Vote 👇 · Résultat bientôt » + WhatsApp.",
    ],
    cta="Commentaire (vote)",
    legende="Orange Money, Moov Money ou Wave : lequel veux-tu en premier dans BonApp ? Vote 👇",
    tags="#bamako #orangemoney #mobilemoney #restaurantmali #BonApp",
    note="Ne donne pas de date de sortie. N'utilise pas les logos officiels des opérateurs sans autorisation : écris juste leurs noms.")

assert len(S) == 30 and [s["n"] for s in S] == list(range(1, 31))
