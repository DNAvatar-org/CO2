#!/usr/bin/env python3
# File: CO2/scripts/bench_headless/branches_reglages.py
# Desc: Écrit dans CO2/static/histoire/scenarios_reglages.js les cinq branches des scénarios (2025 → 2300) d'un réglage :
#       📐 (les jauges par défaut, data/initDATA.js) ou 📡 CERES (jauges lues dans un fichier JSON, { clé: % } :
#       acp_jauges.js JAUGES_CERES).
#       Chaque réglage garde sa clé ; relancer l'un ne touche pas l'autre. Histoire montre les branches du réglage en cours.
#       Usage (depuis CO2/scripts/bench_headless) : python3 -I branches_reglages.py 📐 [--hote m4]
#                                                   python3 -I branches_reglages.py 📡 --jauges ceres.json [--fin fin.json] [--hote m4]
# Version 1.2.0 — --fin : branches parties de la fin de l'orange du réglage.
# Version 1.1.0 — 📐 est le réglage par défaut ; 📡 lit ses jauges dans un fichier.
# Version 1.0.0
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import argparse, json, os, re, subprocess, sys, tempfile, datetime
ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.abspath(os.path.join(ICI, '..', '..', 'static', 'histoire', 'scenarios_reglages.js'))
ap = argparse.ArgumentParser(); ap.add_argument('reglage', choices=['📡', '📐']); ap.add_argument('--jauges'); ap.add_argument('--hote')
ap.add_argument('--fin', help='sortie de fin_chaine.py de ce réglage : les branches partent de la fin de son orange (exige --jauges)')
A = ap.parse_args()
J = json.load(open(A.jauges, encoding='utf-8')) if A.jauges else None
G = None
if A.fin:
    (G,) = [d for d in json.load(open(A.fin, encoding='utf-8'))['departs'] if d['ep'] == '📱']
    # Gaz de l'EESC (ETAT_VERSION 82) absents d'un état plus ancien : leur écart est nul avant 2025.
    for nom in ('Halon-1211', 'Halon-1301', 'Halon-2402', 'CH3Br', 'CH3Cl', 'CH3CCl3'):
        G['etat']['DATA']['📜']['🔺🍰🧯'].setdefault(nom, 0)
tpl = open(os.path.join(ICI, 'branches_reglages.js'), encoding='utf-8').read().replace('__JAUGES__', json.dumps(J, ensure_ascii=False)).replace('__DEPART__', json.dumps(G, ensure_ascii=False))
with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8', dir=ICI) as t:
    t.write(tpl); tmp = t.name
p = subprocess.run([sys.executable, '-I', 'run.py', tmp, '--var', '__BRANCHES__', '--timeout', '7200'] + (['--hote', A.hote] if A.hote else []),
                   cwd=ICI, capture_output=True, text=True)
os.unlink(tmp)
if '\n{' not in p.stdout:
    sys.exit(p.stdout[-3000:] + p.stderr[-3000:])
B = json.loads(p.stdout[p.stdout.rindex('\n{') + 1:])
B['genere'] = datetime.date.today().isoformat()
TETE = 'window.HISTOIRE.scenariosReglages = '
tous = {}
if os.path.exists(SORTIE):
    s = open(SORTIE, encoding='utf-8').read()
    tous = json.loads(s[s.index(TETE) + len(TETE):s.rindex(';')])
tous[A.reglage] = B
with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write('// File: CO2/static/histoire/scenarios_reglages.js\n'
            '// Desc: ENGENDRÉ par CO2/scripts/bench_headless/branches_reglages.py, ne pas éditer. Les cinq branches des scénarios\n'
            '//       (2025 → 2300) de chaque réglage : 📐 (jauges par défaut) et 📡 CERES ; depart = le point de 2025.\n'
            '// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
            'window.HISTOIRE = window.HISTOIRE || {};\n' + TETE + json.dumps(tous, ensure_ascii=False, indent=1) + ';\n')
print('✅', A.reglage, 'départ %.2f °C ;' % B['depart']['T'], ', '.join('%s %.2f' % (b, v[-1]['T']) for b, v in B['scenarios'].items()), '°C en 2300')
