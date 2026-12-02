# File: CO2/scripts/bench_headless/reprendre.py
# Desc: Reprend un état sauvé par sauver_etats.py (époque, n° d'état) et joue n clics, sur le moteur voulu (--api) : teste une loi
#       sur les clics qui comptent sans rejouer la chaîne. L'état vient du moteur qui l'a sauvé (dit en tête) : pour une loi qui
#       change le climat AVANT la date reprise, c'est la réponse du clic suivant depuis l'ancien état ; la chaîne complète reste
#       nécessaire une fois, pour valider l'intégration.
#       Usage (depuis CO2/scripts/bench_headless) :
#         python3 -I reprendre.py 🦣 12 3 [--api bilan_radiatif/_api_x/] [--hote m4] [--etats _sondes/etats/🦣_<moteur>.json]
#                                 [--avant "<js exécuté après la reprise>"]
#       (12 = n° de l'état : 0 = frise, k = après le k-ième clic ; 3 = clics joués)
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import json, sys, os, glob, subprocess, argparse
ICI = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('ep'); ap.add_argument('k', type=int); ap.add_argument('n', type=int)
ap.add_argument('--api'); ap.add_argument('--hote'); ap.add_argument('--etats'); ap.add_argument('--avant', default='')
A = ap.parse_args()
fichier = A.etats or max(glob.glob(os.path.join(ICI, '_sondes', 'etats', A.ep + '_*.json')), key=os.path.getmtime)
S = json.load(open(fichier, encoding='utf-8'))
e = S['etats'][A.k]
print('état de %s (moteur %s) : %s, T %s °C' % (os.path.basename(fichier), S['moteur'], e['lab'], e['T']), file=sys.stderr)
sonde = os.path.join(ICI, '_sondes', 'etats', '_reprendre_%d.js' % os.getpid())
open(sonde, 'w', encoding='utf-8').write('window.__SNAP__=' + json.dumps(e['etat']) + ';\n'
    + open(os.path.join(ICI, 'reprendre_tpl.js'), encoding='utf-8').read().replace('__N__', str(A.n)).replace('__AVANT__', A.avant))
cmd = ['python3', '-I', 'run.py', sonde, '--var', '__R6__', '--stream', '__R6__', '--timeout', str(120 + 120 * A.n)] \
    + (['--hote', A.hote] if A.hote else []) + (['--api', A.api] if A.api else [])
p = subprocess.run(cmd, cwd=ICI, capture_output=True, text=True)
os.remove(sonde)
lignes = [l[1:] for l in p.stdout.splitlines() if l.startswith('§')]
if not lignes:
    sys.exit(p.stdout[-3000:] + p.stderr[-3000:])
for l in lignes:
    print(l)
