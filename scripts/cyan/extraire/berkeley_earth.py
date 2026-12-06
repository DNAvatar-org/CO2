# File: extraire/berkeley_earth.py
# Desc: Berkeley Earth Land/Ocean (air sur banquise), GMST annuelle 1850-2024 (anomalie 1951-1980) -> series/berkeley_earth.csv
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
BRUT = '../../../_donnees_brutes/berkeley_earth/Land_and_Ocean_summary.txt'
Z = 1.959964
lignes = []
for l in open(BRUT, encoding='latin-1').read().splitlines():
    c = l.split()
    if not c or c[0].startswith('%'):
        continue
    an, med, u = int(c[0]), float(c[1]), float(c[2])
    s = u / Z
    lignes.append((2025 - an, med - s, med, med + s))
lignes.sort(reverse=True)
ENTETE = """# id: berkeley_earth
# titre: Rohde & Hausfather 2020, ESSD 12:3469 — Berkeley Earth Land/Ocean (HadSST4), GMST annuelle 1850–2024, air au-dessus de la banquise
# statut: mesure
# niveau: anomalie 1951-1980
# bande: incertitude annuelle publiée = demi-largeur 95 % (statistique + sous-échantillonnage + biais océan) → σ = u/1,96, écrit med ± σ
# grandeur: GMST (air 2 m sur terre et sur banquise + SST HadSST4 réinterpolée)
# resolution: 1 an
# traceurs: ~50 000 séries de stations (dont GHCN), navires et bouées (HadSST4)
# partage: hadcrut5 : MÊME océan HadSST4 (70 % de la surface) et stations en grande partie communes → paire liée ; gistemp_v4, noaaglobaltemp_v6 : stations en grande partie communes, océan ERSST ; instrumental_copernicus s'en sert
# notes: fichier arrêté à 2024 (analyse de janvier 2025) ; variante « eau sous la banquise » non retenue (Berkeley préfère l'air ; elle est plus froide de ~0,13 °C en 2024 en anomalie) ; climatologie ABSOLUE 1951–1980 publiée dans l'en-tête : 14,102 ± 0,019 °C (air) / 14,698 ± 0,019 °C (eau) — le ± ne couvre que l'erreur statistique du champ, pas l'incertitude structurelle de l'absolu (voir absolu_estimations)
t,bas,med,haut"""
with open('series/berkeley_earth.csv', 'w') as f:
    f.write(ENTETE + '\n')
    for t, b, m, h in lignes:
        f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, m, h))
print('berkeley_earth', len(lignes))
