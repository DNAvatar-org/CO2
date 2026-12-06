# File: extraire/noaaglobaltemp_v6.py
# Desc: NOAAGlobalTemp v6.0.0, GMST annuelle 1850-2025 (anomalie 1971-2000), sans incertitude publiee -> series/noaaglobaltemp_v6.csv
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
BRUT = '../../../_donnees_brutes/noaaglobaltemp_v6/aravg.ann.land_ocean.90S.90N.v6.0.0.202512.asc'
lignes = []
for l in open(BRUT).read().splitlines():
    c = l.split()
    an, med, var = int(c[0]), float(c[1]), float(c[2])
    assert var == -999.0  # aucune variance d'erreur fournie en v6 : si elle apparaît, la prendre
    lignes.append((2025 - an, med, med, med))
lignes.sort(reverse=True)
ENTETE = """# id: noaaglobaltemp_v6
# titre: NOAAGlobalTemp v6.0.0 (Huang et al. 2024, NCEI, doi:10.25921/rzxg-p717), GMST annuelle 1850–2025
# statut: mesure
# niveau: anomalie 1971-2000
# bande: AUCUNE incertitude dans le fichier v6 (colonnes de variance à −999) → bas = med = haut ; σ à prendre chez gistemp_v4 (mêmes entrées)
# grandeur: GMST (air 2 m sur terre reconstruit par réseau de neurones + SST ERSSTv5)
# resolution: 1 an
# traceurs: stations GHCNm v4, navires et bouées (ERSSTv5)
# partage: gistemp_v4 : MÊMES entrées (GHCNm v4 + ERSSTv5) → paire à moyenner ; hadcrut5, berkeley_earth : stations communes, océan différent ; instrumental_copernicus s'en sert
# notes: référence 1971–2000 selon le Readme NCEI (la moyenne 1971–2000 de cette série globale vaut −0,046 K, pas 0 : climatologie définie point par point) ; aucune valeur absolue dans les fichiers téléchargés (la page NOAA affichant la moyenne du XXᵉ siècle est dynamique, non lue)
t,bas,med,haut"""
with open('series/noaaglobaltemp_v6.csv', 'w') as f:
    f.write(ENTETE + '\n')
    for t, b, m, h in lignes:
        f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, m, h))
print('noaaglobaltemp_v6', len(lignes))
