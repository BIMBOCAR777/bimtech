import re, markdown, html, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import S
md = open('out/30-videos-tiktok-bonapp.md').read()
def sec(start, end):
    a = md.index(start); b = md.index(end, a + 1); return md[a:b]
bref = sec("## En bref", "## 1.")
recette = sec("**Ce qui change par rapport à la première vidéo :**", "### Les 7 gabarits")
verif = sec("## 6. À vérifier", "## 7.")
outils = sec("## 7. Les outils", "**Pour fabriquer les vidéos")
cal = ["| Jour | Date | Vidéo · aspect de BonApp |", "|---|---|---|"]
for s in S:
    cal.append(f"| J{s['n']} | {s['date']} | **{s['titre']}** · {s['aspect']} |")
body_md = (bref +
 "\n## Les 30 vidéos (une par jour)\n\nChaque vidéo : un problème de restaurateur → un aspect de BonApp, 22 à 36 s, même style que la vidéo de 40 s. "
 "Heure de publication : **15 h 30** en semaine, **9 h** le dimanche (teste **22 h 30** en 2e semaine).\n\n" + "\n".join(cal) +
 "\n\n## Ce qui change par rapport à la première vidéo\n\n" + recette.replace("**Ce qui change par rapport à la première vidéo :**", "") +
 verif.replace("## 6. ", "## ") + outils.replace("## 7. ", "## ") +
 "\n## Dans les pièces jointes\n\n- **30-videos-tiktok-bonapp.pdf** : tout le document (28 pages) : l'analyse complète avec les sources, la recette, les 7 gabarits de scènes, les 30 scripts scène par scène (voix off + animation + légende + hashtags), le suivi des résultats, et le message à copier dans Claude Code pour fabriquer les vidéos par lots de 5.\n"
 "- **30-videos-tiktok-bonapp.md** : le même document en texte.\n- **voix-off-30-videos.json** : les 30 voix off au format `script.json` du pipeline vidéo.\n\n"
 "Tout est aussi sur GitHub, branche `claude/gracious-cori-l8x7d9`, dossier `tiktok-bonapp/`.\n")
INLINE = {
 "h2": "color:#111827;font-size:18px;border-bottom:3px solid #f97316;padding-bottom:4px;margin:24px 0 8px",
 "table": "border-collapse:collapse;width:100%;font-size:13px;margin:6px 0 10px",
 "th": "border:1px solid #ddd;padding:4px 6px;background:#fff1e6;text-align:left",
 "td": "border:1px solid #ddd;padding:4px 6px;vertical-align:top",
 "code": "background:#f3f4f6;padding:1px 4px;font-size:12px",
}
h = markdown.markdown(body_md, extensions=["tables"])
for tag, style in INLINE.items():
    h = re.sub(rf"<{tag}(\s[^>]*)?>", lambda m: f'<{tag} style="{style}">', h)
intro = ("<p>Salut BIM,</p><p>Voici l'analyse de ce qui fait vraiment marcher une vidéo TikTok, appliquée à BonApp, et les <b>30 scripts de vidéos motion design</b> "
 "du même genre que la vidéo de 40 s : chaque vidéo traite un autre problème de restaurateur et montre un autre aspect de BonApp. "
 "Le résumé est ci-dessous ; <b>les 30 scripts complets sont dans le PDF joint</b>.</p>")
out = ("<div style=\"max-width:720px;margin:0 auto;padding:12px;font-family:Arial,Helvetica,sans-serif;color:#1f2937;font-size:14px;line-height:1.5\">"
 "<h1 style=\"color:#b42318;font-size:22px;margin:0 0 8px\">BonApp × TikTok : analyse virale + 30 scripts</h1>" + intro + h + "</div>")
out = re.sub(r">\s*\n\s*<", "><", out)
open('out/email_short.html', 'w').write(out)
plain = html.unescape(re.sub(r"<[^>]+>", " ", markdown.markdown(body_md, extensions=["tables"])))
plain = "Salut BIM,\n\nVoici l'analyse TikTok appliquée à BonApp et les 30 scripts de vidéos motion design. Les 30 scripts complets sont dans le PDF joint.\n\n" + re.sub(r"[ \t]+\n", "\n", re.sub(r"\n{3,}", "\n\n", plain))
open('out/email_short.txt', 'w').write(plain)
print(len(out), len(plain))
