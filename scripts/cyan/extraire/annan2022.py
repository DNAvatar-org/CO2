# File: extraire/annan2022.py
# Desc: Annan, Hargreaves & Mauritsen 2022 (Clim. Past 18:1883) — contrainte ΔGSAT(LGM − préindustriel), lue dans l'article
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Valeur, σ (« at 1 standard deviation ») et fenêtre LGM (19-23 kyr BP) relues dans la page de l'article sauvegardée.
# Usage : python3 -I extraire/annan2022.py

import html
import os
import re

ICI = os.path.dirname(os.path.abspath(__file__))
CYAN = os.path.dirname(ICI)
BRUT = os.path.join(CYAN, '..', '..', '..', '_donnees_brutes', 'annan2022', 'annan2022_article.html')
SORTIE = os.path.join(CYAN, 'series', 'annan2022.csv')


def main():
    texte = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', open(BRUT, encoding='utf-8').read())))
    m = re.search(r'Conclusions We have presented a new reconstruction of the Last Glacial Maximum, with a global mean surface air temperature anomaly of ([−-]) ?([\d.]+) ± ([\d.]+) ∘ ?C \(with this uncertainty given at 1 standard deviation\)', texte)
    med = -float(m.group(2))
    sigma = float(m.group(3))
    assert 'The Last Glacial Maximum (LGM, 19–23 kyr BP)' in texte
    assert 'relative to the pre-industrial climate' in texte
    assert 'ERSSTv5 data averaged over 1851–1880 as our pre-industrial baseline' in texte
    entete = [
        '# id: annan2022',
        '# titre: Annan, Hargreaves & Mauritsen 2022, Clim. Past 18:1883 — ΔT LGM = %.1f ± %.1f °C (1σ) vs préindustriel' % (med, sigma),
        '# statut: contrainte',
        '# niveau: anomalie préindustriel (pour les SST : ERSSTv5 moyenné 1851-1880)',
        '# bande: ±1σ publié (« at 1 standard deviation », §5.1 et Conclusions)',
        '# grandeur: GSAT (température de l\'air de surface moyenne globale annuelle), pas une GMST mêlée de SST',
        '# resolution: une tranche, LGM = 19-23 ka BP, écrite aux deux bords de la fenêtre',
        '# traceurs: SST MARGO 2009 + SST TEA20 (= compilation de tierney2020) + SAT continentales Bartlein 2011 (pollens) augmentées des carottes de glace (Schmittner 2011) ; prior = simulations PMIP2/3/4 (31 au départ, sous-ensemble retenu) (filtre de Kalman d\'ensemble)',
        '# partage: tierney2020 et osman2021 : mêmes SST TEA20 (une des trois compilations assimilées) ; modèles différents (multi-modèle PMIP au lieu de iCESM seul) → partage partiel des données seulement, à garder comme source distincte mais non indépendante',
        '# notes: valeurs relues dans la page HTML de l\'article (accès libre CC BY 4.0). Sensibilité à la méthode signalée par les auteurs (en gardant les 28 modèles : ±1,2 ; longueur de corrélation 1000 km : ±1,0). Pas de série temporelle. t = âge BP + 75.',
        't,bas,med,haut',
    ]
    lignes = [(23000 + 75, med - sigma, med, med + sigma), (19000 + 75, med - sigma, med, med + sigma)]
    with open(SORTIE, 'w', encoding='utf-8') as f:
        f.write('\n'.join(entete) + '\n')
        for t, b, mm, h in lignes:
            f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, mm, h))
    print(SORTIE, len(lignes), 'lignes')


main()
