# File: extraire/phanda_judd2024.py
# Desc: Judd et al. 2024 (Science 385:eadk3705) — PhanDA : GMST par étage, percentiles 16/50/84 PUBLIÉS, et la tranche PETM
#       (55,7–56 Ma) en palier dans sa propre série.
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/phanda_judd2024.py
# Source : CO2/scripts/sources/PhanDA_GMSTandCO2_percentiles.csv (fichier des auteurs, une ligne par étage) — hors de
# _donnees_brutes/, sans SOURCE.md : URL, licence et date de téléchargement n'y sont pas consignées (FORMAT.md).

import csv
import os

ICI = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.join(ICI, '..', '..', 'sources', 'PhanDA_GMSTandCO2_percentiles.csv')
SERIES = os.path.join(ICI, '..', 'series')
PETM = 'PETM'  # colonne Stage de la tranche PETM

COMMUN = """# niveau: absolu
# bande: percentiles 16 et 84 % publiés (GMST_16, GMST_84), écrits tels quels ; med = médiane publiée (GMST_50)
# grandeur: GMST
"""

ETAGES = """# id: phanda_judd2024
# titre: Judd et al. 2024, Science 385:eadk3705 — PhanDA, GMST par étage
# statut: assimilation
""" + COMMUN + """# resolution: un étage géologique, à son âge moyen
# traceurs: δ18O, Mg/Ca, TEX86, alkénones, Δ47 (SST) assimilés dans HadCM3L
# partage: Scotese 2021 et les courbes δ18O : mêmes compilations de traceurs
# notes: âges PhanDA en Ma avant 1950 ≈ avant 2025 à cette échelle ; la tranche PETM (55,7–56 Ma) est dans phanda_judd2024_petm
t,bas,med,haut
"""

TRANCHE = """# id: phanda_judd2024_petm
# titre: Judd et al. 2024 — PhanDA, tranche PETM (55,7–56 Ma)
# statut: contrainte
""" + COMMUN + """# resolution: une tranche de 0,3 Ma, en palier (deux lignes identiques à ses bornes UpperAge et LowerAge)
# traceurs: comme phanda_judd2024
# partage: phanda_judd2024 (même assimilation) ; tierney2022_petm et inglis2020 : part commune des SST du PETM non vérifiée
# notes: la tranche dure 0,3 Ma, les étages voisins sont à 57,62 et 52,035 Ma : en palier, elle vote sur sa fenêtre et les étages de PhanDA lui cèdent (credences.js)
t,bas,med,haut
"""

with open(SOURCE, encoding='utf-8') as f:
    LIGNES = list(csv.DictReader(f))


def ligne(t, r):
    return '%d,%.5f,%.5f,%.5f\n' % (round(t), float(r['GMST_16']), float(r['GMST_50']), float(r['GMST_84']))


etages = sorted((r for r in LIGNES if r['Stage'] != PETM), key=lambda r: -float(r['AverageAge']))
tranche = [r for r in LIGNES if r['Stage'] == PETM]
assert len(tranche) == 1, 'PETM : %d ligne(s)' % len(tranche)
with open(os.path.join(SERIES, 'phanda_judd2024.csv'), 'w', encoding='utf-8') as f:
    f.write(ETAGES)
    for r in etages:
        f.write(ligne(float(r['AverageAge']) * 1e6, r))
with open(os.path.join(SERIES, 'phanda_judd2024_petm.csv'), 'w', encoding='utf-8') as f:
    f.write(TRANCHE)
    for age in (tranche[0]['LowerAge'], tranche[0]['UpperAge']):
        f.write(ligne(float(age) * 1e6, tranche[0]))
print(len(etages), 'étages + 1 tranche PETM ->', SERIES)
