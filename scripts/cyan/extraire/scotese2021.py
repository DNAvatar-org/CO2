# File: CO2/scripts/cyan/extraire/scotese2021.py
# Desc: Scotese et al. 2021 (Earth-Sci. Rev. 215:103503) — GAT de la feuille « Master » du supplément (Part 4) → series/scotese2021.csv
# Version 1.0.1
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/scotese2021.py
# Lit le .xlsx DANS le zip du supplément (zipfile + xml.etree), sans rien extraire sur disque.

import io
import re
import zipfile
import xml.etree.ElementTree as ET

BRUT = '../../../_donnees_brutes/scotese2021/1-s2.0-S0012825221000027-mmc1.zip'
XLSX = 'Part 4. Phanerozoic_Paleotemperature_Summaryv4.xlsx'
SORTIE = 'series/scotese2021.csv'
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}


def feuille(z, nom):
    ss = [''.join(t.text or '' for t in si.iter('{%s}t' % NS['m']))
          for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS)]
    wb = ET.fromstring(z.read('xl/workbook.xml'))
    rid = {r.get('Id'): r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    s = [s for s in wb.find('m:sheets', NS) if s.get('name') == nom][0]
    cible = 'xl/' + rid[s.get('{%s}id' % NS['r'])].lstrip('/').replace('xl/', '', 1)
    lignes = {}
    for c in ET.fromstring(z.read(cible)).iter('{%s}c' % NS['m']):
        v = c.find('m:v', NS)
        if v is None:
            continue
        val = ss[int(v.text)] if c.get('t') == 's' else v.text
        col, lig = re.match(r'([A-Z]+)(\d+)', c.get('r')).groups()
        lignes.setdefault(int(lig), {})[col] = val
    return lignes


zext = zipfile.ZipFile(BRUT)
z = zipfile.ZipFile(io.BytesIO(zext.read(XLSX)))
m = feuille(z, 'Master')
assert m[1]['A'] == 'Age' and m[2]['K'] == 'GAT', (m[1], m[2])

# Âges en Ma ; trois lignes « présent/futur » codées en âges négatifs, reconnues par leur étiquette (colonne D).
CE = {'2000 CE': 2000, '1880 CE': 1880}
rangs = []
for lig in sorted(m):
    if lig < 3 or 'K' not in m[lig] or 'A' not in m[lig]:
        continue
    age, etiq, gat = float(m[lig]['A']), m[lig].get('D', ''), float(m[lig]['K'])
    if etiq == 'PAW':          # réchauffement post-anthropique projeté : futur, écarté
        continue
    if etiq in CE:
        t = 2025 - CE[etiq]
    else:
        assert age >= 0, (lig, age, etiq)
        t = round(age * 1e6) + 75   # âge géologique BP 1950 → avant 2025
    rangs.append((t, gat))
rangs.sort(key=lambda r: -r[0])

ENTETE = """# id: scotese2021
# titre: Scotese, Song, Mills & van der Meer 2021, Earth-Sci. Rev. 215:103503 — Phanerozoic paleotemperatures, GAT (feuille Master du supplément)
# statut: traceur
# niveau: absolu
# bande: aucune incertitude publiée pour la GAT (ni dans le tableur ni dans le texte) : bas = med = haut ; med = la valeur « GAT » du tableur
# grandeur: GAT (température moyenne globale de surface, au sens Köppen : moyenne pondérée par l'aire des ceintures climatiques continentales et océaniques)
# resolution: ~5 Ma (une carte paléo-Köppen par intervalle, 119 points de 540 Ma à 2000 CE ; points resserrés aux « chronotemps » chauds/froids)
# traceurs: indicateurs lithologiques de climat (Boucot et al. 2013 : charbons, évaporites, bauxites, tillites…) → largeur des ceintures de Köppen (gradient pôle-équateur) ; ΔT tropical tiré de la courbe δ18O de Song et al. 2019 (phosphates + carbonates < 40° de latitude, lissée Savitzky-Golay puis retouchée à la main d'après des contraintes géologiques) ; 0–65 Ma : δ18O de foraminifères BENTHIQUES (Zachos et al. 2001, 2008 ; Westerhold et al. 2020) → température de l'océan profond, convertie en GAT par décalage (~+11 °C sur 65–28 Ma, ~+14 °C sur 28–14 Ma, transposition par approximation linéaire sur 14–0 Ma ; manuscrit accepté l. 436–447 et 1523–1527)
# partage: 0–65 Ma : MÊMES mesures δ18O benthiques que westerhold2020_cenogrid (CENOGRID) et hansen2013/hansen2013_cenozoique (compilation Zachos 2008) → au Cénozoïque, ces séries forment UN groupe benthique à compter une seule fois ; la conversion en GAT diffère (décalages de Scotese, pas les équations de Hansen, l. 454–457, qui notent des résultats « identiques » au Néogène) ; phanda_judd2024 : mêmes compilations δ18O (Song 2019 contient 8 782 valeurs de Veizer & Prokoph 2015 et 3 383 de Grossman 2012, que la base PhanSST de PhanDA reprend), même paléogéographie PALEOMAP de Scotese, et Scotese est co-auteur des simulations HadCM3L qui servent de prior à PhanDA ; valdes2021_foster/valdes2021_lisse : la relation GAT → océan profond et pôles du tableur vient de Valdes et al. (2020/2021), mêmes cartes PALEOMAP ; grossman_joachimski2022 : en grande partie les mêmes δ18O tropicaux (Grossman 2012 ⊂ Song 2019 ⊂ Grossman & Joachimski 2022 / StabisoDB) ; Song 2019 (écarté faute de fichier) est la courbe δ18O dont la GAT dérive directement (Song est co-auteur) ; SCION (Mills et al. 2021, écarté) est réglé sur cette GAT (fichier data/Scotese_GAT_2021.mat du dépôt SCION)
# notes: série complète 540 Ma → 2000 CE (pas seulement 66–540 Ma), une seule source. 2000 CE → t = 25, 1880 CE → t = 145, LGM (0,02 Ma) → t = 20 075 ; la ligne PAW (projection future, 19,5 °C) est écartée. Âges en Ma de l'échelle ICS 2020/01, pris BP 1950 (+75 ans). La GAT moderne est posée à 14,5 °C (2000 CE) : le niveau absolu est un choix des auteurs, pas une mesure. GAT = moyenne N+S Köppen (colonne H) + correction par ΔT tropical (colonne J) ; les auteurs écrivent eux-mêmes que ce n'est « pas une mesure précise ». Le supplément contient aussi une version au pas de 1 Ma (feuille « 1my version ») : c'est une interpolation de la feuille Master, non reprise ici.
t,bas,med,haut
"""

with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write(ENTETE)
    for t, g in rangs:
        f.write('%d,%.3f,%.3f,%.3f\n' % (t, g, g, g))
print(SORTIE, len(rangs), 'lignes', rangs[0], rangs[-1])
