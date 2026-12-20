#!/usr/bin/env python3
# File: CO2/scripts/bench_headless/courbes_reglages.py
# Desc: Écrit CO2/static/histoire/courbes_reglages.js : pour chaque réglage (📐, 📡), la fin de l'orange (sortie de
#       fin_chaine.py : un point par clic depuis l'arrivée dans l'époque de départ) et les points magenta de ses époques
#       (sortie de frise_reglage.py, graines = arrivées de cette fin). Histoire les montre à la place de l'orange et de la
#       magenta d'origine selon le réglage en cours.
#       Usage (depuis CO2/scripts/bench_headless) :
#         python3 -I courbes_reglages.py --fin-pente f.json --frise-pente f.json --fin-ceres f.json --frise-ceres f.json
# Version 1.0.0 — un réglage sans fin calculée n'est pas écrit ; une fin sans frise garde la magenta d'origine.
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import argparse, json, os

ICI = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
for a in ('--fin-pente', '--frise-pente', '--fin-ceres', '--frise-ceres'):
    ap.add_argument(a)   # un réglage sans fin n'est pas écrit (Histoire garde l'orange d'origine) ; une fin sans frise garde la magenta
A = ap.parse_args()
lire = lambda f: json.load(open(f, encoding='utf-8'))
def reglage(fin, frise):
    F = lire(fin)
    return {'bary': F['bary'], 'depuis': F['depuis'], 'orange': F['points'], 'frise': lire(frise)['points'] if frise else []}
R = {r: reglage(f, m) for r, f, m in (('📐', A.fin_pente, A.frise_pente), ('📡', A.fin_ceres, A.frise_ceres)) if f}
open(os.path.join(ICI, '..', '..', 'static', 'histoire', 'courbes_reglages.js'), 'w', encoding='utf-8').write(
    '// File: CO2/static/histoire/courbes_reglages.js\n'
    '// Desc: ENGENDRÉ par CO2/scripts/bench_headless/courbes_reglages.py, ne pas éditer. Pour chaque réglage (📐, 📡) :\n'
    '//       la fin de l\'orange depuis l\'arrivée dans l\'époque « depuis » (un point par clic) et les points magenta de ses\n'
    '//       époques ; Histoire les montre à la place de ceux de courbe_modele.js et courbe_modele_frise.js (un réglage absent :\n'
    '//       ceux d\'origine).\n'
    '// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
    'window.HISTOIRE = window.HISTOIRE || {};\n'
    'window.HISTOIRE.courbesReglages = ' + json.dumps(R, ensure_ascii=False, indent=1) + ';\n')
for r, c in R.items():
    print(r, 'orange 2025', round(c['orange'][-1]['T'], 2), '; magenta', ' '.join('%s %.2f' % (p['ep'], p['T']) for p in c['frise']))
