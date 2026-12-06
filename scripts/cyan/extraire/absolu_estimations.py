# File: extraire/absolu_estimations.py
# Desc: estimations publiees de la GMST absolue (une ligne par estimation, t = milieu de la periode) -> series/absolu_estimations.csv
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
D = '../../../_donnees_brutes/'
# Berkeley : en-tête du fichier
air = eau = None
for l in open(D + 'berkeley_earth/Land_and_Ocean_summary.txt', encoding='latin-1').read().splitlines():
    if 'Using air temperature above sea ice:' in l:
        v, u = l.split(':')[1].split('+/-')
        air = (float(v), float(u))
    if 'Using water temperature below sea ice:' in l:
        v, u = l.split(':')[1].split('+/-')
        eau = (float(v), float(u))
# ERA5 : moyenne 1991-2020 des moyennes annuelles de 2t
som = {}
for l in open(D + 'era5_c3s/era5_daily_series_2t_global.csv').read().splitlines():
    if l.startswith('#') or l.startswith('date'):
        continue
    d, t2 = l.split(',')[:2]
    an = int(d[:4])
    if 1991 <= an <= 2020:
        s = som.setdefault(an, [0.0, 0])
        s[0] += float(t2)
        s[1] += 1
era5 = sum(s / n for s, n in som.values()) / len(som)
assert len(som) == 30
lignes = [
    (2025 - 1965.5, air[0] - air[1], air[0], air[0] + air[1]),   # Berkeley air, 1951-1980
    (2025 - 1965.5, eau[0] - eau[1], eau[0], eau[0] + eau[1]),   # Berkeley eau, 1951-1980
    (2025 - 1975.5, 14.0, 14.0, 14.0),                           # Jones et al. 1999, 1961-1990
    (2025 - 2005.5, era5, era5, era5),                           # ERA5, 1991-2020
]
ENTETE = """# id: absolu_estimations
# titre: Estimations publiées de la GMST absolue : Berkeley Earth 1951–1980 (air / eau sous banquise), Jones et al. 1999 (1961–1990), ERA5 1991–2020
# statut: contrainte
# niveau: absolu
# bande: Berkeley : ± publié tel quel (0,019 °C, erreur statistique du champ seule, loi non dite) ; Jones 1999 et ERA5 : aucune incertitude publiée → bas = med = haut ; le GISS estime l'incertitude de toute base absolue globale à ~0,5 °C (FAQ « Elusive Absolute SAT »), à appliquer au tracé
# grandeur: lignes 1–2 GMST (Berkeley, air ou eau sur banquise) ; ligne 3 SAT (climatologie d'air 1° × 1°, Jones) ; ligne 4 T2m réanalyse
# resolution: une période de référence de 30 ans par ligne, t = son milieu (1965,5 ; 1975,5 ; 2005,5)
# traceurs: stations + SST (Berkeley, Jones) ; réanalyse (ERA5)
# partage: Berkeley = berkeley_earth ; ERA5 = era5_c3s et instrumental_copernicus (14,38 °C) ; Jones 1999 = la base qu'utilisent le Met Office (hadcrut5) et la plupart des communiqués
# notes: ordre t décroissant, deux lignes Berkeley au même t ; l'écart air/eau Berkeley (0,60 °C) montre à lui seul que « l'absolu » dépend de la définition de la surface sur la banquise ; ERA5 1991–2020 (14,38) moins l'anomalie Berkeley 1991–2020 par rapport à 1951–1980 donne un 1951–1980 ERA5-compatible à comparer à 14,10 — ce calcul n'est PAS fait ici ; la valeur ±0,5 °C attribuée à Jones 1999 dans instrumental_copernicus ne figure pas dans le résumé de Jones 1999 (elle vient du GISS) ; NOAA (moyenne du XXᵉ siècle) non lue : page dynamique
t,bas,med,haut"""
with open('series/absolu_estimations.csv', 'w') as f:
    f.write(ENTETE + '\n')
    for t, b, m, h in lignes:
        f.write('%s,%.4f,%.4f,%.4f\n' % (('%.1f' % t).rstrip('0').rstrip('.'), b, m, h))
print('absolu_estimations', len(lignes))
