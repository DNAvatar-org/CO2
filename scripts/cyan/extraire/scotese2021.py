# File: CO2/scripts/cyan/extraire/scotese2021.py
# Desc: Scotese et al. 2021 (Earth-Sci. Rev. 215:103503) — GAT de la feuille « Master » du supplément (Part 4) → series/scotese2021.csv ;
#       la ligne « KT Impact Winter » (66 Ma, 8,4 °C) sort dans series/scotese2021_kpg.csv : un événement de décennies
#       ne s'interpole pas entre 70 et 65 Ma.
# Version 1.2.0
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
SORTIE_KPG = 'series/scotese2021_kpg.csv'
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
rangs, kpg = [], []
for lig in sorted(m):
    if lig < 3 or 'K' not in m[lig] or 'A' not in m[lig]:
        continue
    age, etiq, gat = float(m[lig]['A']), m[lig].get('D', ''), float(m[lig]['K'])
    if etiq == 'PAW':          # réchauffement post-anthropique projeté : futur, écarté
        continue
    if etiq == 'KTIW':         # hiver d'impact K/Pg : série à part (voir ENTETE_KPG)
        kpg.append((round(age * 1e6) + 75, gat))
        continue
    if etiq in CE:
        t = 2025 - CE[etiq]
    else:
        assert age >= 0, (lig, age, etiq)
        t = round(age * 1e6) + 75   # âge géologique BP 1950 → avant 2025
    rangs.append((t, gat))
rangs.sort(key=lambda r: -r[0])
assert len(kpg) == 1, kpg

ENTETE = """# id: scotese2021
# titre: Scotese, Song, Mills & van der Meer 2021, Earth-Sci. Rev. 215:103503 — Phanerozoic paleotemperatures, GAT (feuille Master du supplément)
# statut: traceur
# niveau: absolu
# bande: aucune incertitude publiée pour la GAT (ni dans le tableur ni dans le texte) : bas = med = haut ; med = la valeur « GAT » du tableur
# grandeur: GAT (température moyenne globale de surface, au sens Köppen : moyenne pondérée par l'aire des ceintures climatiques continentales et océaniques)
# resolution: ~5 Ma (une carte paléo-Köppen par intervalle, 118 points de 540 Ma à 2000 CE ; points resserrés aux « chronotemps » chauds/froids)
# traceurs: indicateurs lithologiques de climat (Boucot et al. 2013 : charbons, évaporites, bauxites, tillites…) → largeur des ceintures de Köppen (gradient pôle-équateur) ; ΔT tropical tiré de la courbe δ18O de Song et al. 2019 (phosphates + carbonates < 40° de latitude, lissée Savitzky-Golay puis retouchée à la main d'après des contraintes géologiques) ; 0–65 Ma : δ18O de foraminifères BENTHIQUES (Zachos et al. 2001, 2008 ; Westerhold et al. 2020) → température de l'océan profond, convertie en GAT par décalage (~+11 °C sur 65–28 Ma, ~+14 °C sur 28–14 Ma, transposition par approximation linéaire sur 14–0 Ma ; manuscrit accepté l. 436–447 et 1523–1527)
# partage: 0–65 Ma : MÊMES mesures δ18O benthiques que westerhold2020_cenogrid (CENOGRID) et hansen2013/hansen2013_cenozoique (compilation Zachos 2008) → au Cénozoïque, ces séries forment UN groupe benthique à compter une seule fois ; la conversion en GAT diffère (décalages de Scotese, pas les équations de Hansen, l. 454–457, qui notent des résultats « identiques » au Néogène) ; phanda_judd2024 : mêmes compilations δ18O (Song 2019 contient 8 782 valeurs de Veizer & Prokoph 2015 et 3 383 de Grossman 2012, que la base PhanSST de PhanDA reprend), même paléogéographie PALEOMAP de Scotese, et Scotese est co-auteur des simulations HadCM3L qui servent de prior à PhanDA ; valdes2021_foster/valdes2021_lisse : la relation GAT → océan profond et pôles du tableur vient de Valdes et al. (2020/2021), mêmes cartes PALEOMAP ; grossman_joachimski2022 : en grande partie les mêmes δ18O tropicaux (Grossman 2012 ⊂ Song 2019 ⊂ Grossman & Joachimski 2022 / StabisoDB) ; Song 2019 (écarté faute de fichier) est la courbe δ18O dont la GAT dérive directement (Song est co-auteur) ; SCION (Mills et al. 2021, écarté) est réglé sur cette GAT (fichier data/Scotese_GAT_2021.mat du dépôt SCION)
# notes: série complète 540 Ma → 2000 CE (pas seulement 66–540 Ma), une seule source. 2000 CE → t = 25, 1880 CE → t = 145, LGM (0,02 Ma) → t = 20 075 ; la ligne PAW (projection future, 19,5 °C) est écartée ; la ligne KTIW (hiver d'impact K/Pg, 66 Ma, 8,4 °C) est sortie dans scotese2021_kpg. Âges en Ma de l'échelle ICS 2020/01, pris BP 1950 (+75 ans). La GAT moderne est posée à 14,5 °C (2000 CE) : le niveau absolu est un choix des auteurs, pas une mesure. GAT = moyenne N+S Köppen (colonne H) + correction par ΔT tropical (colonne J) ; les auteurs écrivent eux-mêmes que ce n'est « pas une mesure précise ». Le supplément contient aussi une version au pas de 1 Ma (feuille « 1my version »), non reprise ici ; ce n'est pas une simple interpolation de Master (elle s'en écarte de plus de 1 °C à 72 dates).
t,bas,med,haut
"""

ENTETE_KPG = """# id: scotese2021_kpg
# titre: Scotese et al. 2021 — hiver d'impact K/Pg (« KT Impact Winter », feuille Master, ligne à 66 Ma)
# statut: contrainte
# niveau: absolu
# bande: aucune incertitude publiée : bas = med = haut
# grandeur: GAT (comme scotese2021)
# resolution: un événement : obscurité de quelques mois à un an, neige pendant plusieurs décennies (manuscrit accepté l. 1493–1497)
# traceurs: aucun à cette date : valeur posée par les auteurs (ceintures de Köppen du dernier maximum glaciaire, 13 °C, et −4,6 °C aux tropiques) ; le texte donne une chute globale de 7 à 12 °C d'après Vellekoop et al. 2014 (l. 584–585), le tableur 12,7 °C sous le point à 70 Ma
# partage: scotese2021 (même tableur)
# notes: ligne « KT Impact Winter » du tableur des auteurs, hors de scotese2021 : interpolée entre 70 et 65 Ma, elle pèserait sur 5 Ma. Les auteurs écrivent que les excursions de moins de 1 Ma (ils citent le PETM et cet hiver d'impact) sont mal résolues (« not well-resolved ») par leur échelle (l. 790–792) et gardent l'événement dans leurs deux feuilles ; celle au pas de 1 Ma donne 20,98 °C à 67 Ma, 15,73 à 66 Ma, 24,15 à 65 Ma. Durée (des décennies) : environ trois ordres de grandeur sous le pas de grille de la cyan (50 ka) : la série est tracée et ne vote pas (credences.js, rôle evenement) ; ce retrait est une décision de ce projet, pas des auteurs.
t,bas,med,haut
"""

with open(SORTIE_KPG, 'w', encoding='utf-8') as f:
    f.write(ENTETE_KPG)
    f.write('%d,%.3f,%.3f,%.3f\n' % (kpg[0][0], kpg[0][1], kpg[0][1], kpg[0][1]))
with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write(ENTETE)
    for t, g in rangs:
        f.write('%d,%.3f,%.3f,%.3f\n' % (t, g, g, g))
print(SORTIE, len(rangs), 'lignes', rangs[0], rangs[-1])
