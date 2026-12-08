# File: extraire/tierney2022_petm.py
# Desc: Tierney et al. 2022 (PNAS 119:e2205326119) — PETM-DA : GMST du pré-PETM et du PETM
# Version 1.1.1
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/tierney2022_petm.py
# Valeurs lues dans le texte de l'article (_donnees_brutes/tierney2022_petm/PMC9586325.html, section Results).

import os

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', 'series', 'tierney2022_petm.csv')
Z = 1.96  # IC 95 % → 1σ

# (t, médiane, borne 2,5 %, borne 97,5 %), t décroissant
VALEURS = [
    (56100000, 28.5, 27.5, 30.1),  # pré-PETM, « just prior to the event »
    (56000000, 34.1, 33.1, 35.5),  # PETM, « PETM; 56 Ma »
]

ENTETE = """# id: tierney2022_petm
# titre: Tierney et al. 2022, PNAS 119:e2205326119 — PETM-DA : GMST du pré-PETM (28,5 °C) et du PETM (34,1 °C)
# statut: contrainte
# niveau: absolu
# bande: IC 95 % publié → 1σ, z = 1,96 de chaque côté (asymétrique) ; med = médiane publiée
# grandeur: GMST (température de l'air de surface moyenne globale du produit assimilé)
# resolution: deux tranches : pré-PETM (« just prior to the event ») et corps du PETM (ca. 70 ka) ; chacune vote à sa date, sans interpolation entre les deux ; la date du pré-PETM (56,1 Ma) est posée par ce projet, non publiée
# traceurs: SST (δ18O planctonique avec effet pH, Mg/Ca, TEX86) et températures continentales de validation, assimilés (DA hors ligne) dans 72 membres iCESM 1.2 aux conditions aux limites DeepMIP de l'Éocène
# partage: inglis2020 et ses Dsurf : mêmes SST du PETM et du Paléocène terminal (compilation DeepMIP, Hollis 2019), en grande partie → à regrouper ; phanda_judd2024 : Tierney est coautrice de PhanDA (Judd n’est pas autrice de Tierney 2022), même famille de méthode (DA hors ligne, modèles bayésiens des traceurs), part commune avec les traceurs de PhanSST non vérifiée, modèle différent (HadCM3L contre iCESM) ; tierney2020/osman2021 : même code et mêmes modèles de traceurs, autre époque
# notes: valeurs lues dans le texte (section Results) ; le produit maillé UCAR n'est pas utilisé. ΔGMST publié 5,6 °C (5,4-5,9, IC 95 %) : l'écart est mieux contraint que chaque niveau. L'article date le PETM « 56 Ma » sans plus ; le pré-PETM est placé conventionnellement 100 ka plus tôt (56,1 Ma), ce placement n'est PAS publié. Prior du modèle 24,6-41,7 °C. t ≈ âge en Ma × 1e6.
t,bas,med,haut
"""

with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write(ENTETE)
    for t, m, lo, hi in VALEURS:
        f.write('%d,%.3f,%.3f,%.3f\n' % (t, m - (m - lo) / Z, m, m + (hi - m) / Z))
print(len(VALEURS), 'lignes ->', SORTIE)
