# File: CO2/scripts/mesures/goccp_zonal.py
# Desc: Fractions de nuages bas / moyens / hauts / totales de CALIPSO-GOCCP v3.1.2 (Chepfer et al. 2010, JGR 115:D00H16 ; lidar,
#       vues d'en haut : un nuage bas sous un nuage opaque n'est pas vu), moyennes annuelles 2010 pondérées par cos(latitude),
#       par zone du moteur (0–30°, 30–60°, 60–90°) et par hémisphère. Lecture par ncdump (paquet netcdf), sans netCDF4.
#       Usage : python3 -I CO2/scripts/mesures/goccp_zonal.py _donnees_brutes/calipso_goccp_2010
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import sys, os, re, math, subprocess, json

dossier = sys.argv[1]
fichiers = sorted(f for f in os.listdir(dossier) if f.endswith('.nc'))
assert len(fichiers) == 12, fichiers
VARS = ['cllcalipso', 'clmcalipso', 'clhcalipso', 'cltcalipso']


def tableau(nc, nom):
    txt = subprocess.run(['ncdump', '-v', nom, nc], capture_output=True, text=True, check=True).stdout
    corps = txt[txt.index(nom + ' =', txt.index('data:')) + len(nom) + 2:txt.rindex(';')]
    return [-9999.0 if x == '_' else float(x) for x in re.split(r'[,\s]+', corps.strip()) if x]


lat = tableau(os.path.join(dossier, fichiers[0]), 'latitude')
nlon = len(tableau(os.path.join(dossier, fichiers[0]), 'longitude'))
ZONES = {'S_pol': (-90, -60), 'S_mid': (-60, -30), 'S_trop': (-30, 0), 'N_trop': (0, 30), 'N_mid': (30, 60), 'N_pol': (60, 90)}
somme = {v: {z: [0.0, 0.0] for z in list(ZONES) + ['trop', 'mid', 'pol', 'global']} for v in VARS}
for f in fichiers:
    nc = os.path.join(dossier, f)
    for v in VARS:
        a = tableau(nc, v)
        for i, la in enumerate(lat):
            w = math.cos(math.radians(la))
            for j in range(nlon):
                x = a[i * nlon + j]
                if x == -9999.0:
                    continue
                for z, (l0, l1) in ZONES.items():
                    if l0 <= la < l1:
                        for cle in (z, z[2:], 'global'):
                            somme[v][cle][0] += w * x
                            somme[v][cle][1] += w
res = {v: {z: round(s[0] / s[1], 4) for z, s in d.items()} for v, d in somme.items()}
print(json.dumps(res, indent=1, ensure_ascii=False))
