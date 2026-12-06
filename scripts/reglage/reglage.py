#!/usr/bin/env python3
# File: CO2/scripts/reglage/reglage.py
# Desc: RÉGLAGE AUTONOME des 9 jauges de flou scientifique (FINE_TUNING_BOUNDS : 3 FROID, 4 CHAUD, 2 SUBTIL), chacune sur sa
#       plage mesurée (0–100 %), pour que la chaîne orange ⚫ → 2025 suive la cyan au mieux, au voisinage du réglage actuel.
#       Méthode : Levenberg–Marquardt borné sur les écarts pondérés z_i = (T_orange − T_cyan)/σ_i de la coupe 🦠 → 2025
#       (residus.js, mêmes σ que valider.js), jacobienne par différences finies (une chaîne complète par jauge), pas d'essai
#       à plusieurs amortissements en parallèle, pas accepté seulement si la chaîne mesurée fait mieux. Pénalités : boule de
#       neige perdue au Sturtien ou au Marinoen, boule de neige hors des glaciations datées, clic qui plante (rejet).
#       Rappel vers le point de départ (λ, échelle 25 %) : on cherche le point PROCHE, pas un autre modèle.
#       Chaque chaîne est gardée dans _cache/ (clé = les 9 %) : relancer reprend là où on s'était arrêté.
#       Usage : python3 -I reglage.py [--iterations 4] [--m1 2] [--m4 2]
#       Sorties : _journal/reglage.tsv (une ligne par chaîne), _journal/etat.json (meilleur point), stdout.
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import argparse, concurrent.futures as cf, hashlib, json, math, os, re, subprocess, sys, tempfile, time
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
BANC = os.path.join(RACINE, 'CO2', 'scripts', 'bench_headless')
CACHE = os.path.join(HERE, '_cache'); JOURNAL = os.path.join(HERE, '_journal')
H_FD = 10.0          # [%] pas des différences finies
ECHELLE = 25.0       # [%] échelle du rappel vers le départ
LAMBDA = 2.0         # poids du rappel (en unités de χ²)
PENALITE_EVT = 200.0 # χ² ajouté par glaciation datée perdue
PENALITE_FAUX = 50.0 # χ² ajouté par point gelé hors glaciation datée


def cibles():
    """[(clé, groupe de jauge)] dans l'ordre de FINE_TUNING_BOUNDS, et le % de départ (baryByGroup de initDATA.js)."""
    js = ("const vm=require('vm'),fs=require('fs');const w={};w.window=w;vm.createContext(w);"
          "vm.runInContext(fs.readFileSync(%r,'utf8'),w);"
          "process.stdout.write(JSON.stringify(w.FINE_TUNING_BOUNDS.targets.map(t=>[t.key,t.baryGroup])))"
          % os.path.join(RACINE, 'API_BILAN', 'config', 'fine_tuning_bounds.js'))
    T = json.loads(subprocess.check_output(['node', '-e', js], text=True))
    src = open(os.path.join(RACINE, 'API_BILAN', 'data', 'initDATA.js'), encoding='utf-8').read()
    m = re.search(r"baryByGroup:\s*\{\s*FROID:\s*([\d.]+),\s*CHAUD:\s*([\d.]+),\s*SUBTIL:\s*([\d.]+)\s*\}", src)
    bg = {'FROID': float(m.group(1)), 'CHAUD': float(m.group(2)), 'SUBTIL': float(m.group(3))}
    return T, [bg[g] for _, g in T]


def cle(p):
    return hashlib.sha1(json.dumps([round(x, 3) for x in p]).encode()).hexdigest()[:12]


def chaine(p, cles, hote):
    """Une chaîne ⚫ → 2025 aux jauges p (dans le cache si déjà jouée). → dict __COURBE__."""
    f = os.path.join(CACHE, cle(p) + '.json')
    if os.path.exists(f):
        return json.load(open(f, encoding='utf-8'))
    jauges = {k: round(x, 3) for (k, _), x in zip(cles, p)}
    js = 'window.__JAUGES__ = ' + json.dumps(jauges) + ';\n' + open(os.path.join(HERE, 'chaine_jauges.js'), encoding='utf-8').read()
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8', dir=HERE, prefix='_inj_') as t:
        t.write(js); tmp = t.name
    try:
        cmd = [sys.executable, '-I', os.path.join(BANC, 'run.py'), tmp, '--var', '__COURBE__', '--timeout', '14400']
        if hote == 'm4':
            cmd += ['--hote', 'm4']
        t0 = time.time()
        out = subprocess.run(cmd, capture_output=True, text=True, cwd=BANC).stdout
    finally:
        os.unlink(tmp)
    i = out.find('\n{')
    if i < 0:
        raise RuntimeError('chaîne sans résultat (' + hote + ') : ' + out[-1500:])
    C = json.loads(out[i + 1:])
    C['duree_s'] = round(time.time() - t0); C['hote'] = hote
    json.dump(C, open(f, 'w', encoding='utf-8'), ensure_ascii=False)
    return C


def mesure(C):
    """z (écarts pondérés, coupe 🦠 → 2025), χ² avec pénalités, et le détail."""
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False, encoding='utf-8') as t:
        json.dump(C, t); tmp = t.name
    try:
        R = json.loads(subprocess.check_output(['node', os.path.join(HERE, 'residus.js'), tmp], text=True))
    finally:
        os.unlink(tmp)
    z = [q['r'] / q['s'] for q in R['points']]
    E = R['evenements']
    pen = PENALITE_EVT * ((E['sturtien'] is not True) + (E['marinoen'] is not True)) + PENALITE_FAUX * E['faux']
    chi2 = sum(v * v for v in z)
    N = len(z)
    a = sum(q['r'] / q['s'] ** 2 for q in R['points']); b = sum(1 / q['s'] ** 2 for q in R['points'])
    d = a / b
    chi2d = sum(((q['r'] - d) / q['s']) ** 2 for q in R['points']) / (N - 1)
    hors = sorted({g for q in C['points'] for g in q['hors']})
    return {'z': z, 'chi2': chi2, 'pen': pen, 'N': N, 'chi2nu': chi2 / N, 'delta': d, 'chi2nu_d': chi2d, 'evt': E,
            'plante': C.get('plante'), 'hors_gaz': hors, 'n_hors': sum(1 for q in C['points'] if q['hors'])}


def residu(p, p0, M):
    """Vecteur des résidus du moindre carré : z, puis le rappel vers p0."""
    return M['z'] + [math.sqrt(LAMBDA) * (x - x0) / ECHELLE for x, x0 in zip(p, p0)]


def F(p, p0, M):
    if M['plante']:
        return math.inf
    return M['chi2'] + M['pen'] + LAMBDA * sum(((x - x0) / ECHELLE) ** 2 for x, x0 in zip(p, p0))


def resoudre(A, b):
    """Gauss avec pivot partiel (n ≤ 9)."""
    n = len(b); M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for c in range(n):
        piv = max(range(c, n), key=lambda r: abs(M[r][c]))
        M[c], M[piv] = M[piv], M[c]
        for r in range(n):
            if r != c:
                f = M[r][c] / M[c][c]
                for k in range(c, n + 1):
                    M[r][k] -= f * M[c][k]
    return [M[i][n] / M[i][i] for i in range(n)]


def pas_lm(J, r, mu, p, libres):
    """Δ de Levenberg–Marquardt sur les jauges libres (les autres, en butée, fixées)."""
    idx = [j for j in range(len(p)) if libres[j]]
    A = [[sum(J[i][a] * J[i][b] for i in range(len(r))) for b in idx] for a in idx]
    g = [sum(J[i][a] * r[i] for i in range(len(r))) for a in idx]
    for k in range(len(idx)):
        A[k][k] *= (1 + mu)
        A[k][k] += 1e-9
    d = resoudre(A, [-v for v in g])
    D = [0.0] * len(p)
    for k, j in enumerate(idx):
        D[j] = d[k]
    return D


def borne(p):
    return [min(100.0, max(0.0, x)) for x in p]


def journal(ligne):
    os.makedirs(JOURNAL, exist_ok=True)
    f = os.path.join(JOURNAL, 'reglage.tsv')
    neuf = not os.path.exists(f)
    with open(f, 'a', encoding='utf-8') as o:
        if neuf:
            o.write('heure\trôle\t' + '\t'.join(k for k, _ in CLES) + '\tχ²_ν\tδ\tχ²_ν après δ\tpénalité\tF\tplante\tgaz hors fourchette\tpoints hors\thôte\tdurée_s\n')
        o.write(ligne + '\n')


def evaluer_lot(pts, roles, pool, slots, p0):
    """Joue les chaînes de pts en parallèle sur les places libres ; → [(M, F)]."""
    futs = {}
    for i, p in enumerate(pts):
        futs[pool.submit(evaluer_un, p, roles[i], slots, p0)] = i
    res = [None] * len(pts)
    for f in cf.as_completed(futs):
        res[futs[f]] = f.result()
    return res


def evaluer_un(p, role, slots, p0):
    hote = slots.get()
    try:
        C = chaine(p, CLES, hote)
    finally:
        slots.put(hote)
    M = mesure(C)
    v = F(p, p0, M)
    journal('\t'.join([time.strftime('%H:%M:%S'), role] + ['%.2f' % x for x in p]
                      + ['%.4f' % M['chi2nu'], '%.3f' % M['delta'], '%.4f' % M['chi2nu_d'], '%.0f' % M['pen'], '%.2f' % v,
                         str(M['plante'] or ''), ' '.join(M['hors_gaz']), str(M['n_hors']), C['hote'], str(C['duree_s'])]))
    print('  %-14s F %9.2f  χ²_ν %.3f  après δ %.3f  δ %+.2f  pén %.0f%s' % (role, v, M['chi2nu'], M['chi2nu_d'], M['delta'], M['pen'],
          '  PLANTE ' + str(M['plante']) if M['plante'] else ''), flush=True)
    return M, v


def main():
    global CLES
    ap = argparse.ArgumentParser()
    ap.add_argument('--iterations', type=int, default=4)
    ap.add_argument('--m1', type=int, default=2); ap.add_argument('--m4', type=int, default=2)
    a = ap.parse_args()
    import queue
    os.makedirs(CACHE, exist_ok=True)
    CLES, p0 = cibles()
    print('jauges :', ', '.join('%s (%s) %.0f %%' % (k, g, x) for (k, g), x in zip(CLES, p0)), flush=True)
    slots = queue.Queue()
    for _ in range(a.m1):
        slots.put('m1')
    for _ in range(a.m4):
        slots.put('m4')
    tunnel = subprocess.Popen([os.path.join(BANC, 'tunnel_m4.sh')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) if a.m4 else None
    time.sleep(3)
    pool = cf.ThreadPoolExecutor(a.m1 + a.m4)
    try:
        p = list(p0)
        [(M, Fp)] = evaluer_lot([p], ['départ'], pool, slots, p0)
        if M['plante']:
            raise SystemExit('le départ plante : ' + str(M['plante']))
        mu = 1.0
        for it in range(1, a.iterations + 1):
            print('itération %d : F %.2f, χ²_ν %.3f (après δ %.3f)' % (it, Fp, M['chi2nu'], M['chi2nu_d']), flush=True)
            # Jacobienne : une chaîne par jauge, pas +H (−H en butée haute).
            pts, hs = [], []
            for j in range(len(p)):
                h = H_FD if p[j] + H_FD <= 100 else -H_FD
                q = list(p); q[j] += h; pts.append(q); hs.append(h)
            res = evaluer_lot(pts, ['J%d %s' % (it, CLES[j][0][:10]) for j in range(len(p))], pool, slots, p0)
            r0 = residu(p, p0, M)
            J = [[0.0] * len(p) for _ in r0]
            libres = [True] * len(p)
            for j, (Mj, _) in enumerate(res):
                if Mj['plante'] or Mj['N'] != M['N']:
                    libres[j] = False   # cette jauge fait planter ou change la chaîne : on ne la bouge pas à cette itération
                    print('  jauge %s figée à cette itération (%s)' % (CLES[j][0], Mj['plante'] or 'points différents'), flush=True)
                    continue
                rj = residu(pts[j], p0, Mj)
                for i in range(len(r0)):
                    J[i][j] = (rj[i] - r0[i]) / hs[j]
            # Pas d'essai : quatre amortissements, joués ensemble, le meilleur gagne s'il fait mieux que p.
            mus = [mu / 10, mu, mu * 10, mu * 100]
            essais = []
            for m_ in mus:
                D = pas_lm(J, r0, m_, p, libres)
                essais.append(borne([x + d for x, d in zip(p, D)]))
            res = evaluer_lot(essais, ['essai%d μ=%g' % (it, m_) for m_ in mus], pool, slots, p0)
            k = min(range(len(mus)), key=lambda i: res[i][1])
            if res[k][1] < Fp:
                gain = Fp - res[k][1]
                p, (M, Fp), mu = essais[k], res[k], mus[k]
                print('  pas accepté (μ %g) : F −%.2f' % (mus[k], gain), flush=True)
                json.dump({'jauges': {c[0]: round(x, 2) for c, x in zip(CLES, p)}, 'F': Fp, 'chi2nu': M['chi2nu'], 'chi2nu_apres_delta': M['chi2nu_d'],
                           'delta': M['delta'], 'evenements': M['evt'], 'gaz_hors': M['hors_gaz'], 'iteration': it},
                          open(os.path.join(JOURNAL, 'etat.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
                if gain < 0.005 * Fp:
                    print('gain < 0,5 % : arrêt', flush=True)
                    break
            else:
                mu *= 100
                print('  aucun essai ne fait mieux : μ → %g' % mu, flush=True)
        print('MEILLEUR :', {c[0]: round(x, 2) for c, x in zip(CLES, p)}, 'F %.2f χ²_ν %.3f après δ %.3f' % (Fp, M['chi2nu'], M['chi2nu_d']), flush=True)
    finally:
        pool.shutdown(wait=True)
        if tunnel:
            tunnel.terminate(); tunnel.wait()


if __name__ == '__main__':
    main()
