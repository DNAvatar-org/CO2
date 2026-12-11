#!/usr/bin/env python3
# File: CO2/scripts/mesures/ceres_zonal.py
# Desc: CERES EBAF-TOA Ed4.2.1 (mensuel, 1° × 1°) → moyennes par zone du moteur (0–30°, 30–60°, 60–90°, hémisphères repliés,
#       moyenne cos φ) et du globe, sur juillet 2005 – juin 2015 (la décennie de référence de CERES) : flux au sommet tous ciels
#       et ciel clair, flux solaire, paramètres de nuages. Chaque variable présente dans le fichier est traitée ; le ciel clair
#       de la RÉGION TOTALE (toa_*_clr_t_mon, la définition d'un modèle) l'est s'il s'y trouve.
#       Lecture par ncdump au fil de l'eau (aucune bibliothèque netCDF, 20 millions de valeurs par variable).
#       Écrit _donnees_brutes/ceres_ebaf_toa_ed421/zonal_2005_2015.json et API_BILAN/data/ceres_zonal.js (window.CERES_ZONAL).
#       Usage (depuis bilan_radiatif/) : python3 -I CO2/scripts/mesures/ceres_zonal.py
# Version 1.0.0
# Date: [December 11, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import json, os, re, subprocess, sys
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
DOSSIER = os.path.join(RACINE, '_donnees_brutes', 'ceres_ebaf_toa_ed421')
NC = os.path.join(DOSSIER, 'CERES_EBAF-TOA_Ed4.2.1_Subset_200003-202609.nc')
N_LAT, N_LON = 180, 360
LAT = -89.5 + np.arange(N_LAT)
ZONES = [('trop', 0, 30), ('mid', 30, 60), ('pol', 60, 90)]
# Mois depuis mars 2000 : juillet 2005 (64) à juin 2015 (183), 120 mois
M0, M1 = (2005 - 2000) * 12 + (7 - 3), (2015 - 2000) * 12 + (6 - 3)

entete = subprocess.run(['ncdump', '-h', NC], capture_output=True, text=True, check=True).stdout
n_mois = int(re.search(r'time = (\d+)', entete).group(1))
variables = re.findall(r'float (\w+)\(time, lat, lon\)', entete)
if not (0 <= M0 < M1 < n_mois):
    raise ValueError('période 2005-07 – 2015-06 hors du fichier (%d mois)' % n_mois)


def zonal_mensuel(nom):
    """Moyenne en longitude de chaque mois [mois, latitude] (NaN = manquant), lue au fil de la sortie de ncdump."""
    p = subprocess.Popen(['ncdump', '-v', nom, NC], stdout=subprocess.PIPE, text=True, bufsize=1 << 22)
    for ligne in p.stdout:                                        # jusqu'au début des données de la variable
        if ligne.startswith(' ' + nom + ' ='):
            break
    par_mois = N_LAT * N_LON
    sortie, reste, restant = np.full((n_mois, N_LAT), np.nan), '', []
    k = 0
    while k < n_mois:
        bloc = p.stdout.read(1 << 23)
        if bloc == '':
            raise ValueError(nom + ' : fin de fichier au mois %d' % k)
        texte = (reste + bloc).replace('_', 'nan').replace(';', ',')
        coupe = texte.rfind(',')
        reste, texte = texte[coupe + 1:], texte[:coupe]
        v = np.array([x for x in texte.split(',') if x.strip() != ''], dtype=float)
        restant = np.concatenate([restant, v]) if len(restant) else v
        while len(restant) >= par_mois and k < n_mois:
            carte = restant[:par_mois].reshape(N_LAT, N_LON); restant = restant[par_mois:]
            carte = np.where(carte <= -900, np.nan, carte)
            sortie[k] = np.nanmean(carte, axis=1) if not np.all(np.isnan(carte)) else np.nan
            k += 1
    p.stdout.close(); p.wait()
    return sortie


def moyennes(z):
    """Climatologie 2005-07 – 2015-06 par zone et pour le globe, depuis la moyenne zonale mensuelle."""
    clim = np.nanmean(z[M0:M1 + 1], axis=0)                       # [latitude]
    poids = np.cos(np.radians(LAT))
    r = {}
    for nom, a, b in ZONES:
        m = (np.abs(LAT) >= a) & (np.abs(LAT) < b) & ~np.isnan(clim)
        r[nom] = round(float((clim[m] * poids[m]).sum() / poids[m].sum()), 2)
    m = ~np.isnan(clim)
    r['globe'] = round(float((clim[m] * poids[m]).sum() / poids[m].sum()), 2)
    return r


resultat = {}
for nom in variables:
    print('…', nom, flush=True)
    resultat[nom] = moyennes(zonal_mensuel(nom))
print('%-30s %8s %8s %8s %8s' % ('variable', 'trop', 'mid', 'pol', 'globe'))
for nom, r in resultat.items():
    print('%-30s %8.2f %8.2f %8.2f %8.2f' % (nom, r['trop'], r['mid'], r['pol'], r['globe']))

donnees = {
    'source': 'CERES EBAF-TOA Edition 4.2.1 (NASA LaRC ; Loeb et al. 2018, J. Climate 31:895), moyennes mensuelles 1° × 1°',
    'statut': '📡',
    'periode': '2005-07 – 2015-06',
    'zones': {'trop': '0–30°', 'mid': '30–60°', 'pol': '60–90°', 'globe': 'tout le globe'},
    'cielClairRegionTotale': any(v.endswith('_clr_t_mon') for v in variables),
    'variables': resultat,
}
json.dump(donnees, open(os.path.join(DOSSIER, 'zonal_2005_2015.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
with open(os.path.join(RACINE, 'API_BILAN', 'data', 'ceres_zonal.js'), 'w', encoding='utf-8') as f:
    f.write('// File: API_BILAN/data/ceres_zonal.js\n'
            '// Desc: CONTRÔLE 🎯 : flux au sommet de l\'atmosphère et nuages de CERES EBAF-TOA Ed4.2.1 par zone du moteur, 2005-07 – 2015-06\n'
            '//       [W/m², %, hPa, K]. *_clr_c_mon : ciel clair des zones SANS nuages ; *_clr_t_mon : ciel clair de la région totale (la\n'
            '//       définition d\'un modèle), s\'il est dans le fichier. Jamais une entrée du calcul. ENGENDRÉ par\n'
            '//       CO2/scripts/mesures/ceres_zonal.py — ne pas éditer.\n'
            '// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
            'window.CERES_ZONAL = ' + json.dumps(donnees, ensure_ascii=False, indent=1) + ';\n')
print('écrit : _donnees_brutes/ceres_ebaf_toa_ed421/zonal_2005_2015.json et API_BILAN/data/ceres_zonal.js')
