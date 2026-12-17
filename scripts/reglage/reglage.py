#!/usr/bin/env python3
# File: CO2/scripts/reglage/reglage.py
# Desc: RÉGLAGE AUTONOME des 9 jauges de flou scientifique (FINE_TUNING_BOUNDS : 3 FROID, 4 CHAUD, 2 SUBTIL), chacune sur sa
#       plage mesurée (0–100 %), pour que la chaîne orange ⚫ → 2025 suive la cyan au mieux, au voisinage du réglage actuel.
#       Ce qu'on minimise : le SCORE du critère (CO2/scripts/cyan/critere/critere.js, API_BILAN/doc/CHI2.md), plus 100 par
#       porte fermée, plus un rappel vers le départ (λ, échelle 25 %) : on cherche le point PROCHE, pas un autre modèle.
#       Méthode : Levenberg–Marquardt borné. Le score n'est pas une somme de carrés (zéro dans la bande, max/2 par segment) :
#       la descente suit un substitut lisse — par point jugé, √(poids du point) × excès / max(σ, plancher), le poids
#       étant celui du segment divisé par son nombre de points, ou la moitié du poids du segment pour le point qui porte le
#       segment par max/2 (poids figés au point courant de l'itération) ; le décalage δ / 0,35 ; l'excès des portes 3 et 4
#       hors de leur intervalle, rapporté à 0,10 — et un pas n'est accepté que si la chaîne MESURÉE fait mieux sur le vrai
#       score. Jacobienne par différences finies (une chaîne complète par jauge),
#       quatre amortissements joués ensemble. Clic qui plante : rejet. Clic qui gèle là où la porte 2 l'interdit (dates lues
#       dans le critère de la chaîne de départ) : la chaîne s'arrête à ce clic et elle est rejetée de même.
#       Résolution numérique : un bit d'arrondi sur une jauge déplace la chaîne de 0,02 °C rms par point et le score de 0,14
#       (REGLAGE § 2.1 ; la chaîne elle-même est déterministe). Le flou est le plus grand déplacement du substitut mesuré
#       entre chaînes à un bit près. Une jauge dont le pas de différence finie déplace le substitut de moins de 5 fois ce flou
#       reste figée à l'itération — de moins de 3 fois si sa colonne est une direction distincte (cosinus < 0,9 avec toute
#       colonne libre) ; la recherche s'arrête, sur le point courant, dès que le meilleur essai gagne moins de 0,3.
#       Colinéarité : le cosinus des colonnes libres est affiché ; --figer laisse des jauges à leur départ (aucune chaîne jouée
#       pour elles), pour ne pas déplacer plusieurs jauges que le critère ne départage pas.
#       Chaque chaîne est gardée dans _cache/ (clé = les 9 %) : relancer reprend là où on s'était arrêté.
#       Usage : python3 -I reglage.py [--iterations 4] [--m1 2] [--m4 2] [--figer CLÉ,CLÉ] [--groupes] [--jacobienne] [--points …]
#       --points "17,17,…;25,25,…" : joue et juge ces points (les 9 %, dans l'ordre des jauges), sans recherche.
#       --groupes : les jauges d'un même groupe (FROID, CHAUD, SUBTIL) bougent ensemble, comme dans le moteur (baryByGroup).
#       --jacobienne : s'arrête après la jacobienne et ses cosinus (l'effet de chaque jauge), sans jouer de pas.
#       Sorties : _journal/reglage.tsv (une ligne par chaîne), _journal/etat.json (meilleur point), stdout.
# Version 2.6.0
# Date: [December 09, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import argparse, concurrent.futures as cf, hashlib, json, math, os, re, subprocess, sys, tempfile, threading, time
HERE = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
BANC = os.path.join(RACINE, 'CO2', 'scripts', 'bench_headless')
CACHE = os.path.join(HERE, '_cache'); JOURNAL = os.path.join(HERE, '_journal')
CRITERE = os.path.join(RACINE, 'CO2', 'scripts', 'cyan', 'critere', 'critere.js')
H_FD = 10.0          # [%] pas des différences finies
ECHELLE = 25.0       # [%] échelle du rappel vers le départ
LAMBDA = 0.1         # poids du rappel, en points de score (déplacer une jauge de 25 % coûte 0,1 : ≈ 1 % du score de départ)
PENALITE_PORTE = 100.0   # points de score ajoutés par porte fermée (un réglage incompatible ne gagne jamais)
SIGMA_PORTE = 0.10   # [K] ou [W/m²] échelle de l'excès des portes 3 et 4 dans le substitut lisse
FLOU_R = 0.088       # plus grande norme du déplacement du substitut (sans le rappel) mesurée entre chaînes à un bit près (REGLAGE § 2.1)
                     # (exposant de l'ozone, REGLAGE § 2.1 : ordre de grandeur, une paire) — la résolution numérique dans l'unité des colonnes
SIGNAL_MIN = 5.0     # une colonne de la jacobienne ne compte que si le substitut y bouge de plus de SIGNAL_MIN × FLOU_R…
SIGNAL_DISTINCT = 3.0   # … ou de plus de SIGNAL_DISTINCT × FLOU_R si elle est une direction distincte des colonnes libres
COS_DISTINCT = 0.9   # direction distincte : |cosinus| sous ce seuil avec toute colonne libre
GAIN_MIN = 0.3       # [points de score] deux fois l'écart de score mesuré entre ces deux chaînes : en deçà, un gain n'est pas un résultat
DEPART = threading.Lock()
GEL = {'seuil': None, 'interdit': []}   # arrêt sur gel : rien d'interdit avant le critère de la chaîne de départ (main)


def cibles():
    """[(clé, groupe de jauge)] dans l'ordre de FINE_TUNING_BOUNDS, et le % de départ (baryByGroup de initDATA.js)."""
    js = ("const vm=require('vm'),fs=require('fs');const w={};w.window=w;vm.createContext(w);"
          "vm.runInContext(fs.readFileSync(%r,'utf8'),w);"
          "process.stdout.write(JSON.stringify(w.FINE_TUNING_BOUNDS.targets.map(t=>[t.key,t.baryGroup])))"
          % os.path.join(RACINE, 'API_BILAN', 'config', 'fine_tuning_bounds.js'))
    T = json.loads(subprocess.check_output(['node', '-e', js], text=True))
    src = open(os.path.join(RACINE, 'API_BILAN', 'data', 'initDATA.js'), encoding='utf-8').read()
    # baryByGroup : familles (FROID, CHAUD, SUBTIL) puis une clé par paramètre hors famille (tuning.js : une clé posée l'emporte)
    corps = re.search(r"baryByGroup:\s*\{(.*?)\}", src, re.S).group(1)
    bg = {k.strip("'\" "): float(v) for k, v in re.findall(r"([^\s,{]+)\s*:\s*([\d.]+)", corps)}
    return T, [bg[k] if k in bg else bg[g] for k, g in T]


def cle(p):
    return hashlib.sha1(json.dumps([round(x, 3) for x in p]).encode()).hexdigest()[:12]


def chaine(p, cles, hote):
    """Une chaîne ⚫ → 2025 aux jauges p (dans le cache si déjà jouée). → dict __COURBE__."""
    f = os.path.join(CACHE, cle(p) + '.json')
    if os.path.exists(f):
        return json.load(open(f, encoding='utf-8'))
    jauges = {k: round(x, 3) for (k, _), x in zip(cles, p)}
    js = 'window.__JAUGES__ = ' + json.dumps(jauges) + ';\nwindow.__GEL__ = ' + json.dumps(GEL) + ';\n' + open(os.path.join(HERE, 'chaine_jauges.js'), encoding='utf-8').read()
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
    """Le critère sur la chaîne C : score, portes, et le vecteur du substitut lisse (voir l'en-tête)."""
    hors = sorted({g for q in C['points'] for g in q['hors']})
    M = {'plante': C.get('plante'), 'T': [q['T'] for q in C['points']], 'hors_gaz': hors, 'n_hors': sum(1 for q in C['points'] if q['hors'])}
    if M['plante']:
        return M
    with tempfile.TemporaryDirectory() as d:
        fjs, fjson = os.path.join(d, 'chaine.js'), os.path.join(d, 'critere.json')
        with open(fjs, 'w', encoding='utf-8') as o:
            o.write('window.HISTOIRE = window.HISTOIRE || {};\nwindow.HISTOIRE.modele = '
                    + json.dumps({'mode': C['mode'], 'bary': C['jauges'], 'points': C['points']}, ensure_ascii=False) + ';\n')
        subprocess.run(['node', CRITERE, fjs, '--json', fjson], check=True, stdout=subprocess.DEVNULL)
        R = json.load(open(fjson, encoding='utf-8'))
    S = R['segments']
    u = [q['e'] / max(q['sigma'], 0.2) for q in R['points']]
    # Poids de chaque point dans le substitut : poids du segment / n, ou poids / 2 pour le point qui porte le segment (max/2).
    w = []
    for q, v in zip(R['points'], u):
        g = S[q['segment']]['score']
        porte = g['max'] / 2 > g['moyenne'] and v * v == g['max']
        w.append(g['poids'] * (0.5 if porte else 1 / g['n']))
    z = [R['delta'] / 0.35]
    P = R['portes']
    for g, (lo, hi) in ((P[2], (P[2].get('cyan', 0) - 2 * P[2].get('sigma', 0), P[2].get('cyan', 0) + 2 * P[2].get('sigma', 0))), (P[3], tuple(P[3]['reference']))):
        m = g.get('modele')
        z.append(0.0 if m is None else (min(0.0, m - lo) + max(0.0, m - hi)) / SIGMA_PORTE)
    M.update({'u': u, 'w': w, 'z': z, 'N': len(R['points']), 'score': R['total'], 'delta': R['delta'], 'verdict': R['verdict'],
              'portes': ''.join('✅' if g['ok'] is True else '❌' if g['ok'] is False else '⬜' for g in P),
              'fermees': sum(1 for g in P if g['ok'] is False), 'gel': {'seuil': P[1]['seuil'], 'interdit': P[1]['interdit']},
              'segments': {k: round(v['score']['penalite'], 3) for k, v in S.items()}})
    return M


def residu(p, p0, M, w):
    """Vecteur du moindre carré : le substitut lisse du score (poids w, ceux du point courant), δ et portes, puis le rappel vers p0."""
    return [math.sqrt(a) * v for a, v in zip(w, M['u'])] + M['z'] + [math.sqrt(LAMBDA) * (x - x0) / ECHELLE for x, x0 in zip(p, p0)]


def F(p, p0, M):
    if M['plante']:
        return math.inf
    return M['score'] + PENALITE_PORTE * M['fermees'] + LAMBDA * sum(((x - x0) / ECHELLE) ** 2 for x, x0 in zip(p, p0))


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
            o.write('heure\trôle\t' + '\t'.join(k for k, _ in CLES) + '\tscore\tδ\tportes 1-4\tF\tsegments\tplante\tgaz hors fourchette\tpoints hors\thôte\tdurée_s\n')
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
    with DEPART:   # un lancement à la fois : plusieurs ssh ouverts dans la même seconde vers le M4, l'un d'eux échoue
        time.sleep(5)
    try:
        C = chaine(p, CLES, hote)
    finally:
        slots.put(hote)
    M = mesure(C)
    v = F(p, p0, M)
    if M['plante']:
        journal('\t'.join([time.strftime('%H:%M:%S'), role] + ['%.2f' % x for x in p] + ['', '', '', 'inf', '', str(M['plante']) + ' @ ' + str(C.get('au')),
                           ' '.join(M['hors_gaz']), str(M['n_hors']), C['hote'], str(C['duree_s'])]))
        print('  %-14s PLANTE %s (%s)' % (role, M['plante'], C.get('au')), flush=True)
        return M, v
    journal('\t'.join([time.strftime('%H:%M:%S'), role] + ['%.2f' % x for x in p]
                      + ['%.3f' % M['score'], '%+.2f' % M['delta'], M['portes'], '%.3f' % v, json.dumps(M['segments'], ensure_ascii=False), '',
                         ' '.join(M['hors_gaz']), str(M['n_hors']), C['hote'], str(C['duree_s'])]))
    print('  %-14s F %8.3f  score %.3f  δ %+.2f  portes %s' % (role, v, M['score'], M['delta'], M['portes']), flush=True)
    return M, v


def main():
    global CLES
    ap = argparse.ArgumentParser()
    ap.add_argument('--iterations', type=int, default=4)
    ap.add_argument('--m1', type=int, default=2); ap.add_argument('--m4', type=int, default=2)
    ap.add_argument('--figer', default='', help='jauges laissées à leur départ, séparées par des virgules (raison : REGLAGE § 2)')
    ap.add_argument('--groupes', action='store_true', help='les jauges d\'un groupe bougent ensemble (FROID, CHAUD, SUBTIL)')
    ap.add_argument('--points', default='', help='points à jouer et juger, sans recherche : les 9 %% séparés par des virgules, les points par des points-virgules')
    ap.add_argument('--jacobienne', action='store_true', help='jacobienne seule : aucun pas joué')
    a = ap.parse_args()
    import queue
    os.makedirs(CACHE, exist_ok=True)
    CLES, p0 = cibles()
    print('jauges :', ', '.join('%s (%s) %.0f %%' % (k, g, x) for (k, g), x in zip(CLES, p0)), flush=True)
    figees = [k for k in a.figer.split(',') if k]
    for k in figees:
        if k not in [c[0] for c in CLES]:
            raise SystemExit('--figer : jauge inconnue ' + k)
    actifs = [j for j, c in enumerate(CLES) if c[0] not in figees]
    # Directions de recherche : chaque jauge libre ; ou, avec --groupes, les jauges libres d'un même groupe déplacées ENSEMBLE
    # (ce que le moteur sait poser : DATA['🎚️'].baryByGroup).
    if a.groupes:
        DIRS = [(g, [j for j in actifs if CLES[j][1] == g]) for g in dict.fromkeys(c[1] for c in CLES)]
        DIRS = [d for d in DIRS if d[1]]
    else:
        DIRS = [(CLES[j][0], [j]) for j in actifs]
    if figees:
        print('figées à leur départ (--figer) :', ', '.join(figees), flush=True)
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
        GEL.update(M['gel'])   # dès maintenant, une chaîne qui gèle à un clic interdit par la porte 2 s'arrête à ce clic
        print('arrêt sur gel : sous %g °C à %d dates de clic sur %d' % (GEL['seuil'], len(set(GEL['interdit'])), M['N']), flush=True)
        if a.points:
            # Points donnés : joués, jugés, notés au journal ; aucune recherche.
            pts = [[float(x) for x in q.split(',')] for q in a.points.split(';')]
            for q in pts:
                if len(q) != len(p0):
                    raise SystemExit('--points : %d valeurs attendues par point' % len(p0))
            evaluer_lot(pts, ['point %d' % (k + 1) for k in range(len(pts))], pool, slots, p0)
            return
        mu = 1.0
        for it in range(1, a.iterations + 1):
            print('itération %d : F %.3f, score %.3f, δ %+.2f, portes %s' % (it, Fp, M['score'], M['delta'], M['portes']), flush=True)
            # Jacobienne : une chaîne par DIRECTION (une jauge ; ou, avec --groupes, toutes les jauges d'un groupe ensemble),
            # pas +H (−H si une jauge de la direction est en butée haute).
            pts, hs = {}, {}
            for d, (nom, membres) in enumerate(DIRS):
                hs[d] = H_FD if all(p[j] + H_FD <= 100 for j in membres) else -H_FD
                pts[d] = list(p)
                for j in membres:
                    pts[d][j] += hs[d]
            res = evaluer_lot([pts[d] for d in range(len(DIRS))], ['J%d %s' % (it, nom[:10]) for nom, _ in DIRS], pool, slots, p0)
            r0 = residu(p, p0, M, M['w'])
            J = [[0.0] * len(DIRS) for _ in r0]
            libres = [False] * len(DIRS)
            n = len(r0) - len(p)
            normes = {}
            for d, (Mj, _) in enumerate(res):
                nom = DIRS[d][0]
                if Mj['plante'] or Mj['N'] != M['N']:
                    # cette direction fait planter ou change la chaîne : on ne la bouge pas à cette itération
                    print('  %s figée à cette itération (%s)' % (nom, Mj['plante'] or 'points différents'), flush=True)
                    continue
                # Réponse du substitut au pas (sans le terme de rappel), face à la résolution numérique de la chaîne.
                # Jugée sur le substitut et non sur les ΔT : un clic qui saute en restant dans la bande (deux états gelés) n'y pèse pas.
                rj = residu(pts[d], p0, Mj, M['w'])
                normes[d] = math.sqrt(sum((x - y) ** 2 for x, y in zip(rj[:n], r0[:n])))
                dT = sorted(abs(x - y) for x, y in zip(Mj['T'], M['T'], strict=True))
                print('  %s à %+g %% : substitut déplacé de %.3f (%.1f × le flou), |ΔT| médian %.2f °C, score %+.2f, portes %s'
                      % (nom, hs[d], normes[d], normes[d] / FLOU_R, dT[len(dT) // 2], Mj['score'] - M['score'], Mj['portes']), flush=True)
                for i in range(len(r0)):
                    J[i][d] = (rj[i] - r0[i]) / hs[d]

            def cosinus(x, y):
                return sum(J[i][x] * J[i][y] for i in range(n)) / math.sqrt(sum(J[i][x] ** 2 for i in range(n)) * sum(J[i][y] ** 2 for i in range(n)))
            # Garde du flou. Sous SIGNAL_MIN × FLOU_R, une colonne ne porte que le flou et le pas serait arbitraire dans sa direction ;
            # entre SIGNAL_DISTINCT et SIGNAL_MIN, elle n'est gardée que si elle apporte un degré de liberté de plus (direction distincte
            # de toute colonne libre), les plus fortes d'abord.
            for d in sorted(normes, key=lambda d: -normes[d]):
                if normes[d] >= SIGNAL_MIN * FLOU_R:
                    libres[d] = True
                elif normes[d] >= SIGNAL_DISTINCT * FLOU_R and all(abs(cosinus(d, y)) < COS_DISTINCT for y in range(len(DIRS)) if libres[y]):
                    libres[d] = True
                    print('  %s gardée : direction distincte, substitut déplacé de plus de %g × le flou' % (DIRS[d][0], SIGNAL_DISTINCT), flush=True)
                else:
                    print('  %s figée à cette itération (substitut déplacé de moins de %g × le flou%s)'
                          % (DIRS[d][0], SIGNAL_DISTINCT if normes[d] < SIGNAL_DISTINCT * FLOU_R else SIGNAL_MIN, '' if normes[d] < SIGNAL_DISTINCT * FLOU_R else ', direction déjà prise'), flush=True)
            # Colinéarité (sans le rappel) : deux directions à cosinus proche de 1 n'en font qu'une pour le critère ; le pas les
            # déplacerait toutes deux sans que rien ne les départage (voir --figer, --groupes et REGLAGE § 2). Affichée pour toutes
            # les colonnes mesurées, libres ou non.
            for x in sorted(normes):
                for y in sorted(normes):
                    if x < y and normes[x] > 0 and normes[y] > 0:
                        c = cosinus(x, y)
                        print('  cosinus %s – %s : %.3f%s' % (DIRS[x][0], DIRS[y][0], c, '  ← une seule direction' if abs(c) > COS_DISTINCT else ''), flush=True)
            for d in range(len(DIRS)):
                if not libres[d]:
                    for i in range(len(r0)):
                        J[i][d] = 0.0
            if a.jacobienne:
                print('jacobienne seule : arrêt avant le pas', flush=True)
                break
            if not any(libres):
                print('aucune jauge libre à cette itération : arrêt sur le point courant', flush=True)
                break
            # Pas d'essai : quatre amortissements, joués ensemble ; le meilleur gagne s'il fait mieux que p de plus que le bruit.
            mus = [mu / 10, mu, mu * 10, mu * 100]
            essais = []
            for m_ in mus:
                Dd = pas_lm(J, r0, m_, DIRS, libres)
                D = [0.0] * len(p)
                for (_, membres), v in zip(DIRS, Dd):
                    for j in membres:
                        D[j] = v
                essais.append(borne([x + d for x, d in zip(p, D)]))
            res = evaluer_lot(essais, ['essai%d μ=%g' % (it, m_) for m_ in mus], pool, slots, p0)
            k = min(range(len(mus)), key=lambda i: res[i][1])
            gain = Fp - res[k][1]
            if 0 < gain < GAIN_MIN:
                print('  meilleur essai (μ %g) : gain %.3f sous le bruit du score (%g) : pas rejeté' % (mus[k], gain, GAIN_MIN), flush=True)
                print('convergé à la résolution du bruit : arrêt sur le point courant', flush=True)
                break
            if gain >= GAIN_MIN:
                p, (M, Fp), mu = essais[k], res[k], mus[k]
                rappel = LAMBDA * sum(((x - x0) / ECHELLE) ** 2 for x, x0 in zip(p, p0))
                print('  pas accepté (μ %g) : F −%.3f ; rappel vers le départ %.3f, score %.3f' % (mus[k], gain, rappel, M['score']), flush=True)
                json.dump({'jauges': {c[0]: round(x, 2) for c, x in zip(CLES, p)}, 'F': Fp, 'score': M['score'], 'delta': M['delta'],
                           'portes': M['portes'], 'verdict': M['verdict'], 'segments': M['segments'], 'gaz_hors': M['hors_gaz'], 'iteration': it},
                          open(os.path.join(JOURNAL, 'etat.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            else:
                mu *= 100
                print('  aucun essai ne fait mieux : μ → %g' % mu, flush=True)
        print('MEILLEUR :', {c[0]: round(x, 2) for c, x in zip(CLES, p)}, 'F %.3f score %.3f δ %+.2f portes %s' % (Fp, M['score'], M['delta'], M['portes']), flush=True)
    finally:
        pool.shutdown(wait=True)
        if tunnel:
            tunnel.terminate(); tunnel.wait()


if __name__ == '__main__':
    main()
