# File: CO2/scripts/mesures/isccp_tau_bas_zones.py
# Desc: τ des NUAGES BAS (types 0–5 : liquides et glace sous 680 hPa) d'ISCCP-H HGM 2010 (Young et al. 2018, ESSD 10:583), par zone
#       du moteur (0–30°, 30–60°, 60–90°, hémisphères repliés) et par surface : cellules 100 % mer (eqland = 0) / 100 % terre
#       (eqland = 100) ; la zone polaire mer aussi sans glace (snoice = 0). τ moyen RADIATIF : réflectance deux-flux conservative
#       (g 0,85, comme le simulateur du moteur) pondérée par quantité × cos φ, moyennée puis inversée ; contrôle : 60° S–60° N.
#       STATUT : produit DÉRIVÉ d'un capteur PASSIF (radiance visible inversée en τ par un nuage plan-parallèle homogène) ; biaisé
#       bas pour les cumulus fractionnés (effet de remplissage du pixel, r27) ; au-dessus de la neige et de la glace, le contraste
#       visible est faible et le τ ISCCP est peu sûr (zone polaire, terre et banquise).
#       Usage : python3 -I CO2/scripts/mesures/isccp_tau_bas_zones.py _donnees_brutes/isccp_h_hgm_2010
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import sys, glob, os, re, subprocess, math, json
import numpy as np


def attr(h, v, a):
    return float(re.search(r'\b' + v + ':' + a + r' = (-?[0-9.eE+-]+)[sfb]? ;', h).group(1))


def lire(f, v, h=None):
    t = subprocess.run(['ncdump', '-v', v, f], capture_output=True, text=True, check=True).stdout
    c = t.split(v + ' =', 2)[-1].split(';')[0]
    b = np.array([np.nan if x.strip() == '_' else float(x) for x in c.replace('\n', ' ').split(',')])
    return b * attr(h, v, 'scale_factor') + attr(h, v, 'add_offset') if h is not None else b


G = 0.85
B = math.sqrt(3) * (1 - G)
R = lambda t: B * t / (2 + B * t)
inv = lambda r: 2 * r / (1 - r) / B
fs = sorted(glob.glob(os.path.join(sys.argv[1], '*.GLOBAL.2010.*.nc')))
assert len(fs) == 12, fs
lat = lire(fs[0], 'lat')
W = np.repeat(np.cos(np.radians(lat))[:, None], 360, axis=1)
alat = np.repeat(np.abs(lat)[:, None], 360, axis=1)
ZONES = {'trop': alat < 30, 'mid': (alat >= 30) & (alat < 60), 'pol': alat >= 60, '60S60N': alat < 60}
acc = {}
for f in fs:
    h = subprocess.run(['ncdump', '-h', f], capture_output=True, text=True, check=True).stdout
    A = lire(f, 'cldamt_types', h).reshape(18, 180, 360) * 0.01
    T = lire(f, 'tau_types', h).reshape(18, 180, 360)
    L = lire(f, 'eqland').reshape(180, 360)
    S = lire(f, 'snoice').reshape(180, 360)          # brut ×0,1 % ; 0 = sans neige ni glace
    mes = ~np.all(np.isnan(A), axis=0)
    SURF = {'mer': L == 0, 'terre': L == 100, 'mer_sans_glace': (L == 0) & (S == 0)}
    for z, mz in ZONES.items():
        for s, ms in SURF.items():
            m = mz & ms & mes
            a_ = acc.setdefault((z, s), [0.0, 0.0, 0.0])
            a_[0] += W[m].sum()
            for k in range(6):
                a, t = np.nan_to_num(A[k]), T[k]
                ok = m & (a > 0) & ~np.isnan(t)
                w = (W * a)[ok]
                a_[1] += w.sum()
                a_[2] += (w * R(t[ok])).sum()
out = {}
for (z, s), (aire, qa, qr) in acc.items():
    out.setdefault(z, {})[s] = {'quantite_bas': round(qa / aire, 4) if aire else None, 'tau_rad': round(inv(qr / qa), 2) if qa else None}
print(json.dumps(out, indent=1, ensure_ascii=False))
