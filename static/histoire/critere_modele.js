// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : controles_v84.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-22",
 "n": 145,
 "bary": {
  "CDNC_OCEAN_CM3": 0,
  "R_EFF_PLUIE": 85.14,
  "LWP_MER": 34.33,
  "H_CATABATIQUE_M": 61.1,
  "VENT_FOND_N_M_S": 61.1,
  "H2O_SURFACE_RH_01": 4.44,
  "SULFATE_CCN_EXPONENT": 51.1,
  "F_ADIABATIQUE_CONTINENT": 77.2,
  "R_EFF_GLACE": 75.39,
  "T_ENCLUME": 2.48,
  "F_POLAIRE_MER": 86.3,
  "K_MER": 48.68,
  "🪩🍰🌳": 74.35,
  "🪩🍰🌍": 38.64,
  "🪩🍰❄️": 93.01,
  "🪩🍰🌳❄️": 53.2,
  "LAMBDA_HUMIDE": 39.5,
  "SIGMA_INTERFACE": 39.5,
  "LAT_BAROCLINE_DEG": 76.63,
  "MW_P_RESIDU": 0
 },
 "score": 6.83,
 "scoreSansDecalage": 6.88,
 "delta": 0.02,
 "niveau": 0,
 "juges": 140,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 2,
   "tolere": 4,
   "marge": 2,
   "N": 140,
   "Neff": 87.86317072654734,
   "rho1": 0.2288076177787446,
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
   "modele": 1.2407999999999983,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 1.222,
   "marge": 0.028000000000000025,
   "ok": null,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": false,
   "toa": 1.16889,
   "okToa": true,
   "precedent": 0.6996,
   "precedentAns": 25.00000000000001
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 5,
   "poids": 2,
   "penalite": 0.032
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
   "penalite": 0.283
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 6.402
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
   "penalite": 0.074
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
   "T": 36.15,
   "bas": 40,
   "haut": 60,
   "exces": -3.85,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.15
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.15,
   "bas": 40,
   "haut": 60,
   "exces": -3.85,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.15
  },
  {
   "t": 62750000,
   "ep": "🦤",
   "T": 19.68,
   "bas": 21.52,
   "haut": 30.8,
   "exces": -1.84,
   "sigma": 1.9,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.94
  },
  {
   "t": 58250000,
   "ep": "🦤",
   "T": 19.95,
   "bas": 22.91,
   "haut": 27.59,
   "exces": -2.96,
   "sigma": 0.83,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 12.8
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 20.86,
   "bas": 23.76,
   "haut": 30.7,
   "exces": -2.9,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 8.45
  },
  {
   "t": 34400000,
   "ep": "hysteresis 2",
   "T": 17.57,
   "bas": 17.73,
   "haut": 26.58,
   "exces": -0.16,
   "sigma": 0.97,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.03
  },
  {
   "t": 2398000,
   "ep": "🦣",
   "T": 13.35,
   "bas": 13.43,
   "haut": 16.23,
   "exces": -0.08,
   "sigma": 0.7,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 13.08,
   "bas": 9.61,
   "haut": 12.84,
   "exces": 0.24,
   "sigma": 1.17,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.04
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.79,
   "bas": 6.97,
   "haut": 11.79,
   "exces": 1,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.57
  },
  {
   "t": 437000,
   "ep": "🦣",
   "T": 11.21,
   "bas": 5.21,
   "haut": 11.16,
   "exces": 0.05,
   "sigma": 1.5,
   "bord": "westerhold2020_cenogrid",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 75,
   "ep": "🚂",
   "T": 13.46,
   "bas": 13.49,
   "haut": 13.65,
   "exces": -0.03,
   "sigma": 0.2,
   "bord": "berkeley_earth",
   "emprunte": false,
   "penalite": 0.02
  },
  {
   "t": 50,
   "ep": "🚂",
   "T": 13.54,
   "bas": 13.59,
   "haut": 13.77,
   "exces": -0.05,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.06
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 14.19,
   "bas": 14.08,
   "haut": 14.17,
   "exces": 0.02,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 15.03,
   "bas": 14.86,
   "haut": 14.98,
   "exces": 0.05,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.06
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -49.8,
    "mesure": -45.3,
    "ecart": -4.5
   },
   {
    "q": "SW réfléchi",
    "modele": 103.48,
    "mesure": 99.1,
    "ecart": 4.38
   },
   {
    "q": "OLR tous ciels",
    "modele": 236.29,
    "mesure": 240.1,
    "ecart": -3.81
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 262.39,
    "mesure": 265.9,
    "ecart": -3.51
   },
   {
    "q": "effet nuages LW",
    "modele": 26.1,
    "mesure": 25.7,
    "ecart": 0.4
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 16.46,
    "mesure": 24.7,
    "ecart": -8.24
   }
  ]
 }
};
