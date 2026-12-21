#!/usr/bin/env python3
# File: CO2/scripts/bench_headless/etats_orange_reglages.py
# Desc: Écrit les points 🎢 de chaque réglage (📐, 📡) : pour les époques que sa fin de chaîne traverse (sortie de
#       fin_chaine.py, après son époque de départ), l'état entier du point orange d'avant le clic d'arrivée, et ce clic.
#       CO2/static/etats_orange/equerre/NN.js et ceres/NN.js (NN : le numéro de l'époque dans index.js), index
#       CO2/static/etats_orange/reglages.js, qui porte aussi les ARRIVÉES de chaque fin (graine 🌡️🧮 et 🚩 au format de
#       config/etats_chaine.js : océan profond quand il est porté, calottes, intérieur) : le clic frise d'une de ces époques
#       part de l'état où arrive la chaîne du réglage (static/ui/etats_reglage.js). Le 🎢 d'une de ces époques part alors de l'orange du réglage en cours
#       (static/ui/orange_rejouer.js), pas de celle de la chaîne complète.
#       Usage (depuis CO2/scripts/bench_headless) : python3 -I etats_orange_reglages.py --pente f.json --ceres f.json
# Version 1.0.0 — fiche : API_BILAN/doc/WIP/r213_tropopause_zones.md § Étape 29
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import argparse, json, os, re
ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
ORANGE = os.path.join(RACINE, 'CO2', 'static', 'etats_orange')
ap = argparse.ArgumentParser(); ap.add_argument('--pente', required=True); ap.add_argument('--ceres', required=True)
A = ap.parse_args()
version = int(re.search(r'ETAT_VERSION = (\d+);', open(os.path.join(RACINE, 'CO2', 'static', 'ui', 'embarque.js'), encoding='utf-8').read()).group(1))
index = open(os.path.join(ORANGE, 'index.js'), encoding='utf-8').read()
numeros = json.loads(index[index.index('fichiers: ') + 10:index.index('}', index.index('fichiers: ')) + 1])
ENTETE = lambda f, d: ["// File: CO2/static/etats_orange/" + f, "// Desc: " + d,
                        "//       Engendré par CO2/scripts/bench_headless/etats_orange_reglages.py — ne pas éditer.",
                        "// Copyright 2026 DNAvatar.org - Arnaud Maignan"]
reglages = {}
arrivees = {}
for r, dossier, fin in (('📐', 'equerre', A.pente), ('📡', 'ceres', A.ceres)):
    R = json.load(open(fin, encoding='utf-8'))
    os.makedirs(os.path.join(ORANGE, dossier), exist_ok=True)
    reglages[r] = {}
    arrivees[r] = {E['ep']: {'🌡️🧮': E['T'], '🚩': {'🧮': {'🌡️🌊': E['ocean'] if E['oceanPorte'] else None}, '🌕': E['interieur'], '🗻': E['calottes']}}
                   for E in R['arrivees']}
    for E in R['departs']:
        if E['ep'] == R['depuis']: continue   # l'arrivée dans l'époque de départ part de la chaîne complète (index.js)
        f = dossier + '/' + numeros[E['ep']]
        reglages[r][E['ep']] = f
        G = {'v': version, 'ep': E['ep'], 'depuis': E['depuis'], 'cle': E['key'], 'T': E['T'],
             'arrivee': E['etat'], 'calculs': [{'type': 'histoire:calcul', 'depart': True, 'point': E['point']}]}
        open(os.path.join(ORANGE, f), 'w', encoding='utf-8').write('\n'.join(ENTETE(f, "Point orange " + r + " d'avant l'arrivée de la chaîne dans "
            + E['ep'] + " (clic " + E['key'] + " depuis " + E['depuis'] + ", arrivée à " + ('%.2f' % (E['T'] - 273.15)) + " °C).")
            + ["window.ETATS_ORANGE.etats['%s %s'] = %s;" % (r, E['ep'], json.dumps(G, ensure_ascii=False, separators=(',', ':')))]) + '\n')
    print(r, '🎢', ' '.join('%s %.2f' % (E['ep'], E['T'] - 273.15) for E in R['departs'] if E['ep'] != R['depuis']),
          '; graines', ' '.join('%s %.2f%s' % (E['ep'], E['T'] - 273.15, ' (océan %.2f)' % (E['ocean'] - 273.15) if E['oceanPorte'] else '') for E in R['arrivees']))
open(os.path.join(ORANGE, 'reglages.js'), 'w', encoding='utf-8').write('\n'.join(ENTETE('reglages.js',
    "Points 🎢 de chaque réglage (époque → fichier) et arrivées de sa fin de chaîne (graines du clic frise), du moteur ETAT_VERSION " + str(version) + ".")
    + ["window.ETATS_ORANGE.reglages = { v: %d, fichiers: %s, arrivees: %s };" % (version, json.dumps(reglages, ensure_ascii=False), json.dumps(arrivees, ensure_ascii=False))]) + '\n')
print('✅ CO2/static/etats_orange/reglages.js, ETAT_VERSION', version)
