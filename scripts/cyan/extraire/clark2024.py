# File: CO2/scripts/cyan/extraire/clark2024.py
# Desc: Clark et al. 2024 (Science 383:884) — ΔGMST des 4,5 derniers Ma, Data S1 (colonnes H/I/J : GMST pondérée par l'aire,
#       +1σ, −1σ), déposé à la main par l'utilisateur. Âges en Ma BP 1950 → années avant 2025. Remplace clark2024_texte.
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import os, re, zipfile, xml.etree.ElementTree as ET
ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, '../../../../_donnees_brutes/clark2024/science.adi1908_data_s1.xlsx')
SORTIE = os.path.join(ICI, '../series/clark2024.csv')
M = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
z = zipfile.ZipFile(BRUT)
ss = [''.join(t.text or '' for t in si.iter(M + 't')) for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall(M + 'si')]
lignes = []
for row in ET.fromstring(z.read('xl/worksheets/sheet1.xml')).iter(M + 'row'):
    r = {}
    for c in row.findall(M + 'c'):
        v = c.find(M + 'v')
        if v is not None:
            r[re.match(r'[A-Z]+', c.get('r')).group(0)] = ss[int(v.text)] if c.get('t') == 's' else v.text
    lignes.append(r)
tete = lignes[0]
assert tete['A'] == 'Age (Ma)' and tete['H'].startswith('Global mean surface temp (GMST)') and tete['I'] == 'GMST +1stdev' and tete['J'] == 'GMST -1stdev', tete
pts = [(float(r['A']) * 1e6 + 75, float(r['J']), float(r['H']), float(r['I'])) for r in lignes[1:] if 'H' in r]
pts.sort(key=lambda p: -p[0])
meta = [
    ('id', 'clark2024'),
    ('titre', 'Clark, Shakun, Rosenthal, Köhler & Bartlein 2024, Science 383:884 — ΔGMST des 4,5 derniers Ma (Data S1, hi-res, pondérée par l\'aire)'),
    ('statut', 'traceur'),
    ('niveau', 'anomalie préindustrielle (ΔSST nulle à la fin de l\'Holocène, Fig. 1D « referenced to PI »)'),
    ('bande', '±1σ publiés (colonnes « GMST +1stdev / −1stdev » de Data S1)'),
    ('grandeur', 'GMST mise à l\'échelle depuis la ΔSST globale (facteur dépendant de l\'état, tiré de modèles de climat)'),
    ('resolution', '1 ka'),
    ('traceurs', 'pile de 128 SST (69 alkénones, 42 Mg/Ca, faune…), alignées sur le δ18O benthique'),
    ('partage', 'snyder2016 et friedrich2016_traceurs : mêmes familles de carottes SST < 2 Ma, même type de facteur d\'échelle ; mcclymont2020_pliovar : sites pliocènes probablement communs ; tierney2020 : valide le facteur froid, SST du DMG en partie communes'),
    ('notes', 'Data S1 téléchargé à la main par l\'utilisateur (science.org, 2026-12-06). Âges BP 1950 + 75 ans. ' + str(len(pts)) + ' points.'),
]
with open(SORTIE, 'w') as f:
    for k, v in meta: f.write('# ' + k + ': ' + v + '\n')
    f.write('t,bas,med,haut\n')
    for p in pts: f.write('%d,%.4f,%.4f,%.4f\n' % (round(p[0]), p[1], p[2], p[3]))
print(len(pts), 'points', pts[0], pts[-1])
