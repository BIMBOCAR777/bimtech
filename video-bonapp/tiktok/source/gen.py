# -*- coding: utf-8 -*-
"""Génère le dossier TikTok BonApp : Markdown (source), HTML (PDF) et HTML e-mail."""
import datetime as dt, re, sys, os, html
import markdown
sys.path.insert(0, os.path.dirname(__file__))
from scripts_data import PILIERS, S, ORDRE

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)

JOURS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."]
MOIS = ["", "janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."]
def fdate(d): return f"{JOURS[d.weekday()]} {'1er' if d.day == 1 else d.day} {MOIS[d.month]}"

# ---------- Calendrier ----------
start = dt.date(2026, 12, 7)
plan = []  # (num, date, heure, cle)
num = 0
for w in range(6):
    lundi = start + dt.timedelta(weeks=w)
    jours = {0: "P1", 1: "P2", 2: "P4", 3: "P3", 4: "P5"}
    if w in (2, 3):  # semaines des fêtes : vendredi 25 déc. et 1er janv. -> contenu « Côté clients »
        jours = {0: "P1", 1: "P2", 2: "P5", 3: "P3", 4: "P4"}
    for j in range(5):
        p = jours[j]
        num += 1
        d = lundi + dt.timedelta(days=j)
        heure = "20h00" if p == "P4" else "15h30"
        plan.append((num, d, heure, ORDRE[p][w]))
assert len({c for *_, c in plan}) == 30

SRC = {
 "hootsuite": ("Hootsuite — TikTok algorithm", "https://blog.hootsuite.com/tiktok-algorithm/"),
 "sendible": ("Sendible — How does the TikTok algorithm work", "https://www.sendible.com/insights/how-does-tiktok-algorithm-work"),
 "buffer_algo": ("Buffer — TikTok Algorithm Guide 2026", "https://buffer.com/library/tiktok-algorithm/"),
 "sprout_algo": ("Sprout Social — TikTok algorithm", "https://sproutsocial.com/insights/tiktok-algorithm/"),
 "opus_hooks": ("OpusClip — The 5 TikTok hook types that go viral in 2026", "https://www.opus.pro/blog/tiktok-hooks-that-go-viral-2026"),
 "nestscale": ("NestScale — Increase TikTok hook rate", "https://nestscale.com/blog/increase-tiktok-hook-rate.html"),
 "metricool_seo": ("Metricool — TikTok SEO Guide 2026", "https://metricool.com/tiktok-seo/"),
 "sel_seo": ("Search Engine Land — Why TikTok deserves an SEO strategy", "https://searchengineland.com/why-tiktok-deserves-seo-strategy-481345"),
 "sprout_seo": ("Sprout Social — TikTok SEO", "https://sproutsocial.com/insights/?p=175466"),
 "virlo_len": ("Virlo — How long should a TikTok or Reel be?", "https://virlo.ai/data/how-long-should-a-tiktok-be"),
 "fanpage": ("Fanpage Karma — Optimal TikTok video length", "https://www.fanpagekarma.com/insights/optimal-tiktok-video-length/"),
 "buffer_freq": ("Buffer — How often should you post on TikTok (11M+ posts)", "https://buffer.com/resources/how-often-should-you-post-on-tiktok/"),
 "buffer_time": ("Buffer — Best time to post on TikTok (7M posts)", "https://buffer.com/resources/best-time-to-post-on-tiktok"),
 "sprout_time": ("Sprout Social — Best times to post on TikTok", "https://sproutsocial.com/insights/best-times-to-post-on-tiktok/"),
 "socialkit": ("Socialk.it — TikTok series content strategy", "https://socialk.it/en/blog/tiktok-series-content-strategy"),
 "sprout_b2b": ("Sprout Social — TikTok for B2B", "https://sproutsocial.com/insights/tiktok-for-b2b/"),
 "stackmatix": ("Stackmatix — TikTok advertising for SaaS companies 2026", "https://www.stackmatix.com/blog/tiktok-advertising-saas-companies-2026"),
 "socialinsider": ("Socialinsider — TikTok for B2B marketing", "https://www.socialinsider.io/blog/tiktok-for-b2b/"),
 "virlo_b2b": ("Virlo — B2B social media marketing", "https://virlo.ai/solutions/b2b-saas"),
 "chownow": ("ChowNow — TikTok marketing for restaurants", "https://get.chownow.com/blog/tiktok-marketing-for-restaurants/"),
 "datareportal": ("DataReportal — Digital 2026: Mali", "https://datareportal.com/reports/digital-2026-mali"),
 "annuaireci": ("Annuaire CI — TikTok, Instagram ou LinkedIn pour son entreprise en Afrique", "https://annuaireci.com/en/blog/tiktok-instagram-ou-linkedin-quel-reseau-social-choisir-pour-son-entreprise-en-afrique/"),
 "kolonell": ("Kolonell — TikTok marketing PME Afrique de l'Ouest 2026", "https://kolonell.com/fr/blog/tiktok-marketing-pme-afrique-ouest-strategie-2026"),
}
def L(k):
    t, u = SRC[k]
    return f"[{t.split(' — ')[0]}]({u})"

# ---------- Analyse ----------
md = []
A = md.append
A("# BonApp sur TikTok : ce qui rend une vidéo virale, et 30 scripts prêts à produire")
A("*Dossier préparé le 2 décembre 2026 pour le compte TikTok « BONAPP | App pour restaurants ». Format : motion design + voix off dynamique, comme la première vidéo.*")
A("")
A("Ce dossier reprend la grille de votre plan hebdo (30 vidéos, 5 thèmes) mais la recentre à 100 % sur BonApp. Le thème « Sites web » en sort (il concerne BIMDIGITAL). « Je code en public » et « Face caméra » se retrouvent dans le pilier 5 (« Coulisses », « Pourquoi on a créé BonApp »). La vidéo motion design déjà réalisée (40 s) sert de vidéo de présentation : à publier tout de suite et à épingler.")
A("")
A("## En bref : les 8 règles qui comptent vraiment")
A("""1. **Le temps de visionnage décide de tout.** Les sources s'accordent : temps de visionnage, vidéos vues en entier et revisionnages pèsent le plus. Viennent ensuite les partages et les enregistrements, puis les commentaires, et les likes en dernier. TikTok dit aussi que le nombre d'abonnés n'est pas un critère direct : un compte qui démarre peut percer.
2. **Tout se joue dans les 2 premières secondes.** On montre le résultat (le « ding » en cuisine, le chiffre, le problème) avant d'expliquer, avec du texte à l'écran et du mouvement dès la première image.
3. **Une vidéo = une idée = 15 à 25 secondes.** Les vidéos courtes sont plus souvent vues en entier. On garde 25 à 30 s pour les conseils et l'histoire de BonApp.
4. **Écrire pour le son coupé.** Une bonne part des vidéos démarre sans le son : gros sous-titres, et l'idée doit se comprendre sans l'audio.
5. **TikTok est aussi un moteur de recherche.** On dit le mot-clé (« restaurant Bamako », « commande QR code »…), on l'écrit à l'écran dans les 3 premières secondes et on le met au début de la légende. 3 à 5 hashtags.
6. **Viser le partage, pas le like.** Chaque vidéo a son déclencheur de partage : « envoie ça à ton resto préféré », « tague ton collègue », « partage à ton équipe ».
7. **La régularité bat le coup de chance.** 2 à 5 publications par semaine font monter les vues par vidéo ; publier plus augmente surtout les chances d'un gros succès. Plan proposé : 5 vidéos par semaine pendant 6 semaines.
8. **Le tunnel, c'est WhatsApp.** En Afrique de l'Ouest, le parcours qui marche pour les petites entreprises, c'est : vidéo TikTok → WhatsApp dans la bio → conversation → vente. Les vidéos de vente finissent toutes sur « Écris TIKTOK sur WhatsApp » (le mot TIKTOK permet de compter les contacts venus de TikTok).""")
A("")
A("## 1. Ce que dit la recherche (et ce qu'elle ne dit pas)")
A("> **Sur les sources :** TikTok ne publie pas le poids exact de ses critères. La plupart des chiffres ci-dessous viennent d'éditeurs d'outils pour réseaux sociaux (Buffer, Hootsuite, Sprout Social, OpusClip…) qui analysent des millions de vidéos. Ce sont de bonnes tendances, pas des lois. Je n'ai trouvé **aucune donnée fiable sur TikTok au Mali** : ce sont vos propres statistiques qui trancheront après 2 semaines.")
A("")
A("### L'algorithme")
A(f"""- Signaux les plus forts : temps de visionnage, vidéos vues en entier, revisionnages et partages. Ensuite : commentaires, abonnements depuis la vidéo, enregistrements. Les likes sont un signal moyen ({L('hootsuite')}). Sendible met les partages en tête des interactions, devant les enregistrements, les commentaires et les likes ({L('sendible')}). Pour Buffer, ce qui montre un vrai intérêt (revisionner, enregistrer, partager) reste le moyen le plus régulier de gagner de la portée ({L('buffer_algo')}).
- TikTok indique que le nombre d'abonnés et les succès passés ne sont pas des critères directs de recommandation ({L('sprout_algo')}). Le compte BonApp peut donc toucher du monde dès la première semaine si ses vidéos retiennent l'attention.
- La langue, la localisation et le type de téléphone jouent un rôle plus faible ({L('buffer_algo')}). Parler de Bamako, en français puis en bambara, reste utile pour atteindre le bon public.""")
A("")
A("### L'accroche")
A(f"""- Sur 34 635 vidéos analysées par OpusClip, les accroches qui marchent le mieux montrent le produit ou le résultat dans les 2 premières secondes : environ 2 fois plus de vues que le type d'accroche le moins performant ({L('opus_hooks')}).
- Selon NestScale, un texte clair à l'écran et du mouvement dans les 2 premières secondes donnent jusqu'à 50 % de rétention en plus à 3 secondes, par rapport à un début statique ({L('nestscale')}). C'est un chiffre d'éditeur : à prendre comme une tendance.
- Une partie importante des vidéos démarre son coupé. Les estimations vont d'environ 40 % à 68 % selon les sources, sans étude vérifiable. Les sous-titres sont donc obligatoires.""")
A("")
A("### La recherche dans TikTok (SEO)")
A(f"""- TikTok lit le texte à l'écran, transcrit ce qui est dit et analyse la légende. Les guides conseillent de placer le mot-clé dans les 3 premières secondes, de le prononcer, de l'écrire au début de la légende et d'ajouter 3 à 5 hashtags pertinents, sans bourrage ({L('metricool_seo')}, {L('sel_seo')}, {L('sprout_seo')}).
- D'après des guides SEO de 2026, TikTok montre désormais aux créateurs les mots-clés de recherche associés à chaque vidéo, avec la possibilité d'en retirer ou d'en proposer : à vérifier dans TikTok Studio après chaque publication.""")
A("")
A("### La durée")
A(f"""- Il n'y a pas de durée magique. Une étude Virlo (oct.–nov. 2026, environ 70 800 vidéos) trouve que les TikTok de moins de 15 s font 1,40 fois les vues de vidéos comparables, contre 0,82 fois pour 30 à 60 s ({L('virlo_len')}). D'autres analyses montrent que les vidéos de 2 à 3 minutes font plus de vues brutes, et que l'engagement est le meilleur autour de 30 s. Fanpage Karma observe une baisse de portée au-delà de 90 s ({L('fanpage')}).
- Pour BonApp : 15 s pour l'humour et les démos, 20 à 25 s pour les conseils, 30 s au maximum pour l'histoire.""")
A("")
A("### La fréquence et les horaires")
A(f"""- Buffer (11,4 millions de publications) : passer de 1 à 2–5 publications par semaine donne 17 % de vues en plus par publication, et 34 % à partir de 11 par semaine. La médiane bouge peu : la régularité augmente surtout les chances de faire un gros succès ({L('buffer_freq')}).
- Sur les horaires, Buffer et Sprout Social se contredisent : Buffer place le samedi en tête, Sprout conseille de l'éviter ({L('buffer_time')}, {L('sprout_time')}). Il faut donc tester, puis lire l'onglet « Abonnés » de TikTok Studio.""")
A("")
A("### Séries et réponses aux commentaires")
A(f"""- Une série (« Galères de resto », « 1 conseil resto »…) donne une raison de s'abonner, à condition que chaque épisode se comprenne seul pour les nouveaux venus. On regroupe les épisodes en playlists ({L('socialkit')}). Les chiffres du type « rétention ×3 » qui circulent ne sont pas sourcés : on mesurera nous-mêmes.""")
A("")
A("### TikTok pour une entreprise qui vend aux professionnels")
A(f"""- TikTok sert surtout à se faire connaître pendant un cycle de vente long. Ce qui marche : démos du produit, contenus utiles qui règlent un problème vite, vraies personnes dans de vrais lieux. On mesure l'effet par les recherches du nom de la marque et les prospects, pas seulement par les ventes directes ({L('sprout_b2b')}, {L('stackmatix')}, {L('socialinsider')}).
- Fin 2026, parmi les vidéos business et tech, ce sont les tutoriels et les listes (« 3 astuces pour… ») qui percent le plus souvent ({L('virlo_b2b')}).
- Pour les restaurants, les hashtags de ville et de quartier aident les gens du coin à trouver les vidéos ({L('chownow')}).""")
A("")
A("### Le contexte malien")
A(f"""- DataReportal compte 2,40 millions d'identités sur les réseaux sociaux au Mali en octobre 2025, soit environ 9,5 % de la population, en hausse de 17 % sur un an, dont 75 % d'hommes ({L('datareportal')}). Ce sont des comptes, pas des personnes uniques. Je n'ai pas trouvé de chiffre fiable pour TikTok seul au Mali.
- En Afrique francophone, Facebook reste la plateforme qui a le plus d'utilisateurs ({L('annuaireci')}), et le parcours de vente le plus courant des petites entreprises passe par WhatsApp ({L('kolonell')}).
- **Conséquence :** le public est petit et local. Chaque vidéo doit parler aux restaurateurs de Bamako et être reprise en Reel Facebook et en statut WhatsApp. TikTok sert à se faire connaître, WhatsApp sert à vendre.""")
A("")
A("## 2. Ce que ça veut dire pour BonApp")
A("### Deux publics, un seul compte")
A("""- **Les restaurateurs** (ceux qui paient) : peu nombreux et très occupés. Ils réagissent à leurs galères et à l'argent perdu.
- **Leurs clients** (ceux qui partagent) : beaucoup plus nombreux. Ils aiment l'humour et le vécu au resto. Quand un client envoie à son resto préféré « regarde, tu devrais avoir ça », c'est un partage, le signal fort pour TikTok, et il arrive directement chez un prospect. Pour un produit vendu aux pros comme BonApp, c'est le levier viral le plus puissant : le pilier « Côté clients » existe pour ça.""")
A("")
A("### Les horaires : vos clients travaillent pendant les heures de pointe de TikTok")
A("""Le plan initial prévoit 12h–14h et 19h–22h. Ce sont les heures de service : les restaurateurs sont en salle ou en cuisine, pas sur TikTok. Proposition :
- Vidéos pour les restaurateurs (piliers 1, 2, 3 et 5) : **15h30**, le creux entre deux services.
- Vidéos « Côté clients » (pilier 4) : **20h00**, quand le public mange, regarde son téléphone et partage.
- Après 2 semaines, tester **22h45** (après la fermeture) et garder ce que montre TikTok Studio. Le Mali étant à l'heure GMT, il n'y a aucun décalage à calculer dans les outils de programmation.""")
A("")
A("### La langue")
A("Les 30 scripts sont en français pour démarrer. Prévoir ensuite des **versions en bambara** des 5 vidéos qui marchent le mieux, enregistrées avec une vraie voix (la voix de synthèse utilisée pour la première vidéo ne parle pas bambara). La même vidéo avec une accroche dans une autre langue, c'est une deuxième chance auprès de l'algorithme.")
A("")
A("### Compte Entreprise : 2 règles à connaître")
A("""- Les comptes Entreprise ne peuvent utiliser que la bibliothèque de musiques commerciales de TikTok. Nos vidéos ont leur propre musique : aucun problème. Pour suivre une tendance, on reprend le format, pas le son.
- TikTok demande d'indiquer les contenus réalistes générés par IA. Avec une voix de synthèse, activez l'option « contenu généré par IA » à la publication. Le mieux reste d'enregistrer une vraie voix (la vôtre ou une voix malienne) : c'est plus crédible, et indispensable pour le bambara.""")
A("")
A("## 3. Les 5 piliers (6 vidéos chacun)")
A("| Pilier (= playlist) | Rôle | Signal visé |")
A("|---|---|---|")
for k, (nom, role, sig) in PILIERS.items():
    A(f"| **{k[1]}. {nom}** | {role} | {sig} |")
A("")
A("## 4. La recette d'une vidéo BonApp")
A("| Moment | Rôle | Exemple (V01) |")
A("|---|---|---|")
A("| 0–2 s | **Accroche** : le problème ou le résultat, en texte + mouvement + voix | « Table 4 attend depuis 35 minutes. » |")
A("| 2–6 s | **Tension** : on aggrave, on chiffre | « Sa commande ? Perdue entre la salle et la cuisine. » |")
A("| 6–15 s | **Démonstration** : BonApp règle le problème, en images | QR code → écran cuisine → « DING » |")
A("| Fin | **Chute + une seule action** | « Écris TIKTOK sur WhatsApp. » |")
A("| Dernière image | **Boucle** : raccorder avec la première image | Pousse au revisionnage |")
A("")
A("**Check-list avant chaque publication**")
A("""- La première image se comprend sans le son, avec du texte et du mouvement.
- Le mot-clé est dit **et** écrit dans les 3 premières secondes.
- Sous-titres gros, dans la zone centrale : pas tout en bas (légende) ni à droite (boutons).
- Une seule idée, une seule action demandée.
- Rien n'est promis que BonApp ne fait pas encore (voir la partie 8).
- Légende : mot-clé en premier, une question, 3 à 5 hashtags.
- Couverture avec un titre de 3–4 mots, même style pour toute la série, et ajout à la bonne playlist.
- Commentaire épinglé : « Écris TIKTOK sur WhatsApp : [numéro] ».
- Reprise le jour même en Reel Facebook et en statut WhatsApp, avec le fichier original (sans filigrane TikTok).
- Après publication : répondre aux commentaires dans l'heure, et répondre **en vidéo** au meilleur commentaire de la semaine.""")
A("")
A("## 5. Calendrier : 6 semaines, 5 vidéos par semaine")
A("Lundi à vendredi. Le samedi : repartager la meilleure vidéo de la semaine (statuts WhatsApp, groupes de restaurateurs, Facebook). Le dimanche : vidéos de réponse aux commentaires et préparation de la semaine. Les vendredis 25 décembre et 1er janvier accueillent du contenu « Côté clients », plus adapté aux jours de fête.")
A("")
A("| N° | Date | Heure | Pilier | Vidéo | Durée |")
A("|---|---|---|---|---|---|")
for n, d, h, k in plan:
    s = S[k]
    A(f"| V{n:02d} | {fdate(d)} | {h} | {PILIERS[s['pilier']][0]} | {s['titre']} | {s['duree']} |")
A("")
A("## 6. Mesurer et améliorer (chaque vendredi, 20 minutes)")
A("| Indicateur (TikTok Studio) | Ce qu'il dit | Si c'est faible… |")
A("|---|---|---|")
A("| Courbe de rétention, surtout les 3 premières secondes | L'accroche retient-elle ? | Refaire la même vidéo avec 2 autres accroches |")
A("| % de vidéos vues en entier | Le rythme tient-il ? | Couper la phrase où la courbe chute, raccourcir |")
A("| Partages | La vidéo donne-t-elle envie de l'envoyer ? | Rendre le « envoie ça à… » plus direct |")
A("| Enregistrements | Est-ce utile ? | Plus de chiffres, de check-lists, de méthodes |")
A("| Commentaires | Le public réagit-il ? | Finir par une question simple, à choix |")
A("| Visites du profil, abonnés | Le compte donne-t-il envie ? | Améliorer la bio et les 3 vidéos épinglées |")
A("| Messages WhatsApp « TIKTOK » | Combien de vrais prospects ? | Plus de vidéos « Prix » et « 3 étapes » |")
A("")
A("**Règle de décision :** une vidéo est « gagnante » si elle fait au moins 2 fois la médiane des vues du compte, ou 2 fois sa médiane de partages. Chaque gagnante est déclinée : nouvelle accroche, version bambara, « partie 2 ». Fixez votre objectif chiffré après 2 semaines, à partir de vos propres chiffres de départ. L'indicateur qui compte au final, ce ne sont pas les vues, mais le nombre de conversations WhatsApp « TIKTOK » et de restaurants en essai.")
A("")
A("## 7. Produire 30 vidéos sans y passer ses nuits")
A("""- **Réutiliser le pipeline de la première vidéo** (`video-bonapp/build.sh`) : pour chaque vidéo, on change la voix off (`script.json`) et l'enchaînement des scènes.
- **Une bibliothèque de 10 scènes réutilisables** suffit pour 28 des 30 scripts : gros titre choc · chrono ou horloge · compteur de chiffres · téléphone (QR → menu → panier) · écran cuisine « DING » · tableau de bord · écran coupé avant/après · liste 1-2-3 · bulle de commentaire · fin WhatsApp.
- **Travailler par lots :** écrire et enregistrer les 5 voix off de la semaine le même jour, monter, puis programmer les publications.
- **Pour la voix de synthèse :** écrire « Bon app » et « Ouatsape » dans le texte envoyé à la synthèse vocale (sinon la prononciation est fausse) et garder des phrases courtes.
- **2 vidéos demandent du réel :** « Ça marche avec la 3G ? » (vraie capture d'écran filmée et chronométrée) et, idéalement, « Pourquoi on a créé BonApp » (voix du fondateur).""")
A("")
A("## 8. À vérifier avant de publier")
A("""Les scripts ne promettent que ce que BonApp fait d'après ce que je connais du produit. Quelques points restent à confirmer :
- **Mode hors ligne :** il n'est que partiellement en place. Aucun script ne promet que BonApp marche sans internet ; « Délestage » parle de coupure de courant (le téléphone garde sa batterie et sa data).
- **Tarif après l'essai :** à compléter dans « C'est combien, BonApp ? ». Ne pas publier cette vidéo sans le vrai prix.
- **Fonctions à confirmer :** champ « remarque » dans la commande client (« Sans piment »), option « indisponible » sur un plat (« Menu en 10 secondes »), prise de commande par le serveur (« Clients sans smartphone »), photos dans le menu, indicateurs du tableau de bord (plats les plus vendus, panier moyen).
- **Chiffres :** tous les montants (2 500 F, 187 500 F, 12 500 F…) sont des exemples. Les calculs sont présentés comme tels (« si tu perds deux commandes par jour… »).
- **Restaurants pilotes :** si des restaurants ont participé, les citer (avec leur accord) dans « Pourquoi on a créé BonApp ». C'est la preuve la plus forte.""")
A("")
A("## 9. Les 30 scripts")
A("Chaque tableau donne la voix off complète (colonne du milieu) et ce qu'on voit à l'écran. Le numéro correspond à l'ordre de publication.")
A("")
for n, d, h, k in plan:
    s = S[k]
    pn = PILIERS[s["pilier"]][0]
    A(f"### V{n:02d} · {s['titre']}")
    A(f"*Pilier {s['pilier'][1]} · {pn} — {s['duree']} — Signal visé : {s['signal']} — {fdate(d)}, {h}*")
    A("")
    A(f"**Accroche visuelle (0–2 s) :** {s['accroche']}")
    A("")
    A("| Temps | Voix off | À l'écran (motion design) |")
    A("|---|---|---|")
    for t, vo, ecran in s["seq"]:
        vq = vo.replace("« ", "“").replace(" »", "”")
        A(f"| {t.replace(' s', chr(160) + 's')} | « {vq} » | {ecran} |")
    A("")
    A(f"**Action demandée :** {s['cta']}  ")
    A(f"**Légende :** {s['legende']} {' '.join(s['hashtags'])}  ")
    A(f"**Production :** {s['prod']}")
    A("")
A("## 10. Sources")
for k, (t, u) in SRC.items():
    A(f"- [{t}]({u})")
A("")

MD = "\n".join(md)
open(os.path.join(OUT, "BonApp_TikTok_30_videos.md"), "w").write(MD)

# ---------- HTML ----------
body = markdown.markdown(MD, extensions=["tables", "sane_lists"])

FONTS = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../video/node_modules/@fontsource"))  # installé par build.sh
CSS = """
@page { size: A4; margin: 16mm 14mm 16mm 14mm; }
:root{--orange:#FF5A1F;--brown:#1C0F08;--cream:#FFF4E6;--green:#1FBF5B}
body{font-family:Inter,system-ui,sans-serif;color:#2b1810;font-size:10.5pt;line-height:1.5;margin:0}
h1,h2,h3{font-family:'Bricolage Grotesque',Inter,sans-serif;color:var(--brown);line-height:1.15}
h1{font-size:24pt;margin:0 0 8px;background:var(--brown);color:var(--cream);padding:22px 24px;border-radius:14px;border-bottom:8px solid var(--orange)}
h2{font-size:16pt;margin:26px 0 10px;padding-bottom:6px;border-bottom:3px solid var(--orange)}
h3{font-size:12.5pt;margin:20px 0 6px}
h2+h3{margin-top:8px}
table{border-collapse:collapse;width:100%;margin:8px 0 12px;font-size:9.5pt;page-break-inside:auto}
tr{page-break-inside:avoid}
th{background:var(--brown);color:var(--cream);text-align:left;padding:6px 8px;font-weight:600}
td{border-bottom:1px solid #ead9c6;padding:6px 8px;vertical-align:top}
tr:nth-child(even) td{background:#fff8f0}
td:first-child{white-space:nowrap;font-weight:600;color:var(--orange)}
blockquote{margin:10px 0;padding:10px 14px;background:#fff4e6;border-left:5px solid var(--orange);border-radius:6px}
blockquote p{margin:0}
a{color:#c2410c}
code{background:#f5ebe0;padding:1px 4px;border-radius:4px;font-size:9pt}
em{color:#7a5a45}
li{margin:3px 0}
.script{page-break-inside:avoid}
"""
fontcss = "".join(f'<link rel="stylesheet" href="file://{FONTS}/{f}">' for f in [
    "inter/400.css", "inter/600.css", "inter/700.css", "bricolage-grotesque/700.css", "bricolage-grotesque/800.css"])
# regrouper chaque script dans un bloc insécable
body_pdf = re.sub(r'(<h3>V\d\d ·.*?)(?=<h3>V\d\d ·|<h2>)', r'<div class="script">\1</div>', body, flags=re.S)
doc = f"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>BonApp TikTok — 30 vidéos</title>{fontcss}<style>{CSS}</style></head><body>{body_pdf}</body></html>"""
open(os.path.join(OUT, "doc.html"), "w").write(doc)

# ---------- HTML e-mail (styles en ligne) ----------
E = body
rep = {
    "<h1>": '<h1 style="font-family:Arial,sans-serif;font-size:24px;line-height:1.2;color:#FFF4E6;background:#1C0F08;padding:18px 20px;border-radius:10px;border-bottom:6px solid #FF5A1F;margin:0 0 10px">',
    "<h2>": '<h2 style="font-family:Arial,sans-serif;font-size:19px;color:#1C0F08;border-bottom:3px solid #FF5A1F;padding-bottom:4px;margin:28px 0 10px">',
    "<h3>": '<h3 style="font-family:Arial,sans-serif;font-size:16px;color:#1C0F08;margin:22px 0 6px">',
    "<table>": '<table border="1" cellpadding="6" style="border-collapse:collapse;border:1px solid #ead9c6;width:100%;font-size:13px;margin:6px 0 12px">',
    "<thead>\n<tr>": '<thead>\n<tr style="background:#1C0F08;color:#FFF4E6">',
    "<th>": '<th align="left">',
    "<td>": '<td valign="top">',
    "<blockquote>": '<blockquote style="margin:10px 0;padding:8px 12px;background:#FFF4E6;border-left:4px solid #FF5A1F">',
    "<a ": '<a style="color:#c2410c" ',
    "<code>": '<code style="background:#f5ebe0;padding:1px 3px">',
}
for a, b in rep.items():
    E = E.replace(a, b)
intro = ('<p style="font-size:15px">Bonjour,</p>'
         '<p style="font-size:15px">Voici l\'analyse de ce qui fait marcher une vidéo sur TikTok, appliquée à BonApp, et les <b>30 scripts</b> prêts à produire '
         '(voix off complète + déroulé motion design + légende + hashtags), avec un calendrier de publication de 6 semaines à partir du lundi 7 décembre. '
         'Le même dossier est joint en PDF pour l\'imprimer ou le partager.</p>')
mail = f'<div style="font-family:Arial,Helvetica,sans-serif;color:#2b1810;font-size:14px;line-height:1.5;max-width:760px">{intro}{E}</div>'
open(os.path.join(OUT, "email.html"), "w").write(mail)

# ---------- Texte brut ----------
def md2txt(m):
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", m)
    t = t.replace("**", "").replace("`", "")
    t = re.sub(r"^#+ ", "", t, flags=re.M)
    t = re.sub(r"^\|[-| ]+\|$\n", "", t, flags=re.M)
    t = re.sub(r"^\*(.+)\*$", r"\1", t, flags=re.M)
    t = re.sub(r"^> ", "", t, flags=re.M)
    t = re.sub(r"  $", "", t, flags=re.M)
    return t
txt = "Bonjour,\n\nVoici l'analyse TikTok appliquée à BonApp et les 30 scripts (le même dossier est joint en PDF).\n\n" + md2txt(MD)
open(os.path.join(OUT, "email.txt"), "w").write(txt)

for f in ["BonApp_TikTok_30_videos.md", "doc.html", "email.html", "email.txt"]:
    print(f, os.path.getsize(os.path.join(OUT, f)))
