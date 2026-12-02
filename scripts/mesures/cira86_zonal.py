# File: CO2/scripts/mesures/cira86_zonal.py
# Desc: Température annuelle de CIRA-86 (Fleming et al. 1990, Adv. Space Res. 10:12, corrigée 2007 ; fichier BADC cira.nc) par zone
#       du moteur (0–30°, 30–60°, 60–90°, hémisphères repliés, moyenne cos φ) aux niveaux de pression de 1000 à 1 hPa, et hauteur
#       géopotentielle. STATUT : compilation de radiosondes, de fusées et de satellites (Nimbus 5–7) des années 1963–1973 :
#       avant le refroidissement de la stratosphère observé depuis (≈ −0,5 K/décennie vers 50 hPa) — à déclarer à chaque usage.
#       Lecture par ncdump (paquet netcdf), sans netCDF4.
#       Usage : python3 -I CO2/scripts/mesures/cira86_zonal.py _donnees_brutes/cira86/cira.nc
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import sys, re, math, subprocess, json

nc = sys.argv[1]


def tableau(nom):
    txt = subprocess.run(['ncdump', '-v', nom, nc], capture_output=True, text=True, check=True).stdout
    corps = txt[txt.index(nom + ' =', txt.index('data:')) + len(nom) + 2:txt.rindex(';')]
    return [None if x in ('_', '999.9', '999') else float(x) for x in re.split(r'[,\s]+', corps.strip()) if x]


lat, plev = tableau('latitude'), tableau('plev')
ta, zg = tableau('ta'), tableau('zg')
nl, np_ = len(lat), len(plev)
ZONES = {'trop': (0, 30), 'mid': (30, 60), 'pol': (60, 90.1)}
NIVEAUX = [1000, 850, 700, 500, 400, 300, 250, 200, 150, 100, 70, 50, 30, 20, 10, 5, 2, 1]
def zonal(k, z):
    """Moyenne annuelle cos φ de la zone z au niveau k : (T, z) ou None si une case manque."""
    l0, l1 = ZONES[z]
    sT = sZ = w = 0.0
    for j, la in enumerate(lat):
        if not (l0 <= abs(la) < l1):
            continue
        c = math.cos(math.radians(la))
        for t in range(12):
            v, h = ta[(t * np_ + k) * nl + j], zg[(t * np_ + k) * nl + j]
            if v is None or h is None:
                return None
            sT += c * v; sZ += c * h; w += c
    return sT / w, sZ / w


res = {}
for p in NIVEAUX:   # interpolation linéaire en ln p entre les deux niveaux de CIRA qui encadrent p
    k = max(i for i in range(np_) if plev[i] <= p) if p < plev[-1] else np_ - 2
    k2 = k + 1 if plev[k] < p else k - 1
    f = (math.log(p) - math.log(plev[k])) / (math.log(plev[k2]) - math.log(plev[k]))
    ligne = {}
    for z in ZONES:
        a, b = zonal(k, z), zonal(k2, z)
        ligne[z] = None if a is None or b is None else {'T_K': round(a[0] + f * (b[0] - a[0]), 2), 'z_km': round((a[1] + f * (b[1] - a[1])) / 1000, 2)}
    res[str(p)] = ligne
print(json.dumps(res, indent=1, ensure_ascii=False))
