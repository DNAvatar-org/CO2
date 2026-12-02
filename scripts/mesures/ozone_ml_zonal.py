# File: CO2/scripts/mesures/ozone_ml_zonal.py
# Desc: Profil d'ozone MESURÉ de la climatologie McPeters & Labow 2012 (JGR 117:D10303 ; NASA GES DISC O3CLIM_ML_SEASONAL v1 :
#       ozonesondes 1988–2010 sous 101–49 hPa, Aura MLS v3.3 2004–2010 au-dessus, bandes de 10°, 12 mois, z* = 16 log10(1013/p)
#       de 0 à 65 km), moyenne annuelle par zone du moteur (0–30°, 30–60°, 60–90°, hémisphères repliés, poids = aire de la bande)
#       et globale, en ppmv aux niveaux de pression ; colonne en DU par intégration du fichier DU/km. Pic du profil (ppmv, hPa).
#       Usage : python3 -I CO2/scripts/mesures/ozone_ml_zonal.py _donnees_brutes/ozone_mcpeters_labow
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import sys, os, re, math, json

dossier = sys.argv[1]


def lire(nom):
    """{(lat0, lat1): [[12 mois] par z* de 0 à 65 km]} lu dans un fichier de la climatologie."""
    blocs, cle = {}, None
    for l in open(os.path.join(dossier, nom), encoding='latin-1'):
        m = re.search(r'for (eq|\d+)-(\d+)([NS])', l)
        if m:
            a, b, h = (0 if m.group(1) == 'eq' else int(m.group(1))), int(m.group(2)), m.group(3)
            cle = (a, b) if h == 'N' else (-b, -a)
            blocs[cle] = []
            continue
        champs = [c for c in l.split() if c != 'km']   # la ligne 00 porte l'unité : « 00 km »
        if cle is not None and len(champs) == 13 and re.match(r'^\d+(-\d+)?$', champs[0]):   # « 05 » (ppmv) ou « 05-06 » (DU)
            blocs[cle].append([float(x) for x in champs[1:]])
    return blocs


ppmv, du = lire('O3CLIM_ML_SEASONAL_PPMV.txt'), lire('O3CLIM_ML_SEASONAL_DU.txt')
assert len(ppmv) == 18 and all(len(v) == 66 for v in ppmv.values()), {k: len(v) for k, v in ppmv.items()}
assert len(du) == 18 and all(len(v) >= 65 for v in du.values()), {k: len(v) for k, v in du.items()}
aire = lambda a, b: abs(math.sin(math.radians(b)) - math.sin(math.radians(a)))
ZONES = {'trop': (0, 30), 'mid': (30, 60), 'pol': (60, 90), 'global': (0, 90)}
p_de = lambda z: 1013.0 * 10 ** (-z / 16.0)
NIVEAUX = [100, 70, 50, 30, 20, 10, 7, 5, 3, 2, 1]
res = {}
for nz, (l0, l1) in ZONES.items():
    bandes = [k for k in ppmv if l0 <= abs((k[0] + k[1]) / 2) < l1]
    w = sum(aire(*k) for k in bandes)
    prof = [sum(aire(*k) * sum(ppmv[k][i]) / 12 for k in bandes) / w for i in range(66)]
    col = sum(aire(*k) * sum(sum(m) / 12 for m in du[k]) for k in bandes) / w
    def a_p(p):   # interpolation linéaire en z* (donc en ln p)
        z = 16 * math.log10(1013.0 / p); i = int(z); f = z - i
        return prof[i] + f * (prof[i + 1] - prof[i])
    imax = max(range(66), key=lambda i: prof[i])
    res[nz] = {'ppmv': {str(p): round(a_p(p), 3) for p in NIVEAUX}, 'pic_ppmv': round(prof[imax], 2),
               'pic_hPa': round(p_de(imax), 2), 'colonne_DU': round(col, 1)}
print(json.dumps(res, indent=1, ensure_ascii=False))
