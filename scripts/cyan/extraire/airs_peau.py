# File: extraire/airs_peau.py
# Desc: AIRS v7 (Aqua), température de peau globale annuelle 2003-2023, anomalie 2007-2016 (tables GISS) -> series/airs_peau.csv
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
BRUT = '../../../_donnees_brutes/airs_peau/GLB.Ts+dSST.csv'
L = open(BRUT).read().splitlines()


def bloc(titre):
    i = L.index(titre)
    assert L[i + 1].split(',')[13] == 'J-D'
    d = {}
    for l in L[i + 2:]:
        p = [x.strip() for x in l.split(',')]
        if not p[0].isdigit():
            break
        if '*' not in p[13] and '*' not in ''.join(p[1:13]):
            d[int(p[0])] = float(p[13])  # 12 mois présents seulement
    return d


V6 = bloc('Global Temperature Anomalies (deg C) AIRS v6 vs. 2007-2016')
V7 = bloc('Global Temperature Anomalies (deg C) AIRS v7 vs. 2007-2016')
GI = bloc('Global Temperature Anomalies (deg C) GHCNv4/ERSSTv5 vs. 2007-2016')


def pente(d, a, b):  # moindres carrés ordinaires sur les moyennes annuelles, °C/décennie
    x = [k for k in d if a <= k <= b]
    mx = sum(x) / len(x)
    my = sum(d[k] for k in x) / len(x)
    return 10 * sum((k - mx) * (d[k] - my) for k in x) / sum((k - mx) ** 2 for k in x)


PENTES = ' ; '.join('%s %.3f / %.3f' % (n, pente(d, 2003, 2017), pente(d, 2003, 2023)) for n, d in (('v6', V6), ('v7', V7), ('GHCNv4/ERSSTv5', GI)))
DERIVE = 2024  # dérive d'Aqua non corrigée après mi-2023 (avertissement GISS) : 2024 et 2025 écartées
lignes = [(2025 - a, v, v, v) for a, v in V7.items() if a < DERIVE]
lignes.sort(reverse=True)
ecart = ' ; '.join('%d : %+.3f' % (a, V7[a] - GI[a]) for a in sorted(V7) if a >= 2022)
ENTETE = """# id: airs_peau
# titre: AIRS Project 2019, AIRS3STM V7.0 « AIRS-only » (GES DISC, DOI 10.5067/UBENJB9D3T2H), moyenne globale GISS (data.giss.nasa.gov/gistemp/tabledata_v4/T_AIRS) — Aqua, température de peau de surface globale annuelle 2003–2023
# statut: mesure
# niveau: anomalie 2007-2016
# bande: aucune incertitude publiée avec la série → bas = med = haut ; med = moyenne J-D des 12 anomalies mensuelles GISS
# grandeur: autre — température de PEAU (premier mm de la surface : mer, terre, neige et glace), restituée du seul rayonnement infrarouge (produit v7 « AIRS-only », RetStd_IR, sans AMSU) ; ciel « dégagé des nuages par calcul » (cloud-clearing sur 3×3 empreintes, pas seulement ciel clair) ; terre + mer + glace, même algorithme partout ; ce n'est PAS l'air à 2 m ni la SST en bouteille
# resolution: 1 an (moyenne des 12 mois ; produit AIRS3STM mensuel 1°, moyenné globalement par GISS ; passages 1h30 et 13h30 locales)
# traceurs: satellite Aqua, sondeur infrarouge hyperspectral AIRS (2378 canaux)
# partage: indépendante des stations, navires et bouées (hadcrut5, berkeley_earth, gistemp_v4, noaaglobaltemp_v6) ; era5_c3s ASSIMILE des radiances AIRS (pas cette restitution, mais le même instrument) ; aucune donnée commune avec les traceurs paléo
# notes: VERSION : Susskind et al. 2019 (ERL 14:044030, DOI 10.1088/1748-9326/aafd4e) valide la Version 6 « AIRS Only », PAS cette v7 : sa Table 1 donne 2003–2017 AIRS v6 0,24 ± 0,12 contre GISTEMP 0,22 ± 0,13 °C/décennie ; cette validation ne s'applique donc pas à la série écrite ; pentes MCO recalculées ici sur les J-D GISS, 2003–2017 / 2003–2023 (°C/décennie) : %s ; v7 a donc une pente 2003–2017 inférieure de 40 %% à v6 et à GISTEMP, surtout parce que 2003–2005 v7 est plus chaud ; aucune validation publiée de la pente v7 contre les stations trouvée ; AIRS v7 gardé malgré tout car v6, non corrigé de la dérive d'Aqua, décroche dès 2022 (plus froid que v7 de 0,17 à 0,21 K) ; à utiliser pour la PENTE avec prudence : sur 2003–2017 les deux versions d'un même instrument diffèrent de 0,10 °C/décennie, ce qui mesure l'incertitude de restitution mieux que tout σ ; 2002 incomplète écartée ; 2024–2025 écartées (DÉRIVE) : GISS signale le 2026-11-13 que la dérive d'orbite d'Aqua en fin de mission fait diverger AIRS, corrigé seulement de 2021 à mi-2023 ; écart AIRS v7 − GHCNv4/ERSSTv5 (même référence) : %s °C ; 2003–2005 AIRS v7 plus chaud de +0,11 à +0,13 °C que GISTEMP ; échantillonnage : les points où la restitution échoue (nuages épais partout) sont absents, ce qui biaise vers les régions dégagées ; PAS de valeur absolue publiée trouvée (Susskind 2019 ne donne que des anomalies, v6) : l'absolu exige AIRS3STM via NASA Earthdata (connexion) ; écart peau − air 2 m : pas de valeur globale publiée trouvée ; ordres de grandeur sourcés : peau de mer plus froide que la SST à 1 m d'environ 0,17 K (Donlon et al. 2002, J. Climate 15:353) ; sur glace et neige sous inversion la peau est plus froide que l'air à 2 m ; sur terre au jour, plus chaude
t,bas,med,haut""" % (PENTES, ecart)
with open('series/airs_peau.csv', 'w') as f:
    f.write(ENTETE + '\n')
    for t, b, m, h in lignes:
        f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, m, h))
print('airs_peau', len(lignes))
