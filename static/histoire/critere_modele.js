// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : controles_applique.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-16",
 "n": 145,
 "bary": {
  "FROID": 30,
  "CHAUD": 55,
  "SUBTIL": 80
 },
 "score": 3.77,
 "scoreSansDecalage": 3.94,
 "delta": -0.05,
 "niveau": 0.02,
 "juges": 140,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 2,
   "tolere": 4,
   "marge": 2,
   "N": 140,
   "Neff": 95.40801110096537,
   "rho1": 0.18942426254096065,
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
   "modele": 1.0931999999999995,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 1.173,
   "marge": 0.07699999999999996,
   "ok": true,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": false,
   "toa": 1.11989,
   "okToa": true,
   "precedent": 0.6088,
   "precedentAns": 25.00000000000001
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 5,
   "poids": 2,
   "penalite": 0.032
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
   "penalite": 0.33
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
   "T": 36.21,
   "bas": 40,
   "haut": 60,
   "exces": -3.79,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.14
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.19,
   "bas": 40,
   "haut": 60,
   "exces": -3.81,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.15
  },
  {
   "t": 62750000,
   "ep": "🦤",
   "T": 20.18,
   "bas": 21.52,
   "haut": 30.8,
   "exces": -1.34,
   "sigma": 1.9,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.5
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
   "haut": 30.77,
   "exces": -2.53,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 6.43
  },
  {
   "t": 34400000,
   "ep": "hysteresis 2",
   "T": 17.56,
   "bas": 17.73,
   "haut": 26.58,
   "exces": -0.17,
   "sigma": 0.97,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.03
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 13.22,
   "bas": 9.65,
   "haut": 12.85,
   "exces": 0.37,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.25
  },
  {
   "t": 1124000,
   "ep": "🦣",
   "T": 12.81,
   "bas": 6.43,
   "haut": 12.75,
   "exces": 0.06,
   "sigma": 1.52,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 12.87,
   "bas": 7.04,
   "haut": 11.79,
   "exces": 1.08,
   "sigma": 1.33,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.66
  },
  {
   "t": 437000,
   "ep": "🦣",
   "T": 11.28,
   "bas": 5.28,
   "haut": 11.23,
   "exces": 0.05,
   "sigma": 1.5,
   "bord": "westerhold2020_cenogrid",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 150,
   "ep": "🚂",
   "T": 13.68,
   "bas": 13.38,
   "haut": 13.66,
   "exces": 0.02,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 50,
   "ep": "🚂",
   "T": 13.62,
   "bas": 13.66,
   "haut": 13.84,
   "exces": -0.04,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.04
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 14.24,
   "bas": 14.15,
   "haut": 14.24,
   "exces": 0,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 15.1,
   "bas": 14.93,
   "haut": 15.05,
   "exces": 0.05,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.06
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -50.08,
    "mesure": -45.3,
    "ecart": -4.78
   },
   {
    "q": "SW réfléchi",
    "modele": 104.17,
    "mesure": 99.1,
    "ecart": 5.07
   },
   {
    "q": "OLR tous ciels",
    "modele": 235.63,
    "mesure": 240.1,
    "ecart": -4.47
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 261.68,
    "mesure": 265.9,
    "ecart": -4.22
   },
   {
    "q": "effet nuages LW",
    "modele": 26.05,
    "mesure": 25.7,
    "ecart": 0.35
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 18.11,
    "mesure": 24.7,
    "ecart": -6.59
   }
  ]
 }
};
