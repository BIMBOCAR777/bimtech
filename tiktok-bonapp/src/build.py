# -*- coding: utf-8 -*-
"""Génère le document (Markdown + HTML), le JSON des voix off, et le corps d'e-mail."""
import json, os, re, sys, html
import markdown
sys.path.insert(0, os.path.dirname(__file__))
from data import S, PLAYLISTS, TEMPLATES

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)

SOURCES = [
    ("Hootsuite — How the TikTok algorithm works", "https://blog.hootsuite.com/tiktok-algorithm/"),
    ("Buffer — TikTok Algorithm Guide 2026", "https://buffer.com/library/tiktok-algorithm/"),
    ("Sendible — How does the TikTok algorithm work", "https://www.sendible.com/insights/how-does-tiktok-algorithm-work"),
    ("Influencer Marketing Hub — Viral TikTok hooks", "https://influencermarketinghub.com/viral-tiktok-hooks-examples/"),
    ("NestScale — Increase TikTok hook rate (2026)", "https://nestscale.com/blog/increase-tiktok-hook-rate.html"),
    ("TikTok for Business — Creative best practices", "https://ads.tiktok.com/help/article/creative-best-practices"),
    ("TikTok for Business — SMB Creative Playbook", "https://ads.tiktok.com/business/library/SMB_Creative_Playbook.pdf"),
    ("Socialinsider — How long should TikTok videos be", "https://www.socialinsider.io/blog/how-long-are-tiktok-videos/"),
    ("Fanpage Karma — Optimal TikTok video length", "https://www.fanpagekarma.com/insights/optimal-tiktok-video-length/"),
    ("Buffer — Longer TikToks get more views", "https://buffer.com/resources/longer-tiktoks-get-more-views-data/"),
    ("Metricool — TikTok SEO Guide 2026", "https://metricool.com/tiktok-seo/"),
    ("SocialPilot — TikTok SEO", "https://www.socialpilot.co/blog/tiktok-seo"),
    ("Buffer — Best time to post on TikTok in 2026 (7 M de publications)", "https://buffer.com/resources/best-time-to-post-on-tiktok"),
    ("Sprout Social — Best times to post on TikTok", "https://sproutsocial.com/insights/?p=172822"),
    ("Buffer — How often should you post on TikTok (11 M de publications)", "https://buffer.com/resources/how-often-should-you-post-on-tiktok/"),
    ("Metricool — Étude TikTok 2026 (−31 % de vues)", "https://metricool.com/press-release-tiktok-study-2026/"),
    ("TikTok Newsroom — Reply to comments with video", "https://newsroom.tiktok.com/en-gb/product-tutorial-reply-to-comments-with-video"),
    ("Sprout Social — TikTok for B2B", "https://sproutsocial.com/insights/tiktok-for-b2b/"),
    ("Socialinsider — TikTok for B2B", "https://www.socialinsider.io/blog/tiktok-for-b2b/"),
    ("ChowNow — TikTok marketing for restaurants", "https://get.chownow.com/blog/tiktok-marketing-for-restaurants/"),
    ("DataReportal — Digital 2026 : Mali", "https://datareportal.com/reports/digital-2026-mali"),
    ("Voice4Thought — Thriving on TikTok in Mali", "https://voice4thought.org/thriving-on-tiktok-in-mali-the-generation-of-influencers/"),
]

TTS_FIX = [("BonApp", "Bon app"), ("WhatsApp", "Ouatsape"), ("Moov", "Mouv"), ("Wave", "Ouève"), ("Play Store", "Plé Store")]


def dur(s):
    words = sum(len(t.split()) for _, t in s["voix"])
    return round(words / 2.7 + 2.5)


def tpl_md():
    return "\n".join(f"- **{c} · {n}** : {d}" for c, n, d in TEMPLATES)


def cal_md():
    rows = ["| Jour | Date | Vidéo | Aspect de BonApp | Playlist |", "|---|---|---|---|---|"]
    for s in S:
        rows.append(f"| J{s['n']} | {s['date']} | {s['titre']} | {s['aspect']} | {PLAYLISTS[s['pl']]} |")
    return "\n".join(rows)


def esc_cell(t):
    return t.replace("|", "\\|")


def script_md(s):
    lines = [f"### J{s['n']} · {s['date']} : {s['titre']}", ""]
    lines.append(f"**Playlist :** {PLAYLISTS[s['pl']]} · **Accroche :** {s['hook_type']} · **Aspect BonApp :** {s['aspect']} · "
                 f"**Formule :** {s['plan']} · **Durée :** ≈ {dur(s)} s · **Appel à l'action :** {s['cta']}")
    lines.append("")
    lines.append(f"**Texte à l'écran (0 à 2 s) :** {s['ecran']}")
    lines.append("")
    lines.append("| Scène | Voix off | Animation |")
    lines.append("|---|---|---|")
    for (sc, txt), anim in zip(s["voix"], s["scenes"]):
        lines.append(f"| {sc} | « {esc_cell(txt)} » | {esc_cell(anim)} |")
    lines.append("")
    lines.append(f"**Légende :** {s['legende']}  ")
    lines.append(f"**Hashtags :** {s['tags']}")
    if s.get("note"):
        lines.append("")
        lines.append(f"> ⚠️ {s['note']}")
    lines.append("")
    return "\n".join(lines)


def src_md():
    return "\n".join(f"- [{t}]({u})" for t, u in SOURCES)


md = open(os.path.join(HERE, "analyse.md")).read()
md = md.replace("{TEMPLATES}", tpl_md()).replace("{CALENDAR}", cal_md())
md = md.replace("{SCRIPTS}", "\n".join(script_md(s) for s in S)).replace("{SOURCES}", src_md())
assert "{" not in md.replace("{TEMPLATES}", ""), [m for m in re.findall(r"\{[A-Z]+\}", md)]
open(os.path.join(OUT, "30-videos-tiktok-bonapp.md"), "w").write(md)

# ---------- JSON des voix off (même format que video/script.json) ----------
vo = []
for s in S:
    items = []
    for i, (sc, txt) in enumerate(s["voix"], 1):
        tts = txt
        for a, b in TTS_FIX:
            tts = tts.replace(a, b)
        last_of_scene = i == len(s["voix"]) or s["voix"][i][0] != sc
        items.append({"id": f"l{i}", "scene": sc, "text": txt, "tts": tts, "pause": 0.35 if last_of_scene else 0.12})
    vo.append({"video": f"J{s['n']:02d}", "date": s["date"], "titre": s["titre"], "aspect": s["aspect"],
               "ecran_0_2s": s["ecran"], "animation": s["scenes"], "legende": s["legende"] + " " + s["tags"],
               "script": items})
json.dump(vo, open(os.path.join(OUT, "voix-off-30-videos.json"), "w"), ensure_ascii=False, indent=1)

# ---------- HTML (document complet, sert au PDF) ----------
CSS = """
body{font-family:Arial,Helvetica,sans-serif;color:#1f2937;line-height:1.5;max-width:860px;margin:0 auto;padding:24px;font-size:14px}
h1{color:#b42318;font-size:26px;margin:0 0 6px}
h2{color:#111827;font-size:20px;border-bottom:3px solid #f97316;padding-bottom:4px;margin-top:32px}
h3{color:#b42318;font-size:16px;margin:26px 0 6px}
table{border-collapse:collapse;width:100%;margin:8px 0 12px;font-size:13px}
th{background:#fff1e6;text-align:left}
th,td{border:1px solid #e5e7eb;padding:6px 8px;vertical-align:top}
blockquote{margin:10px 0;padding:8px 12px;background:#fff7ed;border-left:4px solid #f97316}
code{background:#f3f4f6;padding:1px 4px;border-radius:3px;font-size:12px}
a{color:#c2410c}
@media print{h3{page-break-after:avoid} table{page-break-inside:auto} tr{page-break-inside:avoid}}
"""
body = markdown.markdown(md, extensions=["tables"])
full = f"<!DOCTYPE html><html lang='fr'><head><meta charset='utf-8'><title>BonApp × TikTok : 30 scripts</title><style>{CSS}</style></head><body>{body}</body></html>"
open(os.path.join(OUT, "30-videos-tiktok-bonapp.html"), "w").write(full)

# ---------- Corps d'e-mail (styles en ligne, sans les tableaux de scènes pour rester léger) ----------
INLINE = {
    "h1": "color:#b42318;font-size:24px;margin:0 0 6px;font-family:Arial,sans-serif",
    "h2": "color:#111827;font-size:19px;border-bottom:3px solid #f97316;padding-bottom:4px;margin:28px 0 8px;font-family:Arial,sans-serif",
    "h3": "color:#b42318;font-size:15px;margin:20px 0 4px;font-family:Arial,sans-serif",
    "table": "border-collapse:collapse;width:100%;font-size:13px;margin:6px 0 10px",
    "th": "border:1px solid #ddd;padding:4px 6px;background:#fff1e6",
    "td": "border:1px solid #ddd;padding:4px 6px",
    "blockquote": "margin:8px 0;padding:6px 10px;background:#fff7ed;border-left:4px solid #f97316",
    "code": "background:#f3f4f6;padding:1px 4px;font-size:12px",
}


def inline(h):
    for tag, style in INLINE.items():
        h = re.sub(rf"<{tag}(\s[^>]*)?>", lambda m: f'<{tag} style="{style}"{m.group(1) or ""}>', h)
    h = h.replace('<td style="' + INLINE["td"] + '" align="left">', '<td style="' + INLINE["td"] + '">')
    return h


def script_email(s):
    voix = " ".join(f"{t}" for _, t in s["voix"])
    out = [f"### J{s['n']} · {s['date']} : {s['titre']}",
           f"**Aspect BonApp :** {s['aspect']} · **Formule :** {s['plan']} · **≈ {dur(s)} s** · **Appel à l'action :** {s['cta']}  ",
           f"**Écran 0 à 2 s :** {s['ecran']}  ",
           f"**Voix off :** « {voix} »  ",
           f"**Légende :** {s['legende']} {s['tags']}"]
    if s.get("note"):
        out.append(f"\n> ⚠️ {s['note']}")
    return "\n".join(out) + "\n"


email_md = md.split("## 4. Les 30 scripts")[0]
rest = md.split("## 5. Mesurer et ajuster")[1]
email_md += ("## 4. Les 30 scripts\n\nVersion courte ci-dessous (voix off complète, écran d'accroche, légende). "
             "**La version complète, avec l'animation scène par scène, est dans le PDF joint**, et la voix off au format du pipeline est dans le fichier JSON joint.\n\n")
email_md += "\n".join(script_email(s) for s in S)
email_md += "\n## 5. Mesurer et ajuster" + rest
intro = ("<p style='margin:6px 0'>Salut BIM,</p><p style='margin:6px 0'>Voici l'analyse de ce qui fait vraiment marcher une vidéo TikTok, appliquée à BonApp, "
         "et les 30 scripts de vidéos motion design du même genre que la vidéo de 40 s. Chaque vidéo traite un autre problème de restaurateur et montre un autre aspect de BonApp. "
         "En pièces jointes : le document complet en PDF, la même chose en Markdown, et les 30 voix off au format <code style='background:#f3f4f6;padding:1px 4px;font-size:12px'>script.json</code>.</p>")
email_html = ("<div style='max-width:760px;margin:0 auto;padding:12px;font-family:Arial,Helvetica,sans-serif;color:#1f2937;font-size:14px;line-height:1.5'>"
              + intro + inline(markdown.markdown(email_md, extensions=["tables"])) + "</div>")
open(os.path.join(OUT, "email.html"), "w").write(email_html)

# Texte brut (alternative)
plain = re.sub(r"<[^>]+>", "", markdown.markdown(email_md, extensions=["tables"]))
plain = "Salut BIM,\n\nVoici l'analyse TikTok appliquée à BonApp et les 30 scripts (version complète dans le PDF joint).\n\n" + html.unescape(plain)
open(os.path.join(OUT, "email.txt"), "w").write(re.sub(r"\n{3,}", "\n\n", plain))

for f in sorted(os.listdir(OUT)):
    print(f, os.path.getsize(os.path.join(OUT, f)))
