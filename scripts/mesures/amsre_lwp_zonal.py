# File: CO2/scripts/mesures/amsre_lwp_zonal.py
# Desc: Eau liquide des nuages sur l'océan, mesurée en micro-ondes (AMSR-E sur Aqua, RSS version 7, cartes mensuelles 0,25°,
#       _donnees_brutes/amsre_rss_v7_2010/), moyenne TOUT CIEL de 2010 (les pixels clairs comptent zéro) par zone du moteur et
#       par hémisphère, pondérée par cos(latitude) sur les seuls pixels d'océan libre de glace. Format des cartes : routine
#       officielle amsre_averaged_v7.py (6 × 720 × 1440 octets, eau = octet × 0,01 − 0,05 mm, octets > 250 = terre, glace, vide).
#       Usage : python3 -I CO2/scripts/mesures/amsre_lwp_zonal.py _donnees_brutes/amsre_rss_v7_2010
# Version 1.0.0
# Date: [December 12, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import gzip, os, sys
import numpy as np

dossier = sys.argv[1]
ZONES = {'S_pol': (-90, -60), 'S_mid': (-60, -30), 'S_trop': (-30, 0), 'N_trop': (0, 30), 'N_mid': (30, 60), 'N_pol': (60, 90),
         'trop': (-30, 30), 'mid_N': (30, 60), 'mid_S': (-60, -30), 'global': (-90, 90)}
lat = -89.875 + 0.25 * np.arange(720)
poids = np.cos(np.radians(lat))[:, None] * np.ones((1, 1440))
somme = {z: [0.0, 0.0, 0.0] for z in ZONES}          # Σ w·eau, Σ w (océan valide), Σ w·pluie
for m in range(1, 13):
    b = np.frombuffer(gzip.open(os.path.join(dossier, 'f32_2010%02dv7.gz' % m)).read(), dtype=np.uint8).reshape(6, 720, 1440)
    eau, pluie = b[4].astype(float), b[5].astype(float)
    ok = (b[4] <= 250) & (b[5] <= 250)
    eau = eau * 0.01 - 0.05
    pluie = pluie * 0.1
    for z, (l0, l1) in ZONES.items():
        sel = ok & ((lat >= l0) & (lat < l1))[:, None]
        w = poids * sel
        somme[z][0] += (w * np.where(sel, eau, 0)).sum()
        somme[z][1] += w.sum()
        somme[z][2] += (w * np.where(sel, pluie, 0)).sum()
print('zone      eau nuageuse tout ciel (g/m²)   pluie (mm/h)')
for z, (s, w, p) in somme.items():
    print('%-8s  %7.1f                         %6.3f' % (z, 1000 * s / w, p / w))
