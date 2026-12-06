# File: extraire/burke2018.py
# Desc: Burke et al. 2018 (PNAS 115:13288) — GMST de l'Éocène inférieur citée dans le texte (+13 ± 2,6 °C)
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/burke2018.py
# Valeur lue dans le texte de l'article (_donnees_brutes/burke2018/burke18pnas.pdf, p. 13288).

import os

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', 'series', 'burke2018.csv')

T_EOCENE = 50000000  # « Early Eocene (ca. 50 Ma) »
MED, PM = 13.0, 2.6  # « 13 °C ± 2.6 °C warmer than late 20th century temperatures (22) »

ENTETE = """# id: burke2018
# titre: Burke et al. 2018, PNAS 115:13288 — « Pliocene and Eocene provide best analogs for near-future climates » : Éocène inférieur +13 ± 2,6 °C
# statut: contrainte
# niveau: anomalie « late 20th century » (fin du XXe siècle, période non précisée dans l'article ; la Fig. 1 du même article est en anomalie 1961-1990)
# bande: ± 2,6 °C publié sans loi précisée, écrit tel quel comme bas/haut
# grandeur: GMST (« global mean annual surface temperatures »)
# resolution: une valeur, Éocène inférieur « ca. 50 Ma »
# traceurs: aucun propre : valeur reprise de Caballero & Huber 2013 (PNAS 110:14162, réf. 22), elle-même tirée de la compilation de traceurs de surface de Huber & Caballero 2011 (SST et températures continentales) mise à l'échelle par simulations
# partage: inglis2020_dsurf1 : même méthode (Caballero & Huber 2013) appliquée à la compilation DeepMIP plus récente, qui reprend les mêmes flores continentales → burke2018 est une version ANTÉRIEURE de inglis2020_dsurf1 (Inglis la donne à 29,75 °C chez Caballero & Huber, 4,5 °C au-dessus de leur EECO) : à regrouper avec inglis2020 et compter une fois ; phanda_judd2024, tierney2022_petm : SST de l'Éocène en partie communes
# notes: Burke 2018 n'est pas une reconstruction : c'est une étude d'analogues climatiques qui cite cette GMST. Le Pliocène moyen (3,3-3,0 Ma, +1,8 à +3,6 °C sur le préindustriel), le LIG et l'Holocène moyen cités dans le même paragraphe sont hors du segment 5-66 Ma et ne sont pas écrits ici. La courbe cénozoïque de la Fig. 1 (δ18O benthique « following ref. 56 » = Hansen et al. 2013, composite repris de Wikipédia « All_palaeotemps ») n'a pas de fichier et n'est pas numérisée. t ≈ âge en Ma × 1e6.
t,bas,med,haut
"""

with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write(ENTETE)
    f.write('%d,%.2f,%.2f,%.2f\n' % (T_EOCENE, MED - PM, MED, MED + PM))
print('1 ligne ->', SORTIE)
