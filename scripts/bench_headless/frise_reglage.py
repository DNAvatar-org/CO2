#!/usr/bin/env python3
# File: CO2/scripts/bench_headless/frise_reglage.py
# Desc: Points magenta (clic frise) de quelques époques sous les jauges d'un réglage (sonde frise_reglage.js), graines au choix :
#       celles d'API_BILAN/config/etats_chaine.js, ou les arrivées de la fin de chaîne de ce réglage (--graines, la sortie de
#       fin_chaine.py). Écrit la sortie en JSON.
#       Usage (depuis CO2/scripts/bench_headless) :
#         python3 -I frise_reglage.py --jauges j.json --epoques 🦣,🛖,🚂,📱 [--graines fin.json] [--hote m4] --sortie f.json
# Version 1.1.0 — --graines pose l'arrivée entière (graine, océan profond porté, calottes, intérieur ; fin_chaine.js ≥ 1.2.0)
# Version 1.0.0
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import argparse, json, os, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--jauges', required=True); ap.add_argument('--epoques', required=True); ap.add_argument('--graines')
ap.add_argument('--hote'); ap.add_argument('--sortie', required=True)
A = ap.parse_args()
J = json.load(open(A.jauges, encoding='utf-8'))
EP = A.epoques.split(',')
G = {a['ep']: {'🌡️🧮': a['T'], '🚩': {'🧮': {'🌡️🌊': a['ocean'] if a['oceanPorte'] else None}, '🌕': a['interieur'], '🗻': a['calottes']}}
     for a in json.load(open(A.graines, encoding='utf-8'))['arrivees'] if a['ep'] in EP} if A.graines else {}
sonde = os.path.join(ICI, '_sondes', '_frise_%d.js' % os.getpid())
open(sonde, 'w', encoding='utf-8').write('window.__JAUGES__=' + json.dumps(J, ensure_ascii=False) + ';window.__EPOQUES__='
    + json.dumps(EP, ensure_ascii=False) + ';window.__GRAINES__=' + json.dumps(G, ensure_ascii=False) + ';\n'
    + open(os.path.join(ICI, 'frise_reglage.js'), encoding='utf-8').read())
cmd = ['python3', '-I', 'run.py', sonde, '--var', '__FRISE__', '--timeout', '3600'] + (['--hote', A.hote] if A.hote else [])
p = subprocess.run(cmd, cwd=ICI, capture_output=True, text=True)
os.remove(sonde)
if '\n{' not in '\n' + p.stdout:
    sys.exit(p.stdout[-3000:] + p.stderr[-3000:])
R = json.loads(p.stdout[('\n' + p.stdout).index('\n{'):])
R['graines'] = {ep: g['🌡️🧮'] for ep, g in G.items()}
json.dump(R, open(A.sortie, 'w', encoding='utf-8'), ensure_ascii=False)
for q in R['points']:
    print(q['ep'], round(q['T'], 3))
