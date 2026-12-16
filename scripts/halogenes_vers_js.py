# File: CO2/scripts/halogenes_vers_js.py
# Desc: Engendre data/halogenes.js du moteur : pour chaque gaz halogéné retenu, la fraction molaire MESURÉE par année
#       (NOAA GML 1979–2025 ; avant la première mesure, reconstruction de Meinshausen et al. 2017 lue dans RCMIP) et la section
#       efficace de LABORATOIRE (base d'AER pour LBLRTM), moyennée par pas de 1 cm⁻¹ de 500 à 1500 cm⁻¹, une table par
#       température mesurée. Usage : python3 -I halogenes_vers_js.py <_donnees_brutes> <sortie.js>
#       Les fichiers AER sont pris par préfixe de bande (l'index FSCDXS de la base n'est pas lu : il n'énumère pas HFC6AT4,
#       AT7, BT4, BT7, mêmes mesures). Le bruit de fond des fichiers larges, redressé à ≥ 0 par la base, est gardé tel quel.
#       Masse molaire M et durée de vie tau de chaque gaz : table de Hodnebrog et al. 2020 (bilan de masse après 2025,
#       chimie/halogenes.js).
# Version 1.2.0 — masse molaire et durée de vie par gaz (Hodnebrog et al. 2020).
# Date: 2026-12-16
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import csv
import re
import sys
from pathlib import Path

BRUT = Path(sys.argv[1])
SORTIE = Path(sys.argv[2])
NU0, NU1 = 500, 1500          # [cm⁻¹] domaine gardé (fenêtre et ses bords : là où le rayonnement de la Terre est fort)
UNITE = 1e-22                 # [cm²/molécule] par unité entière écrite
T_MIN, T_MAX = 180.0, 330.0   # [K] températures de laboratoire gardées (celles de l'atmosphère)

# nom publié : (colonne NOAA, variable RCMIP, formule, préfixes des fichiers AER par bande) ; la formule est aussi la clé de la
# table de Hodnebrog et al. 2020 (colonne Formula)
GAZ = [
    ('CFC-12', 'CFC-12', 'Montreal Gases|CFC|CFC12', 'CCl2F2', ['F12A', 'F12B']),
    ('CFC-11', 'CFC-11', 'Montreal Gases|CFC|CFC11', 'CCl3F', ['F11A', 'F11B']),
    ('HCFC-22', 'HCFC-22', 'Montreal Gases|HCFC22', 'CHClF2', ['HCF3A', 'HCF3B', 'HCF3C']),
    ('HFC-134a', 'HFC-134a', 'F-Gases|HFC|HFC134a', 'CH2FCF3', ['HFC2A', 'HFC2B']),
    ('CFC-113', 'CFC-113', 'Montreal Gases|CFC|CFC113', 'CCl2FCClF2', ['F113A', 'F113B']),
    ('CCl4', 'CCl4', 'Montreal Gases|CCl4', 'CCl4', ['CCL4']),
    ('HFC-125', 'HFC-125', 'F-Gases|HFC|HFC125', 'CHF2CF3', ['HFC1A']),
    ('HFC-23', 'HFC-23', 'F-Gases|HFC|HFC23', 'CHF3', ['CHF3A']),
    ('SF6', 'SF6', 'F-Gases|SF6', 'SF6', ['SF6A']),
    ('HFC-143a', 'HFC-143a', 'F-Gases|HFC|HFC143a', 'CH3CF3', ['HFC3A', 'HFC3B', 'HFC3C']),
    ('HFC-32', 'HFC-32', 'F-Gases|HFC|HFC32', 'CH2F2', ['HFC6A', 'HFC6B']),
    ('HCFC-141b', 'HCFC-141b', 'Montreal Gases|HCFC141b', 'CH3CCl2F', ['HCF1A', 'HCF1B', 'HCF1C']),
    ('HCFC-142b', 'HCFC-142b', 'Montreal Gases|HCFC142b', 'CH3CClF2', ['HCF2A']),
]


def lire_xs(chemin):
    """(nu1, nu2, T, P_torr, [σ]) d'un fichier AER : en-tête puis valeurs à pas constant."""
    lignes = chemin.read_text(encoding='latin-1').splitlines()
    tete = lignes[0].split()
    nu1, nu2, n, T, P = float(tete[1]), float(tete[2]), int(tete[3]), float(tete[4]), float(tete[5])
    v = [float(x) for l in lignes[1:] for x in l.split()]
    if not 0 <= len(v) - n < 10:   # la dernière ligne est complétée à dix champs dans certains fichiers
        raise SystemExit('%s : %d valeurs lues pour %d annoncées' % (chemin.name, len(v), n))
    return nu1, nu2, T, P, v[:n]


def moyennes_par_pas(nu1, nu2, v):
    """Moyenne de σ(ν) (linéaire entre les points, nulle hors [nu1, nu2]) sur chaque pas [NU0 + k, NU0 + k + 1)."""
    n = len(v)
    dv = (nu2 - nu1) / (n - 1)
    cumul = [0.0]
    for i in range(1, n):
        cumul.append(cumul[-1] + 0.5 * (v[i - 1] + v[i]) * dv)

    def integrale(nu):   # ∫ de nu1 à nu
        if nu <= nu1:
            return 0.0
        if nu >= nu2:
            return cumul[-1]
        x = (nu - nu1) / dv
        i = int(x)
        f = x - i
        return cumul[i] + (v[i] + 0.5 * f * (v[i + 1] - v[i])) * f * dv
    return [integrale(NU0 + k + 1) - integrale(NU0 + k) for k in range(NU1 - NU0)]


def sections(prefixes):
    """{T: [σ moyen par pas]} : somme des bandes ; une bande sans jeu à T prend son jeu le plus proche (déclaré)."""
    bandes = []
    for p in prefixes:
        fichiers = sorted(f for f in (BRUT / 'aer_cross_sections/depot/xs').iterdir() if re.fullmatch(re.escape(p) + r'(T\d)?', f.name))
        if not fichiers:
            raise SystemExit('aucun fichier AER pour ' + p)
        jeux = {}
        for f in fichiers:
            nu1, nu2, T, P, v = lire_xs(f)
            if T_MIN <= T <= T_MAX and T not in jeux:
                jeux[T] = (moyennes_par_pas(nu1, nu2, v), f.name, P, nu1, nu2)
        bandes.append(jeux)
    temperatures = sorted(set(T for j in bandes for T in j))
    out, note = {}, []
    for T in temperatures:
        s = [0.0] * (NU1 - NU0)
        for j in bandes:
            Tp = min(j, key=lambda t: abs(t - T))
            if Tp != T:
                note.append('%s à %g K pour %g K' % (j[Tp][1], Tp, T))
            s = [a + b for a, b in zip(s, j[Tp][0])]
        out[T] = [max(0.0, x) for x in s]
    fichiers = ['%s (%g K, %g torr, %.1f–%.1f)' % (j[T][1], T, j[T][2], j[T][3], j[T][4]) for j in bandes for T in sorted(j)]
    return out, note, fichiers


def noaa():
    """{colonne: {an: ppt}} — la moyenne annuelle étiquetée an,5 par la NOAA est celle de l'année an."""
    lignes = list(csv.reader((BRUT / 'noaa_aggi_fractions/NOAA_MoleFractions_2026.csv').open(encoding='cp1252')))
    tete = next(l for l in lignes if len(l) > 3 and l[1] == 'CO2')
    out = {c: {} for c in tete[1:]}
    for l in lignes:
        if re.fullmatch(r'\d{4}\.5', l[0]):
            for c, x in zip(tete[1:], l[1:]):
                if x not in ('nd', ''):
                    out[c][int(float(l[0]))] = float(x)
    return out


def rcmip(variables):
    """{variable: {an: ppt}} de l'historique (scénario ssp245, monde : identique entre scénarios jusqu'en 2014)."""
    out = {}
    with (BRUT / 'rcmip_v5_1_0/rcmip-concentrations-annual-means-v5-1-0.csv').open(encoding='utf-8') as f:
        r = csv.reader(f)
        h = next(r)
        for l in r:
            d = dict(zip(h[:7], l[:7]))
            v = d['Variable'].replace('Atmospheric Concentrations|', '')
            if d['Scenario'] == 'ssp245' and d['Region'] == 'World' and v in variables:
                if d['Unit'] != 'ppt':
                    raise SystemExit(v + ' : unité ' + d['Unit'])
                out[v] = {int(a): float(x) for a, x in zip(h[7:], l[7:]) if x != '' and int(a) <= 2014}
    return out


def hodnebrog():
    """{formule: (M [kg/mol], τ [an])} — une ligne par formule parmi celles de GAZ, sinon arrêt."""
    veux, out = {g[3] for g in GAZ}, {}
    with (BRUT / 'hodnebrog2020_ar6/hodnebrog20.csv').open(encoding='utf-8-sig') as f:
        r = csv.reader(f)
        h = next(r)
        if h[3:6] != ['Formula', 'Molar mass', 'Lifetime (yr)']:
            raise SystemExit('hodnebrog20.csv : colonnes ' + ', '.join(h[3:6]))
        for l in r:
            if l[3] in veux:
                if l[3] in out:
                    raise SystemExit('hodnebrog20.csv : formule en double ' + l[3])
                out[l[3]] = (float(l[4]), float(l[5]))
    return out


def chiffres(x):
    return ('%.4g' % x) if x else '0'


N, R, HOD = noaa(), rcmip([g[2] for g in GAZ]), hodnebrog()
blocs, journal = [], []
for nom, col, var, formule, prefixes in GAZ:
    S, note, fichiers = sections(prefixes)
    mesure = N[col]
    premier = min(mesure)
    recon = R[var]
    debut = next(a for a in sorted(recon) if recon[a] > 0 and a >= 1900) - 1   # dernière année nulle de la reconstruction, 1899 au plus tôt
    avant = [a for a in range(debut, premier) if a == debut or a % 5 == 0]
    ans = avant + sorted(mesure)
    # Premier point à 0 : avant lui le gaz est absent du moteur à toute époque (chimie/halogenes.js pptEn). Deux gaz ont un
    # fond non nul en 1899 dans la reconstruction (CCl₄ 0,025 ppt, HFC-32 3e-4 ppt ; ≈ 2e-6 W/m²) : il n'est pas porté.
    fond = recon[debut]
    ppt = [0.0] + [recon[a] for a in avant[1:]] + [mesure[a] for a in sorted(mesure)]
    Ts = sorted(S)
    k0 = min(k for T in Ts for k, x in enumerate(S[T]) if x >= 0.5 * UNITE)
    k1 = max(k for T in Ts for k, x in enumerate(S[T]) if x >= 0.5 * UNITE) + 1
    tables = ['[' + ','.join(str(round(x / UNITE)) for x in S[T][k0:k1]) + ']' for T in Ts]
    M, tau = HOD[formule]
    blocs.append("    '%s': { formule: '%s', M: %r, tau: %r, an: [%s], ppt: [%s], premiereMesure: %d,\n        nu0: %d, T: [%s], s: [\n        %s] }" % (
        nom, formule, M, tau, ','.join(str(a) for a in ans), ','.join(chiffres(x) for x in ppt), premier,
        NU0 + k0, ','.join('%g' % T for T in Ts), ',\n        '.join(tables)))
    integrales = ' ; '.join('%g K : %.3g' % (T, sum(S[T]) * 1e17) for T in Ts)
    journal.append('%-10s %s | M %g kg/mol, τ %g ans | bandes %d–%d cm⁻¹ | ∫σ dν [1e-17 cm² cm⁻¹] %s\n           reconstruction %d → %d (%s ppt en %d pour %s mesurés) ; 2000 : %s ppt, 2025 : %s ppt%s\n           %s' % (
        nom, formule, M, tau, NU0 + k0, NU0 + k1, integrales, debut, premier - 1, chiffres(recon.get(premier, float('nan'))), premier,
        chiffres(mesure[premier]), chiffres(mesure.get(2000, 0)), chiffres(mesure[2025]),
        ('\n           bande sans jeu à la température : ' + ', '.join(note)) if note else '', ' ; '.join(fichiers))
        + ('\n           fond de %d non porté : %s ppt' % (debut, chiffres(fond)) if fond > 0 else ''))

SORTIE.write_text("""// File: API_BILAN/data/halogenes.js
// Desc: GAZ HALOGÉNÉS (CFC, HCFC, HFC, CCl₄, SF₆) : fraction molaire par année et section efficace d'absorption infrarouge.
//       an / ppt : moyenne annuelle du globe, air sec [ppt]. À partir de premiereMesure : 📡 NOAA GML (fichier de l'AGGI,
//       NOAA_MoleFractions_2026.csv ; la moyenne étiquetée an,5 est celle de l'année an). Avant : reconstruction de Meinshausen
//       et al. 2017 (Geosci. Model Dev. 10:2057 ; air des névés, air archivé, inventaires d'émission), lue dans RCMIP v5.1.0,
//       tous les 5 ans depuis sa dernière année nulle (1899 au plus tôt). Le premier point de chaque gaz vaut 0 : avant lui le
//       gaz est absent à toute époque (le fond de 1899 de la reconstruction, CCl₄ 0,025 ppt et HFC-32 3e-4 ppt, n'est pas porté).
//       s[iT][k] : section efficace de LABORATOIRE [UNITE cm²/molécule], moyenne sur le pas [nu0 + k, nu0 + k + 1) cm⁻¹
//       (l'intégrale de bande est gardée), aux températures T [K] des mesures ; base d'AER pour LBLRTM (Massie et al. 1985 et
//       1991, NCAR/TN-258 et TN-358 ; HITRAN 2012 ; PNNL), domaine %d–%d cm⁻¹. Hors des tables : 0. Le bruit de fond des
//       fichiers larges, redressé à ≥ 0 par la base, est gardé (⚠️ déclaré : jusqu'à 2,3 %% de l'intégrale du SF₆ dans la fenêtre).
//       M [kg/mol] : masse molaire ; tau [an] : durée de vie dans l'atmosphère, tenue constante (table de Hodnebrog et al. 2020,
//       Rev. Geophys. 58:e2019RG000691, durées de vie de l'évaluation WMO 2018) — bilan de masse après 2025, chimie/halogenes.js.
//       Engendré par CO2/scripts/halogenes_vers_js.py — ne pas éditer. Sources : _donnees_brutes/{noaa_aggi_fractions, rcmip_v5_1_0, aer_cross_sections, hodnebrog2020_ar6}.
// Version 1.2.0
// Date: 2026-12-16
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HALOGENES_DATA = { UNITE: %g, GAZ: {
%s
} };
""" % (NU0, NU1, UNITE, ',\n'.join(blocs)), encoding='utf-8')
print('\n'.join(journal))
print('→ %s : %d octets' % (SORTIE, SORTIE.stat().st_size))
