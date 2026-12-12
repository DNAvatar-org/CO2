#!/usr/bin/env python3
# File: CO2/scripts/reglage/effets.py
# Desc: ÉVALUATION des jauges : ce que chacune déplace sur la chaîne orange ⚫ → 2025, lu dans les chaînes de _cache/.
#       Pour chaque chaîne qui ne diffère de la référence que par UNE jauge : ΔT médian (le niveau), ΔT à 1875 / 2000 / 2025,
#       réchauffement industriel, chaleur stockée, amplitude glaciaire, ΔT moyen par segment, score, δ, score à niveau libre.
#       La dernière ligne de chaque jauge rapporte à sa PLAGE ENTIÈRE (0 → 100 %), par règle de trois, le ΔT médian de tous les
#       clics et la moyenne des ΔT de 2000 et 2025 : un ordre de grandeur seulement — la réponse n'est pas linéaire et les
#       jauges d'un groupe ne s'additionnent pas (REGLAGE § 3).
#       --table : une ligne par chaîne du cache (toutes), les mêmes grandeurs en valeur et non en écart (seul, sans --json).
#       Usage : python3 -I effets.py [--ref 17,17,17,45,45,45,60,60] [--json sortie.json]   |   python3 -I effets.py --table
# Version 1.0.1 — --ref par défaut : 8 jauges, 17/45/60.
# Date: [December 12, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import argparse, glob, json, os, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
CRIT = os.path.join(HERE, '..', 'cyan', 'critere')
SEGMENTS = ['instrumental', 'Holocène', 'Quaternaire', 'Cénozoïque', 'Phanérozoïque', 'Précambrien', 'Hadéen']


def lire(C):
    """Le critère et le niveau libre sur la chaîne C."""
    with tempfile.TemporaryDirectory() as d:
        fjs, f1, f2 = (os.path.join(d, n) for n in ('chaine.js', 'critere.json', 'libre.json'))
        with open(fjs, 'w', encoding='utf-8') as o:
            o.write('window.HISTOIRE = window.HISTOIRE || {};\nwindow.HISTOIRE.modele = '
                    + json.dumps({'mode': C['mode'], 'bary': C['jauges'], 'points': C['points']}, ensure_ascii=False) + ';\n')
        subprocess.run(['node', os.path.join(CRIT, 'critere.js'), fjs, '--json', f1], check=True, stdout=subprocess.DEVNULL)
        subprocess.run(['node', os.path.join(CRIT, 'niveau_libre.js'), fjs, '--json', f2], check=True, stdout=subprocess.DEVNULL)
        return json.load(open(f1, encoding='utf-8')), json.load(open(f2, encoding='utf-8'))


def resume(C):
    R, L = lire(C)
    T = {q['t']: q['T'] for q in C['points'] if q['mode'] == 'clic'}
    P = R['portes']
    return {'T': [q['T'] for q in C['points']], 'seg': {q['t']: q['segment'] for q in R['points']}, 't': [q['t'] for q in C['points']],
            'a1875': T[150], 'a2000': T[25], 'a2025': T[0], 'industriel': P[2]['modele'], 'chaleur': P[3]['modele'],
            'glaciaire': R['diagnostics']['amplitudeGlaciaire']['modele'], 'score': R['total'], 'delta': R['delta'], 'libre': L['libre'],
            'portes': ''.join('✅' if g['ok'] is True else '❌' if g['ok'] is False else '⬜' for g in P),
            'penalites': {k: v['score']['penalite'] for k, v in R['segments'].items()}}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ref', default='17,17,17,45,45,45,60,60')
    ap.add_argument('--json')
    ap.add_argument('--table', action='store_true')
    a = ap.parse_args()
    ref = [float(x) for x in a.ref.split(',')]
    chaines = [json.load(open(f, encoding='utf-8')) for f in sorted(glob.glob(os.path.join(HERE, '_cache', '*.json')))]
    cles = list(chaines[0]['jauges'])
    vec = lambda C: [C['jauges'][k] for k in cles]
    if a.table:
        if a.json is not None: raise SystemExit('--table ne rend pas de JSON : le lancer sans --json')
        print('%-36s %6s %6s %6s %7s %7s %7s %6s %6s %6s  %s  %s' % ('jauges (ordre de FINE_TUNING_BOUNDS)', '1875', '2000', '2025', 'indust.', 'chaleur', 'glaciai', 'score', 'δ', 'libre', 'portes', 'pénalités : ' + ' / '.join(x[:5] for x in SEGMENTS)))
        for C in sorted(chaines, key=vec):
            if C.get('plante'):
                print('%-36s PLANTE %s' % (' '.join('%g' % x for x in vec(C)), C['plante']))
                continue
            S = resume(C)
            print('%-36s %6.2f %6.2f %6.2f %7.3f %7.3f %7.2f %6.2f %+6.2f %6.2f  %s  %s' % (' '.join('%g' % x for x in vec(C)), S['a1875'], S['a2000'], S['a2025'], S['industriel'],
                  S['chaleur'], S['glaciaire'], S['score'], S['delta'], S['libre'], S['portes'], ' / '.join('%.2f' % S['penalites'][x] for x in SEGMENTS)))
        return
    [C0] = [C for C in chaines if vec(C) == ref]
    S0 = resume(C0)
    print('référence %s : 1875 %.2f, 2000 %.2f, 2025 %.2f °C ; industriel %.3f K ; chaleur %.3f W/m² ; glaciaire %.2f °C ; score %.2f, δ %+.2f, '
          'niveau libre %.2f, portes %s' % (a.ref, S0['a1875'], S0['a2000'], S0['a2025'], S0['industriel'], S0['chaleur'], S0['glaciaire'],
                                            S0['score'], S0['delta'], S0['libre'], S0['portes']))
    sortie = {'reference': {k: S0[k] for k in S0 if k not in ('T', 'seg', 't')}, 'jauges': {}}
    for C in chaines:
        d = [(k, x - y) for k, x, y in zip(cles, vec(C), ref) if x != y]
        if len(d) != 1:
            continue
        k, h = d[0]
        if C.get('plante'):
            print('\n%s %+g %% : PLANTE — %s (%s)' % (k, h, C['plante'], C.get('au')))
            sortie['jauges'][k] = {'pas': h, 'plante': C['plante']}
            continue
        S = resume(C)
        if S['t'] != S0['t']:
            raise SystemExit('chaîne %s : dates de clic différentes de la référence' % k)
        dT = [x - y for x, y in zip(S['T'], S0['T'], strict=True)]
        tri = sorted(dT); med = tri[len(tri) // 2]
        seg = {s: [v for t, v in zip(S['t'], dT) if S0['seg'].get(t) == s] for s in SEGMENTS}
        E = {'pas': h, 'median': med, 'min': tri[0], 'max': tri[-1], 'plage_entiere': med * 100 / h, 'plage_entiere_recent': (S['a2000'] - S0['a2000'] + S['a2025'] - S0['a2025']) / 2 * 100 / h,
             'segments': {s: sum(v) / len(v) for s, v in seg.items()},
             **{c: S[c] - S0[c] for c in ('a1875', 'a2000', 'a2025', 'industriel', 'chaleur', 'glaciaire', 'score', 'delta', 'libre')},
             'portes': S['portes'], 'penalites': S['penalites']}
        sortie['jauges'][k] = E
        print('\n%s %+g %% : ΔT médian %+.3f °C (de %+.2f à %+.2f) ; 1875 %+.3f, 2000 %+.3f, 2025 %+.3f' % (k, h, med, tri[0], tri[-1], E['a1875'], E['a2000'], E['a2025']))
        print('   industriel %+.3f K ; chaleur stockée %+.4f W/m² ; glaciaire %+.3f °C ; score %+.2f ; δ %+.3f ; niveau libre %+.3f ; portes %s'
              % (E['industriel'], E['chaleur'], E['glaciaire'], E['score'], E['delta'], E['libre'], E['portes']))
        print('   ΔT moyen par segment : ' + ' ; '.join('%s %+.2f' % (s, v) for s, v in E['segments'].items()))
        print('   plage entière (0 → 100 %%), en règle de trois : %+.2f °C sur la médiane de tous les clics ; %+.2f °C sur 2000 et 2025' % (E['plage_entiere'], E['plage_entiere_recent']))
    if a.json:
        json.dump(sortie, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
