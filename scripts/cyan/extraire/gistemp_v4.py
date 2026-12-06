# File: extraire/gistemp_v4.py
# Desc: GISTEMP v4, GMST annuelle 1880-2025 (anomalie 1951-1980) + IC 95 % de Lenssen 2019 -> series/gistemp_v4.csv
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
D = '../../../_donnees_brutes/gistemp_v4/'
Z = 1.959964
ci = {}
for l in open(D + 'totalCI_ERA.csv').read().splitlines()[1:]:
    an, g, c = l.split(',')
    ci[int(an)] = float(c)
dernier = max(ci)
lignes = []
rows = open(D + 'GLB.Ts+dSST.csv').read().splitlines()
tete = rows[1].split(',')
jd = tete.index('J-D')
for l in rows[2:]:
    c = l.split(',')
    an = int(c[0])
    if an > 2025:
        continue  # 2026 incomplète (J-D = ***)
    med = float(c[jd])
    s = ci[min(an, dernier)] / Z
    lignes.append((2025 - an, med - s, med, med + s))
lignes.sort(reverse=True)
ENTETE = """# id: gistemp_v4
# titre: GISTEMP v4 (NASA GISS, version de décembre 2026), GMST annuelle J-D 1880–2025 ; incertitude Lenssen et al. 2019, JGR 124:6307
# statut: mesure
# niveau: anomalie 1951-1980
# bande: valeur centrale opérationnelle ; demi-largeur 95 % publiée (ci95, Lenssen 2019, 1880–2018) → σ = ci95/1,96 ; 2019–2025 : σ de 2018 reconduit (le CI est constant depuis les années 1960 dans le fichier)
# grandeur: GMST (air 2 m sur terre + SST ERSSTv5 ; sous banquise : air extrapolé jusqu'à 1200 km)
# resolution: 1 an
# traceurs: stations GHCNm v4, navires et bouées (ERSSTv5)
# partage: noaaglobaltemp_v6 : MÊMES entrées (GHCNm v4 + ERSSTv5), seule l'interpolation diffère → paire à moyenner ; hadcrut5, berkeley_earth : stations largement communes, océan différent (HadSST4) ; instrumental_copernicus s'en sert
# notes: l'incertitude 2024 (ensemble de 200 membres, Lenssen et al. 2024) est derrière une authentification et n'a pas été prise ; la colonne gistemp de totalCI_ERA (version 2019) n'est pas utilisée ; GISS ne publie pas de valeur absolue et estime l'incertitude de la base absolue à ~0,5 °C (voir absolu_estimations)
t,bas,med,haut"""
with open('series/gistemp_v4.csv', 'w') as f:
    f.write(ENTETE + '\n')
    for t, b, m, h in lignes:
        f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, m, h))
print('gistemp_v4', len(lignes))
