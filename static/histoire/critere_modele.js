// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : controles_F0C7.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-13",
 "n": 143,
 "bary": {
  "FROID": 0,
  "CHAUD": 7,
  "SUBTIL": 90
 },
 "score": 3.85,
 "scoreSansDecalage": 12.83,
 "delta": -0.42,
 "niveau": 1.44,
 "juges": 138,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 2,
   "tolere": 4,
   "marge": 2,
   "N": 138,
   "Neff": 86.13400973523302,
   "rho1": 0.23140615886913235,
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
   "modele": 1.1953999999999994,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 0.6585,
   "marge": 0.09849999999999992,
   "ok": true,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": true,
   "toa": 0.60539,
   "okToa": true,
   "precedent": 0.2918,
   "precedentAns": 125
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 3,
   "poids": 2,
   "penalite": 0.255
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
   "penalite": 0.428
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 1.208
  },
  {
   "nom": "Phanérozoïque",
   "n": 23,
   "poids": 1,
   "penalite": 0.197
  },
  {
   "nom": "Précambrien",
   "n": 18,
   "poids": 1,
   "penalite": 0.068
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
   "T": 36.37,
   "bas": 40,
   "haut": 60,
   "exces": -3.63,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.13
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.32,
   "bas": 40,
   "haut": 60,
   "exces": -3.68,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.14
  },
  {
   "t": 308250000,
   "ep": "🍄",
   "T": 7.38,
   "bas": 8.94,
   "haut": 21.03,
   "exces": -1.56,
   "sigma": 2.49,
   "bord": "zheng2026",
   "emprunte": false,
   "penalite": 0.39
  },
  {
   "t": 63650000,
   "ep": "🦤",
   "T": 21.07,
   "bas": 21.81,
   "haut": 30.1,
   "exces": -0.74,
   "sigma": 1.89,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.15
  },
  {
   "t": 58300000,
   "ep": "🦤",
   "T": 21.66,
   "bas": 22.52,
   "haut": 27.63,
   "exces": -0.86,
   "sigma": 0.84,
   "bord": "hansen2013_cenozoique",
   "emprunte": true,
   "penalite": 1.06
  },
  {
   "t": 55850000,
   "ep": "🐊",
   "T": 23.03,
   "bas": 23.09,
   "haut": 37.17,
   "exces": -0.06,
   "sigma": 1.99,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 22.21,
   "bas": 23.76,
   "haut": 31.14,
   "exces": -1.55,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 2.42
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 13.55,
   "bas": 10.02,
   "haut": 13.22,
   "exces": 0.33,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.2
  },
  {
   "t": 1204000,
   "ep": "🦣",
   "T": 13.13,
   "bas": 8.79,
   "haut": 13.1,
   "exces": 0.03,
   "sigma": 1.96,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 1124000,
   "ep": "🦣",
   "T": 13.05,
   "bas": 6.8,
   "haut": 12.75,
   "exces": 0.3,
   "sigma": 1.52,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.04
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 13.02,
   "bas": 7.41,
   "haut": 11.79,
   "exces": 1.23,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.86
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 14.75,
   "bas": 14.52,
   "haut": 14.61,
   "exces": 0.14,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0.51
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 15.42,
   "bas": 15.3,
   "haut": 15.42,
   "exces": 0,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -52.26,
    "mesure": -45.3,
    "ecart": -6.96
   },
   {
    "q": "SW réfléchi",
    "modele": 106.98,
    "mesure": 99.1,
    "ecart": 7.88
   },
   {
    "q": "OLR tous ciels",
    "modele": 233.13,
    "mesure": 240.1,
    "ecart": -6.97
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 260.36,
    "mesure": 265.9,
    "ecart": -5.54
   },
   {
    "q": "effet nuages LW",
    "modele": 27.23,
    "mesure": 25.7,
    "ecart": 1.53
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 16.34,
    "mesure": 24.7,
    "ecart": -8.36
   }
  ]
 }
};
