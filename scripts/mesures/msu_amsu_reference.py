#!/usr/bin/env python3
# File: CO2/scripts/mesures/msu_amsu_reference.py
# Desc: RÉFÉRENCE SATELLITE DE LA TROPOSPHÈRE ET DE LA BASSE STRATOSPHÈRE — températures de brillance micro-ondes MSU/AMSU,
#       ABSOLUES, par zone du moteur (0–30°, 30–60°, 60–82,5°, hémisphères repliés, moyenne cos φ) :
#         · UAH v6.1, cycle annuel moyen 1991–2020 (tXmonacg_6.1) : MT (MSU 2 / AMSU 5), TP (MSU 3 / AMSU 7), LS (MSU 4 / AMSU 9)
#           et LT, leur combinaison (Spencer, Christy & Braswell 2017 — coefficients RETROUVÉS ici par moindres carrés sur les
#           cartes UAH elles-mêmes, pas pris de mémoire) ;
#         · RSS v4.0, canal TMT, cartes mensuelles absolues moyennées sur 1991–2020 : l'écart à UAH MT est l'incertitude de la
#           référence (deux équipes, mêmes instruments) ;
#         · fonctions de poids RSS (atmosphère standard US, humidité de surface 70 %) : poids par couche rapportés à la PRESSION,
#           poids de la surface sur mer (vent 8 m/s) et sur terre. Ce sont les poids des PRODUITS RSS (combinaison de visées
#           que la notice ne documente pas ; rayonnement réfléchi traité par une approximation propre à RSS), pour une seule
#           atmosphère ; leur usage pour l'ère AMSU n'est pas documenté.
#       Contrôle de la méthode : les mêmes poids appliqués aux profils mesurés de CIRA-86 (zonal_annuel.json) doivent redonner
#       les températures de brillance des satellites.
#       Écrit API_BILAN/data/msu_amsu.js (window.MSU_AMSU). Lecture du netCDF par ncdump, sans bibliothèque.
#       Usage (depuis bilan_radiatif/) : python3 -I CO2/scripts/mesures/msu_amsu_reference.py
# Version 1.0.0
# Date: [December 11, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import json, math, os, re, subprocess, sys, warnings
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.abspath(os.path.join(ICI, '..', '..', '..'))
BRUT = os.path.join(RACINE, '_donnees_brutes')
SORTIE = os.path.join(RACINE, 'API_BILAN', 'data', 'msu_amsu.js')
ZONES = [('trop', 0, 30), ('mid', 30, 60), ('pol', 60, 90)]
LAT = -88.75 + 2.5 * np.arange(72)


def zonal(carte):
    """Moyennes cos φ d'une carte 72 × 144 (NaN = manquant) par zone, et du globe couvert."""
    poids = np.cos(np.radians(LAT))[:, None] * np.ones((1, 144))
    ok = ~np.isnan(carte)
    r = {}
    for nom, a, b in ZONES:
        m = ok & ((np.abs(LAT) >= a) & (np.abs(LAT) < b))[:, None]
        r[nom] = float((carte[m] * poids[m]).sum() / poids[m].sum())
    r['globe'] = float((carte[ok] * poids[ok]).sum() / poids[ok].sum())
    return r


def uah(canal):
    """Cycle annuel moyen UAH (12 cartes, 0,01 K, −9999 manquant) → carte annuelle [K] et période de base."""
    lignes = open(os.path.join(BRUT, 'uah_msu_v6_1', 't%smonacg_6.1' % canal), encoding='ascii').read().split('\n')
    mois, base = [], None
    for k in range(12):
        tete = lignes[k * 649].split()
        if int(tete[0]) != k + 1:
            raise ValueError('UAH %s : en-tête du mois %d inattendu : %r' % (canal, k + 1, tete))
        base = (tete[1], tete[2])
        corps = ''.join(l.ljust(80) for l in lignes[k * 649 + 1:(k + 1) * 649])
        v = np.array([int(corps[i:i + 5]) for i in range(0, 10368 * 5, 5)], dtype=float).reshape(72, 144)
        v[v == -9999] = np.nan
        mois.append(v * 0.01)
    return np.mean(mois, axis=0), base


def rss_tmt():
    """RSS v4.0 TMT : moyenne 1991–2020 des cartes mensuelles absolues [K] (ncdump)."""
    f = os.path.join(BRUT, 'rss_msu_tb_v4', 'RSS_Tb_Maps_ch_TMT_V4_0.nc')
    txt = subprocess.run(['ncdump', '-v', 'months,latitude,brightness_temperature', f], capture_output=True, text=True, check=True).stdout
    donnees = txt[txt.index('data:'):]

    def tableau(nom):
        i = donnees.index(' ' + nom + ' =') + len(nom) + 3
        return np.array([float('nan') if x.strip() == '_' else float(x) for x in donnees[i:donnees.index(';', i)].split(',')])
    m = tableau('months')                                         # mois depuis janvier 1978
    lat = tableau('latitude')
    if not np.allclose(lat, LAT):
        raise ValueError('RSS : latitudes inattendues')
    tb = tableau('brightness_temperature').reshape(len(m), 72, 144)
    garde = (m >= (1991 - 1978) * 12) & (m < (2021 - 1978) * 12)
    if garde.sum() != 360:
        raise ValueError('RSS : %d mois de 1991 à 2020 au lieu de 360' % garde.sum())
    with warnings.catch_warnings():                              # cases sans aucune mesure (calottes polaires) : NaN, voulu
        warnings.simplefilter('ignore', RuntimeWarning)
        cycle = [np.nanmean(tb[garde & (m % 12 == k)], axis=0) for k in range(12)]
    return np.mean(cycle, axis=0)


def poids_rss(fichier):
    """Fonction de poids RSS → (poids de la surface, pressions des milieux de couche [Pa], poids des couches)."""
    lignes = open(os.path.join(BRUT, 'rss_msu_poids', fichier), encoding='ascii').read().split('\n')
    surface = float([l for l in lignes if l.startswith('Surface Weight')][0].split()[-1])
    niveaux = [[float(x) for x in l.split()] for l in lignes if re.match(r'^\s*\d+\s+-?[\d.]+\s+[\d.]+\s+[\d.]+', l)]
    h = np.array([n[1] for n in niveaux]); p = np.array([n[3] for n in niveaux]); w = np.array([n[5] for n in niveaux])
    couches = 0.5 * (w[1:] + w[:-1]) * (h[1:] - h[:-1]) / 1000.0     # W en km⁻¹, h en m
    return surface, np.sqrt(p[1:] * p[:-1]), couches


def brillance(surface, pm, w, Ts, p_profil, T_profil):
    """T_b = poids de surface × T_s + Σ poids de couche × T(p), T interpolée en ln p ; sous le pied du profil : T du pied,
    au-dessus de son sommet : T du sommet. Poids normalisés à 1 (le fond cosmique, 2,7 K, pèse ce qu'il manque)."""
    lp = np.log(np.array(p_profil, dtype=float)); o = np.argsort(lp)
    T = np.interp(np.log(pm), lp[o], np.array(T_profil, dtype=float)[o])
    total = surface + w.sum()
    return float((surface * Ts + (w * T).sum() + (1 - total) * 2.7))


# ── Satellites ──────────────────────────────────────────────────────────────────────────────────────────────────────────
cartes, base = {}, None
for c in ('lt', 'mt', 'tp', 'ls'):
    cartes[c.upper()], base = uah(c)
UAH = {c: zonal(v) for c, v in cartes.items()}
ok = ~np.isnan(cartes['LT']) & ~np.isnan(cartes['MT']) & ~np.isnan(cartes['TP']) & ~np.isnan(cartes['LS'])
A = np.stack([cartes['MT'][ok], cartes['TP'][ok], cartes['LS'][ok]], axis=1)
coef, residu = np.linalg.lstsq(A, cartes['LT'][ok], rcond=None)[:2]
ecart_lt = float(np.sqrt(np.mean((A @ coef - cartes['LT'][ok]) ** 2)))
RSS = zonal(rss_tmt())

# ── Fonctions de poids ──────────────────────────────────────────────────────────────────────────────────────────────────
FICHIERS = {'MT': ('std_atmosphere_wt_function_chan_tmt_ocean.txt', 'std_atmosphere_wt_function_chan_tmt_land.txt'),
            'TP': ('std_atmosphere_wt_function_chan_tts.txt', 'std_atmosphere_wt_function_chan_tts.txt'),
            'LS': ('std_atmosphere_wt_function_chan_tls.txt', 'std_atmosphere_wt_function_chan_tls.txt')}
POIDS = {}
for c, (mer, terre) in FICHIERS.items():
    sm, pm, wm = poids_rss(mer)
    st, pt, wt = poids_rss(terre)
    if not np.allclose(pm, pt):
        raise ValueError(c + ' : niveaux de pression différents sur mer et sur terre')
    POIDS[c] = {'p': pm, 'mer': (sm, wm), 'terre': (st, wt)}

# ── Contrôle de la méthode sur CIRA-86 (zones au niveau de la mer : tropiques et latitudes moyennes) ─────────────────────
CIRA = json.load(open(os.path.join(BRUT, 'cira86', 'zonal_annuel.json'), encoding='utf-8'))
FRACTION_MER = 0.71
controle = {}
for zone in ('trop', 'mid'):
    niv = sorted((float(k) * 100, v[zone]['T_K']) for k, v in CIRA.items() if v[zone] is not None)
    p_prof = [x[0] for x in niv]; T_prof = [x[1] for x in niv]
    Ts = T_prof[-1]                                              # 1000 hPa
    tb = {}
    for c in POIDS:
        tb[c] = FRACTION_MER * brillance(*((POIDS[c]['mer'][0], POIDS[c]['p'], POIDS[c]['mer'][1])), Ts, p_prof, T_prof) \
            + (1 - FRACTION_MER) * brillance(*((POIDS[c]['terre'][0], POIDS[c]['p'], POIDS[c]['terre'][1])), Ts, p_prof, T_prof)
    tb['LT'] = float(coef[0] * tb['MT'] + coef[1] * tb['TP'] + coef[2] * tb['LS'])
    controle[zone] = tb

# ── Sortie ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
r2 = lambda x: round(float(x), 2)
print('UAH v6.1, base %s–%s ; LT = %.3f MT %+.3f TP %+.3f LS (écart quadratique %.3f K sur les cartes UAH)' % (base[0], base[1], coef[0], coef[1], coef[2], ecart_lt))
print('%-6s %-5s %8s %8s %8s %8s   | RSS TMT  (RSS − UAH MT) | CIRA-86 par les poids : MT, TP, LS, LT (écart à UAH)' % ('', 'zone', 'LT', 'MT', 'TP', 'LS'))
for z in ('trop', 'mid', 'pol', 'globe'):
    l = '%-6s %-5s %8.2f %8.2f %8.2f %8.2f   | %7.2f  (%+.2f)' % ('UAH', z, UAH['LT'][z], UAH['MT'][z], UAH['TP'][z], UAH['LS'][z], RSS[z], RSS[z] - UAH['MT'][z])
    if z in controle:
        l += '          | ' + '  '.join('%s %.2f (%+.2f)' % (c, controle[z][c], controle[z][c] - UAH[c][z]) for c in ('MT', 'TP', 'LS', 'LT'))
    print(l)
for c in POIDS:
    print('poids %s : surface mer %.4f, terre %.4f ; Σ couches mer %.4f, terre %.4f' % (c, POIDS[c]['mer'][0], POIDS[c]['terre'][0], POIDS[c]['mer'][1].sum(), POIDS[c]['terre'][1].sum()))

donnees = {
    'source': 'UAH v6.1 (Spencer, Christy & Braswell 2017, Asia-Pac. J. Atmos. Sci. 53:121), cycle annuel 19%s–20%s ; RSS v4.0 TMT (Mears & Wentz 2016, J. Climate 29:3629), 1991–2020 ; fonctions de poids RSS (atmosphère standard US)' % (base[0][:2], base[1][1:3]),
    'statut': "produit dérivé (pas 📡) : radiances MSU/AMSU inter-étalonnées d'un satellite à l'autre ; absolu (fichiers tXmonacg) sans exactitude publiée, qui dépend d'une constante choisie (Tw0 = 280 K, Spencer et al. 2017 éq. 2) ; étalonnage absolu à quelques dixièmes de K près entre satellites",
    'zones': {'trop': '0–30°', 'mid': '30–60°', 'pol': '60–82,5° (au-delà : hors de la couverture)', 'globe': '82,5° S – 82,5° N'},
    'combinaisonLT': {'MT': round(float(coef[0]), 4), 'TP': round(float(coef[1]), 4), 'LS': round(float(coef[2]), 4), 'ecartK': round(ecart_lt, 3)},
    'fractionMer': FRACTION_MER,
    'uah': {c: {z: r2(v) for z, v in UAH[c].items()} for c in ('LT', 'MT', 'TP', 'LS')},
    'rssTMT': {z: r2(v) for z, v in RSS.items()},
    'controleCira86': {z: {c: r2(v) for c, v in t.items()} for z, t in controle.items()},
    'poids': {c: {'pPa': [round(float(x), 2) for x in POIDS[c]['p']],
                  'mer': {'surface': POIDS[c]['mer'][0], 'couches': [round(float(x), 6) for x in POIDS[c]['mer'][1]]},
                  'terre': {'surface': POIDS[c]['terre'][0], 'couches': [round(float(x), 6) for x in POIDS[c]['terre'][1]]}} for c in POIDS},
}
with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write('// File: API_BILAN/data/msu_amsu.js\n'
            '// Desc: CONTRÔLE 🎯 PAR SATELLITE de la troposphère et de la basse stratosphère : températures de brillance micro-ondes\n'
            '//       MSU/AMSU absolues par zone (UAH v6.1 ; RSS v4.0 pour TMT) et fonctions de poids RSS rapportées à la pression :\n'
            '//       poids des PRODUITS RSS (combinaison de visées non documentée dans la notice), une seule atmosphère (US standard,\n'
            '//       HR 70 %), mer à vent de 8 m/s. La sonde applique la part de mer 0,71 à toutes les zones : au pôle (banquise, neige,\n'
            '//       plateau), MT et LT ne sont pas jugés par cet opérateur.\n'
            '//       T_b = poids de la surface × T_s + Σ poids de couche × T(p) ; LT = combinaison de MT, TP, LS (coefficients retrouvés\n'
            '//       sur les cartes UAH). Jamais une entrée du calcul. ENGENDRÉ par CO2/scripts/mesures/msu_amsu_reference.py — ne pas éditer.\n'
            '// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
            'window.MSU_AMSU = ' + json.dumps(donnees, ensure_ascii=False, indent=1) + ';\n')
print('écrit :', os.path.relpath(SORTIE, RACINE))
