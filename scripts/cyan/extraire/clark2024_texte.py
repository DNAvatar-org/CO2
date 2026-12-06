# File: extraire/clark2024_texte.py
# Desc: Clark et al. 2024 (Science 383:884) -> series/clark2024_texte.csv : valeurs de ΔGMST LUES DANS LE TEXTE de l'article
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/clark2024_texte.py
# Les données (Supplementary Data S1, S2) ne sont servies que par science.org, qui renvoie 403 (Cloudflare) ;
# aucune copie trouvée sur NOAA, PANGAEA, Zenodo ni GitHub (voir _donnees_brutes/clark2024/SOURCE.md).
# Les valeurs ci-dessous sont recopiées du texte, page 2 de l'article (copie auteur NSF PAR), avec leur ±1σ.

import os

ICI = os.getcwd()

# (âge en années BP, ΔGMST, ±1σ, citation courte du texte)
TEXTE = [
    (4500000, 3.7, 1.4, "Average ΔGMSTs were +3.7° ± 1.4°C at 4.5 Ma"),
    (4000000, 4.0, 1.4, "gradually warmed to +4.0° ± 1.4°C at 4 Ma"),
    (3205000, 2.9, 0.8, "a decrease to +2.9° ± 0.8°C during the KM5c interglaciation (3.195-3.215 Ma)"),
    (800000, -3.8, 0.7, "Average ΔGMSTs then stabilized by 0.8 Ma at –3.8° ± 0.7°C"),
    (22500, -6.0, 0.6, "Our ΔGMST reconstruction for the LGM (–6.0° ± 0.6°C), LGM = 26 to 19 ka"),
]

sortie = os.path.join(ICI, 'series', 'clark2024_texte.csv')
with open(sortie, 'w', encoding='utf-8') as f:
    f.write(
        "# id: clark2024_texte\n"
        "# titre: Clark, Shakun, Rosenthal, Köhler & Bartlein 2024, Science 383:884-890 (doi 10.1126/science.adi1908) — ΔGMST 4,5 Ma, 5 valeurs lues dans le texte\n"
        "# statut: contrainte\n"
        "# niveau: anomalie préindustrielle (Fig. 1D « referenced to PI » ; ΔSST définie depuis la fin de l'Holocène, 0 °C à 0 ka)\n"
        "# bande: ±1σ publiés dans le texte (« (1σ) » explicite pour les ΔSST ; mêmes notations pour ΔGMST)\n"
        "# grandeur: GMST (température de surface moyenne globale) mise à l'échelle depuis la ΔSST globale\n"
        "# resolution: 4,5 / 4,0 / 0,8 Ma = moyennes de long terme (courbe bleue de la Fig. 1D) ; KM5c (20 ka) et LGM (26-19 ka) = tranches de temps\n"
        "# traceurs: pile de 128 SST publiées (69 alkénones, 42 Mg/Ca, faune…), alignées sur le δ18O benthique, échelle SST → GMST tirée de modèles de climat\n"
        "# partage: Snyder 2016 et friedrich2016_traceurs : mêmes familles de carottes SST pour < 2 Ma (Snyder est sa réf. 48, avec facteur d'échelle de même nature) ; mcclymont2020_pliovar : enregistrements pliocènes très probablement communs ; haywood2020_pliomip2 : simple comparaison (aucune donnée commune) ; tierney2020 (sa réf. 40) : sert à valider son facteur d'échelle froid et partage une partie des SST du LGM ; shakun2012 (sa réf. 10) : même famille de facteur d'échelle SST → GMST\n"
        "# notes: SÉRIE PROVISOIRE faute du fichier Data S1 (403 sur science.org le 2026-12-06) : à remplacer par la série complète (ΔGMSThi-res, pas natif ~ka, ±1σ) dès que Data S1 est récupéré à la main. "
        "Facteur SST → GMST implicite d'après les couples publiés ΔGMST/ΔSST : 4,5 Ma 3,7/2,6 = 1,42 ; 4 Ma 4,0/2,9 = 1,38 ; KM5c 2,9/1,8 = 1,61 ; après 0,8 Ma -3,8/-2,1 = 1,81 ; LGM -6,0/-3,3 = 1,82 "
        "(facteur dépendant de l'état, plus grand pour les climats froids). Le point 0,8 Ma est le palier moyen de 0,8 Ma au présent, pas une valeur à 0,8 Ma seulement. Âges BP + 75 ans.\n"
        "t,bas,med,haut\n")
    for age, v, s, _ in sorted(TEXTE, key=lambda r: -r[0]):
        f.write("%d,%.1f,%.1f,%.1f\n" % (age + 75, v - s, v, v + s))
print(sortie, len(TEXTE), 'lignes')
