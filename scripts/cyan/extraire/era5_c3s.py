# File: extraire/era5_c3s.py
# Desc: ERA5 (C3S Climate Pulse), T2m globale ABSOLUE, moyenne annuelle des jours 1940-2025 -> series/era5_c3s.csv
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
BRUT = '../../../_donnees_brutes/era5_c3s/era5_daily_series_2t_global.csv'
som = {}
for l in open(BRUT).read().splitlines():
    if l.startswith('#') or l.startswith('date'):
        continue
    d, t2, clim, ano, statut = l.split(',')
    an = int(d[:4])
    if an > 2025:
        continue  # 2026 incomplète
    assert statut == 'FINAL'
    s = som.setdefault(an, [0.0, 0])
    s[0] += float(t2)
    s[1] += 1
lignes = []
for an, (s, n) in som.items():
    assert n in (365, 366)
    m = s / n
    lignes.append((2025 - an, m, m, m))
lignes.sort(reverse=True)
ENTETE = """# id: era5_c3s
# titre: ERA5 (Hersbach et al. 2020, QJRMS 146:1999), série C3S Climate Pulse — T2m globale absolue, moyenne annuelle 1940–2025
# statut: assimilation
# niveau: absolu
# bande: aucune incertitude publiée avec la série → bas = med = haut
# grandeur: GAST 2 m partout (air à 2 m y compris sur mer et banquise ; ce n'est pas un mélange air terre + SST)
# resolution: 1 an (moyenne des moyennes journalières, toutes FINAL)
# traceurs: réanalyse : stations, radiosondages, satellites, navires et bouées assimilés dans l'IFS (SST imposée HadISST2 puis OSTIA)
# partage: hadcrut5, berkeley_earth, gistemp_v4, noaaglobaltemp_v6 : une partie des mêmes observations (stations synoptiques, navires) mais assimilées dans un modèle, plus les satellites ; instrumental_copernicus EST cette série (ancre 1991–2020 = 14,38 °C)
# notes: moyenne 1991–2020 recalculée ici = 14,379 °C (la colonne clim_91-20 donne la même) ; avant ~1950 la réanalyse s'appuie sur peu d'observations ; C3S passe à 1850–1900 par un décalage tiré des jeux in situ (non repris ici) ; T2m sur mer ≠ SST : ne pas confondre avec les séries « blended »
t,bas,med,haut"""
with open('series/era5_c3s.csv', 'w') as f:
    f.write(ENTETE + '\n')
    for t, b, m, h in lignes:
        f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, m, h))
print('era5_c3s', len(lignes))
