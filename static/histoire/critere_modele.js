// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : controles.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-13",
 "n": 143,
 "bary": {
  "FROID": 30,
  "CHAUD": 45,
  "SUBTIL": 80
 },
 "score": 4.43,
 "scoreSansDecalage": 4.98,
 "delta": 0.12,
 "niveau": 0.12,
 "juges": 138,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 2,
   "tolere": 4,
   "marge": 2,
   "N": 138,
   "Neff": 89.0703289004453,
   "rho1": 0.21548245134663538,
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
   "modele": 1.2777999999999992,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 0.6885,
   "marge": 0.12849999999999995,
   "ok": true,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": true,
   "toa": 0.63539,
   "okToa": true,
   "precedent": 0.3183,
   "precedentAns": 125
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 3,
   "poids": 2,
   "penalite": 0
  },
  {
   "nom": "Holocène",
   "n": 3,
   "poids": 1,
   "penalite": 0.105
  },
  {
   "nom": "Quaternaire",
   "n": 76,
   "poids": 1,
   "penalite": 0.277
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 3.854
  },
  {
   "nom": "Phanérozoïque",
   "n": 23,
   "poids": 1,
   "penalite": 0.022
  },
  {
   "nom": "Précambrien",
   "n": 18,
   "poids": 1,
   "penalite": 0.054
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
   "T": 36.7,
   "bas": 40,
   "haut": 60,
   "exces": -3.3,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.11
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.71,
   "bas": 40,
   "haut": 60,
   "exces": -3.29,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.11
  },
  {
   "t": 308250000,
   "ep": "🍄",
   "T": 8.42,
   "bas": 8.94,
   "haut": 21.03,
   "exces": -0.52,
   "sigma": 2.49,
   "bord": "zheng2026",
   "emprunte": false,
   "penalite": 0.04
  },
  {
   "t": 63650000,
   "ep": "🦤",
   "T": 20.06,
   "bas": 21.81,
   "haut": 30.1,
   "exces": -1.75,
   "sigma": 1.89,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.85
  },
  {
   "t": 58300000,
   "ep": "🦤",
   "T": 20.52,
   "bas": 22.52,
   "haut": 27.63,
   "exces": -2,
   "sigma": 0.84,
   "bord": "hansen2013_cenozoique",
   "emprunte": true,
   "penalite": 5.7
  },
  {
   "t": 55850000,
   "ep": "🐊",
   "T": 22.18,
   "bas": 23.09,
   "haut": 36.63,
   "exces": -0.91,
   "sigma": 1.99,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.21
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 20.99,
   "bas": 23.76,
   "haut": 30.6,
   "exces": -2.77,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 7.71
  },
  {
   "t": 34400000,
   "ep": "hysteresis 2",
   "T": 17.49,
   "bas": 17.73,
   "haut": 26.58,
   "exces": -0.24,
   "sigma": 0.97,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.06
  },
  {
   "t": 2072000,
   "ep": "🦣",
   "T": 13.65,
   "bas": 9.34,
   "haut": 13.51,
   "exces": 0.14,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.04
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 13.11,
   "bas": 9.51,
   "haut": 12.84,
   "exces": 0.27,
   "sigma": 1.17,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.05
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.78,
   "bas": 6.87,
   "haut": 11.79,
   "exces": 0.99,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.55
  },
  {
   "t": 3925,
   "ep": "🛖",
   "T": 12.82,
   "bas": 12.98,
   "haut": 14.56,
   "exces": -0.16,
   "sigma": 0.36,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.21
  },
  {
   "t": 275,
   "ep": "🚂",
   "T": 13.19,
   "bas": 13.21,
   "haut": 13.64,
   "exces": -0.02,
   "sigma": 0.21,
   "bord": "kaufman2020",
   "emprunte": false,
   "penalite": 0.01
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 14.07,
   "bas": 13.98,
   "haut": 14.07,
   "exces": 0,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 14.76,
   "bas": 14.76,
   "haut": 14.88,
   "exces": 0,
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
    "modele": 104.15,
    "mesure": 99.1,
    "ecart": 5.05
   },
   {
    "q": "OLR tous ciels",
    "modele": 236.01,
    "mesure": 240.1,
    "ecart": -4.09
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 262.32,
    "mesure": 265.9,
    "ecart": -3.58
   },
   {
    "q": "effet nuages LW",
    "modele": 26.31,
    "mesure": 25.7,
    "ecart": 0.61
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 17.81,
    "mesure": 24.7,
    "ecart": -6.89
   }
  ]
 }
};
