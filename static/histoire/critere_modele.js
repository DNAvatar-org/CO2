// File: CO2/static/histoire/critere_modele.js
// Desc: CRITÈRE D'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,
//       ne pas éditer. Chaîne jugée : courbe_modele.js ; sonde : r182_controles.out.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.critere = {
 "chaine": "courbe_modele.js",
 "genere": "2026-12-11",
 "n": 143,
 "bary": {
  "FROID": 23,
  "CHAUD": 45,
  "SUBTIL": 60
 },
 "score": 6.69,
 "scoreSansDecalage": 42.34,
 "delta": -0.71,
 "niveau": 4.12,
 "juges": 138,
 "portes": [
  {
   "nom": "points au-delà de 2σ",
   "n": 5,
   "tolere": 2,
   "marge": -3,
   "N": 138,
   "Neff": 59.771056559379076,
   "rho1": 0.3955530440175069,
   "NeffRequis": 100,
   "ok": false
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
   "modele": 1.1502,
   "ok": true
  },
  {
   "nom": "chaleur stockée",
   "reference": [
    0.56,
    1.25
   ],
   "incertitude": 0.05,
   "modele": 0.6535,
   "marge": 0.09349999999999992,
   "ok": true,
   "oceanSeul": [
    0.49840000000000007,
    1.1125
   ],
   "okOceanSeul": true,
   "toa": 0.60039,
   "okToa": true,
   "precedent": 0.2612,
   "precedentAns": 125
  }
 ],
 "segments": [
  {
   "nom": "instrumental",
   "n": 3,
   "poids": 2,
   "penalite": 0.514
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
   "penalite": 1.347
  },
  {
   "nom": "Cénozoïque",
   "n": 10,
   "poids": 1,
   "penalite": 0.147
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
   "penalite": 0.053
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
   "T": 36.77,
   "bas": 40,
   "haut": 60,
   "exces": -3.23,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.1
  },
  {
   "t": 635200000,
   "ep": "hysteresis 1c",
   "T": 36.73,
   "bas": 40,
   "haut": 60,
   "exces": -3.27,
   "sigma": 10,
   "bord": "cryogenien_fenetre",
   "emprunte": false,
   "penalite": 0.11
  },
  {
   "t": 55450000,
   "ep": "🐊",
   "T": 23.22,
   "bas": 23.76,
   "haut": 31.43,
   "exces": -0.54,
   "sigma": 1,
   "bord": "scotese2021",
   "emprunte": true,
   "penalite": 0.29
  },
  {
   "t": 2072000,
   "ep": "🦣",
   "T": 15.1,
   "bas": 10.17,
   "haut": 14.34,
   "exces": 0.76,
   "sigma": 0.72,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 1.11
  },
  {
   "t": 1663000,
   "ep": "🦣",
   "T": 14.56,
   "bas": 10.27,
   "haut": 13.51,
   "exces": 1.05,
   "sigma": 0.73,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 2.07
  },
  {
   "t": 1534000,
   "ep": "🦣",
   "T": 14.41,
   "bas": 9.89,
   "haut": 14.14,
   "exces": 0.27,
   "sigma": 0.73,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 0.13
  },
  {
   "t": 1461000,
   "ep": "🦣",
   "T": 14.65,
   "bas": 9.35,
   "haut": 14.25,
   "exces": 0.4,
   "sigma": 2.06,
   "bord": "snyder2016",
   "emprunte": false,
   "penalite": 0.04
  },
  {
   "t": 1379000,
   "ep": "🦣",
   "T": 14.24,
   "bas": 8.49,
   "haut": 13.84,
   "exces": 0.4,
   "sigma": 1.64,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.06
  },
  {
   "t": 1289000,
   "ep": "🦣",
   "T": 14.17,
   "bas": 10.1,
   "haut": 14.16,
   "exces": 0.01,
   "sigma": 1.5,
   "bord": "westerhold2020_cenogrid",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 1256000,
   "ep": "🦣",
   "T": 14.16,
   "bas": 6.77,
   "haut": 13.46,
   "exces": 0.7,
   "sigma": 1.62,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.19
  },
  {
   "t": 1204000,
   "ep": "🦣",
   "T": 14.17,
   "bas": 8.68,
   "haut": 13.27,
   "exces": 0.9,
   "sigma": 0.82,
   "bord": "clark2024",
   "emprunte": false,
   "penalite": 1.19
  },
  {
   "t": 1124000,
   "ep": "🦣",
   "T": 14.03,
   "bas": 7.09,
   "haut": 12.75,
   "exces": 1.28,
   "sigma": 1.52,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.7
  },
  {
   "t": 1049000,
   "ep": "🦣",
   "T": 14.14,
   "bas": 6.93,
   "haut": 13.94,
   "exces": 0.2,
   "sigma": 1.93,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 969000,
   "ep": "🦣",
   "T": 14.26,
   "bas": 8.38,
   "haut": 13.54,
   "exces": 0.72,
   "sigma": 1.52,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.22
  },
  {
   "t": 917500,
   "ep": "🦣",
   "T": 13.97,
   "bas": 7.44,
   "haut": 13.82,
   "exces": 0.15,
   "sigma": 1.35,
   "bord": "westerhold2020_cenogrid",
   "emprunte": true,
   "penalite": 0.01
  },
  {
   "t": 874000,
   "ep": "🦣",
   "T": 14.01,
   "bas": 7.63,
   "haut": 11.82,
   "exces": 2.19,
   "sigma": 1.33,
   "bord": "westerhold2020_cenogrid",
   "emprunte": true,
   "penalite": 2.69
  },
  {
   "t": 139000,
   "ep": "🦣",
   "T": 11.72,
   "bas": 7.88,
   "haut": 11.47,
   "exces": 0.25,
   "sigma": 1.5,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0.03
  },
  {
   "t": 58500,
   "ep": "🦣",
   "T": 12.57,
   "bas": 7.85,
   "haut": 12.53,
   "exces": 0.04,
   "sigma": 1.5,
   "bord": "hansen2013",
   "emprunte": true,
   "penalite": 0
  },
  {
   "t": 150,
   "ep": "🚂",
   "T": 14.39,
   "bas": 14.04,
   "haut": 14.32,
   "exces": 0.07,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 0.13
  },
  {
   "t": 25,
   "ep": "📱",
   "T": 15.1,
   "bas": 14.81,
   "haut": 14.9,
   "exces": 0.2,
   "sigma": 0.2,
   "bord": "noaaglobaltemp_v6",
   "emprunte": true,
   "penalite": 1.03
  },
  {
   "t": 0,
   "ep": "📱",
   "T": 15.81,
   "bas": 15.59,
   "haut": 15.71,
   "exces": 0.1,
   "sigma": 0.2,
   "bord": "era5_c3s",
   "emprunte": true,
   "penalite": 0.25
  }
 ],
 "controles": {
  "T_C": 14.26,
  "lignes": [
   {
    "q": "effet nuages SW",
    "modele": -52.8,
    "mesure": -45.3,
    "ecart": -7.5
   },
   {
    "q": "SW réfléchi",
    "modele": 106.88,
    "mesure": 99.1,
    "ecart": 7.78
   },
   {
    "q": "OLR tous ciels",
    "modele": 232.27,
    "mesure": 240.1,
    "ecart": -7.83
   },
   {
    "q": "OLR ciel clair (modèle)",
    "modele": 259.91,
    "mesure": 265.9,
    "ecart": -5.99
   },
   {
    "q": "effet nuages LW",
    "modele": 27.64,
    "mesure": 25.7,
    "ecart": 1.94
   },
   {
    "q": "eau précipitable kg/m²",
    "modele": 17.21,
    "mesure": 24.7,
    "ecart": -7.49
   }
  ]
 }
};
