# File: CO2/scripts/bench_headless/sauver_etats.py
# Desc: Joue la frise d'une époque et n clics (sauver_etats.js) et écrit les états après chaque clic dans
#       _sondes/etats/<époque>_<moteur>.json (moteur = commit court de API_BILAN : un état ne vaut que pour son moteur).
#       Usage (depuis CO2/scripts/bench_headless) : python3 -I sauver_etats.py 🦣 63 [--hote m4] [--api bilan_radiatif/_api_x/]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import json, sys, os, subprocess, argparse
ICI = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument('ep'); ap.add_argument('n', type=int); ap.add_argument('--hote'); ap.add_argument('--api')
A = ap.parse_args()
moteur = subprocess.run(['git', 'rev-parse', '--short', 'HEAD'], capture_output=True, text=True, check=True,
                        cwd=os.path.join(ICI, '..', '..', '..', 'API_BILAN')).stdout.strip() if A.api is None else os.path.basename(A.api.rstrip('/'))
os.makedirs(os.path.join(ICI, '_sondes', 'etats'), exist_ok=True)
sonde = os.path.join(ICI, '_sondes', 'etats', '_sauver_%s.js' % A.ep)
open(sonde, 'w', encoding='utf-8').write('window.__CFG__=' + json.dumps({'ep': A.ep, 'n': A.n}, ensure_ascii=False) + ';\n'
                                         + open(os.path.join(ICI, 'sauver_etats.js'), encoding='utf-8').read())
cmd = ['python3', '-I', 'run.py', sonde, '--var', '__R6__', '--timeout', str(120 + 90 * A.n)] + (['--hote', A.hote] if A.hote else []) + (['--api', A.api] if A.api else [])
p = subprocess.run(cmd, cwd=ICI, capture_output=True, text=True)
out = p.stdout
if '[' not in out:
    sys.exit(out[-3000:] + p.stderr[-3000:])
etats = json.loads(out[out.index('['):])
sortie = os.path.join(ICI, '_sondes', 'etats', '%s_%s.json' % (A.ep, moteur))
json.dump({'moteur': moteur, 'ep': A.ep, 'etats': etats}, open(sortie, 'w', encoding='utf-8'), ensure_ascii=False)
for e in etats:
    print(e['lab'], e['T'])
print('écrit : ' + sortie, file=sys.stderr)
