// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : r148_cyan109_courbe.js ; sonde : r148_controles_depart.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "r148_cyan109_courbe.js",
 "genere": "2026-12-08",
 "n": 143,
 "bary": {
  "FROID": 17,
  "CHAUD": 45,
  "SUBTIL": 70
 },
 "score": 11.71,
 "scoreSansDecalage": 19.39,
 "delta": 0.41,
 "niveau": 1.37,
 "juges": 138,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 3,
   "tolere": 5,
   "marge": 2,
   "N": 138,
   "Neff": 115.79787720774969,
   "rho1": 0.0874795448902689,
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
   "modele": 1.0986000000000011,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 0.5645,
   "marge": 0.0044999999999999485,
   "ok": null,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": true,
   "toa": 0.51139,
   "okToa": false,
   "precedent": 0.2852,
   "precedentAns": 125
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 3,
   "poids": 2,
   "penalite": 0.29
  },
  {
   "nom": "Holocène",
   "n": 3,
   "poids": 1,
   "penalite": 0.002
  },
  {
   "nom": "Quaternaire",
   "n": 76,
   "poids": 1,
   "penalite": 0.204
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 5.84
  },
  {
   "nom": "Phanérozoïque",
   "n": 23,
   "poids": 1,
   "penalite": 0.057
  },
  {
   "nom": "Précambrien",
   "n": 18,
   "poids": 1,
   "penalite": 3.656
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
   "T": 36.38,
   "bas": 40,
   "haut": 60,
   "exces": -3.62,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.13
  },
  {
   "t": 652000000,
   "ep": "hysteresis 1b",
   "T": 25.84,
   "bas": 11.05,
   "haut": 17.07,
   "exces": 8.77,
   "sigma": 3.24,
   "bord": "kt2018",
   "emprunte": false,
   "penalite": 7.31
  },
  {
   "t": 645000000,
   "ep": "hysteresis 1b",
   "T": 18.06,
   "bas": 11.07,
   "haut": 16.93,
   "exces": 1.13,
   "sigma": 3.15,
   "bord": "kt2018",
   "emprunte": false,
   "penalite": 0.13
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.3,
   "bas": 40,
   "haut": 60,
   "exces": -3.7,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.14
  },
  {
   "t": 308250000,
   "ep": "🍄",
   "T": 8.1,
   "bas": 8.94,
   "haut": 21.03,
   "exces": -0.84,
   "sigma": 2.49,
   "bord": "zheng2026",
   "emprunte": false,
   "penalite": 0.11
  },
  {
   "t": 63650000,
   "ep": "🦤",
   "T": 20.41,
   "bas": 21.81,
   "haut": 30.1,
   "exces": -1.4,
   "sigma": 1.89,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.55
  },
  {
   "t": 58300000,
   "ep": "🦤",
   "T": 20.97,
   "bas": 22.52,
   "haut": 27.63,
   "exces": -1.55,
   "sigma": 0.84,
   "bord": "hansen2013_cenozoique",
   "emprunte": true,
   "penalite": 3.42
  },
  {
   "t": 55850000,
   "ep": "🐊",
   "T": 21.15,
   "bas": 23.09,
   "haut": 36.34,
   "exces": -1.94,
   "sigma": 1.99,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.95
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 20.35,
   "bas": 23.76,
   "haut": 30.53,
   "exces": -3.41,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 11.68
  },
  {
   "t": 51500000,
   "ep": "🐊",
   "T": 20.79,
   "bas": 21.09,
   "haut": 35.6,
   "exces": -0.3,
   "sigma": 3.8,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 34400000,
   "ep": "hysteresis 2",
   "T": 17.53,
   "bas": 17.73,
   "haut": 26.58,
   "exces": -0.2,
   "sigma": 0.97,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.04
  },
  {
   "t": 2072000,
   "ep": "🦣",
   "T": 13.68,
   "bas": 9.05,
   "haut": 13.22,
   "exces": 0.46,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.41
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 12.94,
   "bas": 9.22,
   "haut": 12.84,
   "exces": 0.1,
   "sigma": 1.17,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.56,
   "bas": 6.58,
   "haut": 11.79,
   "exces": 0.77,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.34
  },
  {
   "t": 3925,
   "ep": "🛖",
   "T": 12.67,
   "bas": 12.69,
   "haut": 14.56,
   "exces": -0.02,
   "sigma": 0.36,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 13.79,
   "bas": 13.69,
   "haut": 13.78,
   "exces": 0.01,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 14.32,
   "bas": 14.47,
   "haut": 14.59,
   "exces": -0.15,
   "sigma": 0.2,
   "bord": "hadcrut5",
   "emprunte": false,
   "penalite": 0.58
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -53.6,
    "mesure": -45.56,
    "ecart": -8.04
   },
   {
    "q": "SW réfléchi",
    "modele": 107.32,
    "mesure": 99.1,
    "ecart": 8.22
   },
   {
    "q": "OLR tous ciels",
    "modele": 233.04,
    "mesure": 240.1,
    "ecart": -7.06
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 261.17,
    "mesure": 266.85,
    "ecart": -5.68
   },
   {
    "q": "effet nuages LW",
    "modele": 28.13,
    "mesure": 26.65,
    "ecart": 1.48
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 16.83,
    "mesure": 24.7,
    "ecart": -7.87
   }
  ]
 }
};
