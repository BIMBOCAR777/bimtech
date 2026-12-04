#!/usr/bin/env python3
"""Écrit PUBLICATION.md : le calendrier, la légende et le commentaire épinglé de chaque vidéo."""
import glob
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(ROOT, "config.json"), encoding="utf-8"))
PILLARS = {1: "Galères de resto", 2: "BonApp en 20 secondes", 3: "Conseils de pro", 4: "Côté clients", 5: "Vos questions & coulisses"}
num = cfg.get("whatsapp_display") or cfg.get("whatsapp") or "[ton numéro]"

out = ["# BonApp sur TikTok — les 30 vidéos prêtes à publier", "",
       "Chaque vidéo est dans `videos/`, sa couverture dans `covers/`. Ordre = ordre de publication.",
       "Les fichiers qui finissent par `_A-COMPLETER` attendent une info dans `config.json` : ne pas les publier tels quels.", "",
       "## Avant chaque publication", "",
       "- Légende : copier celle ci-dessous (mot-clé en premier, 3 à 5 hashtags).",
       "- Couverture : importer l'image de `covers/`, et ajouter la vidéo à la bonne playlist (= le pilier).",
       "- Voix de synthèse ou clonée (ElevenLabs) : activer l'option « contenu généré par IA » à la publication.",
       f"- Commentaire épinglé : « Écris TIKTOK sur WhatsApp : {num} ».",
       "- Le même jour : reprendre le fichier en Reel Facebook et en statut WhatsApp (fichier original, sans filigrane TikTok).",
       "- Dans l'heure : répondre aux commentaires. Le dimanche : répondre en vidéo au meilleur commentaire.", "",
       "## Calendrier", "",
       "| N° | Date | Heure | Pilier | Vidéo | Durée | Voix off | Fichier |",
       "|---|---|---|---|---|---|---|---|"]


def voice_of(t):
    """Quelle voix a servi pour la vidéo fabriquée (lu dans build/Vxx/timing.json)."""
    if not t:
        return "—"
    if t.get("engine") == "elevenlabs":
        return t.get("voice") or "ElevenLabs"
    if t.get("engine") == "kokoro":
        return "Kokoro (synthèse)"
    return "ancienne voix, à refaire"


details = []
for path in sorted(glob.glob(os.path.join(ROOT, "scripts", "V*.json"))):
    s = json.load(open(path, encoding="utf-8"))
    vid = sorted(glob.glob(os.path.join(ROOT, "videos", s["id"] + "_*.mp4")))
    fname = os.path.basename(vid[0]) if vid else "(pas encore fabriquée)"
    tpath = os.path.join(ROOT, "build", s["id"], "timing.json")
    t = json.load(open(tpath, encoding="utf-8")) if os.path.exists(tpath) else None
    dur = f"{t['total']:.0f} s" if t else f"~{s.get('target', '')} s"
    out.append(f"| {s['id']} | {s['date']} | {s['time']} | {PILLARS[s['pillar']]} | {s['title']} | {dur} | {voice_of(t)} | `{fname}` |")
    d = [f"### {s['id']} · {s['title']}", "",
         f"*{PILLARS[s['pillar']]} — {s['date']}, {s['time']} — signal visé : {s.get('signal', '')}*", "",
         f"**Légende :** {s['caption']}", "",
         f"**Action demandée :** {s['action']}", ""]
    if s.get("note"):
        d += [f"**À vérifier :** {s['note']}", ""]
    d += ["**Voix off :**", ""]
    for b in s["beats"]:
        if b.get("vo"):
            vo = b["vo"].replace("{price}", cfg.get("price_after_trial") or "[TARIF À COMPLÉTER]").replace("{test3g}", cfg.get("test_3g_seconds") or "[X]")
            d.append(f"> {vo}")
    d.append("")
    details += d
out += ["", "## Détail vidéo par vidéo", ""] + details
print("\n".join(out))
