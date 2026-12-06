# File: extraire/mcclymont2020_pliovar.py
# Desc: McClymont et al. 2020 (Clim. Past 16:1599), PlioVAR, table 1 -> series/mcclymont2020_pliovar.csv (1 point, KM5c, SST seule)
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/mcclymont2020_pliovar.py
# Lit le .xlsx (zipfile + xml.etree) : anomalie de SST moyenne globale pour 4 choix de traceurs / calibrations.

import os
import zipfile
import xml.etree.ElementTree as ET

ICI = os.getcwd()
BRUT = os.path.join(ICI, '..', '..', '..', '_donnees_brutes', 'mcclymont2020_pliovar', 'cp-16-1599-2020-t01.xlsx')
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
assert lignes[0][1] == 'Global mean SST', lignes[0]
valeurs = {l[0]: float(l[1]) for l in lignes[3:] if l[0]}
assert len(valeurs) == 4, valeurs
combine = valeurs['U37K′ (original) + Mg∕Ca']
assert abs(combine - 2.32) < 1e-9
bas, haut = min(valeurs.values()), max(valeurs.values())

sortie = os.path.join(ICI, 'series', 'mcclymont2020_pliovar.csv')
with open(sortie, 'w', encoding='utf-8') as f:
    f.write(
        "# id: mcclymont2020_pliovar\n"
        "# titre: McClymont et al. 2020, Clim. Past 16:1599-1615 — PlioVAR, SST moyenne globale de KM5c (3,205 Ma), 32 sites\n"
        "# statut: contrainte\n"
        "# niveau: anomalie préindustrielle (NOAA-ERSST5, 1870-1899 CE)\n"
        "# bande: fourchette publiée sans loi = min/max des 4 choix de traceurs et calibrations de la table 1 (%.2f à %.2f), PAS un σ ; med = alkénones + Mg/Ca, calibrations d'origine (%.2f, valeur mise en avant par l'article)\n"
        "# grandeur: GMSST (SST seule, moyenne globale par bandes de 15° de latitude) — PAS une température globale air + mer\n"
        "# resolution: une tranche de temps (KM5c, 3,195-3,215 Ma) placée à 3,205 Ma\n"
        "# traceurs: alkénones (U37K′, calibrations Müller 1998 et BAYSPLINE) et Mg/Ca de foraminifères planctoniques (original et BAYMAG)\n"
        "# partage: clark2024_texte : sa pile de 128 SST (69 alkénones, 42 Mg/Ca) contient très probablement une grande partie de ces 32 sites (non vérifié site par site) et cite cette valeur (+2,3 °C, sa réf. 35) ; haywood2020_pliomip2 et hansen2013 : lignée PRISM (PRISM4 vise la même fenêtre KM5c, recouvrement de sites probable, non vérifié) ; aucun lien avec Snyder 2016 (< 2 Ma)\n"
        "# notes: non convertie en globale (l'article ne publie pas de conversion). Valeurs par choix : %s. "
        "Pour situer, Haywood 2020 publie pour PlioMIP2 une médiane ΔSAT/ΔSST = 1,4 et ΔSAT = 1,16 ΔSST(60N-60S) + 0,74 ; "
        "appliquer l'un ou l'autre ici serait une conversion faite par nous, à décider au tracé. "
        "L'article signale lui-même que la répartition inégale des sites (Atlantique Nord dense) ajoute une incertitude non chiffrée.\n"
        % (bas, haut, combine, ' ; '.join('%s = %.2f' % kv for kv in valeurs.items())))
    f.write("t,bas,med,haut\n")
    f.write("%d,%.2f,%.2f,%.2f\n" % (3205000 + 75, bas, combine, haut))
print(sortie, 1, 'ligne')
