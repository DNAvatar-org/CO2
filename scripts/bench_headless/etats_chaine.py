#!/usr/bin/env python3
# File: CO2/scripts/bench_headless/etats_chaine.py
# Desc: Écrit API_BILAN/config/etats_chaine.js : l'ÉTAT INITIAL de chaque époque (graine EPOCH.🌡️🧮 et EPOCH.🚩), celui où la
#       chaîne de clics ⚫ → 2025 y arrive (sonde etats_chaine.js, ~35 min sur le M4) — pour qu'un clic sur la frise d'une époque
#       donne le point de la chaîne, et que les clics suivants la continuent. À relancer après tout changement du moteur, des
#       configs ou des jauges, AVANT de régénérer la courbe par époque (courbe_modele.py frise). La chaîne lit dans le
#       fichier qu'elle va remplacer l'entrée de ⚫ (aucun état) et la graine de chaque époque traversée, sans que leurs valeurs
#       entrent dans un calcul animé : un fichier périmé ne la fausse pas ; une époque nouvelle y demande une entrée provisoire,
#       { '🌡️🧮': une température [K], '🚩': { '🧮': { '🌡️🌊': null } } } (🚩.🧮.🌡️🌊 est lu par oceanProfondActif).
#       Usage (depuis CO2/scripts/bench_headless) : python3 -I etats_chaine.py [--hote m4]
#               python3 -I etats_chaine.py --depuis <sortie.json d'un relevé déjà joué>   (réécrit le fichier sans rejouer)
#       Le relevé brut est gardé dans _sondes/etats_chaine.json (bilan_radiatif/_sondes).
#       Écrit aussi CO2/static/etats_orange/ : pour chaque époque (sauf ⚫), l'état entier du point orange d'avant son clic
#       d'arrivée et ce clic (NN.js, chargé au clic), et leur index (index.js, ETAT_VERSION) — le 🎢 de la frise les rejoue
#       (static/ui/orange_rejouer.js).
# Version 1.2.0 — états des points orange d'avant chaque arrivée (CO2/static/etats_orange/)
# Version 1.1.0 — 🚩.🌕 : l'intérieur où la chaîne arrive (le clic frise n'intègre plus l'océan de magma de 🔥)
# Date: [December 16, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import argparse, json, os, re, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
SORTIE = os.path.join(RACINE, 'API_BILAN', 'config', 'etats_chaine.js')
BRUT = os.path.join(RACINE, '_sondes', 'etats_chaine.json')
ap = argparse.ArgumentParser(); ap.add_argument('--hote'); ap.add_argument('--depuis')
A = ap.parse_args()

if A.depuis is None:
    cmd = [sys.executable, '-I', 'run.py', 'etats_chaine.js', '--var', '__ETATS__', '--timeout', '14400'] + (['--hote', A.hote] if A.hote else [])
    p = subprocess.run(cmd, cwd=ICI, capture_output=True, text=True)
    if '\n{' not in p.stdout:
        sys.exit(p.stdout[-3000:] + p.stderr[-3000:])
    R = json.loads(p.stdout[p.stdout.rindex('\n{') + 1:])
    os.makedirs(os.path.dirname(BRUT), exist_ok=True)
    json.dump(R, open(BRUT, 'w', encoding='utf-8'), ensure_ascii=False)
else:
    R = json.load(open(A.depuis, encoding='utf-8'))

def arrondi(x):
    """Six chiffres significatifs : sous la précision des calculs (T̄ à 0,002 K au mieux)."""
    if isinstance(x, bool) or x is None: return x
    if isinstance(x, int): return x if abs(x) < 1e15 else float('%.6g' % x)   # une masse entière en JSON reste un flottant
    if isinstance(x, float): return float('%.6g' % x)
    if isinstance(x, list): return [arrondi(v) for v in x]
    return {k: arrondi(v) for k, v in x.items()}
js = lambda x: json.dumps(arrondi(x), ensure_ascii=False)
fr = lambda x: ('%.2f' % x).replace('.', ',')

L = ["// File: API_BILAN/config/etats_chaine.js",
     "// Desc: ÉTAT INITIAL des époques, lu par config/configTimeline.js (graine EPOCH.🌡️🧮 et EPOCH.🚩) : l'état où la chaîne de clics",
     "//       ⚫ → 2025 (chemin 🐾) ARRIVE à ▶ de chaque époque. 🌡️🧮 : sa température [K], graine du clic frise ; 🚩 : ce que le clic",
     "//       frise pose sur l'état vierge, par groupe de DATA (CLICS.frise) — 🗻 : les calottes portées (parts des bandes 🍰🗻🧊, écart",
     "//       du socle à son équilibre 🔺📏🗻🧊 [km], sommets 📿🗻🧊, masse ⚖️🗻🧊 [kg], climat de leur date 🌡️🗻🧊) ; 🌕 : l'intérieur",
     "//       (🌡️🌕 [K], son âge 📅🌕, sa solidification 📅🧊🌕 : le clic frise n'a pas à refaire l'océan de magma de 🔥) ; 🧮.🌡️🌊 : l'océan",
     "//       profond [K], là où la chaîne arrive par un clic plus court que 10 C₀/γ (" + ', '.join('%s : %s K %s la surface' % (E['ep'], fr(abs(E['ocean'] - E['T'])), 'sous' if E['ocean'] < E['T'] else 'sur') for E in R['arrivees'] if E['oceanPorte']) + ") ; null",
     "//       ailleurs (retard de %s K au plus : le clic frise y est un équilibre)." % fr(max(abs(E['ocean'] - E['T']) for E in R['arrivees'] if not E['oceanPorte'] and E['ocean'] is not None)),
     "//       ⚫ est le départ de la chaîne : rien dont hériter, sa graine reste la courbe de la littérature. Un clic frise rend ainsi",
     "//       le point de la chaîne et les clics suivants la continuent ; les calottes de référence de la config (🗻.🍰🗻🧊, le",
     "//       niveau de la mer de l'époque) ne sont pas touchées. Chaîne jouée aux jauges " + ', '.join('%s %g' % kv for kv in R['jauges'].items()) + " : un état",
     "//       ne vaut que pour son moteur, ses configs et ses jauges.",
     "//       Engendré par CO2/scripts/bench_headless/etats_chaine.py — ne pas éditer.",
     "// Copyright 2026 DNAvatar.org - Arnaud Maignan",
     "'use strict';",
     "window.ETATS_CHAINE = {",
     "    '⚫': { '🚩': { '🧮': { '🌡️🌊': null } } },"]
for E in R['arrivees']:
    L.append("    '%s': {   // arrivée à %.3f °C par un clic de %s ans" % (E['ep'], E['T'] - 273.15, ('%.4g' % E['duree_a'])) + (" ; océan profond %.3f °C" % (E['ocean'] - 273.15) if E['oceanPorte'] else '') )
    L.append("        '🌡️🧮': %s," % js(E['T']))
    L.append("        '🚩': {")
    L.append("            '🧮': { '🌡️🌊': %s }," % (js(E['ocean']) if E['oceanPorte'] else 'null'))
    L.append("            '🌕': %s," % js(E['interieur']))
    L.append("            '🗻': {")
    C = E['calottes']
    L.append("                '🍰🗻🧊': %s," % js(C['🍰🗻🧊']))
    L.append("                '📿🗻🧊': %s," % js(C['📿🗻🧊']))
    L.append("                '⚖️🗻🧊': %s," % js(C['⚖️🗻🧊']))
    L.append("                '🌡️🗻🧊': %s," % js(C['🌡️🗻🧊']))
    L.append("                '🔺📏🗻🧊': {")
    L += ["                    '%s': %s%s" % (b, js(v), ',' if i < len(C['🔺📏🗻🧊']) - 1 else '') for i, (b, v) in enumerate(C['🔺📏🗻🧊'].items())]
    L += ["                }", "            }", "        }", "    },"]
L[-1] = "    }"
L.append("};")
open(SORTIE, 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('✅', os.path.relpath(SORTIE, RACINE), '—', len(R['arrivees']), 'époques, jauges', R['jauges'],
      '; océan profond porté :', ' '.join(E['ep'] for E in R['arrivees'] if E['oceanPorte']))

# Points orange d'avant chaque arrivée : un fichier par époque (chargé à la demande, ~250 Ko chacun), et l'index
ORANGE = os.path.join(RACINE, 'CO2', 'static', 'etats_orange')
os.makedirs(ORANGE, exist_ok=True)
version = int(re.search(r'ETAT_VERSION = (\d+);', open(os.path.join(RACINE, 'CO2', 'static', 'ui', 'embarque.js'), encoding='utf-8').read()).group(1))
ENTETE = lambda f, d: ["// File: CO2/static/etats_orange/" + f, "// Desc: " + d, "//       Engendré par CO2/scripts/bench_headless/etats_chaine.py — ne pas éditer.",
                        "// Copyright 2026 DNAvatar.org - Arnaud Maignan"]
fichiers = {}
for i, E in enumerate(R['departs']):
    f = '%02d.js' % (i + 1)
    fichiers[E['ep']] = f
    G = {'v': version, 'ep': E['ep'], 'depuis': E['depuis'], 'cle': E['key'], 'T': E['T'],
         'arrivee': E['etat'], 'calculs': [{'type': 'histoire:calcul', 'depart': True, 'point': E['point']}]}
    open(os.path.join(ORANGE, f), 'w', encoding='utf-8').write('\n'.join(ENTETE(f, "Point orange d'avant l'arrivée de la chaîne dans " + E['ep'] + " (clic " + E['key'] + " depuis " + E['depuis'] + ").")
        + ["window.ETATS_ORANGE.etats['%s'] = %s;" % (E['ep'], json.dumps(G, ensure_ascii=False, separators=(',', ':')))]) + '\n')
open(os.path.join(ORANGE, 'index.js'), 'w', encoding='utf-8').write('\n'.join(ENTETE('index.js', "Index des points orange rejouables (époque → fichier), du moteur ETAT_VERSION " + str(version) + ".")
    + ["window.ETATS_ORANGE = { v: %d, fichiers: %s, etats: {} };" % (version, json.dumps(fichiers, ensure_ascii=False))]) + '\n')
print('✅ CO2/static/etats_orange/ —', len(fichiers), 'points orange, ETAT_VERSION', version)
