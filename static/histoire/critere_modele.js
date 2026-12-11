// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : r189_controles_f17.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-11",
 "n": 143,
 "bary": {
  "FROID": 17,
  "CHAUD": 45,
  "SUBTIL": 60
 },
 "score": 3.78,
 "scoreSansDecalage": 17.12,
 "delta": -0.46,
 "niveau": 1.73,
 "juges": 138,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 1,
   "tolere": 3,
   "marge": 2,
   "N": 138,
   "Neff": 71.11514630077352,
   "rho1": 0.3198470071748173,
   "NeffRequis": null,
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
   "modele": 1.182599999999999,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 0.6802,
   "marge": 0.12019999999999997,
   "ok": true,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": true,
   "toa": 0.62709,
   "okToa": true,
   "precedent": 0.2758,
   "precedentAns": 125
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 3,
   "poids": 2,
   "penalite": 0.292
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
   "penalite": 0.463
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 0.944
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
   "penalite": 0.063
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
   "T": 36.47,
   "bas": 40,
   "haut": 60,
   "exces": -3.53,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.12
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.45,
   "bas": 40,
   "haut": 60,
   "exces": -3.55,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.13
  },
  {
   "t": 63650000,
   "ep": "🦤",
   "T": 21.2,
   "bas": 21.81,
   "haut": 30.1,
   "exces": -0.61,
   "sigma": 1.89,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.1
  },
  {
   "t": 58300000,
   "ep": "🦤",
   "T": 21.88,
   "bas": 22.52,
   "haut": 27.63,
   "exces": -0.64,
   "sigma": 0.84,
   "bord": "hansen2013_cenozoique",
   "emprunte": true,
   "penalite": 0.59
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 22.39,
   "bas": 23.76,
   "haut": 31.18,
   "exces": -1.37,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 1.89
  },
  {
   "t": 2072000,
   "ep": "🦣",
   "T": 14.32,
   "bas": 9.92,
   "haut": 14.09,
   "exces": 0.23,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.1
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 13.86,
   "bas": 10.06,
   "haut": 13.26,
   "exces": 0.6,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.68
  },
  {
   "t": 1204000,
   "ep": "🦣",
   "T": 13.29,
   "bas": 8.83,
   "haut": 13.1,
   "exces": 0.19,
   "sigma": 1.96,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 1124000,
   "ep": "🦣",
   "T": 13.16,
   "bas": 6.84,
   "haut": 12.75,
   "exces": 0.41,
   "sigma": 1.52,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.07
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 13.07,
   "bas": 7.45,
   "haut": 11.79,
   "exces": 1.28,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.93
  },
  {
   "t": 139000,
   "ep": "🦣",
   "T": 11.55,
   "bas": 7.63,
   "haut": 11.47,
   "exces": 0.08,
   "sigma": 1.5,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 150,
   "ep": "🚂",
   "T": 14.07,
   "bas": 13.79,
   "haut": 14.07,
   "exces": 0,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 14.8,
   "bas": 14.56,
   "haut": 14.65,
   "exces": 0.15,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0.58
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 15.53,
   "bas": 15.34,
   "haut": 15.46,
   "exces": 0.07,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.13
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -53.16,
    "mesure": -45.3,
    "ecart": -7.86
   },
   {
    "q": "SW réfléchi",
    "modele": 107.8,
    "mesure": 99.1,
    "ecart": 8.7
   },
   {
    "q": "OLR tous ciels",
    "modele": 232.25,
    "mesure": 240.1,
    "ecart": -7.85
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 259.93,
    "mesure": 265.9,
    "ecart": -5.97
   },
   {
    "q": "effet nuages LW",
    "modele": 27.68,
    "mesure": 25.7,
    "ecart": 1.98
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 17.22,
    "mesure": 24.7,
    "ecart": -7.48
   }
  ]
 }
};
