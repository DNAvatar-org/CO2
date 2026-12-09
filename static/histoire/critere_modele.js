// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : r151_PF_courbe.js ; sonde : r151_controles_PF.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "r151_PF_courbe.js",
 "genere": "2026-12-09",
 "n": 143,
 "bary": {
  "FROID": 17,
  "CHAUD": 45,
  "SUBTIL": 70
 },
 "score": 14.08,
 "scoreSansDecalage": 31.26,
 "delta": 0.55,
 "niveau": 2.47,
 "juges": 138,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 3,
   "tolere": 4,
   "marge": 1,
   "N": 138,
   "Neff": 97.67991942523665,
   "rho1": 0.17107983010641623,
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
   "modele": 0.9505999999999997,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 0.5594,
   "marge": -0.0006000000000000449,
   "ok": null,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": true,
   "toa": 0.50629,
   "okToa": false,
   "precedent": 0.2055,
   "precedentAns": 125
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 3,
   "poids": 2,
   "penalite": 0.329
  },
  {
   "nom": "Holocène",
   "n": 3,
   "poids": 1,
   "penalite": 0.163
  },
  {
   "nom": "Quaternaire",
   "n": 76,
   "poids": 1,
   "penalite": 0.092
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 6.838
  },
  {
   "nom": "Phanérozoïque",
   "n": 23,
   "poids": 1,
   "penalite": 0.199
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
   "T": 7.37,
   "bas": 8.94,
   "haut": 21.03,
   "exces": -1.57,
   "sigma": 2.49,
   "bord": "zheng2026",
   "emprunte": false,
   "penalite": 0.4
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
   "T": 20.96,
   "bas": 22.52,
   "haut": 27.63,
   "exces": -1.56,
   "sigma": 0.84,
   "bord": "hansen2013_cenozoique",
   "emprunte": true,
   "penalite": 3.47
  },
  {
   "t": 55850000,
   "ep": "🐊",
   "T": 21.21,
   "bas": 23.09,
   "haut": 36.2,
   "exces": -1.88,
   "sigma": 1.99,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.9
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 20.07,
   "bas": 23.76,
   "haut": 30.53,
   "exces": -3.69,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 13.68
  },
  {
   "t": 51500000,
   "ep": "🐊",
   "T": 20.6,
   "bas": 21.09,
   "haut": 35.6,
   "exces": -0.49,
   "sigma": 3.8,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.02
  },
  {
   "t": 34400000,
   "ep": "hysteresis 2",
   "T": 17.59,
   "bas": 17.73,
   "haut": 26.58,
   "exces": -0.14,
   "sigma": 0.97,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.02
  },
  {
   "t": 2398000,
   "ep": "🦣",
   "T": 13.15,
   "bas": 13.43,
   "haut": 15.7,
   "exces": -0.28,
   "sigma": 0.7,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.16
  },
  {
   "t": 2072000,
   "ep": "🦣",
   "T": 13.39,
   "bas": 8.91,
   "haut": 13.08,
   "exces": 0.31,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.18
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.32,
   "bas": 6.44,
   "haut": 11.79,
   "exces": 0.53,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.16
  },
  {
   "t": 7825,
   "ep": "🛖",
   "T": 12.33,
   "bas": 12.46,
   "haut": 14.8,
   "exces": -0.13,
   "sigma": 0.43,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.09
  },
  {
   "t": 3925,
   "ep": "🛖",
   "T": 12.35,
   "bas": 12.55,
   "haut": 14.56,
   "exces": -0.2,
   "sigma": 0.36,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.33
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 13.54,
   "bas": 13.55,
   "haut": 13.64,
   "exces": -0.01,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 14.17,
   "bas": 14.33,
   "haut": 14.45,
   "exces": -0.16,
   "sigma": 0.2,
   "bord": "hadcrut5",
   "emprunte": false,
   "penalite": 0.66
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -53.57,
    "mesure": -45.56,
    "ecart": -8.01
   },
   {
    "q": "SW réfléchi",
    "modele": 107.35,
    "mesure": 99.1,
    "ecart": 8.25
   },
   {
    "q": "OLR tous ciels",
    "modele": 233.05,
    "mesure": 240.1,
    "ecart": -7.05
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 261.17,
    "mesure": 266.85,
    "ecart": -5.68
   },
   {
    "q": "effet nuages LW",
    "modele": 28.12,
    "mesure": 26.65,
    "ecart": 1.47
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
