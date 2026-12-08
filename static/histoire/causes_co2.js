// File: CO2/static/histoire/causes_co2.js
// Desc: CAUSES DOCUMENTÉES des variations du CO₂ entre deux clics (le CO₂ des clics est mesuré et imposé :
//       API_BILAN/config/clics_cyan.js ; le moteur n'a pas de cycle long du carbone). Une entrée par intervalle de temps :
//       t0 → t1 [années avant 2025], ce qui le cause, la masse de carbone quand une source la donne, son statut et sa source.
//       Statuts : 'mesuré' (masse lue dans la source), 'modèle' (chiffre ou mécanisme issu d'un modèle publié), 'inconnu'
//       (événement daté, masse non trouvée). Recherche et contre-vérification : API_BILAN/doc/PLAN_CYCLE_CARBONE.md (§ 4–5) ;
//       les affirmations non vérifiées y sont signalées et ne sont pas reprises ici.
//       Lu par static/histoire/rendu_causes.js (cadres sur la courbe cyan).
// Version 1.0.0
// Date: [November 29, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.causesCO2 = [
    { t0: 717e6, t1: 659e6, titre: 'Boule de neige : le CO₂ s\'accumule',
      lignes: ['altération coupée sous la glace', 'le dégazage volcanique continue'], statut: 'modèle',
      src: 'Walker, Hays & Kasting 1981, J. Geophys. Res. 86:9776 — ordre de grandeur ~1 bar de CO₂ en ~20 Ma' },
    { t0: 525.25e6, t1: 481.965e6, titre: 'Kalkarindji (510,7 ± 0,6 Ma)',
      lignes: ['province magmatique', 'mécanisme mis en avant : le soufre', 'masse de CO₂ inconnue'], statut: 'inconnu',
      src: 'datation radiométrique de la province de Kalkarindji (PLAN_CYCLE_CARBONE § 4)' },
    { t0: 481.965e6, t1: 440.83e6, titre: 'Arc taconique, Hirnantien',
      lignes: ['altération de l\'arc (puits)', 'paléolatitude contestée', 'masse inconnue'], statut: 'inconnu',
      src: 'PLAN_CYCLE_CARBONE § 4 ; signal δ⁷Li à l\'Hirnantien (pas une masse)' },
    { t0: 440.83e6, t1: 419.2e6, titre: 'Enfouissement du carbone',
      lignes: ['carbone organique et pyrite', 'événements de Mulde et d\'Ireviken', 'masse inconnue'], statut: 'inconnu',
      src: 'PLAN_CYCLE_CARBONE § 4' },
    { t0: 389.8e6, t1: 375e6, titre: 'Plantes vasculaires, Viluy',
      lignes: ['racines : altération accrue (puits)', 'Viluy 376,7 ± 1,7 Ma', 'masse inconnue'], statut: 'inconnu',
      src: 'PLAN_CYCLE_CARBONE § 4' },
    { t0: 375e6, t1: 326.87e6, titre: 'Orogenèse, début de l\'âge glaciaire',
      lignes: ['Viluy 364,4 ± 1,7 Ma', 'altération liée aux montagnes', 'plutôt qu\'aux plantes (simulations)'], statut: 'modèle',
      src: 'Goddéris et al. 2017 (simulations) — PLAN_CYCLE_CARBONE § 4' },
    { t0: 326.87e6, t1: 292.015e6, titre: 'Âge glaciaire du Paléozoïque',
      lignes: ['puits de l\'orogenèse varisque', 'non chiffrés'], statut: 'inconnu',
      src: 'PLAN_CYCLE_CARBONE § 4' },
    { t0: 292.015e6, t1: 271.79e6, titre: 'Fin de l\'âge glaciaire',
      lignes: ['montagnes abaissées', 'Pangée aride : moins d\'altération'], statut: 'modèle',
      src: 'Goddéris et al. 2017 (simulations) — PLAN_CYCLE_CARBONE § 4' },
    { t0: 271.79e6, t1: 256.895e6, titre: 'Emeishan',
      lignes: ['province magmatique', 'signe de l\'effet contesté'], statut: 'inconnu',
      src: 'PLAN_CYCLE_CARBONE § 4' },
    { t0: 253.07e6, t1: 251.902e6, titre: 'Trapps de Sibérie',
      lignes: ['~36 000 Gt C, pic ~5 Gt C/an', 'extinction à 251,941 ± 0,037 Ma'], statut: 'mesuré',
      src: 'Cui et al. 2021 (masse, par inversion de modèle) ; Burgess, Bowring & Shen 2014, PNAS (date)' },
    { t0: 239.23e6, t1: 216.52e6, titre: 'Wrangellia, épisode pluvial du Carnien',
      lignes: ['injections documentées', 'masse inconnue'], statut: 'inconnu',
      src: 'PLAN_CYCLE_CARBONE § 4' },
    { t0: 203.55e6, t1: 179.45e6, titre: 'CAMP (201,6–201,1 Ma)',
      lignes: ['jusqu\'à ~27 000 Gt C', 'pulses de ~600 Gt C en ~0,5 ka'], statut: 'mesuré',
      src: 'Capriolo et al. 2020 — Karoo-Ferrar (Toarcien) dans le même intervalle : masse non vérifiée' },
    { t0: 106.85e6, t1: 91.645e6, titre: 'OAE2, Caraïbes / Kerguelen',
      lignes: ['provinces magmatiques', 'masse non vérifiée'], statut: 'inconnu',
      src: 'PLAN_CYCLE_CARBONE § 4' },
    { t0: 69.085e6, t1: 66e6, titre: 'Deccan',
      lignes: ['1 000 à 6 000 Gt C', 'selon la part intrusive'], statut: 'mesuré',
      src: 'Hernandez Nava et al. 2021' },
    { t0: 57.62e6, t1: 55.85e6, titre: 'PETM, Atlantique Nord',
      lignes: ['~10 200 Gt C', 'modèle d\'âge et pH fixés par modèle'], statut: 'modèle',
      src: 'Gutjahr et al. 2017' },
    { t0: 33.9e6, t1: 19.9825e6, titre: 'Transition Éocène–Oligocène',
      lignes: ['cause de la baisse du CO₂ non trouvée', 'seuil antarctique ~750 ppm : modèle'], statut: 'inconnu',
      src: 'DeConto & Pollard (seuil, modèle) ; Gasson et al. 2014 (dépendance au modèle)' },
    { t0: 19.9825e6, t1: 2.58e6, titre: 'Columbia River, Himalaya',
      lignes: ['Columbia River 16,7–15,9 Ma', '(coïncide avec l\'optimum du Miocène)', 'Himalaya : hypothèse d\'altération'], statut: 'inconnu',
      src: 'PLAN_CYCLE_CARBONE § 4 ; Raymo & Ruddiman 1992 (hypothèse, non lue)' },
    { t0: 2.58e6, t1: 11725, titre: 'Cycles glaciaires',
      lignes: ['l\'océan répond à l\'orbite', 'solubilité : ~¼ des 80–90 ppm', 'circulation, fer, biologie : non fermés'], statut: 'modèle',
      src: 'Brovkin et al. 2007 et 2012 ; Sigman & Boyle 2000, Nature 407:859 — aucun bilan lu ne fait intervenir le volcanisme' },
    { t0: 275, t1: 0, titre: 'Émissions humaines',
      lignes: ['combustibles fossiles', 'usage des sols'], statut: 'mesuré',
      src: 'inventaires d\'émissions ; CO₂ mesuré à Law Dome (1750) et Mauna Loa (2000)' }
];
