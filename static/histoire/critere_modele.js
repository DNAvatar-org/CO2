// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : controles.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-19",
 "n": 145,
 "bary": {
  "CDNC_OCEAN_CM3": 3.8,
  "R_EFF_PLUIE": 97.3,
  "LWP_MER": 44,
  "H_CATABATIQUE_M": 49.3,
  "VENT_FOND_N_M_S": 49.3,
  "H2O_SURFACE_RH_01": 3.9,
  "SULFATE_CCN_EXPONENT": 60.4,
  "F_ADIABATIQUE_CONTINENT": 92,
  "R_EFF_GLACE": 97.4,
  "T_ENCLUME": 8,
  "F_POLAIRE_MER": 58.4,
  "K_MER": 55.5,
  "🪩🍰🌳": 82.9,
  "🪩🍰🌍": 41.6,
  "🪩🍰❄️": 61.1,
  "🪩🍰🌳❄️": 0.9,
  "LAMBDA_HUMIDE": 0.9,
  "SIGMA_INTERFACE": 0.9,
  "LAT_BAROCLINE_DEG": 9,
  "MW_P_RESIDU": 7.5
 },
 "score": 4.04,
 "scoreSansDecalage": 4.71,
 "delta": -0.1,
 "niveau": 0.08,
 "juges": 140,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 2,
   "tolere": 4,
   "marge": 2,
   "N": 140,
   "Neff": 90.4759649329737,
   "rho1": 0.21487722193257214,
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
   "modele": 1.298,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 1.288,
   "marge": -0.038000000000000034,
   "ok": null,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": false,
   "toa": 1.23489,
   "okToa": true,
   "precedent": 0.728,
   "precedentAns": 25.00000000000001
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 5,
   "poids": 2,
   "penalite": 0.127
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
   "penalite": 0.261
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 3.284
  },
  {
   "nom": "Phanérozoïque",
   "n": 23,
   "poids": 1,
   "penalite": 0.109
  },
  {
   "nom": "Précambrien",
   "n": 18,
   "poids": 1,
   "penalite": 0.05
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
   "T": 36.85,
   "bas": 40,
   "haut": 60,
   "exces": -3.15,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.1
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.88,
   "bas": 40,
   "haut": 60,
   "exces": -3.12,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.1
  },
  {
   "t": 308250000,
   "ep": "🍄",
   "T": 7.78,
   "bas": 8.94,
   "haut": 21.03,
   "exces": -1.16,
   "sigma": 2.49,
   "bord": "zheng2026",
   "emprunte": false,
   "penalite": 0.22
  },
  {
   "t": 62750000,
   "ep": "🦤",
   "T": 20.12,
   "bas": 21.52,
   "haut": 30.8,
   "exces": -1.4,
   "sigma": 1.9,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.55
  },
  {
   "t": 58250000,
   "ep": "🦤",
   "T": 20.79,
   "bas": 22.91,
   "haut": 27.59,
   "exces": -2.12,
   "sigma": 0.83,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 6.57
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 21.34,
   "bas": 23.76,
   "haut": 30.82,
   "exces": -2.42,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 5.88
  },
  {
   "t": 2398000,
   "ep": "🦣",
   "T": 13.38,
   "bas": 13.43,
   "haut": 16.35,
   "exces": -0.05,
   "sigma": 0.7,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 13.14,
   "bas": 9.7,
   "haut": 12.9,
   "exces": 0.24,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.11
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.75,
   "bas": 7.09,
   "haut": 11.79,
   "exces": 0.96,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.52
  },
  {
   "t": 75,
   "ep": "🚂",
   "T": 13.55,
   "bas": 13.61,
   "haut": 13.77,
   "exces": -0.06,
   "sigma": 0.2,
   "bord": "berkeley_earth",
   "emprunte": false,
   "penalite": 0.08
  },
  {
   "t": 50,
   "ep": "🚂",
   "T": 13.61,
   "bas": 13.71,
   "haut": 13.89,
   "exces": -0.1,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.25
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 14.3,
   "bas": 14.2,
   "haut": 14.29,
   "exces": 0.01,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 15.2,
   "bas": 14.98,
   "haut": 15.1,
   "exces": 0.1,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.25
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -47.85,
    "mesure": -45.3,
    "ecart": -2.55
   },
   {
    "q": "SW réfléchi",
    "modele": 101.9,
    "mesure": 99.1,
    "ecart": 2.8
   },
   {
    "q": "OLR tous ciels",
    "modele": 237.72,
    "mesure": 240.1,
    "ecart": -2.38
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 263.26,
    "mesure": 265.9,
    "ecart": -2.64
   },
   {
    "q": "effet nuages LW",
    "modele": 25.54,
    "mesure": 25.7,
    "ecart": -0.16
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 17.42,
    "mesure": 24.7,
    "ecart": -7.28
   }
  ]
 }
};
