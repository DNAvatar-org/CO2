#!/usr/bin/env python3
# File: CO2/scripts/mesures/circulation_residuelle.py
# Desc: CIRCULATION RÉSIDUELLE CALCULÉE (Brewer-Dobson et branche peu profonde ; diagnostic TEM de second ordre sur une
#       réanalyse, 💻, pas une mesure) : vitesse verticale résiduelle des équations
#       eulériennes transformées (TEM, Andrews, Holton & Leovy 1987, numéros d'équation non vérifiés ; même forme en pression
#       que Seviour et al. 2012 éq. 1b et Abalos et al. 2015 éq. 1), en coordonnées de pression, depuis les
#       vents méridiens et températures QUOTIDIENS de la réanalyse NCEP/NCAR (Kalnay et al. 1996), 2008–2010 :
#         [ω] de la continuité de [v] (ω = 0 au sommet, 10 hPa : condition de bord, non mesurée ; les niveaux de 10 à 30 hPa en
#         portent l'artefact, et omettre la montée réelle à 10 hPa diminue m tropical), le flux de chaleur des tourbillons [v'θ']
#         (écarts à la moyenne zonale, chaque jour ; sur des MOYENNES quotidiennes de 4 analyses : la covariance infra-journalière
#         est perdue), la stabilité ∂[θ]/∂p (moyenne des trois ans) :
#           ω* = [ω] + (1/(a cos φ)) ∂/∂φ (cos φ [v'θ'] / ∂[θ]/∂p)
#         flux de masse vers le HAUT par unité d'aire m = −ω*/g [kg m⁻² s⁻¹], moyenne annuelle, par zone du moteur (0–30°, 30–60°,
#         60–90°, hémisphères repliés, cos φ) et par niveau de 300 à 10 hPa.
#       CONTRÔLES : la moyenne d'aire de m à chaque niveau (≈ 0 : ce qui monte redescend — vrai par construction, continuité
#       plus divergence du terme des tourbillons : un contrôle du code, pas un test de la physique) ; le débit montant des tropiques
#       (entre les latitudes où m change de signe) à 100 et 70 hPa contre les publications (Seol & Yamazaki 1999 : 1,018e10 kg/s à
#       100 hPa ; Seviour et al. 2012 : 5,9e9 kg/s à 70 hPa).
#       Lecture des fichiers par h5dump en binaire (pas de bibliothèque netCDF). Écrit API_BILAN/data/circulation_residuelle.js.
#       Usage (depuis bilan_radiatif/) : python3 -I CO2/scripts/mesures/circulation_residuelle.py
# Version 1.0.0
# Date: [December 11, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import json, os, re, subprocess, tempfile
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
DOSSIER = os.path.join(RACINE, '_donnees_brutes', 'ncep_r1_dailyavgs')
ANS = (2008, 2009, 2010)
A, G, KAPPA = 6.371e6, 9.80665, 0.2857
ZONES = [('trop', 0, 30), ('mid', 30, 60), ('pol', 60, 90)]


def h5(fichier, nom):
    """Un jeu de données du fichier (netCDF4 = HDF5) en tableau numpy, facteur d'échelle et décalage appliqués, manquants en NaN."""
    entete = subprocess.run(['h5dump', '-H', '-d', nom, fichier], capture_output=True, text=True, check=True).stdout
    dims = [int(x) for x in re.search(r'DATASPACE\s+SIMPLE\s*\{\s*\(\s*([\d,\s]+)\)', entete).group(1).split(',')]
    type_ = re.search(r'DATATYPE\s+(\S+)', entete).group(1)
    dt = {'H5T_STD_I16LE': '<i2', 'H5T_STD_I16BE': '>i2', 'H5T_IEEE_F32LE': '<f4', 'H5T_IEEE_F32BE': '>f4',
          'H5T_IEEE_F64LE': '<f8', 'H5T_IEEE_F64BE': '>f8'}[type_]
    attrs = subprocess.run(['h5dump', '-A', '-d', nom, fichier], capture_output=True, text=True, check=True).stdout
    def attr(a):
        m = re.search(r'ATTRIBUTE "' + a + r'".*?DATA\s*\{\s*\(0\):\s*([-\d.eE+]+)', attrs, re.S)
        return None if m is None else float(m.group(1))
    with tempfile.TemporaryDirectory() as d:
        sortie = os.path.join(d, 'x.bin')
        subprocess.run(['h5dump', '-d', nom, '-b', 'NATIVE', '-o', sortie, fichier], capture_output=True, check=True)
        v = np.fromfile(sortie, dtype=dt.replace('<', '=').replace('>', '=')).reshape(dims).astype(np.float64)
    manque = attr('missing_value')
    if manque is not None:
        v[v == manque] = np.nan
    ech, dec = attr('scale_factor'), attr('add_offset')
    return v * (1 if ech is None else ech) + (0 if dec is None else dec)


# ── Lecture et moyennes zonales, jour par jour ─────────────────────────────────────────────────────────────────────────
vbar, thbar, flux = [], [], []
lev = lat = None
for an in ANS:
    fv, ft = os.path.join(DOSSIER, 'vwnd.%d.nc' % an), os.path.join(DOSSIER, 'air.%d.nc' % an)
    lev_v, lat_v = h5(fv, '/level'), h5(fv, '/lat')
    if lev is None:
        lev, lat = lev_v, lat_v
    if not (np.allclose(lev_v, lev) and np.allclose(h5(ft, '/level'), lev) and np.allclose(h5(ft, '/lat'), lat)):
        raise ValueError('%d : niveaux ou latitudes différents' % an)
    v, T = h5(fv, '/vwnd'), h5(ft, '/air')                       # (jour, niveau, lat, lon)
    if T.mean() < 100:
        T = T + 273.15                                           # en °C dans certaines versions
    theta = T * (1000.0 / lev[None, :, None, None]) ** KAPPA
    vm, tm = v.mean(axis=3), theta.mean(axis=3)
    vbar.append(vm); thbar.append(tm)
    flux.append(((v - vm[..., None]) * (theta - tm[..., None])).mean(axis=3))
    print('lu', an, v.shape, flush=True)
vbar, thbar, flux = np.concatenate(vbar), np.concatenate(thbar), np.concatenate(flux)
V, TH, VT = vbar.mean(axis=0), thbar.mean(axis=0), flux.mean(axis=0)     # (niveau, lat), moyennes de trois ans
p = lev * 100.0                                                  # [Pa]
phi = np.radians(lat)
cos = np.cos(phi)

# ── TEM en pression ────────────────────────────────────────────────────────────────────────────────────────────────────
def d_dphi(f):
    return np.gradient(f, phi, axis=1)

def d_dp(f):
    return np.gradient(f, p, axis=0)

# [ω] de la continuité : ∂[ω]/∂p = −(1/(a cos φ)) ∂([v] cos φ)/∂φ, ω = 0 au niveau le plus haut (10 hPa), intégré vers le bas.
# Condition de bord NON mesurée : biais de bord de 10 à 30 hPa (m tropical trop faible, masse fermée entre 30–60° et pôles).
div = -d_dphi(V * cos) / (A * np.where(np.abs(cos) < 1e-6, np.nan, cos))
ordre = np.argsort(p)                                            # du haut (petit p) vers le bas
omega = np.zeros_like(V)
pc = p[ordre]
for k in range(1, len(pc)):
    i, j = ordre[k], ordre[k - 1]
    omega[i] = omega[j] + 0.5 * (div[i] + div[j]) * (pc[k] - pc[k - 1])
stab = d_dp(TH)                                                  # ∂[θ]/∂p < 0 en atmosphère stable
psi = cos * VT / stab
omega_et = omega + d_dphi(psi) / (A * np.where(np.abs(cos) < 1e-6, np.nan, cos))
m = -omega_et / G                                                # [kg m⁻² s⁻¹], vers le haut

# ── Par zone, et contrôles ─────────────────────────────────────────────────────────────────────────────────────────────
dans = lambda a, b: (np.abs(lat) >= a) & (np.abs(lat) < b) & (np.abs(lat) < 89)
niveaux = [x for x in (300, 250, 200, 150, 100, 70, 50, 30, 20, 10) if x in lev]
res = {'p_hPa': niveaux, 'trop': [], 'mid': [], 'pol': [], 'moyenne': [], 'debitTropK': {}}
for x in niveaux:
    k = int(np.where(lev == x)[0][0])
    row = m[k]
    ok = ~np.isnan(row)
    for nom, a, b in ZONES:
        s = dans(a, b) & ok
        res[nom].append(float((row[s] * cos[s]).sum() / cos[s].sum()))
    s = ok & (np.abs(lat) < 89)
    res['moyenne'].append(float((row[s] * cos[s]).sum() / cos[s].sum()))
    # débit montant total : ∫ m⁺ dA sur la bande tropicale où m > 0 autour de l'équateur
    tropical = (np.abs(lat) < 40) & ok & (row > 0)
    dA = 2 * np.pi * A * A * cos * np.radians(2.5)
    res['debitTropK'][str(x)] = float((row[tropical] * dA[tropical]).sum())
print('%6s %12s %12s %12s %12s %12s' % ('hPa', 'tropiques', '30–60°', '60–90°', 'moyenne', 'débit montant'))
for i, x in enumerate(niveaux):
    print('%6d %12.3e %12.3e %12.3e %12.3e %12.3e' % (x, res['trop'][i], res['mid'][i], res['pol'][i], res['moyenne'][i], res['debitTropK'][str(x)]))

donnees = {
    'source': 'Réanalyse NCEP/NCAR (Kalnay et al. 1996, Bull. Amer. Meteor. Soc. 77:437), moyennes quotidiennes 2008–2010 ; vitesse verticale résiduelle TEM (Andrews, Holton & Leovy 1987)',
    'statut': '💻',
    'unite': 'kg m⁻² s⁻¹, vers le haut, moyenne annuelle par zone (0–30°, 30–60°, 60–90°)',
    'p_hPa': niveaux,
    'trop': [float('%.4e' % x) for x in res['trop']], 'mid': [float('%.4e' % x) for x in res['mid']], 'pol': [float('%.4e' % x) for x in res['pol']],
    'moyenne': [float('%.3e' % x) for x in res['moyenne']],
    'debitMontantTropiquesKgS': {k: float('%.3e' % v) for k, v in res['debitTropK'].items()},
}
with open(os.path.join(RACINE, 'API_BILAN', 'data', 'circulation_residuelle.js'), 'w', encoding='utf-8') as f:
    f.write('// File: API_BILAN/data/circulation_residuelle.js\n'
            '// Desc: CIRCULATION RÉSIDUELLE de la Terre actuelle (réanalyse NCEP/NCAR 2008–2010, équations TEM) : flux de masse vertical\n'
            '//       par zone du moteur et par niveau [kg m⁻² s⁻¹, vers le haut]. Lu par EARTH.fluxMasseZones (chauffage dynamique de la\n'
            '//       stratosphère de chaque zone). ENGENDRÉ par CO2/scripts/mesures/circulation_residuelle.py — ne pas éditer.\n'
            '// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
            'window.CIRCULATION_RESIDUELLE = ' + json.dumps(donnees, ensure_ascii=False, indent=1) + ';\n')
print('écrit : API_BILAN/data/circulation_residuelle.js')
