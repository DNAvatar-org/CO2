# File: CO2/scripts/bench_headless/fin_chaine.py
# Desc: Rejoue la fin de la chaîne de l'orange depuis le point 🎢 d'une époque (fin_chaine.js), sous les jauges par défaut ou
#       celles d'un fichier JSON { clé: % }. Imprime 1750 / 1875 / 1950 / 1975 / 2000 / 2025 et écrit la sortie complète en JSON.
#       Usage (depuis CO2/scripts/bench_headless) : python3 -I fin_chaine.py 🦣 [--jauges f.json] [--hote m4] [--sortie f.json]
# Version 1.0.0
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import json, os, sys, subprocess, argparse
ICI = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('ep'); ap.add_argument('--jauges'); ap.add_argument('--hote'); ap.add_argument('--sortie')
A = ap.parse_args()
ORANGE = os.path.join(ICI, '..', '..', 'static', 'etats_orange')
index = open(os.path.join(ORANGE, 'index.js'), encoding='utf-8').read()
fichiers = json.loads(index[index.index('fichiers: ') + 10:index.index('}', index.index('fichiers: ')) + 1])
J = json.load(open(A.jauges, encoding='utf-8')) if A.jauges else None
sonde = os.path.join(ICI, '_sondes', '_fin_%d.js' % os.getpid())
os.makedirs(os.path.dirname(sonde), exist_ok=True)
open(sonde, 'w', encoding='utf-8').write('window.ETATS_ORANGE={etats:{}};\n' + open(os.path.join(ORANGE, fichiers[A.ep]), encoding='utf-8').read()
    + '\nwindow.__EP__=' + json.dumps(A.ep, ensure_ascii=False) + ';window.__JAUGES__=' + json.dumps(J, ensure_ascii=False) + ';\n'
    + open(os.path.join(ICI, 'fin_chaine.js'), encoding='utf-8').read())
cmd = ['python3', '-I', 'run.py', sonde, '--var', '__FIN__', '--timeout', '7200'] + (['--hote', A.hote] if A.hote else [])
p = subprocess.run(cmd, cwd=ICI, capture_output=True, text=True)
os.remove(sonde)
out = p.stdout
if '\n{' not in '\n' + out:
    sys.exit(out[-3000:] + p.stderr[-3000:])
R = json.loads(out[('\n' + out).index('\n{'):])
if A.sortie:
    json.dump(R, open(A.sortie, 'w', encoding='utf-8'), ensure_ascii=False)
P = R['points']
for an in (1750, 1875, 1950, 1975, 2000, 2025):
    b = min(P, key=lambda q: abs(q['t'] - (2025 - an)))
    print(an, b['ep'], round(b['T'], 2))
