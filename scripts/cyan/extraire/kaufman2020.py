# File: extraire/kaufman2020.py
# Desc: Kaufman et al. 2020 (Sci. Data 7:201) — Temp12k, GMST de l'ensemble multi-méthodes (2 500 membres), 5/50/95 %
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Usage : python3 -I extraire/kaufman2020.py

import csv
import os

ICI = os.path.dirname(os.path.abspath(__file__))
CYAN = os.path.dirname(ICI)
BRUT = os.path.join(CYAN, '..', '..', '..', '_donnees_brutes', 'kaufman2020', 'temp12k_allmethods_percentiles.csv')
SORTIE = os.path.join(CYAN, 'series', 'kaufman2020.csv')
Z90 = 1.6448536269514722  # 5/95 % → 1σ, chaque côté séparément


def main():
    lignes = []
    with open(BRUT, newline='', encoding='utf-8') as f:
        r = csv.reader(f)
        tete = [c.strip() for c in next(r)]
        ia, i5, i50, i95 = tete.index('ages'), tete.index('global_5'), tete.index('global_median'), tete.index('global_95')
        for row in r:
            age = float(row[ia])
            p5, med, p95 = float(row[i5]), float(row[i50]), float(row[i95])
            bas = med - (med - p5) / Z90
            haut = med + (p95 - med) / Z90
            lignes.append((round(age) + 75, bas, med, haut))
    lignes.sort(key=lambda x: -x[0])
    entete = [
        '# id: kaufman2020',
        '# titre: Kaufman et al. 2020, Sci. Data 7:201 — Temp12k, GMST, ensemble de 5 méthodes (SCC, DCC, GAM, CPS, PaiCo), 2 500 membres',
        '# statut: traceur',
        '# niveau: anomalie 1800-1900 CE (tranche 100 BP : la médiane de chaque méthode y est mise à 0 ; la médiane multi-méthode n\'y vaut donc pas exactement 0)',
        '# bande: 5/95 % publiés (ensemble multi-méthode) → 1σ séparément de chaque côté, z = 1,645 ; med = médiane',
        '# grandeur: GMST (moyenne pondérée par l\'aire de 6 bandes de 30° de latitude ; mélange de températures de l\'air et de SST selon les traceurs, annuelles ou saisonnières)',
        '# resolution: 100 ans (tranches centrées : 0, 100 … 12 000 BP ; 100 BP = 1800-1900 CE)',
        '# traceurs: base Temperature 12k v1.0 (1 319 séries de 679 sites : alkénones, Mg/Ca, TEX86, δ18O, pollens, chironomides, carottes de glace…)',
        '# partage: shakun2012 : une partie des mêmes séries (carottes marines et de glace de la déglaciation ; Temp12k reprend une grande partie des séries de Marcott 2013, elles-mêmes en partie celles de Shakun) ; osman2021 : une partie des SST marines en commun ; aucun partage de modèle de climat',
        '# notes: ne couvre que 0-12 ka. Optimum holocène vers 6,5 ka (+0,7 °C, 5-95 % : 0,4-1,8 selon le résumé) puis refroidissement : en désaccord avec osman2021 (réchauffement continu) ; Bova et al. 2021 (Nature 589:548) attribue une partie de l\'optimum au biais saisonnier des SST d\'été (note seulement, pas de série). t = âge BP + 75.',
        't,bas,med,haut',
    ]
    with open(SORTIE, 'w', encoding='utf-8') as f:
        f.write('\n'.join(entete) + '\n')
        for t, b, m, h in lignes:
            f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, m, h))
    print(SORTIE, len(lignes), 'lignes')


main()
