// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : controles_v83.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-21",
 "n": 145,
 "bary": {
  "CDNC_OCEAN_CM3": 0,
  "R_EFF_PLUIE": 85.14,
  "LWP_MER": 34.33,
  "H_CATABATIQUE_M": 85,
  "VENT_FOND_N_M_S": 85,
  "H2O_SURFACE_RH_01": 4.44,
  "SULFATE_CCN_EXPONENT": 51.1,
  "F_ADIABATIQUE_CONTINENT": 77.2,
  "R_EFF_GLACE": 75.39,
  "T_ENCLUME": 2.48,
  "F_POLAIRE_MER": 100,
  "K_MER": 48.68,
  "🪩🍰🌳": 74.35,
  "🪩🍰🌍": 38.64,
  "🪩🍰❄️": 93.01,
  "🪩🍰🌳❄️": 60,
  "LAMBDA_HUMIDE": 60,
  "SIGMA_INTERFACE": 60,
  "LAT_BAROCLINE_DEG": 76.63,
  "MW_P_RESIDU": 0
 },
 "score": 6.68,
 "scoreSansDecalage": 7.11,
 "delta": -0.11,
 "niveau": 0.1,
 "juges": 140,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 2,
   "tolere": 4,
   "marge": 2,
   "N": 140,
   "Neff": 88.52482330679956,
   "rho1": 0.225249826029157,
   "NeffRequis": 40,
   "ok": true
  },
  {
   "nom": "boules de neige datées",
   "glaciations": [
    {
     "nom": "Makganyene",
     "src": "Gumsley et al. 2017, PNAS 114:1811",
     "clics": 0,
     "geles": 0,
     "ok": null
    },
    {
     "nom": "Sturtien",
     "src": "Hoffman et al. 2017, Sci. Adv. 3:e1600983",
     "clics": 2,
     "geles": 2,
     "ok": true
    },
    {
     "nom": "Marinoen",
     "src": "Hoffman et al. 2017",
     "clics": 2,
     "geles": 2,
     "ok": true
    }
   ],
   "faux": [],
   "fauxSansVoix": 0,
   "ok": null,
   "seuil": -20
  },
  {
   "nom": "réchauffement industriel",
   "cyan": 1.1304140655044268,
   "annees": 1.1831875333333333,
   "periodes": 1.1014746078431426,
   "sigma": 0.1,
   "modele": 1.2184000000000008,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 1.198,
   "marge": 0.052000000000000046,
   "ok": true,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": false,
   "toa": 1.14489,
   "okToa": true,
   "precedent": 0.6806,
   "precedentAns": 25.00000000000001
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 5,
   "poids": 2,
   "penalite": 0.021
  },
  {
   "nom": "Holocène",
   "n": 3,
   "poids": 1,
   "penalite": 0
  },
  {
   "nom": "Quaternaire",
   "n": 76,
   "poids": 1,
   "penalite": 0.361
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 6.103
  },
  {
   "nom": "Phanérozoïque",
   "n": 23,
   "poids": 1,
   "penalite": 0
  },
  {
   "nom": "Précambrien",
   "n": 18,
   "poids": 1,
   "penalite": 0.073
  },
  {
   "nom": "Hadéen",
   "n": 5,
   "poids": 1,
   "penalite": 0
  }
 ],
 "horsBande": [
  {
   "t": 659000000,
   "ep": "hysteresis 1b",
   "T": 36.17,
   "bas": 40,
   "haut": 60,
   "exces": -3.83,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.15
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.17,
   "bas": 40,
   "haut": 60,
   "exces": -3.83,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.15
  },
  {
   "t": 62750000,
   "ep": "🦤",
   "T": 19.76,
   "bas": 21.52,
   "haut": 30.8,
   "exces": -1.76,
   "sigma": 1.9,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.86
  },
  {
   "t": 58250000,
   "ep": "🦤",
   "T": 20.02,
   "bas": 22.91,
   "haut": 27.59,
   "exces": -2.89,
   "sigma": 0.83,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 12.21
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 20.95,
   "bas": 23.76,
   "haut": 30.83,
   "exces": -2.81,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 7.93
  },
  {
   "t": 34400000,
   "ep": "hysteresis 2",
   "T": 17.62,
   "bas": 17.73,
   "haut": 26.58,
   "exces": -0.11,
   "sigma": 0.97,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 13.22,
   "bas": 9.71,
   "haut": 12.91,
   "exces": 0.31,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.18
  },
  {
   "t": 1124000,
   "ep": "🦣",
   "T": 12.86,
   "bas": 6.49,
   "haut": 12.75,
   "exces": 0.11,
   "sigma": 1.52,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.92,
   "bas": 7.1,
   "haut": 11.79,
   "exces": 1.13,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.72
  },
  {
   "t": 437000,
   "ep": "🦣",
   "T": 11.38,
   "bas": 5.34,
   "haut": 11.29,
   "exces": 0.09,
   "sigma": 1.5,
   "bord": "westerhold2020_cenogrid",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 50,
   "ep": "🚂",
   "T": 13.7,
   "bas": 13.72,
   "haut": 13.9,
   "exces": -0.02,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 14.33,
   "bas": 14.21,
   "haut": 14.3,
   "exces": 0.03,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0.03
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 15.15,
   "bas": 14.99,
   "haut": 15.11,
   "exces": 0.04,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.04
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -49.85,
    "mesure": -45.3,
    "ecart": -4.55
   },
   {
    "q": "SW réfléchi",
    "modele": 103.43,
    "mesure": 99.1,
    "ecart": 4.33
   },
   {
    "q": "OLR tous ciels",
    "modele": 236.16,
    "mesure": 240.1,
    "ecart": -3.94
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 262.31,
    "mesure": 265.9,
    "ecart": -3.59
   },
   {
    "q": "effet nuages LW",
    "modele": 26.15,
    "mesure": 25.7,
    "ecart": 0.45
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 16.4,
    "mesure": 24.7,
    "ecart": -8.3
   }
  ]
 }
};
