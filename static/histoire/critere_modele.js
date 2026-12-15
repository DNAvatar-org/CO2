// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : controles_r196.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-15",
 "n": 143,
 "bary": {
  "FROID": 30,
  "CHAUD": 45,
  "SUBTIL": 80
 },
 "score": 3.82,
 "scoreSansDecalage": 3.95,
 "delta": 0.06,
 "niveau": 0.03,
 "juges": 138,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 2,
   "tolere": 4,
   "marge": 2,
   "N": 138,
   "Neff": 88.5907601837455,
   "rho1": 0.21805496294812682,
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
   "modele": 1.0136000000000003,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 0.9964,
   "marge": 0.25360000000000005,
   "ok": true,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": true,
   "toa": 0.94329,
   "okToa": true,
   "precedent": 0.3326,
   "precedentAns": 125
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 3,
   "poids": 2,
   "penalite": 0.002
  },
  {
   "nom": "Holocène",
   "n": 3,
   "poids": 1,
   "penalite": 0.041
  },
  {
   "nom": "Quaternaire",
   "n": 76,
   "poids": 1,
   "penalite": 0.294
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 3.378
  },
  {
   "nom": "Phanérozoïque",
   "n": 23,
   "poids": 1,
   "penalite": 0.006
  },
  {
   "nom": "Précambrien",
   "n": 18,
   "poids": 1,
   "penalite": 0.071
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
   "T": 36.22,
   "bas": 40,
   "haut": 60,
   "exces": -3.78,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.14
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.25,
   "bas": 40,
   "haut": 60,
   "exces": -3.75,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.14
  },
  {
   "t": 308250000,
   "ep": "🍄",
   "T": 8.67,
   "bas": 8.94,
   "haut": 21.03,
   "exces": -0.27,
   "sigma": 2.49,
   "bord": "zheng2026",
   "emprunte": false,
   "penalite": 0.01
  },
  {
   "t": 62750000,
   "ep": "🦤",
   "T": 20.06,
   "bas": 21.52,
   "haut": 30.8,
   "exces": -1.46,
   "sigma": 1.9,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.59
  },
  {
   "t": 58250000,
   "ep": "🦤",
   "T": 20.76,
   "bas": 22.91,
   "haut": 27.59,
   "exces": -2.15,
   "sigma": 0.83,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 6.76
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 21.19,
   "bas": 23.76,
   "haut": 30.66,
   "exces": -2.57,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 6.64
  },
  {
   "t": 34400000,
   "ep": "hysteresis 2",
   "T": 17.51,
   "bas": 17.73,
   "haut": 26.58,
   "exces": -0.22,
   "sigma": 0.97,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.05
  },
  {
   "t": 2398000,
   "ep": "🦣",
   "T": 13.38,
   "bas": 13.43,
   "haut": 16.19,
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
   "bas": 9.57,
   "haut": 12.84,
   "exces": 0.3,
   "sigma": 1.17,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.07
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.81,
   "bas": 6.93,
   "haut": 11.79,
   "exces": 1.02,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.59
  },
  {
   "t": 275,
   "ep": "🚂",
   "T": 13.17,
   "bas": 13.23,
   "haut": 13.68,
   "exces": -0.06,
   "sigma": 0.21,
   "bord": "osman2021",
   "emprunte": false,
   "penalite": 0.08
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 14.03,
   "bas": 14.04,
   "haut": 14.13,
   "exces": -0.01,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 14.81,
   "bas": 14.82,
   "haut": 14.94,
   "exces": -0.01,
   "sigma": 0.2,
   "bord": "hadcrut5",
   "emprunte": false,
   "penalite": 0
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -50.14,
    "mesure": -45.3,
    "ecart": -4.84
   },
   {
    "q": "SW réfléchi",
    "modele": 104.14,
    "mesure": 99.1,
    "ecart": 5.04
   },
   {
    "q": "OLR tous ciels",
    "modele": 236.08,
    "mesure": 240.1,
    "ecart": -4.02
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 262.36,
    "mesure": 265.9,
    "ecart": -3.54
   },
   {
    "q": "effet nuages LW",
    "modele": 26.28,
    "mesure": 25.7,
    "ecart": 0.58
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 17.87,
    "mesure": 24.7,
    "ecart": -6.83
   }
  ]
 }
};
