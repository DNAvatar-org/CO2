# File: CO2/scripts/cyan/extraire/grossman_joachimski2022.py
# Desc: Grossman & Joachimski 2022 (Sci. Rep. 12:8938) — SST tropicale-subtropicale (30° S–30° N), régression Locfit de la Table S2 → series/grossman_joachimski2022.csv
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/grossman_joachimski2022.py

import re
import zipfile
import xml.etree.ElementTree as ET

BRUT = '../../../_donnees_brutes/grossman_joachimski2022/41598_2022_11493_MOESM7_ESM.xlsx'
SORTIE = 'series/grossman_joachimski2022.csv'
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}

z = zipfile.ZipFile(BRUT)
ss = [''.join(t.text or '' for t in si.iter('{%s}t' % NS['m']))
      for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS)]
feuilles = sorted(n for n in z.namelist() if n.startswith('xl/worksheets/sheet'))
assert len(feuilles) == 1, feuilles
lignes = {}
for c in ET.fromstring(z.read(feuilles[0])).iter('{%s}c' % NS['m']):
    v = c.find('m:v', NS)
    if v is None:
        continue
    col, lig = re.match(r'([A-Z]+)(\d+)', c.get('r')).groups()
    lignes.setdefault(int(lig), {})[col] = ss[int(v.text)] if c.get('t') == 's' else v.text
assert lignes[2]['A'] == 'Age [Ma]' and lignes[2]['B'].startswith('Locfit mean T (PO4+CaCO3'), lignes[2]

rangs = []
for lig in sorted(lignes):
    if lig < 3 or 'B' not in lignes[lig]:
        continue   # pas de valeur Locfit : intervalle sans données (lacune publiée)
    rangs.append((round(float(lignes[lig]['A']) * 1e6) + 75, float(lignes[lig]['B'])))
rangs.sort(key=lambda r: -r[0])

ENTETE = """# id: grossman_joachimski2022
# titre: Grossman & Joachimski 2022, Sci. Rep. 12:8938 — Ocean temperatures through the Phanerozoic reassessed, SST basses latitudes (Locfit, Table S2)
# statut: traceur
# niveau: absolu
# bande: aucune incertitude dans le tableau : bas = med = haut ; med = « Locfit mean T (PO4+CaCO3; iceV, lat, arag, bel corr) » de la Table S2. L'intervalle de confiance à 95 % de la régression n'existe que sur la figure 4E (non numérisée)
# grandeur: autre — SST tropicale-subtropicale (30° S–30° N), eaux peu profondes ; PAS une température globale, et l'article ne publie aucune conversion en GMST
# resolution: 5 Ma (valeurs de la régression Locfit, α = 0,05, échantillonnée tous les 5 Ma) ; lacunes là où les auteurs n'ont pas de données
# traceurs: δ18O de carbonates « select » (brachiopodes, bélemnites, bivalves, foraminifères planctoniques…) et de phosphates (conodontes, poissons) ; δ18O de l'eau de mer corrigé du volume de glace et de la paléolatitude (Table S7), corrections aragonite −0,6 ‰ et bélemnites −1,5 ‰ ; équations Kim & O'Neil 1997 (carbonates) et Pucéat et al. 2010 (phosphates ; Song 2019 utilise Lécuyer 2013, jusqu'à −3,5 °C d'écart selon les auteurs)
# partage: phanda_judd2024 : la base PhanSST (Judd et al. 2022) qu'assimile PhanDA reprend en grande partie les mêmes compilations δ18O (Grossman & Joachimski / StabisoDB, Veizer & Prokoph) — mêmes mesures ; scotese2021 : son ΔT tropical vient de Song 2019, qui contient 3 383 valeurs de Grossman 2012 (ancêtre de cette base) et 8 782 de Veizer & Prokoph 2015 ; les mêmes articles sources de brachiopodes et conodontes sont dans les trois ; Veizer & Prokoph 2015 (écarté, données brutes seulement) : compilation largement recouvrante, mais δ18O de l'eau traité à l'opposé (tendance séculaire vs eau tamponnée), d'où un niveau très différent ; valdes2021_* : aucun
# notes: à NE PAS placer sur la courbe globale sans une conversion SST tropicale → GMST qui n'est pas publiée ici (Scotese 2021 en fait une dans son tableur, colonne « Tropical », avec la sienne). Âges GTS2020 en Ma, pris BP 1950 (+75 ans). Le 0 Ma vaut 23,5 °C. Les températures > 40 °C du Cambrien-Ordovicien inférieur dépendent de l'hypothèse d'une eau de mer à δ18O constant (−1,08 ‰ VSMOW sans glace) : c'est le point le plus discuté de la littérature. La Table S1 donne aussi des moyennes par étage avec 2SE (Paléozoïque et Trias seulement), non reprises ici.
t,bas,med,haut
"""

with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write(ENTETE)
    for t, v in rangs:
        f.write('%d,%.3f,%.3f,%.3f\n' % (t, v, v, v))
print(SORTIE, len(rangs), 'lignes', rangs[0], rangs[-1])
