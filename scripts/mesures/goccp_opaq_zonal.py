# File: CO2/scripts/mesures/goccp_opaq_zonal.py
# Desc: Nuages MINCES et OPAQUES de CALIPSO-GOCCP OPAQ v3.1.2 (Guzman et al. 2017, JGR 122:1066 ; lidar : un nuage « opaque »
#       éteint le faisceau, τ ≳ 3–5 ; « mince » le laisse passer jusqu'à la surface), moyennes annuelles 2010 pondérées par cos φ,
#       par zone du moteur (0–30°, 30–60°, 60–90°) et par hémisphère : couverture mince, opaque, part mince = mince / (mince + opaque),
#       et altitudes moyennes (au-dessus de la surface) des nuages minces et opaques. Colonne entière (tous niveaux) : la part mince
#       des nuages BAS n'est pas isolée par ce produit (altitudes déclarées pour en juger). Lecture par ncdump, sans netCDF4.
#       Usage : python3 -I CO2/scripts/mesures/goccp_opaq_zonal.py _donnees_brutes/calipso_goccp_opaq_2010
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import sys, os, re, math, subprocess, json

dossier = sys.argv[1]
fichiers = sorted(f for f in os.listdir(dossier) if f.endswith('.nc'))
assert len(fichiers) == 12, fichiers
VARS = ['cltcalipso_thin', 'cltcalipso_opaque', 'cltcalipso_thin_z_se', 'cltcalipso_opaque_z_se']


def tableau(nc, nom):
    txt = subprocess.run(['ncdump', '-v', nom, nc], capture_output=True, text=True, check=True).stdout
    corps = txt[txt.index(nom + ' =', txt.index('data:')) + len(nom) + 2:txt.rindex(';')]
    return [-9999.0 if x == '_' else float(x) for x in re.split(r'[,\s]+', corps.strip()) if x]


lat = tableau(os.path.join(dossier, fichiers[0]), 'latitude')
nlon = len(tableau(os.path.join(dossier, fichiers[0]), 'longitude'))
ZONES = {'S_pol': (-90, -60), 'S_mid': (-60, -30), 'S_trop': (-30, 0), 'N_trop': (0, 30), 'N_mid': (30, 60), 'N_pol': (60, 90)}
cles = list(ZONES) + ['trop', 'mid', 'pol', 'global']
# Couvertures : moyenne cos φ ; altitudes : moyenne pondérée par cos φ × couverture du même type.
som = {v: {z: [0.0, 0.0] for z in cles} for v in VARS}
for f in fichiers:
    nc = os.path.join(dossier, f)
    d = {v: tableau(nc, v) for v in VARS}
    for i, la in enumerate(lat):
        w = math.cos(math.radians(la))
        z = next(k for k, (l0, l1) in ZONES.items() if l0 <= la < l1 or (l1 == 90 and la == 90))
        for j in range(nlon):
            k = i * nlon + j
            for v in VARS:
                x = d[v][k]
                if x == -9999.0:
                    continue
                poids = w if not v.endswith('_z_se') else w * d[v.replace('_z_se', '')][k]
                if poids <= 0 or d[v.replace('_z_se', '')][k] == -9999.0:
                    continue
                for c in (z, z[2:], 'global'):
                    som[v][c][0] += poids * x
                    som[v][c][1] += poids
res = {}
for c in cles:
    th, op = som['cltcalipso_thin'][c], som['cltcalipso_opaque'][c]
    t, o = th[0] / th[1], op[0] / op[1]
    res[c] = {'mince': round(t, 4), 'opaque': round(o, 4), 'part_mince': round(t / (t + o), 4),
              'z_mince_km': round(som['cltcalipso_thin_z_se'][c][0] / som['cltcalipso_thin_z_se'][c][1], 2),
              'z_opaque_km': round(som['cltcalipso_opaque_z_se'][c][0] / som['cltcalipso_opaque_z_se'][c][1], 2)}
print(json.dumps(res, indent=1, ensure_ascii=False))
