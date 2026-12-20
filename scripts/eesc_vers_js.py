# File: CO2/scripts/eesc_vers_js.py
# Desc: Engendre data/eesc.js du moteur : ce qu'il faut, en plus des gaz halogénés du transfert (data/halogenes.js), pour le
#       chlore stratosphérique équivalent (EESC) de Newman et al. 2007, dont l'ozone stratosphérique des scénarios remonte
#       (radiative/solaire.js ozoneDeLaDate) :
#         · les atomes de chlore et de brome et la fraction libérée à l'âge moyen de 3 ans de chaque espèce comptée (table 1) ;
#         · les gaz de l'EESC absents du transfert (CH₃CCl₃, halons 1211, 1301, 2402, bromure et chlorure de méthyle) : fractions
#           MESURÉES de 2018 à 2025, masse molaire et durée de vie (Hodnebrog et al. 2020), pour leur bilan de masse après 2025 ;
#         · l'EESC moyen de 1964–1980 (le zéro de la loi), des fractions reconstruites de Meinshausen et al. 2017 (RCMIP).
#       Usage (depuis CO2/) : python3 -I scripts/eesc_vers_js.py ../_donnees_brutes ../API_BILAN/data/eesc.js
# Version 1.1.0 — CH₃CCl₃ compté (40 ppt d'EESC dans le zéro de 1964–1980).
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import csv
import sys
from pathlib import Path

BRUT, SORTIE = Path(sys.argv[1]), Path(sys.argv[2])
AGE = 3          # [an] âge moyen de l'air de la stratosphère des latitudes moyennes (Newman et al. 2007, table 1, colonne 3 ans)
ALPHA_BR = 60    # efficacité du brome par rapport au chlore (Newman et al. 2007, § 2)
# nom : (formule, n_Cl, n_Br, f à 3 ans) — Newman et al. 2007, table 1, lue dans le PDF (_donnees_brutes/newman2007_eesc).
# Comptées : treize espèces de la table ; CFC-114 (3,3 ppt d'EESC au pic), CFC-115 (0,7) et Halon-1202 (0,4) ne le sont pas :
# ils pèsent presque autant dans le zéro (1964–1980) qu'en 2025, la loi n'en change pas de 0,02 DU (test WOUDC à 13 et à 15
# espèces, _sondes/r211_ozone_strato/woudc_13.out).
NEWMAN = {
    'CFC-11': ('CCl3F', 3, 0, 0.47), 'CFC-12': ('CCl2F2', 2, 0, 0.23), 'CFC-113': ('CCl2FCClF2', 3, 0, 0.29),
    'CCl4': ('CCl4', 4, 0, 0.56), 'CH3CCl3': ('CH3CCl3', 3, 0, 0.67), 'HCFC-22': ('CHClF2', 1, 0, 0.13), 'HCFC-141b': ('CH3CCl2F', 2, 0, 0.08),
    'HCFC-142b': ('CH3CClF2', 1, 0, 0.01), 'Halon-1211': ('CBrClF2', 1, 1, 0.62), 'Halon-1301': ('CBrF3', 0, 1, 0.28),
    'Halon-2402': ('CBrF2CBrF2', 0, 2, 0.65), 'CH3Br': ('CH3Br', 0, 1, 0.60), 'CH3Cl': ('CH3Cl', 1, 0, 0.44)}
# Gaz de l'EESC absents du transfert : nom → (source des mesures, colonne, variable RCMIP des concentrations)
HORS_TRANSFERT = {'CH3CCl3': ('aggi', 'CH3CCl3', 'Montreal Gases|CH3CCl3'), 'Halon-1211': ('aggi', 'H-1211', 'Montreal Gases|Halon1211'), 'Halon-1301': ('aggi', 'H-1301', 'Montreal Gases|Halon1301'),
                  'Halon-2402': ('aggi', 'H-2402', 'Montreal Gases|Halon2402'), 'CH3Br': ('hats', 'CH3BR_GCMS_flask.txt', 'Montreal Gases|CH3Br'),
                  'CH3Cl': ('hats', 'CH3Cl_GCMS_flask.txt', 'Montreal Gases|CH3Cl')}
RCMIP_DANS_TRANSFERT = {'CFC-11': 'Montreal Gases|CFC|CFC11', 'CFC-12': 'Montreal Gases|CFC|CFC12', 'CFC-113': 'Montreal Gases|CFC|CFC113',
                        'CCl4': 'Montreal Gases|CCl4', 'HCFC-22': 'Montreal Gases|HCFC22', 'HCFC-141b': 'Montreal Gases|HCFC141b',
                        'HCFC-142b': 'Montreal Gases|HCFC142b'}
ANS = range(2018, 2026)
# Sites de fond de NOAA (flacons), moyenne simple des moyennes annuelles des sites mesurés l'année (au moins 9 des 11) : ❔ sans
# pondération par la latitude (pondérée en cos φ, CH₃Cl +9,9 ppt : ≈ 0,03 DU en 2050).
SITES = ['alt', 'brw', 'sum', 'mhd', 'nwr', 'kum', 'mlo', 'smo', 'cgo', 'psa', 'spo']


def aggi():
    """{colonne: {an: ppt}} — moyennes du globe NOAA (la moyenne étiquetée an,5 est celle de l'année an)."""
    lignes = list(csv.reader((BRUT / 'noaa_aggi_fractions/NOAA_MoleFractions_2026.csv').open(encoding='latin-1')))
    tete = lignes[2]
    out = {c: {} for c in tete[1:]}
    for l in lignes[4:]:
        if l and l[0][:2] in ('19', '20'):
            for c, x in zip(tete[1:], l[1:]):
                if x not in ('nd', ''):
                    out[c][int(float(l[0]))] = float(x)
    return out


def hats(fichier):
    """{an: ppt} — moyenne simple, sur les SITES de fond, de la moyenne annuelle de chaque site (flacons NOAA)."""
    lignes = [l.rstrip('\n').split('\t') for l in (BRUT / 'noaa_hats_methylhalides' / fichier).open(encoding='latin-1')]
    i = 5   # colonne de la fraction (en-tête : site, dec_date, date, wind_dir, wind_spd, gaz, gaz_sd)
    par = {}
    for l in lignes[2:]:
        if len(l) > i and l[0] in SITES and l[i] not in ('', 'nd') and float(l[i]) > 0:
            par.setdefault((l[0], int(float(l[1]))), []).append(float(l[i]))
    out = {}
    for an in ANS:
        m = [sum(par[(s, an)]) / len(par[(s, an)]) for s in SITES if (s, an) in par]
        if len(m) < 9:
            raise SystemExit('%s %d : %d sites seulement' % (fichier, an, len(m)))
        out[an] = sum(m) / len(m)
    return out


def rcmip(variables):
    """{variable: {an: ppt}} — concentrations « historical » de RCMIP v5.1.0 (Meinshausen et al. 2017), région World."""
    out = {}
    with (BRUT / 'rcmip_v5_1_0/rcmip-concentrations-annual-means-v5-1-0.csv').open(encoding='utf-8') as f:
        r = csv.reader(f)
        h = next(r)
        for l in r:
            d = dict(zip(h[:7], l[:7]))
            v = d['Variable'].replace('Atmospheric Concentrations|', '')
            if d['Scenario'] == 'historical' and d['Region'] == 'World' and v in variables:
                if d['Unit'] != 'ppt':
                    raise SystemExit(v + ' : unité ' + d['Unit'])
                out[v] = {int(a): float(x) for a, x in zip(h[7:], l[7:]) if x != ''}
    return out


def hodnebrog():
    """{formule: (M [kg/mol], τ [an])}."""
    out = {}
    with (BRUT / 'hodnebrog2020_ar6/hodnebrog20.csv').open(encoding='utf-8-sig') as f:
        r = csv.reader(f)
        h = next(r)
        if h[3:6] != ['Formula', 'Molar mass', 'Lifetime (yr)']:
            raise SystemExit('hodnebrog20.csv : colonnes ' + ', '.join(h[3:6]))
        for l in r:
            if l[3] in {v[0] for v in NEWMAN.values()}:
                out[l[3]] = (float(l[4]), float(l[5]))
    return out


A, HOD = aggi(), hodnebrog()
R = rcmip(set(RCMIP_DANS_TRANSFERT.values()) | {v[2] for v in HORS_TRANSFERT.values()})
var = dict(RCMIP_DANS_TRANSFERT, **{n: v[2] for n, v in HORS_TRANSFERT.items()})
poids = {n: (c + ALPHA_BR * b) * f for n, (_, c, b, f) in NEWMAN.items()}
# Zéro de la loi : EESC moyen des années 1964 à 1980, chacune lue AGE ans plus tôt.
zero = sum(sum(poids[n] * R[var[n]][an - AGE] for n in NEWMAN) for an in range(1964, 1981)) / 17
blocs = []
for nom, (src, col, _) in HORS_TRANSFERT.items():
    mes = {an: A[col][an] for an in ANS} if src == 'aggi' else hats(col)
    M, tau = HOD[NEWMAN[nom][0]]
    blocs.append("        '%s': { formule: '%s', M: %r, tau: %r, an: [%s], ppt: [%s] }" % (
        nom, NEWMAN[nom][0], M, tau, ','.join(str(a) for a in ANS), ','.join('%.4g' % mes[a] for a in ANS)))
facteurs = ',\n'.join("        '%s': { nCl: %d, nBr: %d, f: %r }" % (n, c, b, f) for n, (_, c, b, f) in NEWMAN.items())
SORTIE.write_text("""// File: API_BILAN/data/eesc.js
// Desc: CHLORE STRATOSPHÉRIQUE ÉQUIVALENT (EESC, Newman et al. 2007, Atmos. Chem. Phys. 7:4537, éq. 1 et table 1) : ce que
//       chimie/halogenes.js (eesc) lit en plus des gaz du transfert (data/halogenes.js).
//       · FACTEURS : atomes de chlore et de brome, fraction libérée f à l'âge moyen de l'air de AGE ans ; EESC = Σ (nCl + ALPHA_BR nBr)
//         f ρ(t − AGE). Comptées : treize espèces de la table 1 ; CFC-114, CFC-115 et Halon-1202 ne le sont pas (⚠️ déclaré :
//         4 ppt d'EESC, presque autant en 1964–1980 qu'en 2025 ; la remontée n'en change pas de 0,02 DU).
//       · GAZ : gaz de l'EESC absents du transfert, mesurés de 2018 à 2025 [ppt] : CH₃CCl₃ et halons, 📡 NOAA GML (fichier de
//         l'AGGI) ; CH₃Br et CH₃Cl, 📡 flacons NOAA (Montzka), moyenne simple des sites de fond mesurés l'année (10 ou 11 ;
//         ❔ sans pondération par la latitude). M [kg/mol] et tau [an] : Hodnebrog et al. 2020 (durées de vie WMO 2018) ; bilan
//         de masse après 2025 comme les autres (⚠️ F_SURF 1,07 des gaz détruits dans la stratosphère appliqué aussi à CH₃Br et
//         CH₃Cl, détruits surtout dans la troposphère : ≈ 0,2 DU en 2050).
//       · ZERO_PPT : EESC moyen de 1964–1980 (le zéro de la remontée de l'ozone, EARTH.OZONE_DATE), des fractions reconstruites
//         de Meinshausen et al. 2017 (Geosci. Model Dev. 10:2057 ; RCMIP v5.1.0, « historical »).
//       Engendré par CO2/scripts/eesc_vers_js.py — ne pas éditer. Sources : _donnees_brutes/{newman2007_eesc, noaa_aggi_fractions,
//       noaa_hats_methylhalides, rcmip_v5_1_0, hodnebrog2020_ar6}.
// Version 1.1.0
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.EESC_DATA = {
    AGE: %d, ALPHA_BR: %d, ZERO_PPT: %.1f,
    FACTEURS: {
%s
    },
    GAZ: {
%s
    }
};
""" % (AGE, ALPHA_BR, zero, facteurs, ',\n'.join(blocs)), encoding='utf-8')
print('EESC moyen 1964–1980 : %.1f ppt' % zero)
for b in blocs:
    print(b.strip())
