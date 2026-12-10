// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : r157_controles.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-10",
 "n": 143,
 "bary": {
  "FROID": 23,
  "CHAUD": 45,
  "SUBTIL": 60
 },
 "score": 2.53,
 "scoreSansDecalage": 2.56,
 "delta": 0.02,
 "niveau": 0,
 "juges": 138,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 2,
   "tolere": 4,
   "marge": 2,
   "N": 138,
   "Neff": 94.64966728681699,
   "rho1": 0.18633309567444828,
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
   "modele": 1.1791999999999998,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 0.6468,
   "marge": 0.08679999999999999,
   "ok": true,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": true,
   "toa": 0.59369,
   "okToa": true,
   "precedent": 0.2892,
   "precedentAns": 125
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 3,
   "poids": 2,
   "penalite": 0.006
  },
  {
   "nom": "Holocène",
   "n": 3,
   "poids": 1,
   "penalite": 0.009
  },
  {
   "nom": "Quaternaire",
   "n": 76,
   "poids": 1,
   "penalite": 0.33
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 2.112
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
   "penalite": 0.061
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
   "T": 20.54,
   "bas": 21.81,
   "haut": 30.1,
   "exces": -1.27,
   "sigma": 1.89,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.45
  },
  {
   "t": 58300000,
   "ep": "🦤",
   "T": 21.17,
   "bas": 22.52,
   "haut": 27.63,
   "exces": -1.35,
   "sigma": 0.84,
   "bord": "hansen2013_cenozoique",
   "emprunte": true,
   "penalite": 2.6
  },
  {
   "t": 55850000,
   "ep": "🐊",
   "T": 22.54,
   "bas": 23.09,
   "haut": 36.73,
   "exces": -0.55,
   "sigma": 1.99,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.08
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 21.71,
   "bas": 23.76,
   "haut": 30.7,
   "exces": -2.05,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 4.22
  },
  {
   "t": 2072000,
   "ep": "🦣",
   "T": 13.79,
   "bas": 9.44,
   "haut": 13.61,
   "exces": 0.18,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.06
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 13.36,
   "bas": 9.61,
   "haut": 12.84,
   "exces": 0.52,
   "sigma": 1.17,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.2
  },
  {
   "t": 1124000,
   "ep": "🦣",
   "T": 12.83,
   "bas": 6.36,
   "haut": 12.75,
   "exces": 0.08,
   "sigma": 1.52,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.87,
   "bas": 6.97,
   "haut": 11.79,
   "exces": 1.08,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.66
  },
  {
   "t": 3925,
   "ep": "🛖",
   "T": 12.96,
   "bas": 12.99,
   "haut": 14.56,
   "exces": -0.03,
   "sigma": 0.21,
   "bord": "osman2021",
   "emprunte": false,
   "penalite": 0.02
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 14.18,
   "bas": 14.08,
   "haut": 14.17,
   "exces": 0.01,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 14.84,
   "bas": 14.86,
   "haut": 14.98,
   "exces": -0.02,
   "sigma": 0.2,
   "bord": "hadcrut5",
   "emprunte": false,
   "penalite": 0.01
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -52.73,
    "mesure": -45.56,
    "ecart": -7.17
   },
   {
    "q": "SW réfléchi",
    "modele": 107.07,
    "mesure": 99.1,
    "ecart": 7.97
   },
   {
    "q": "OLR tous ciels",
    "modele": 233.11,
    "mesure": 240.1,
    "ecart": -6.99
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
