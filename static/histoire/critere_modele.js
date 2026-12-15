// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : controles_55.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-15",
 "n": 143,
 "bary": {
  "FROID": 30,
  "CHAUD": 55,
  "SUBTIL": 80
 },
 "score": 3.86,
 "scoreSansDecalage": 3.99,
 "delta": -0.06,
 "niveau": 0.03,
 "juges": 138,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 2,
   "tolere": 4,
   "marge": 2,
   "N": 138,
   "Neff": 91.4476397456362,
   "rho1": 0.2028888172742652,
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
   "modele": 0.9673999999999996,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 0.9709,
   "marge": 0.2791,
   "ok": true,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": true,
   "toa": 0.91779,
   "okToa": true,
   "precedent": 0.3118,
   "precedentAns": 125
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 3,
   "poids": 2,
   "penalite": 0.007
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
   "penalite": 0.456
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
   "penalite": 0
  },
  {
   "nom": "Précambrien",
   "n": 18,
   "poids": 1,
   "penalite": 0.073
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
   "T": 36.2,
   "bas": 40,
   "haut": 60,
   "exces": -3.8,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.14
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.17,
   "bas": 40,
   "haut": 60,
   "exces": -3.83,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.15
  },
  {
   "t": 62750000,
   "ep": "🦤",
   "T": 20.11,
   "bas": 21.52,
   "haut": 30.8,
   "exces": -1.41,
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
   "T": 21.23,
   "bas": 23.76,
   "haut": 30.78,
   "exces": -2.53,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 6.43
  },
  {
   "t": 34400000,
   "ep": "hysteresis 2",
   "T": 17.61,
   "bas": 17.73,
   "haut": 26.58,
   "exces": -0.12,
   "sigma": 0.97,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.02
  },
  {
   "t": 2072000,
   "ep": "🦣",
   "T": 13.7,
   "bas": 9.52,
   "haut": 13.69,
   "exces": 0.01,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0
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
   "T": 12.82,
   "bas": 6.44,
   "haut": 12.75,
   "exces": 0.07,
   "sigma": 1.52,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 13.06,
   "bas": 7.05,
   "haut": 11.79,
   "exces": 1.27,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.91
  },
  {
   "t": 437000,
   "ep": "🦣",
   "T": 11.3,
   "bas": 5.29,
   "haut": 11.24,
   "exces": 0.06,
   "sigma": 1.5,
   "bord": "westerhold2020_cenogrid",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 150,
   "ep": "🚂",
   "T": 13.69,
   "bas": 13.39,
   "haut": 13.67,
   "exces": 0.02,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0.01
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -50.04,
    "mesure": -45.3,
    "ecart": -4.74
   },
   {
    "q": "SW réfléchi",
    "modele": 104.07,
    "mesure": 99.1,
    "ecart": 4.97
   },
   {
    "q": "OLR tous ciels",
    "modele": 236.1,
    "mesure": 240.1,
    "ecart": -4
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 262.26,
    "mesure": 265.9,
    "ecart": -3.64
   },
   {
    "q": "effet nuages LW",
    "modele": 26.16,
    "mesure": 25.7,
    "ecart": 0.46
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 18.12,
    "mesure": 24.7,
    "ecart": -6.58
   }
  ]
 }
};
