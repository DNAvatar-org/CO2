#!/usr/bin/env python3
# File: CO2/scripts/bench_headless/etat_2025.py
# Desc: Écrit CO2/static/ui/etat_2025.js : l'état de 2025 où arrive la chaîne (sonde etat_2025.js), que la page montre à la
#       première visite sans rien calculer (static/ui/progression.js) — DATA et puits à l'arrivée, courbe verte d'Histoire.
#       À relancer avec les états d'époque (etats_chaine.py) et à chaque ETAT_VERSION (static/ui/embarque.js) : la page
#       refuse un état d'une autre version.
#       Usage (depuis CO2/scripts/bench_headless) : python3 -I etat_2025.py [--hote m4]
# Version 1.0.0
# Date: [December 17, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import argparse, json, os, re, subprocess, sys
ICI = os.path.dirname(os.path.abspath(__file__))
CO2 = os.path.abspath(os.path.join(ICI, '..', '..'))
SORTIE = os.path.join(CO2, 'static', 'ui', 'etat_2025.js')
ap = argparse.ArgumentParser(); ap.add_argument('--hote')
A = ap.parse_args()
cmd = [sys.executable, '-I', 'run.py', 'etat_2025.js', '--var', '__ETAT__', '--timeout', '1800'] + (['--hote', A.hote] if A.hote else [])
p = subprocess.run(cmd, cwd=ICI, capture_output=True, text=True)
if '\n{' not in p.stdout:
    sys.exit(p.stdout[-3000:] + p.stderr[-3000:])
E = json.loads(p.stdout[p.stdout.rindex('\n{') + 1:])
version = int(re.search(r'ETAT_VERSION = (\d+);', open(os.path.join(CO2, 'static', 'ui', 'embarque.js'), encoding='utf-8').read()).group(1))
E['v'] = version
with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write('// File: CO2/static/ui/etat_2025.js\n'
            '// Desc: ENGENDRÉ par CO2/scripts/bench_headless/etat_2025.py, ne pas éditer. L\'état où la chaîne arrive en 2025\n'
            '//       (DATA, puits, courbe verte), montré à la première visite sans calcul (static/ui/progression.js).\n'
            '// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
            'window.ETAT_2025 = ' + json.dumps(E, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('✅', os.path.relpath(SORTIE), '— %.1f °C, %d Ko, ETAT_VERSION %d' % (E['arrivee']['DATA']['🧮']['🧮🌡️'] - 273.15, os.path.getsize(SORTIE) // 1024, version))
