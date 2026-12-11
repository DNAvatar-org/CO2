#!/usr/bin/env python3
# File: CO2/scripts/mesures/uth_hirs_reference.py
# Desc: RÉFÉRENCE SATELLITE DE L'HUMIDITÉ DE LA HAUTE TROPOSPHÈRE — température de brillance du canal 12 de HIRS (bande de la
#       vapeur d'eau à 6,7 µm, ≈ 1 480 cm⁻¹), ciel clair, ramenée au nadir et au satellite de référence NOAA-12 (CDR NOAA « IR
#       Sounder Upper Tropospheric Humidity BT » v04r00, Shi & Bates 2011), moyenne de 2005 à 2015, par zone du moteur (0–30°,
#       30–60°, 60–90°, hémisphères repliés, moyenne cos φ). Plus la haute troposphère est humide, plus la brillance est froide.
#       Réponse spectrale du canal (NOAA-12) : relevée à la main sur la figure 1 du guide d'utilisation (Shi & Bates 2011) ;
#       ± 0,05 annoncé, mais sur le flanc 1 445–1 465 cm⁻¹ l'écart de lecture peut atteindre 0,1 à 0,15 (courbes N06 et N12
#       confondues sur la figure, non tranché). Le lobe vers 1 528 cm⁻¹ est réel (présent sur plusieurs courbes HIRS/2). À
#       remplacer par la table numérique de HIRS/2 NOAA-12 (fichiers SRF NOAA/STAR ou NWP-SAF). La fenêtre rectangulaire de la
#       sonde est un autre opérateur, pas une borne de l'erreur de lecture (elle supprime ce lobe).
#       Écrit API_BILAN/data/uth_hirs.js (window.UTH_HIRS). Lecture par ncdump.
#       Usage (depuis bilan_radiatif/) : python3 -I CO2/scripts/mesures/uth_hirs_reference.py
# Version 1.0.0
# Date: [December 11, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import glob, json, os, re, subprocess, warnings
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
DOSSIER = os.path.join(RACINE, '_donnees_brutes', 'uth_hirs_cdr_v4')
ZONES = [('trop', 0, 30), ('mid', 30, 60), ('pol', 60, 90)]
# Réponse spectrale de HIRS/2 NOAA-12, canal 12 [cm⁻¹, relative] (figure 1 du guide, courbe N12)
SRF_N12 = [[1420, 0.03], [1430, 0.12], [1440, 0.55], [1450, 0.97], [1455, 0.95], [1460, 0.88], [1470, 0.90], [1480, 0.99],
           [1485, 1.00], [1495, 0.90], [1505, 0.70], [1515, 0.45], [1520, 0.50], [1528, 0.62], [1535, 0.30], [1545, 0.03]]


def tableau(texte, nom):
    i = texte.index(' ' + nom + ' =', texte.index('data:')) + len(nom) + 3
    return np.array([float('nan') if x.strip() == '_' else float(x) for x in texte[i:texte.index(';', i)].split(',')])   # _ = manquant


cartes = []
for f in sorted(glob.glob(os.path.join(DOSSIER, '*monthlygrid_s20*.nc'))):
    an = int(re.search(r'_s(\d{4})', f).group(1))
    if not 2005 <= an <= 2015:
        continue
    t = subprocess.run(['ncdump', '-v', 'lat,ch12', f], capture_output=True, text=True, check=True).stdout
    lat = tableau(t, 'lat')
    v = tableau(t, 'ch12').reshape(12, len(lat), -1)
    v[(v > 900) | (v < 150)] = np.nan
    cartes.append(v)
if len(cartes) != 11:
    raise ValueError('%d années de 2005 à 2015 au lieu de 11' % len(cartes))
mensuel = np.concatenate(cartes)                                  # 132 mois
with warnings.catch_warnings():                                  # cases jamais claires (glace polaire l'hiver) : NaN, voulu
    warnings.simplefilter('ignore', RuntimeWarning)
    clim = np.nanmean([np.nanmean(mensuel[k::12], axis=0) for k in range(12)], axis=0)   # cycle annuel, puis l'année
poids = np.cos(np.radians(lat))[:, None] * np.ones((1, clim.shape[1]))
ok = ~np.isnan(clim)
r = {}
for nom, a, b in ZONES:
    m = ok & ((np.abs(lat) >= a) & (np.abs(lat) < b))[:, None]
    r[nom] = round(float((clim[m] * poids[m]).sum() / poids[m].sum()), 2)
r['globe'] = round(float((clim[ok] * poids[ok]).sum() / poids[ok].sum()), 2)
couverture = {nom: round(float((ok & ((np.abs(lat) >= a) & (np.abs(lat) < b))[:, None]).sum() / ((np.abs(lat) >= a) & (np.abs(lat) < b)).sum() / clim.shape[1]), 3) for nom, a, b in ZONES}
print('canal 12 de HIRS, ciel clair, 2005–2015 [K] :', r, '; part des cases mesurées :', couverture)

donnees = {
    'source': 'NOAA CDR IR Sounder Upper Tropospheric Humidity BT v04r00 (Shi & Bates 2011, J. Geophys. Res. 116:D04108, doi 10.1029/2010JD014847), ciel clair, nadir, ramené à NOAA-12',
    'statut': 'produit dérivé (pas 📡) : radiances HIRS inter-étalonnées sur un satellite de référence (NOAA-12) ; exactitude absolue non déterminable, exactitude relative ≈ 0,1 K (C-ATBD § 4.2.2) ; le plus adapté aux tropiques (guide), surface active aux hautes latitudes',
    'periode': '2005-01 – 2015-12',
    'zones': {'trop': '0–30°', 'mid': '30–60°', 'pol': '60–90°', 'globe': 'tout le globe'},
    'couverture': couverture,
    'brillanceK': r,
    'reponseSpectrale': {'source': 'HIRS/2 NOAA-12, canal 12, relevée sur la figure 1 du guide (Shi & Bates 2011), ± 0,05 annoncé ; ± 0,1 à 0,15 sur le flanc 1 445–1 465 cm⁻¹ (courbes N06/N12 confondues)', 'cm1_rel': SRF_N12},
}
with open(os.path.join(RACINE, 'API_BILAN', 'data', 'uth_hirs.js'), 'w', encoding='utf-8') as f:
    f.write('// File: API_BILAN/data/uth_hirs.js\n'
            '// Desc: CONTRÔLE 🎯 PAR SATELLITE de l\'humidité de la haute troposphère : température de brillance du canal 12 de HIRS\n'
            '//       (6,7 µm), ciel clair, nadir, par zone du moteur, 2005–2015, et la réponse spectrale du canal. Jamais une entrée du\n'
            '//       calcul. ENGENDRÉ par CO2/scripts/mesures/uth_hirs_reference.py — ne pas éditer.\n'
            '//       couverture : part des cases ayant au moins un mois valide, pas la part des mois valides (≈ 0,93 en 60–90°) ; chaque mois\n'
            '//       calendaire est moyenné sur ses seules valeurs valides : au pôle, les mois manquants biaisent la saison.\n'
            '// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
            'window.UTH_HIRS = ' + json.dumps(donnees, ensure_ascii=False, indent=1) + ';\n')
print('écrit : API_BILAN/data/uth_hirs.js')
