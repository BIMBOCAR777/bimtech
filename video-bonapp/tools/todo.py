#!/usr/bin/env python3
"""Affiche « _A-COMPLETER » si la vidéo dépend d'une info encore vide dans config.json."""
import json, os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cfg = json.load(open(os.path.join(root, "config.json"), encoding="utf-8"))
s = json.load(open(sys.argv[1], encoding="utf-8"))
needs = s.get("needs", [])
missing = [k for k in needs if not cfg.get(k)]
print("_A-COMPLETER" if missing else "")
