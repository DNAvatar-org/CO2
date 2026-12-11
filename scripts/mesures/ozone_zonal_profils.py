#!/usr/bin/env python3
# File: CO2/scripts/mesures/ozone_zonal_profils.py
# Desc: PROFILS D'OZONE MESURÉS PAR ZONE DU MOTEUR, pour data/ozone_zonal.js :
#         · rapport de mélange annuel de McPeters & Labow 2012 (JGR 117:D10303 ; ozone 1988–2010 ; ozonosondes seules sous
#           320 hPa au-delà de 40° de latitude et sous 156 hPa en deçà, Aura MLS v3.3 seul au-dessus de 101 hPa, resp. 49 hPa,
#           raccord linéaire entre les deux, notice GES DISC O3CLIM_ML_SEASONAL),
#           bandes de 10° moyennées par aire dans 0–30°, 30–60°, 60–90° (hémisphères repliés), aux 66 niveaux z* = 16 log10(1013/p) ;
#           un zéro du fichier (niveau sous le sol, Antarctique) est une absence, pas une mesure ;
#         · colonne de chaque zone (fichier DU/km) ;
#         · tropopause de référence de chaque zone : pression de la tropopause de la réanalyse NCEP/NCAR (Kalnay et al. 1996,
#           produit pres.tropp, critère du gradient de l'OMM), moyennes quotidiennes 2008–2010, moyenne d'aire de la zone.
#       Usage (depuis bilan_radiatif/) : python3 -I CO2/scripts/mesures/ozone_zonal_profils.py
# Version 1.0.0
# Date: [December 11, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import json, math, os, re, subprocess, tempfile
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
ML = os.path.join(RACINE, '_donnees_brutes', 'ozone_mcpeters_labow')
TROPP = os.path.join(RACINE, '_donnees_brutes', 'ncep_r1_tropopause')
ZONES = {'trop': (0, 30), 'mid': (30, 60), 'pol': (60, 90)}


def lire(nom):
    """{(lat0, lat1): [[12 mois] par z* de 0 à 65 km]} lu dans un fichier de la climatologie."""
    blocs, cle = {}, None
    for l in open(os.path.join(ML, nom), encoding='latin-1'):
        m = re.search(r'for (eq|\d+)-(\d+)([NS])', l)
        if m:
            a, b, h = (0 if m.group(1) == 'eq' else int(m.group(1))), int(m.group(2)), m.group(3)
            cle = (a, b) if h == 'N' else (-b, -a)
            blocs[cle] = []
            continue
        champs = [c for c in l.split() if c != 'km']
        if cle is not None and len(champs) == 13 and re.match(r'^\d+(-\d+)?$', champs[0]):
            blocs[cle].append([float(x) for x in champs[1:]])
    return blocs


def h5(fichier, nom):
    entete = subprocess.run(['h5dump', '-H', '-d', nom, fichier], capture_output=True, text=True, check=True).stdout
    dims = [int(x) for x in re.search(r'DATASPACE\s+SIMPLE\s*\{\s*\(\s*([\d,\s]+)\)', entete).group(1).split(',')]
    dt = {'H5T_IEEE_F32LE': '<f4', 'H5T_IEEE_F64LE': '<f8', 'H5T_STD_I16LE': '<i2'}[re.search(r'DATATYPE\s+(\S+)', entete).group(1)]
    attrs = subprocess.run(['h5dump', '-A', '-d', nom, fichier], capture_output=True, text=True, check=True).stdout
    def attr(a):
        m = re.search(r'ATTRIBUTE "' + a + r'".*?DATA\s*\{\s*\(0\):\s*([-\d.eE+]+)', attrs, re.S)
        return None if m is None else float(m.group(1))
    with tempfile.TemporaryDirectory() as d:
        s = os.path.join(d, 'x.bin')
        subprocess.run(['h5dump', '-d', nom, '-b', 'NATIVE', '-o', s, fichier], capture_output=True, check=True)
        v = np.fromfile(s, dtype=dt.replace('<', '=')).reshape(dims).astype(np.float64)
    manque = attr('missing_value')
    if manque is not None:
        v[v == manque] = np.nan
    ech, dec = attr('scale_factor'), attr('add_offset')
    return v * (1 if ech is None else ech) + (0 if dec is None else dec)


ppmv, du = lire('O3CLIM_ML_SEASONAL_PPMV.txt'), lire('O3CLIM_ML_SEASONAL_DU.txt')
assert len(ppmv) == 18 and all(len(v) == 66 for v in ppmv.values())
aire = lambda a, b: abs(math.sin(math.radians(b)) - math.sin(math.radians(a)))
p_hPa = [round(1013.0 * 10 ** (-z / 16.0), 4) for z in range(66)]

# tropopause NCEP par zone
pt = []
for an in (2008, 2009, 2010):
    f = os.path.join(TROPP, 'pres.tropp.%d.nc' % an)
    lat = h5(f, '/lat')
    pt.append(h5(f, '/pres').mean(axis=(0, 2)))                    # moyenne des jours et des longitudes, par latitude
pt = np.mean(pt, axis=0) / 100.0                                   # [hPa]
cosl = np.cos(np.radians(lat))

donnees = {'p_hPa': p_hPa}
for nz, (l0, l1) in ZONES.items():
    bandes = [k for k in ppmv if l0 <= abs((k[0] + k[1]) / 2) < l1]
    x = []
    for i in range(66):
        s = w = 0.0
        for k in bandes:
            v = [m for m in ppmv[k][i] if m > 0]
            if v:
                s += aire(*k) * sum(v) / len(v); w += aire(*k)
        x.append(s / w * 1e-6)
    col = sum(aire(*k) * sum(sum(m) / 12 for m in du[k]) for k in bandes) / sum(aire(*k) for k in bandes)
    sel = (np.abs(lat) >= l0) & (np.abs(lat) < l1) if l1 < 90 else (np.abs(lat) >= l0)
    ptz = float((pt[sel] * cosl[sel]).sum() / cosl[sel].sum()) if l1 < 90 else float((pt[sel] * np.maximum(cosl[sel], 1e-3)).sum() / np.maximum(cosl[sel], 1e-3).sum())
    donnees[nz] = {'x': [float('%.4g' % v) for v in x], 'colonne_DU': round(col, 1), 'pTropRef_hPa': round(ptz, 1)}
    print(nz, 'colonne %.1f DU' % col, 'tropopause %.1f hPa' % ptz, '100 hPa %.3f ppmv' % (x[16] * 1e6 if False else np.interp(math.log(100), [math.log(p) for p in p_hPa[::-1]], x[::-1]) * 1e6))

with open(os.path.join(RACINE, 'API_BILAN', 'data', 'ozone_zonal.js'), 'w', encoding='utf-8') as f:
    f.write('// File: API_BILAN/data/ozone_zonal.js\n'
            '// Desc: OZONE MESURÉ PAR ZONE du moteur (0–30°, 30–60°, 60–90°) : rapport de mélange annuel [mol/mol] aux niveaux p_hPa\n'
            '//       (McPeters & Labow 2012, JGR 117:D10303 : sondes et Aura MLS), colonne [DU], tropopause de référence [hPa] (réanalyse\n'
            '//       NCEP/NCAR 2008–2010, pres.tropp). ENGENDRÉ par CO2/scripts/mesures/ozone_zonal_profils.py — ne pas éditer.\n'
            '// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
            "'use strict';\n"
            'window.OZONE_ZONAL = ' + json.dumps(donnees, ensure_ascii=False) + ';\n')
print('écrit : API_BILAN/data/ozone_zonal.js')
