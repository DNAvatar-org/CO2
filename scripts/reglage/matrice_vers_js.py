# File: CO2/scripts/reglage/matrice_vers_js.py
# Desc: Sortie de la sonde bench_headless/sondes/matrice_jauges.js (run.py --var __R__) → API_BILAN/config/matrice_sensibilite.js :
#       la matrice de sensibilité des jauges que diagonalise et qu'ajuste le calage 📡 de la fenêtre Tuning (demo/js/calage_ceres.js).
#       Usage (depuis CO2/scripts/reglage) : python3 -I matrice_vers_js.py ../bench_headless/matrice.out
# Version 1.0.0
# Date: 2026-12-17
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import json, sys, os, subprocess, datetime

ICI = os.path.dirname(os.path.abspath(__file__))
API = os.path.join(ICI, '..', '..', '..', 'API_BILAN')
texte = open(sys.argv[1], encoding='utf-8').read()
R = json.loads(texte[texte.index('\n{') + 1:])
ZONES = ['trop', 'mid', 'pol']
CHAMPS = ['swTous', 'swClair', 'olrTous', 'olrClair']
grandeurs = [z + '.' + c for z in ZONES for c in CHAMPS]
vec = lambda lignes: [lignes[z][c] for z in ZONES for c in CHAMPS]
cas = {c['nom']: c for c in R['cas']}
ref = vec(cas['ref']['lignes'])
y0, y100 = {}, {}
for c in R['cas']:
    if c['cle'] is None:
        continue
    (y0 if c['pct'] == 0 else y100)[c['cle']] = vec(c['lignes'])
moteur = subprocess.run(['git', 'rev-parse', '--short', 'HEAD'], cwd=API, capture_output=True, text=True, check=True).stdout.strip()
M = {'date': datetime.date.today().isoformat(), 'moteur': moteur, 'T_C': R['T_C'], 'points': R['points'], 'jauges': R['jauges'],
     'grandeurs': grandeurs, 'ref': ref, 'ceres': vec(R['ceres']), 'y0': y0, 'y100': y100}
out = os.path.join(API, 'config', 'matrice_sensibilite.js')
open(out, 'w', encoding='utf-8').write(
    '// File: API_BILAN/config/matrice_sensibilite.js\n'
    '// Desc: Matrice de sensibilité des jauges, ENGENDRÉE par CO2/scripts/reglage/matrice_vers_js.py depuis la sonde\n'
    '//       CO2/scripts/bench_headless/sondes/matrice_jauges.js : 📱 épinglé à la température mesurée de 2000, réfléchi (sw) et\n'
    '//       infrarouge (olr), tous ciels et ciel clair, par zone [W/m²] ; ref = jauges du dépôt, y0 / y100 = une jauge à 0 % / 100 %.\n'
    '//       Lue par 📡 calage et 🧮 ACP (fenêtre Tuning). Ne pas éditer à la main. Recalcul (≈ 14 min) : vérification finale avant une publication, pas à chaque changement du moteur.\n'
    '// Version 1.0.0\n// Date: ' + M['date'] + '\n// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
    'window.MATRICE_SENSIBILITE = ' + json.dumps(M, ensure_ascii=False, indent=1) + ';\n')
print(out, len(y0), 'jauges', len(grandeurs), 'grandeurs, moteur', moteur)
