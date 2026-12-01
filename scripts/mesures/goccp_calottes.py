# File: CO2/scripts/mesures/goccp_calottes.py
# Desc: Fractions de nuages bas / moyens / hauts / totales de CALIPSO-GOCCP v3.1.2 (Chepfer et al. 2010, JGR 115:D00H16 ; lidar
#       vu d'en haut) AU-DESSUS DES CALOTTES : intérieur du Groenland et plateau antarctique, moyenne annuelle 2010 pondérée par
#       cos(latitude). Couverture bas + moyens n = 1 − (1 − f_bas)(1 − f_moy) (recouvrement aléatoire des deux niveaux, ❔ déclaré).
#       Usage : python3 -I CO2/scripts/mesures/goccp_calottes.py _donnees_brutes/calipso_goccp_2010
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
lon = [((x + 180) % 360) - 180 for x in tableau(os.path.join(dossier, fichiers[0]), 'longitude')]
# Boîtes (degrés, longitude est) : intérieur du Groenland (glace au-dessus de ~1500 m, hors côtes) ; plateau antarctique
# (au sud de 80° S, et 70–80° S entre 30° E et 150° E : Dôme A, Dôme C, Vostok, Dôme F).
BOITES = {
    'groenland': lambda la, lo: 66 <= la <= 78 and -50 <= lo <= -32,
    'plateau_antarctique': lambda la, lo: la <= -80 or (-80 < la <= -70 and 30 <= lo <= 150),
}
somme = {v: {b: [0.0, 0.0] for b in BOITES} for v in VARS}
mois = {b: [] for b in BOITES}
for f in fichiers:
    nc = os.path.join(dossier, f)
    m = {v: {b: [0.0, 0.0] for b in BOITES} for v in VARS}
    for v in VARS:
        a = tableau(nc, v)
        for i, la in enumerate(lat):
            w = math.cos(math.radians(la))
            for j, lo in enumerate(lon):
                x = a[i * len(lon) + j]
                if x == -9999.0:
                    continue
                for b, dedans in BOITES.items():
                    if dedans(la, lo):
                        somme[v][b][0] += w * x; somme[v][b][1] += w
                        m[v][b][0] += w * x; m[v][b][1] += w
    for b in BOITES:
        mois[b].append({v: (round(m[v][b][0] / m[v][b][1], 3) if m[v][b][1] > 0 else None) for v in VARS})
res = {b: {v: round(somme[v][b][0] / somme[v][b][1], 4) for v in VARS} for b in BOITES}
for b in BOITES:
    r = res[b]
    r['n_bas_moyens'] = round(1 - (1 - r['cllcalipso']) * (1 - r['clmcalipso']), 4)
    r['mois'] = mois[b]
print(json.dumps(res, indent=1, ensure_ascii=False))
