# File: extraire/inglis2020.py
# Desc: Inglis et al. 2020 (Clim. Past 16:1953) — GMST LP / PETM / EECO : estimation combinée (Table 4) et six méthodes (Table 3)
# Version 1.1.1
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/inglis2020.py
# Écrit sept séries : inglis2020 (combinée) et inglis2020_<méthode> pour chacune des six méthodes.
# Valeurs lues dans les tables 3 et 4 du PDF (_donnees_brutes/inglis2020/cp-16-1953-2020.pdf, p. 1962-1963).

import os

ICI = os.path.dirname(os.path.abspath(__file__))
SERIES = os.path.join(ICI, '..', 'series')

# Âges des intervalles DeepMIP (texte de l'article) : LP ca. 57-56 Ma ; PETM ca. 56 Ma ; EECO 53,3-49,1 Ma. Un intervalle aux
# bornes publiées est écrit en palier (deux lignes identiques à ses bornes) : il vote sur sa durée ; le PETM, sans bornes, à sa date.
# À 56 Ma, la fin du palier LP et le PETM ont la même date : la seconde ligne du fichier vote (FORMAT.md), donc le PETM.
T = {'LP': (57000000, 56000000), 'PETM': (56000000,), 'EECO': (53300000, 49100000)}

# Table 3 : (valeur, ±) ; ± = 1σ sauf Dsurf-1 et Dsurf-2 = erreur standard 1σx
TABLE3 = {
    'dsurf1': {'LP': (26.6, 1.3), 'PETM': (33.9, 1.4), 'EECO': (27.2, 0.7)},
    'dsurf2': {'LP': (26.8, 6.9), 'PETM': (33.4, 10.3), 'EECO': (26.7, 8.9)},
    'dsurf3': {'LP': (27.6, 1.5), 'PETM': (32.6, 1.5), 'EECO': (29.8, 1.5)},
    'dsurf4': {'LP': (26.8, 1.3), 'PETM': (30.7, 1.6), 'EECO': (25.7, 1.1)},
    'ddeep1': {'LP': (25.8, 1.4), 'PETM': (31.1, 2.9), 'EECO': (28.0, 1.3)},
    'dcomb1': {'LP': (21.6, 1.2), 'PETM': (26.6, 2.1), 'EECO': (22.8, 1.0)},
}

# Table 4 : moyenne, IC 66 %, IC 90 %
TABLE4 = {
    'LP': (26.3, 22.3, 28.3, 21.3, 29.1),
    'PETM': (31.6, 27.3, 34.5, 25.9, 35.6),
    'EECO': (27.0, 23.2, 29.6, 22.2, 30.7),
}

COMMUN_PARTAGE = ("les séries inglis2020_* ne sont pas indépendantes entre elles (les auteurs le disent) : les quatre Dsurf "
                  "utilisent la même compilation de surface DeepMIP (Hollis et al. 2019), Ddeep la même compilation benthique, "
                  "Dcomb les deux → les Dsurf à moyenner et compter une fois ; inglis2020 (combinée) les contient toutes")

METHODES = {
    'dsurf1': ("Dsurf-1 : anomalies des traceurs de surface par rapport à ERA-Interim, moyennées en 3 bandes de latitude pondérées par l'aire, corrigées du biais d'échantillonnage par CESM1 (méthode de Caballero & Huber 2013) ; EECO = expérience Dsurf-NoPaleosol",
               "SST (TEX86, Mg/Ca, δ18O planctonique bien préservé, Δ47, UK'37) et températures de l'air continental (flores, pollens, brGDGT, paléosols, δ18O de mammifères)",
               "erreur standard 1σx publiée (Table 3), écrite ± ; ce n'est PAS l'écart type de la population",
               "burke2018 : même méthode (Caballero & Huber 2013) sur une compilation plus ancienne ; tierney2022_petm : une grande part des mêmes SST DeepMIP ; phanda_judd2024 : part commune des SST non vérifiée"),
    'dsurf2': ("Dsurf-2 : fonction de transfert locale → globale (Farnsworth et al. 2019) tirée de paires de simulations Éocène (HadCM3L 2×/4× CO2, CCSM3 4×/8× CO2), moyenne des deux modèles",
               "mêmes traceurs de surface que Dsurf-1",
               "erreur standard 1σx publiée (Table 3), écrite ±",
               "tierney2022_petm : SST DeepMIP ; phanda_judd2024 : même modèle HadCM3L (prior de PhanDA), part commune des SST non vérifiée"),
    'dsurf3': ("Dsurf-3 : régression par processus gaussien des anomalies de surface (par rapport à la moyenne zonale actuelle), champ global prédit puis moyenné",
               "mêmes traceurs de surface que Dsurf-1",
               "±1σ publié (Table 3)",
               "tierney2022_petm : une grande part des mêmes SST DeepMIP ; phanda_judd2024 : part commune des SST non vérifiée"),
    'dsurf4': ("Dsurf-4 : profil zonal T(θ) ≈ a + bθ + c cos θ ajusté aux traceurs de surface (moindres carrés), puis moyenne globale",
               "mêmes traceurs de surface que Dsurf-1",
               "±1σ publié (Table 3)",
               "tierney2022_petm : une grande part des mêmes SST DeepMIP ; phanda_judd2024 : part commune des SST non vérifiée"),
    'ddeep1': ("Ddeep-1 : méthode de Hansen et al. 2013 (ΔGMST = ΔBWT avant ~5,3 Ma) sur une compilation benthique révisée (Dunkley Jones 2013, Cramer 2009 + Westerhold 2018, Barnet 2019…), BWT par l'éq. 9 de Marchitto et al. 2014 avec δsw = -1,00 ‰",
               "δ18O de foraminifères benthiques ajusté à Cibicidoides (11 sites à l'EECO, 9 au PETM, 7 au LP), converti en température des eaux de fond",
               "±1σ publié (Table 3)",
               "westerhold2020_cenogrid, hansen2013 et hansen2013_cenozoique : même traceur (δ18O benthique ; sites 1258, 1262, 1263 communs avec CENOGRID) et même hypothèse de Hansen ΔGMST = ΔTdo → à regrouper avec eux, pas avec les Dsurf"),
    'dcomb1': ("Dcomb-1 : GMST = 0,5 (SST tropicale à ±30° + BWT) (Evans et al. 2018) ; les auteurs la donnent comme borne BASSE (biais froid de 0,75-1,25 °C au présent, 1 à 3 °C dans CESM1 Éocène)",
               "SST tropicales de surface + δ18O benthique (DeepMIP)",
               "±1σ publié (Table 3)",
               "westerhold2020_cenogrid, hansen2013_cenozoique (benthique) ; tierney2022_petm (SST tropicales DeepMIP) ; phanda_judd2024 : part commune des SST non vérifiée"),
}


def ecrire(id_, titre, statut, bande, traceurs, partage, notes, lignes):
    chemin = os.path.join(SERIES, id_ + '.csv')
    with open(chemin, 'w', encoding='utf-8') as f:
        f.write('# id: %s\n' % id_)
        f.write('# titre: %s\n' % titre)
        f.write('# statut: %s\n' % statut)
        f.write('# niveau: absolu (°C ; les auteurs prennent le préindustriel à 14 °C pour leurs anomalies)\n')
        f.write('# bande: %s\n' % bande)
        f.write('# grandeur: GMST (moyenne globale de surface, terre + mer), repère paléogéographique du manteau\n')
        f.write('# resolution: trois intervalles : LP (ca. 57-56 Ma, en palier), PETM (ca. 56 Ma, à sa date : seconde ligne à 56 Ma, celle qui vote), EECO (53,3-49,1 Ma, en palier)\n')
        f.write('# traceurs: %s\n' % traceurs)
        f.write('# partage: %s\n' % partage)
        f.write('# notes: %s\n' % notes)
        f.write('t,bas,med,haut\n')
        for t, b, m, h in lignes:
            f.write('%d,%.2f,%.2f,%.2f\n' % (t, b, m, h))
    print(id_, len(lignes), 'lignes')


ORDRE = ['LP', 'PETM', 'EECO']  # t décroissant ; à 56 Ma, LP avant PETM : la seconde ligne vote

lignes = [(t, TABLE4[k][1], TABLE4[k][0], TABLE4[k][2]) for k in ORDRE for t in T[k]]
ic90 = ' ; '.join('%s %.1f-%.1f' % (k, TABLE4[k][3], TABLE4[k][4]) for k in ORDRE)
ecrire('inglis2020',
       'Inglis et al. 2020, Clim. Past 16:1953 — GMST combinée des six méthodes (Table 4) : Paléocène terminal, PETM, EECO',
       'contrainte',
       'IC 66 % publié (Table 4), écrit tel quel comme bas/haut (≈ ±1σ, 66 % contre 68 %) ; med = moyenne publiée ; IC asymétrique',
       'tous ceux des six méthodes (SST, températures continentales, δ18O benthique)',
       COMMUN_PARTAGE + ' ; contient Ddeep-1 donc partage avec westerhold2020_cenogrid/hansen2013_cenozoique ; contient les Dsurf donc partage avec tierney2022_petm (SST DeepMIP) ; part commune avec phanda_judd2024 non vérifiée ; burke2018 (Caballero & Huber 2013, même famille que Dsurf-1)',
       'Monte-Carlo (1 000 000 tirages par méthode) sur les six méthodes de la Table 3, distribution bimodale à cause de Dcomb-1 (Fig. 7). IC 90 % : ' + ic90 + '. Le texte de l\'article donne 27,2 (PETM) et 29,7 (EECO) pour les bornes que la Table 4 écrit 27,3 et 29,6 : valeurs de la Table 4 retenues. Ce sont des moyennes d\'intervalles, pas des maxima d\'événement. t ≈ âge en Ma × 1e6 (le +75 ans est négligeable).',
       lignes)

for cle, (titre, traceurs, bande, partage) in METHODES.items():
    lignes = []
    for k in ORDRE:
        v, e = TABLE3[cle][k]
        lignes.extend((t, v - e, v, v + e) for t in T[k])
    ecrire('inglis2020_' + cle,
           'Inglis et al. 2020, Clim. Past 16:1953, Table 3 — ' + titre,
           'contrainte',
           bande,
           traceurs,
           COMMUN_PARTAGE + ' ; ' + partage,
           'valeurs lues dans la Table 3 de l\'article (p. 1962), expériences « baseline », repère du manteau. Une des six méthodes de l\'estimation combinée inglis2020 : ne pas compter à la fois inglis2020 et ses méthodes. t ≈ âge en Ma × 1e6.',
           lignes)
