# File: extraire/haywood2020_pliomip2.py
# Desc: Haywood et al. 2020 (Clim. Past 16:2095), PlioMIP2, table 2 -> series/haywood2020_pliomip2.csv (1 point, KM5c)
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/haywood2020_pliomip2.py
# Lit le .xlsx (zipfile + xml.etree), colonne « Eoi400-E280 SAT » des 16 modèles ; vérifie la ligne MMM publiée (3,2).

import os
import zipfile
import xml.etree.ElementTree as ET

ICI = os.getcwd()
BRUT = os.path.join(ICI, '..', '..', '..', '_donnees_brutes', 'haywood2020_pliomip2', 'cp-16-2095-2020-t02.xlsx')
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}


def lire_xlsx(chemin):
    z = zipfile.ZipFile(chemin)
    chaines = [''.join(t.text or '' for t in si.iter('{%s}t' % NS['m']))
               for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS)]
    lignes = []
    for row in ET.fromstring(z.read('xl/worksheets/sheet1.xml')).iter('{%s}row' % NS['m']):
        cellules = []
        for c in row.findall('m:c', NS):
            v = c.find('m:v', NS)
            v = '' if v is None else v.text
            if c.get('t') == 's' and v:
                v = chaines[int(v)]
            cellules.append(v)
        lignes.append(cellules)
    return lignes


lignes = lire_xlsx(BRUT)
assert lignes[0][4] == 'Eoi400-E280', lignes[0]
modeles = {l[0]: float(l[4]) for l in lignes[2:] if l[0] and l[0] != 'MMM'}
mmm = [float(l[4]) for l in lignes if l[0] == 'MMM'][0]
assert len(modeles) == 16, modeles
n = len(modeles)
moy = sum(modeles.values()) / n
sd = (sum((v - moy) ** 2 for v in modeles.values()) / (n - 1)) ** 0.5
assert abs(moy - mmm) < 0.06, (moy, mmm)

sortie = os.path.join(ICI, 'series', 'haywood2020_pliomip2.csv')
with open(sortie, 'w', encoding='utf-8') as f:
    f.write(
        "# id: haywood2020_pliomip2\n"
        "# titre: Haywood et al. 2020, Clim. Past 16:2095-2123 — PlioMIP2, 16 modèles, KM5c (3,205 Ma), CO2 400 ppm\n"
        "# statut: modele\n"
        "# niveau: anomalie préindustrielle (Eoi400 − E280, chaque modèle contre son propre contrôle préindustriel)\n"
        "# bande: moyenne des 16 modèles ± 1 écart-type intermodèle (n−1) calculé ici sur la table 2 (%.2f ± %.2f) ; ce n'est pas un σ publié\n"
        "# grandeur: GMST au sens SAT globale annuelle (air près de la surface) des modèles\n"
        "# resolution: une tranche de temps (KM5c, 3,195-3,215 Ma) placée à 3,205 Ma\n"
        "# traceurs: aucun en entrée directe ; conditions aux limites PRISM4 (Dowsett et al. 2016 : topographie, calottes, végétation), CO2 imposé 400 ppm\n"
        "# partage: hansen2013 (son facteur Pliocène vient de PlioMIP1 : même lignée PRISM, familles de modèles en partie communes) ; clark2024_texte (compare son KM5c à cette valeur) ; mcclymont2020_pliovar (sert à l'évaluer, pas d'entrée commune)\n"
        "# notes: valeurs par modèle de 1,7 (NorESM1-F) à 5,2 °C (CESM2) ; médiane publiée 3,0, P10/P90 publiés 2,1/4,8 ; MMM publié %.1f. "
        "Le CO2 de 400 ppm est une hypothèse du protocole (le bore donne 360 ± 55 ppm pour KM5c d'après McClymont 2020). "
        "Facteurs SST → globale publiés : médiane des rapports ΔSAT/ΔSST = 1,4 ; ΔSAT = 1,16 ΔSST(60N-60S) + 0,74. "
        "Clark 2024 cite cet ensemble comme +3,2 ± 1,7 °C (sa propre lecture de l'incertitude).\n"
        % (moy, sd, mmm))
    f.write("t,bas,med,haut\n")
    f.write("%d,%.2f,%.2f,%.2f\n" % (3205000 + 75, moy - sd, moy, moy + sd))
print(sortie, 1, 'ligne', round(moy, 3), round(sd, 3))
