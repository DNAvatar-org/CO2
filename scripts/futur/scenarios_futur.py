# File: CO2/scripts/futur/scenarios_futur.py
# Desc: Écrit API_BILAN/config/scenarios_futur.js : les ÉMISSIONS anthropiques publiées des cinq scénarios que posent les boutons
#       de 📱 après 2025 (🌐 SSP1-2.6, 🌈 SSP2-4.5, 🏡 SSP4-6.0, ⛽ SSP3-7.0, 🛢 SSP5-8.5), en unités publiées, aux années publiées — CO₂,
#       CH₄, N₂O, SO₂, les treize gaz halogénés du transfert et les cinq autres gaz de l'EESC (data/eesc.js) —, et l'inventaire de 2025 du CH₄ et du N₂O. Ne lit rien du moteur et n'écrit aucune concentration : les concentrations
#       sortent des équations du moteur (API_BILAN/chimie/, puits de carbone), le raccord à l'inventaire est fait à
#       l'exécution par API_BILAN/chimie/emissions.js.
#         · rcmip-emissions-annual-means-v5-1-0.csv — RCMIP v5.1.0 (Nicholls & Lewis 2021, Zenodo 10.5281/zenodo.4589756 ;
#           Nicholls et al. 2020, Geosci. Model Dev. 13:5175), lignes World, ère CMIP6 : scénarios marqueurs SSP harmonisés
#           (Gidden et al. 2019, Geosci. Model Dev. 12:1443), prolongés après 2100 par Meinshausen et al. 2020 (Geosci. Model
#           Dev. 13:3571) ; « historical » = CEDS/UVA/GCP/PRIMAP jusqu'en 2014 ;
#         · CEDS_v_2024_07_08_aggregate.zip — inventaire CEDS v2024_07_08 (Hoesly et al. 2024, Zenodo 10.5281/zenodo.12803197),
#           émissions mondiales par secteur, 1750–2022.
#       Inventaire de 2025 : RCMIP « historical » de 2014 × la tendance du total CEDS de 2014 à 2022 (dernière année), tenu
#       ensuite ; pour le CH₄ les feux (total − fossile et industrie − agriculture, que CEDS ne porte pas) restent à leur
#       moyenne 2005–2014.
#       Usage (depuis CO2/) : python3 -I scripts/futur/scenarios_futur.py ../_donnees_brutes/rcmip_v5_1_0/rcmip-emissions-annual-means-v5-1-0.csv
#                             ../_donnees_brutes/ceds_v2024_07_08/CEDS_v_2024_07_08_aggregate.zip ../API_BILAN/config/scenarios_futur.js
# Version 1.5.0 — ⚗ après 2300 (AN_AIR) : un dernier clic, jusqu'en 2325, qui met l'air à 0 ppm de CO₂.
# Version 1.4.0 — ⚗ SSP0 : ⛽ → 🏡 → 🌈 → 🌐, puis 🌐 et 100 GtCO₂ retirées de plus par clic (CHEMIN, BASE, RETRAIT_CO2_GT_AN ; non publié).
# Version 1.3.0 — émissions du CH₃CCl₃, des halons, du CH₃Br et du CH₃Cl (EESC, ozone stratosphérique).
# Version 1.2.0 — cinquième scénario, SSP4-6.0 (🏡).
# Version 1.1.0 — émissions des gaz halogénés (kt/an par gaz).
# Date: [December 16, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import sys, csv, io, zipfile, hashlib

rcmip_csv, ceds_zip, sortie = sys.argv[1:4]

# Couleur de la courbe d'Histoire et du glow du bouton (lue par static/histoire/rendu.js et static/timeline/events.js).
COULEURS = {'🌐': '#7bed9f', '🌈': '#ff9f43', '🏡': '#ff5e3a', '⛽': '#c23616', '🛢': '#a55eea'}
# ⚗ SSP0 : pas un scénario publié — choix de l'utilisateur (22 décembre 2026), « pour voir » : un CHEMIN de clic en clic, ⛽ de 2025
# à 2050, 🏡 jusqu'en 2075, 🌈 jusqu'en 2100, 🌐 jusqu'en 2125, puis la science en boucle (⚗) : les émissions de 🌐 et 100 GtCO₂
# retirées de l'air de plus par clic de 25 ans. Écrit sans émissions propres (CHEMIN, BASE, RETRAIT_CO2_GT_AN), lu par chimie/emissions.js.
# Science : le premier clic retire 100 Gt de plus que 🌐 (−75 Gt) ; chaque clic de science qui suit un clic de science seul retire
# FACTEUR_SCIENCE fois le précédent (chimie/emissions.js co2Clic, selon l'état et non la date).
# Après AN_AIR (2300, la borne des autres boutons ; ⚗ seul joue un clic de plus, jusqu'en 2325 : configTimeline.js TIMELINE_FUTUR
# ◀⚗) le doublement retirerait plus que tout le CO₂ de l'air : ce dernier clic retire TOUT le CO₂ de l'air, ce que l'océan rend
# pendant le clic compris — l'air finit à 0 ppm (convergence/clics.js, EMISSIONS.airAZero). Choix de l'utilisateur (23 décembre
# 2026), « pour voir » la boule de neige.
DERIVES = [('⚗', 'SSP0', "[[2025, '⛽'], [2050, '🏡'], [2075, '🌈'], [2100, '🌐'], [2125, '⚗']]", '⛽ → 🏡 → 🌈 → 🌐 → ⚗ (🌐 − 100 Gt par clic, × 2 à chaque clic de science ; de 2300 à 2325, l’air à 0 ppm)', '🌐', 100.0 / 25.0, 2.0, 2300, '#2e86de')]
BOUTONS = [('🌐', 'ssp126', 'SSP1-2.6'), ('🌈', 'ssp245', 'SSP2-4.5'), ('🏡', 'ssp460', 'SSP4-6.0'), ('⛽', 'ssp370', 'SSP3-7.0'), ('🛢', 'ssp585', 'SSP5-8.5')]
# Grandeur du fichier engendré → (variable RCMIP, unité attendue dans la colonne Unit, diviseur vers l'unité écrite)
GRANDEURS = [('CO2_GT', 'Emissions|CO2', 'Mt CO2/yr', 1000.0),                                   # [GtCO₂/an] fossile + industrie + usage des sols
             ('CH4_MT', 'Emissions|CH4', 'Mt CH4/yr', 1.0),                                      # [Mt CH₄/an]
             ('N2O_KT', 'Emissions|N2O', 'kt N2O/yr', 1.0),                                      # [kt N₂O/an]
             ('SO2_MT', 'Emissions|Sulfur|MAGICC Fossil and Industrial', 'Mt SO2/yr', 1.0)]      # [Mt SO₂/an] part fossile et industrielle
# Gaz halogénés : nom du moteur (data/halogenes.js) → (variable RCMIP, unité attendue). Écrits sous leur nom, en kt/an.
HALOGENES = [('CFC-12', 'Emissions|Montreal Gases|CFC|CFC12', 'kt CFC12/yr'), ('CFC-11', 'Emissions|Montreal Gases|CFC|CFC11', 'kt CFC11/yr'),
             ('HCFC-22', 'Emissions|Montreal Gases|HCFC22', 'kt HCFC22/yr'), ('HFC-134a', 'Emissions|F-Gases|HFC|HFC134a', 'kt HFC134a/yr'),
             ('CFC-113', 'Emissions|Montreal Gases|CFC|CFC113', 'kt CFC113/yr'), ('CCl4', 'Emissions|Montreal Gases|CCl4', 'kt CCl4/yr'),
             ('HFC-125', 'Emissions|F-Gases|HFC|HFC125', 'kt HFC125/yr'), ('HFC-23', 'Emissions|F-Gases|HFC|HFC23', 'kt HFC23/yr'),
             ('SF6', 'Emissions|F-Gases|SF6', 'kt SF6/yr'), ('HFC-143a', 'Emissions|F-Gases|HFC|HFC143a', 'kt HFC143a/yr'),
             ('HFC-32', 'Emissions|F-Gases|HFC|HFC32', 'kt HFC32/yr'), ('HCFC-141b', 'Emissions|Montreal Gases|HCFC141b', 'kt HCFC141b/yr'),
             ('HCFC-142b', 'Emissions|Montreal Gases|HCFC142b', 'kt HCFC142b/yr'),
             # gaz de l'EESC absents du transfert (data/eesc.js) : leur bilan de masse fait remonter l'ozone stratosphérique
             ('CH3CCl3', 'Emissions|Montreal Gases|CH3CCl3', 'kt CH3CCl3/yr'), ('Halon-1211', 'Emissions|Montreal Gases|Halon1211', 'kt Halon1211/yr'), ('Halon-1301', 'Emissions|Montreal Gases|Halon1301', 'kt Halon1301/yr'),
             ('Halon-2402', 'Emissions|Montreal Gases|Halon2402', 'kt Halon2402/yr'), ('CH3Br', 'Emissions|Montreal Gases|CH3Br', 'kt CH3Br/yr'),
             ('CH3Cl', 'Emissions|Montreal Gases|CH3Cl', 'kt CH3Cl/yr')]
CLES_HALOGENES = {"'%s'" % nom for nom, _, _ in HALOGENES}   # telles qu'écrites : entre apostrophes (un tiret n'est pas un identifiant)
GRANDEURS += [("'%s'" % nom, var, unite, 1.0) for nom, var, unite in HALOGENES]
AN = 2025                                  # année de l'inventaire (CEDS 2022 tenu) : départ des scénarios
NOEUDS = list(range(2020, 2301, 10))       # années PUBLIÉES des scénarios (décennales après 2015), jusqu'à la borne de la frise
HIST_VARS = ['Emissions|CH4', 'Emissions|CH4|MAGICC Fossil and Industrial', 'Emissions|CH4|MAGICC AFOLU|Agriculture', 'Emissions|N2O']


def sha256(chemin):
    h = hashlib.sha256()
    with open(chemin, 'rb') as f:
        for bloc in iter(lambda: f.read(1 << 20), b''):
            h.update(bloc)
    return h.hexdigest()


def lire_rcmip():
    """{(scénario, variable): (modèle, unité, {an: valeur})} — lignes World de l'ère CMIP6, années publiées seules."""
    veux = {v for _, v, _, _ in GRANDEURS} | set(HIST_VARS)
    scen = {s for _, s, _ in BOUTONS} | {'historical'}
    out = {}
    with open(rcmip_csv, newline='', encoding='utf-8') as h:
        r = csv.reader(h)
        hd = next(r)
        col = {c: i for i, c in enumerate(hd)}
        ans = [(i, int(c)) for i, c in enumerate(hd) if c.isdigit()]
        for row in r:
            if row[col['Region']] != 'World' or row[col['Mip_Era']] != 'CMIP6':
                continue
            cle = (row[col['Scenario']], row[col['Variable']])
            if cle[0] in scen and cle[1] in veux:
                if cle in out:
                    raise SystemExit('ligne en double : %s %s' % cle)
                out[cle] = (row[col['Model']], row[col['Unit']], {y: float(row[i]) for i, y in ans if row[i] != ''})
    return out


def ceds_total(gaz):
    """{an: kt/an} — total mondial CEDS, somme des secteurs."""
    z = zipfile.ZipFile(ceds_zip)
    (nom,) = [n for n in z.namelist() if n.endswith(gaz + '_CEDS_global_emissions_by_sector_v2024_07_08.csv')]
    r = csv.reader(io.TextIOWrapper(z.open(nom), encoding='utf-8'))
    hd = next(r)
    tot = {}
    for row in r:
        for i, c in enumerate(hd):
            if c.startswith('X'):
                tot[int(c[1:])] = tot.get(int(c[1:]), 0.0) + float(row[i])
    return tot


R = lire_rcmip()
num = lambda x: repr(float(x))
BRUIT_KT = 1e-9   # [kt/an] sous ce seuil une émission publiée d'un gaz halogéné est un reste d'arrondi du fichier (−1,1e-13 kt/an
                  # de CFC-113 en 2090 dans ssp585) : écrite 0


def ecrit(grandeur, x):
    """Valeur écrite : telle que publiée ; pour un gaz halogéné, 0 sous le bruit d'arrondi."""
    if grandeur in CLES_HALOGENES:
        return num(x) if abs(x) >= BRUIT_KT else '0'
    return num(x)


lignes, modeles = [], {}
for bouton, scen, nom in BOUTONS:
    champs = []
    for grandeur, var, unite, div in GRANDEURS:
        modele, u, serie = R[(scen, var)]
        if u != unite:
            raise SystemExit('%s %s : unité %s, attendue %s' % (scen, var, u, unite))
        modeles[bouton] = modele
        champs.append("            %s: [%s]" % (grandeur, ', '.join(ecrit(grandeur, serie[y] / div) for y in NOEUDS)))
    lignes.append("        '%s': {   // %s (%s) — RCMIP v5.1.0, scénario %s, région World : %s\n%s\n        }" % (
        bouton, nom, modeles[bouton], scen, ' ; '.join('%s [%s]' % (v, u) for _, v, u, _ in GRANDEURS[:4]) + ' ; Emissions|Montreal Gases|… et Emissions|F-Gases|… [kt/yr]', ',\n'.join(champs)))

# Inventaire de 2025 du CH₄ et du N₂O (les deux boîtes de API_BILAN/chimie/ en partent).
H = {v: R[('historical', v)][2] for v in HIST_VARS}
C_CH4, C_N2O = ceds_total('CH4'), ceds_total('N2O')
AN_HIST, AN_CEDS = max(H['Emissions|CH4']), max(C_CH4)
if (AN_HIST, AN_CEDS) != (2014, 2022) or max(C_N2O) != AN_CEDS:
    raise SystemExit('années des inventaires inattendues : RCMIP historical %d, CEDS %d' % (AN_HIST, AN_CEDS))
FI, AG = 'Emissions|CH4|MAGICC Fossil and Industrial', 'Emissions|CH4|MAGICC AFOLU|Agriculture'
feux = sum(H['Emissions|CH4'][y] - H[FI][y] - H[AG][y] for y in range(AN_HIST - 9, AN_HIST + 1)) / 10
ch4_inv = (H[FI][AN_HIST] + H[AG][AN_HIST]) * C_CH4[AN_CEDS] / C_CH4[AN_HIST] + feux
n2o_inv = H['Emissions|N2O'][AN_HIST] * C_N2O[AN_CEDS] / C_N2O[AN_HIST]

entete = """// File: API_BILAN/config/scenarios_futur.js
// Desc: ÉMISSIONS anthropiques PUBLIÉES des quatre scénarios que posent les boutons de 📱 après %(an)d (🌐 🌈 🏡 ⛽ 🛢), en unités
//       publiées, aux années publiées (NOEUDS, linéaire entre deux) — CO₂, CH₄, N₂O, SO₂ et treize gaz halogénés —, et
//       inventaire de %(an)d du CH₄ et du N₂O. ⚗ SSP0 n'est pas publié : un CHEMIN de boutons, puis sa BASE moins RETRAIT_CO2_GT_AN
//       de CO₂ (choix de l'utilisateur, chimie/emissions.js). Aucune
//       concentration, aucune donnée du moteur : les concentrations sortent des équations (chimie/, puits de carbone) ; le
//       raccord à l'inventaire de %(an)d est écrit une fois, dans chimie/emissions.js. Des SCÉNARIOS : hypothèses d'entrée,
//       pas des prévisions ni des mesures.
//       · rcmip-emissions-annual-means-v5-1-0.csv (RCMIP v5.1.0, Nicholls & Lewis 2021, Zenodo 10.5281/zenodo.4589756 ; scénarios
//         marqueurs SSP harmonisés, Gidden et al. 2019, prolongés après 2100 par Meinshausen et al. 2020) — sha256 %(sha_r)s ;
//       · CEDS_v_2024_07_08_aggregate.zip (Hoesly et al. 2024, Zenodo 10.5281/zenodo.12803197) — sha256 %(sha_c)s.
//       Engendré par CO2/scripts/futur/scenarios_futur.py — ne pas éditer.
// Version 1.1.0
// Date: [December 16, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
window.SCENARIOS_FUTUR = {
    AN: %(an)d,   // [an] année de l'inventaire : les boutons en partent (CEDS %(an_ceds)d, dernière année de l'inventaire, tenu jusque-là)
    BOUTONS: { %(boutons)s },
    NOEUDS: [%(noeuds)s],   // [an] années publiées
    // Émissions anthropiques aux NOEUDS, telles que publiées : CO2_GT [GtCO₂/an], CH4_MT [Mt CH₄/an], N2O_KT [kt N₂O/an], SO2_MT [Mt SO₂/an],
    // et chaque gaz halogéné sous son nom (data/halogenes.js) [kt/an]
    EMISSIONS: {
""" % {'an': AN, 'an_ceds': AN_CEDS, 'sha_r': sha256(rcmip_csv), 'sha_c': sha256(ceds_zip), 'noeuds': ', '.join(map(str, NOEUDS)),
       'boutons': ', '.join(["'%s': { NOM: '%s', MODELE: '%s', COULEUR: '%s', CHEMIN: %s, BASE: '%s', RETRAIT_CO2_GT_AN: %s, FACTEUR_SCIENCE: %s, AN_AIR: %d }" % (b, nom, modele, c, chemin, base, num(r), num(f), an_air)
                             for b, nom, chemin, modele, base, r, f, an_air, c in DERIVES]
                            + ["'%s': { NOM: '%s', MODELE: '%s', COULEUR: '%s' }" % (b, nom, modeles[b], COULEURS[b]) for b, _, nom in BOUTONS])}
pied = """
    },
    // Inventaire de %(an)d : RCMIP « historical » de %(ah)d × total CEDS de %(ac)d / %(ah)d, tenu ensuite.
    //   CH₄ : (fossile et industrie %(fi)s + agriculture %(ag)s Mt/an en %(ah)d) × %(rc)s + feux %(feux)s Mt/an (moyenne %(a0)d–%(ah)d, hors CEDS)
    //   N₂O : %(n14)s kt N₂O/an en %(ah)d × %(rn)s
    INVENTAIRE: { CH4_MT: %(ch4)s, N2O_KT: %(n2o)s }   // [Mt CH₄/an], [kt N₂O/an]
};
""" % {'an': AN, 'ah': AN_HIST, 'ac': AN_CEDS, 'a0': AN_HIST - 9, 'fi': '%.2f' % H[FI][AN_HIST], 'ag': '%.2f' % H[AG][AN_HIST],
       'rc': '%.4f' % (C_CH4[AN_CEDS] / C_CH4[AN_HIST]), 'feux': '%.2f' % feux, 'n14': '%.1f' % H['Emissions|N2O'][AN_HIST],
       'rn': '%.4f' % (C_N2O[AN_CEDS] / C_N2O[AN_HIST]), 'ch4': num(ch4_inv), 'n2o': num(n2o_inv)}
open(sortie, 'w', encoding='utf-8').write(entete + ',\n'.join(lignes) + pied)
print('écrit %s : inventaire %d CH4 %.2f Mt/an, N2O %.1f kt N2O/an' % (sortie, AN, ch4_inv, n2o_inv))
