# File: extraire/hadcrut5.py
# Desc: HadCRUT5.2.0.0, GMST globale annuelle 1850-2025 (anomalie 1961-1990, 95 % -> ±1σ) -> series/hadcrut5.csv
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
BRUT = '../../../_donnees_brutes/hadcrut5/HadCRUT.5.2.0.0.analysis.summary_series.global.annual.csv'
Z = 1.959964
lignes = []
for l in open(BRUT).read().splitlines()[1:]:
    an, med, b, h = l.split(',')
    an = int(an)
    if an > 2025:
        continue  # 2026 incomplète
    med, b, h = float(med), float(b), float(h)
    s = (h - b) / (2 * Z)
    lignes.append((2025 - an, med - s, med, med + s))
lignes.sort(reverse=True)
ENTETE = """# id: hadcrut5
# titre: Morice et al. 2021, JGR 126:e2019JD032361 — HadCRUT5.2.0.0 analysis, GMST globale annuelle 1850–2025
# statut: mesure
# niveau: anomalie 1961-1990
# bande: médiane de l'ensemble de 200 membres ; bornes 2,5/97,5 % publiées → σ = (haut − bas)/(2 × 1,96), écrit med ± σ
# grandeur: GMST (air 2 m sur terre + SST HadSST4 sur mer ; anomalies sous banquise par l'air)
# resolution: 1 an
# traceurs: stations (CRUTEM5), navires et bouées (HadSST4)
# partage: berkeley_earth : même océan HadSST4 (70 % de la surface) ; gistemp_v4, noaaglobaltemp_v6 : stations largement communes (GHCN) mais océan ERSST ; era5_c3s assimile en partie les mêmes observations ; instrumental_copernicus s'en sert
# notes: version 5.2.0.0 (courante au 2026-12-06) ; année 2026 incomplète écartée ; pas de valeur absolue publiée (le Met Office renvoie à Jones 1999, 14,0 °C sur 1961–1990, voir absolu_estimations)
t,bas,med,haut"""
with open('series/hadcrut5.csv', 'w') as f:
    f.write(ENTETE + '\n')
    for t, b, m, h in lignes:
        f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, m, h))
print('hadcrut5', len(lignes))
