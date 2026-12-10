// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : r153_courbe.js ; sonde : r154_controles.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "r153_courbe.js",
 "genere": "2026-12-09",
 "n": 143,
 "bary": {
  "FROID": 23,
  "CHAUD": 45,
  "SUBTIL": 60
 },
 "score": 9.1,
 "scoreSansDecalage": 9.3,
 "delta": -0.06,
 "niveau": 0.03,
 "juges": 138,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 3,
   "tolere": 5,
   "marge": 2,
   "N": 138,
   "Neff": 112.45689554012593,
   "rho1": 0.10198602999046508,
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
   "modele": 0.9572000000000003,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 0.5303,
   "marge": -0.02970000000000006,
   "ok": null,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": true,
   "toa": 0.47719,
   "okToa": false,
   "precedent": 0.2236,
   "precedentAns": 125
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 3,
   "poids": 2,
   "penalite": 0.086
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
   "penalite": 0.306
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 4.765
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
   "penalite": 3.833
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
   "T": 36.52,
   "bas": 40,
   "haut": 60,
   "exces": -3.48,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.12
  },
  {
   "t": 652000000,
   "ep": "hysteresis 1b",
   "T": 26.05,
   "bas": 11.05,
   "haut": 17.07,
   "exces": 8.98,
   "sigma": 3.24,
   "bord": "kt2018",
   "emprunte": false,
   "penalite": 7.67
  },
  {
   "t": 645000000,
   "ep": "hysteresis 1b",
   "T": 18.33,
   "bas": 11.07,
   "haut": 16.93,
   "exces": 1.4,
   "sigma": 3.15,
   "bord": "kt2018",
   "emprunte": false,
   "penalite": 0.2
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.52,
   "bas": 40,
   "haut": 60,
   "exces": -3.48,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.12
  },
  {
   "t": 63650000,
   "ep": "🦤",
   "T": 20.55,
   "bas": 21.81,
   "haut": 30.1,
   "exces": -1.26,
   "sigma": 1.89,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.44
  },
  {
   "t": 58300000,
   "ep": "🦤",
   "T": 21.16,
   "bas": 22.52,
   "haut": 27.63,
   "exces": -1.36,
   "sigma": 0.84,
   "bord": "hansen2013_cenozoique",
   "emprunte": true,
   "penalite": 2.64
  },
  {
   "t": 55850000,
   "ep": "🐊",
   "T": 21.56,
   "bas": 23.09,
   "haut": 36.81,
   "exces": -1.53,
   "sigma": 1.99,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.59
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 20.68,
   "bas": 23.76,
   "haut": 30.78,
   "exces": -3.08,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 9.53
  },
  {
   "t": 51500000,
   "ep": "🐊",
   "T": 21.09,
   "bas": 21.09,
   "haut": 35.6,
   "exces": 0,
   "sigma": 3.8,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 2072000,
   "ep": "🦣",
   "T": 13.77,
   "bas": 9.52,
   "haut": 13.69,
   "exces": 0.08,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.01
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 13.36,
   "bas": 9.66,
   "haut": 12.86,
   "exces": 0.5,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.47
  },
  {
   "t": 1124000,
   "ep": "🦣",
   "T": 12.88,
   "bas": 6.44,
   "haut": 12.75,
   "exces": 0.13,
   "sigma": 1.52,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.83,
   "bas": 7.05,
   "haut": 11.79,
   "exces": 1.04,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.61
  },
  {
   "t": 150,
   "ep": "🚂",
   "T": 13.7,
   "bas": 13.39,
   "haut": 13.67,
   "exces": 0.03,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0.03
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 14.31,
   "bas": 14.16,
   "haut": 14.25,
   "exces": 0.06,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0.1
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 14.87,
   "bas": 14.94,
   "haut": 15.06,
   "exces": -0.07,
   "sigma": 0.2,
   "bord": "hadcrut5",
   "emprunte": false,
   "penalite": 0.13
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -52.77,
    "mesure": -45.56,
    "ecart": -7.21
   },
   {
    "q": "SW réfléchi",
    "modele": 107.02,
    "mesure": 99.1,
    "ecart": 7.92
   },
   {
    "q": "OLR tous ciels",
    "modele": 233.1,
    "mesure": 240.1,
    "ecart": -7
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 261.18,
    "mesure": 266.85,
    "ecart": -5.67
   },
   {
    "q": "effet nuages LW",
    "modele": 28.07,
    "mesure": 26.65,
    "ecart": 1.42
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 16.84,
    "mesure": 24.7,
    "ecart": -7.86
   }
  ]
 }
};
