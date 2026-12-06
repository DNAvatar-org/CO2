# File: extraire/tierney2020.py
# Desc: Tierney et al. 2020 (Nature 584:569) — contrainte ΔGMST(LGM − fin d'Holocène), lue dans le résumé de l'article
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# La valeur et son intervalle sont relus dans la page de l'article sauvegardée (résumé), pas recopiés à la main.
# Fenêtres LGM (23-19 ka) et LH (4-0 ka) : README du dépôt des auteurs (lgmDA_README.md).
# Usage : python3 -I extraire/tierney2020.py

import html
import os
import re

ICI = os.path.dirname(os.path.abspath(__file__))
CYAN = os.path.dirname(ICI)
BRUT = os.path.join(CYAN, '..', '..', '..', '_donnees_brutes', 'tierney2020')
SORTIE = os.path.join(CYAN, 'series', 'tierney2020.csv')
Z95 = 1.959963984540054


def nombre(s):
    return float(s.replace('−', '-'))


def main():
    page = open(os.path.join(BRUT, 'tierney2020_article.html'), encoding='utf-8').read()
    texte = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', page)))
    m = re.search(r'global mean LGM cooling of ([−-][\d.]+) degrees Celsius \(95 per cent confidence interval: ([−-][\d.]+) to ([−-][\d.]+) degrees Celsius\)', texte)
    med, lo, hi = nombre(m.group(1)), nombre(m.group(2)), nombre(m.group(3))
    lisez = open(os.path.join(BRUT, 'lgmDA_README.md'), encoding='utf-8').read()
    assert 'average values from 23-19 ka' in lisez and 'Late Holocene timeslice (4-0 ka)' in lisez
    s_bas = (med - lo) / Z95
    s_haut = (hi - med) / Z95
    entete = [
        '# id: tierney2020',
        '# titre: Tierney et al. 2020, Nature 584:569 — « Glacial cooling and climate sensitivity revisited » : ΔGMST LGM = %.1f °C (IC 95 %% %.1f à %.1f)' % (med, lo, hi),
        '# statut: contrainte',
        '# niveau: anomalie 0-4 ka BP (fin d\'Holocène « LH », tranche des auteurs ; PAS le préindustriel ni 1850-1900)',
        '# bande: IC 95 %% publié (%.1f à %.1f) → 1σ, z = 1,96 de chaque côté ; med = valeur centrale publiée' % (lo, hi),
        '# grandeur: GMST (température de l\'air de surface moyenne globale du produit assimilé)',
        '# resolution: une tranche, LGM = moyenne 23-19 ka BP, écrite aux deux bords de la fenêtre',
        '# traceurs: SST seules (UK\'37, TEX86, Mg/Ca, δ18O de foraminifères ; modèles bayésiens BAYSPLINE/BAYSPAR/BAYMAG/BAYFOX), assimilées dans un ensemble iCESM',
        '# partage: osman2021 : mêmes auteurs, même modèle iCESM, même code DASH, mêmes modèles bayésiens, base SST largement commune → à moyenner avec osman2021 et à compter une fois ; annan2022 : assimile la compilation SST de ce papier (TEA20) ; shakun2012, kaufman2020 : une partie des carottes marines',
        '# notes: valeur lue dans le résumé de la page de l\'article (tierney2020_article.html) ; fenêtres lues dans le README du dépôt GitHub jesstierney/lgmDA. Les produits v2.0/2.1 (Zenodo 10.5281/zenodo.5171432, plus de priors) ne sont pas utilisés ici. Pas de série temporelle : une seule tranche. t = âge BP + 75.',
        't,bas,med,haut',
    ]
    lignes = [(23000 + 75, med - s_bas, med, med + s_haut), (19000 + 75, med - s_bas, med, med + s_haut)]
    with open(SORTIE, 'w', encoding='utf-8') as f:
        f.write('\n'.join(entete) + '\n')
        for t, b, mm, h in lignes:
            f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, mm, h))
    print(SORTIE, len(lignes), 'lignes')


main()
