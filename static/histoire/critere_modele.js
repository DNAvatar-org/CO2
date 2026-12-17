// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : controles.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-17",
 "n": 145,
 "bary": {
  "CDNC_OCEAN_CM3": 0,
  "R_EFF_PLUIE": 97,
  "LWP_MER": 42.8,
  "H_CATABATIQUE_M": 51.2,
  "VENT_FOND_N_M_S": 51.2,
  "H2O_SURFACE_RH_01": 3.8,
  "SULFATE_CCN_EXPONENT": 62.3,
  "F_ADIABATIQUE_CONTINENT": 87.9,
  "R_EFF_GLACE": 97.2,
  "T_ENCLUME": 3.1,
  "F_POLAIRE_MER": 60.4,
  "K_MER": 57.6,
  "🪩🍰🌳": 82,
  "🪩🍰🌍": 40.8,
  "🪩🍰❄️": 62.6,
  "🪩🍰🌳❄️": 0.6,
  "LAMBDA_HUMIDE": 2.6,
  "SIGMA_INTERFACE": 2.3,
  "LAT_BAROCLINE_DEG": 11.8,
  "MW_P_RESIDU": 4.7
 },
 "score": 8.01,
 "scoreSansDecalage": 20.5,
 "delta": 0.51,
 "niveau": 2.13,
 "juges": 140,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 3,
   "tolere": 4,
   "marge": 1,
   "N": 140,
   "Neff": 88.76772464199169,
   "rho1": 0.223948878445086,
   "NeffRequis": 60,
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
   "modele": 1.3152000000000008,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 1.338,
   "marge": -0.08800000000000008,
   "ok": false,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": false,
   "toa": 1.28489,
   "okToa": false,
   "precedent": 0.7131,
   "precedentAns": 25.00000000000001
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 5,
   "poids": 2,
   "penalite": 0.242
  },
  {
   "nom": "Holocène",
   "n": 3,
   "poids": 1,
   "penalite": 0.022
  },
  {
   "nom": "Quaternaire",
   "n": 76,
   "poids": 1,
   "penalite": 0.321
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 4.279
  },
  {
   "nom": "Phanérozoïque",
   "n": 23,
   "poids": 1,
   "penalite": 0.726
  },
  {
   "nom": "Précambrien",
   "n": 18,
   "poids": 1,
   "penalite": 0.056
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
   "T": 36.67,
   "bas": 40,
   "haut": 60,
   "exces": -3.33,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.11
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.64,
   "bas": 40,
   "haut": 60,
   "exces": -3.36,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.11
  },
  {
   "t": 318000000,
   "ep": "🍄",
   "T": 7.7,
   "bas": 8.41,
   "haut": 18.83,
   "exces": -0.71,
   "sigma": 2.49,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.08
  },
  {
   "t": 308250000,
   "ep": "🍄",
   "T": 5.94,
   "bas": 8.94,
   "haut": 21.03,
   "exces": -3,
   "sigma": 2.49,
   "bord": "zheng2026",
   "emprunte": false,
   "penalite": 1.45
  },
  {
   "t": 62750000,
   "ep": "🦤",
   "T": 19.84,
   "bas": 21.52,
   "haut": 30.8,
   "exces": -1.68,
   "sigma": 1.9,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.78
  },
  {
   "t": 58250000,
   "ep": "🦤",
   "T": 20.49,
   "bas": 22.91,
   "haut": 27.59,
   "exces": -2.42,
   "sigma": 0.83,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 8.56
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 21.04,
   "bas": 23.76,
   "haut": 30.53,
   "exces": -2.72,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 7.43
  },
  {
   "t": 34400000,
   "ep": "hysteresis 2",
   "T": 17.47,
   "bas": 17.73,
   "haut": 26.58,
   "exces": -0.26,
   "sigma": 0.97,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.07
  },
  {
   "t": 2468000,
   "ep": "🦣",
   "T": 13.08,
   "bas": 13.2,
   "haut": 15.42,
   "exces": -0.12,
   "sigma": 0.62,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.04
  },
  {
   "t": 2398000,
   "ep": "🦣",
   "T": 12.87,
   "bas": 13.43,
   "haut": 15.74,
   "exces": -0.56,
   "sigma": 0.7,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.64
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.3,
   "bas": 6.48,
   "haut": 11.79,
   "exces": 0.51,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.15
  },
  {
   "t": 7825,
   "ep": "🛖",
   "T": 12.49,
   "bas": 12.5,
   "haut": 14.8,
   "exces": -0.01,
   "sigma": 0.43,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0
  },
  {
   "t": 275,
   "ep": "🚂",
   "T": 12.78,
   "bas": 12.82,
   "haut": 13.64,
   "exces": -0.04,
   "sigma": 0.21,
   "bord": "kaufman2020",
   "emprunte": false,
   "penalite": 0.04
  },
  {
   "t": 75,
   "ep": "🚂",
   "T": 12.9,
   "bas": 13,
   "haut": 13.16,
   "exces": -0.1,
   "sigma": 0.2,
   "bord": "berkeley_earth",
   "emprunte": false,
   "penalite": 0.24
  },
  {
   "t": 50,
   "ep": "🚂",
   "T": 12.96,
   "bas": 13.1,
   "haut": 13.28,
   "exces": -0.14,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.48
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 14.61,
   "bas": 14.37,
   "haut": 14.49,
   "exces": 0.12,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.37
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -48.26,
    "mesure": -45.3,
    "ecart": -2.96
   },
   {
    "q": "SW réfléchi",
    "modele": 102.3,
    "mesure": 99.1,
    "ecart": 3.2
   },
   {
    "q": "OLR tous ciels",
    "modele": 237.77,
    "mesure": 240.1,
    "ecart": -2.33
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 263.26,
    "mesure": 265.9,
    "ecart": -2.64
   },
   {
    "q": "effet nuages LW",
    "modele": 25.5,
    "mesure": 25.7,
    "ecart": -0.2
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 17.37,
    "mesure": 24.7,
    "ecart": -7.33
   }
  ]
 }
};
