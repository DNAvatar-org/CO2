# File: CO2/scripts/cyan/extraire/zheng2026.py
# Desc: Zheng et al. 2026 (Nat. Commun. 17:5995) — GMST par période depuis l'indice d'altération chimique (CIA) de 18 368
#       roches silicoclastiques, ramené à la GMST par l'état HadCM3L de même T locale. Médiane et quartiles VRAIS recalculés
#       sur les estimations par échantillon de Data S2 (Data S3 publie un « q1/med/q3 » qui est le milieu de l'étendue, pas
#       des quantiles). Usage : python3 -I zheng2026.py <_donnees_brutes/zheng2026>
# Version 1.1.0 — statut contrainte (le palier vote), bande décrite telle qu'elle est calculée, borne haute dite
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import os, re, sys, zipfile, xml.etree.ElementTree as ET
BRUT = sys.argv[1]
SORTIE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../series/zheng2026.csv')
M = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'


def lire(nom):
    """Lignes de la 1re feuille : liste de {colonne: valeur}."""
    z = zipfile.ZipFile(os.path.join(BRUT, nom))
    ss = [''.join(t.text or '' for t in si.iter(M + 't')) for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall(M + 'si')]
    lignes = []
    with z.open('xl/worksheets/sheet1.xml') as f:
        for ev, el in ET.iterparse(f):
            if el.tag == M + 'row':
                r = {}
                for c in el.findall(M + 'c'):
                    v = c.find(M + 'v')
                    if v is not None: r[re.match(r'[A-Z]+', c.get('r')).group(0)] = ss[int(v.text)] if c.get('t') == 's' else v.text
                lignes.append(r)
                el.clear()
    return lignes


def quantile(xs, p):   # numpy.percentile, interpolation linéaire (celle du code des auteurs)
    k = (len(xs) - 1) * p
    i = int(k)
    return xs[i] + (xs[min(i + 1, len(xs) - 1)] - xs[i]) * (k - i)


def iqr_filtre(xs):    # filter_outliers_iqr(k = 1.5) du code des auteurs : ne sert qu'à reproduire leurs moustaches
    q1, q3 = quantile(xs, .25), quantile(xs, .75)
    return [x for x in xs if q1 - 1.5 * (q3 - q1) <= x <= q3 + 1.5 * (q3 - q1)]


# ── Data S3 : bornes des périodes et étendue publiée (moustaches) ──
S3 = lire('Data_S3_GMST_at_all_periods.xlsx')
assert S3[1]['A'] == 'method' and S3[1]['B'] == 'Period_start_Ma' and S3[1]['D'] == 'low bound' and S3[1]['F'] == 'med' and S3[1]['H'] == 'high bound', S3[1]
PUB = {}
for r in S3[2:]:
    PUB.setdefault(r['A'], []).append(tuple(float(r[k]) for k in 'BCDEFGH'))
PERIODES = [(p[0], p[1]) for p in PUB['GMST_average_corr']]
assert len(PERIODES) == 12 and PERIODES[0] == (540.0, 485.4) and PERIODES[-1] == (2.58, 0.0), PERIODES
for p in PUB['GMST_average_corr']:   # le « q1/med/q3 » de S3 = 25/50/75 % de l'ÉTENDUE (custom_range_box_stats), vérifié
    assert abs(p[4] - (p[2] + p[6]) / 2) < 1e-6 and abs(p[3] - (p[2] + (p[6] - p[2]) / 4)) < 1e-6, p

# ── Data S2 : une GMST par échantillon ──
S2 = lire('Data_S2_SGP2_dataset_and_GMST_estimates.xlsx')
col = {v: k for k, v in S2[1].items()}
ech = S2[2:]
assert len(ech) == 18368, len(ech)
VAR = {   # méthode → (GMST, T locale du CIA, T locale HadCM3L retenue)
    'GMST_average_corr': ('GMST_average_corr', 'Temp_average_corr', 'Local_HadCM3_temp_average_corr'),
    'GMST_average': ('GMST_average', 'Temp_average', 'Local_HadCM3_temp_average'),
    'GMST_linear_corr': ('GMST_linear_corr', 'Temp_linear_corr', 'Local_HadCM3_temp_linear_corr'),
    'GMST_linear': ('GMST_linear', 'Temp_linear', 'Local_HadCM3_temp_linear'),
}


def periode(meth, a, b):
    """GMST des échantillons de la période ]b, a] (pd.cut right=False sur l'âge négatif), filtre |T_CIA − T_HadCM3L| < 5 °C
    (compute_period_boxplot_stats_multi : un échantillon que le modèle n'atteint pas est écarté)."""
    g, tp, tl = (col[x] for x in VAR[meth])
    xs = [float(r[g]) for r in ech if g in r and -a <= float(r[col['age']]) < -b and abs(float(r[tp]) - float(r[tl])) < 5]
    return sorted(xs)


STATS = {}
for meth in VAR:
    for (a, b), pub in zip(PERIODES, PUB[meth]):
        xs = periode(meth, a, b)
        f = iqr_filtre(xs)
        assert abs(min(f) - pub[2]) < 0.01 and abs(max(f) - pub[6]) < 0.01, (meth, a, min(f), max(f), pub)   # moustaches de S3 reproduites
        STATS[(meth, a)] = (len(xs), quantile(xs, .25), quantile(xs, .5), quantile(xs, .75), pub)

NEOGENE = periode('GMST_average_corr', 23.03, 2.58)
assert NEOGENE[0] > 10.9 and sum(1 for x in NEOGENE if x < NEOGENE[0] + 0.3) > 200, NEOGENE[:3]   # plancher décrit dans notes
AGE0 = sum(1 for r in ech if float(r[col['age']]) == 0)
pts, journal = [], []
for a, b in PERIODES:
    n, q1, med, q3, pub = STATS[('GMST_average_corr', a)]
    bas, haut = med - (med - q1) / 0.675, med + (q3 - med) / 0.675
    autres = [STATS[(m, a)][2] for m in VAR if m != 'GMST_average_corr']
    assert all(bas <= x <= haut for x in autres), (a, bas, haut, autres)   # les 3 autres médianes sont DANS la bande : rien à élargir
    for t in (a, b): pts.append((t * 1e6 + 75, bas, med, haut))
    journal.append('%g–%g Ma : n=%d méd %.2f [Q1 %.2f, Q3 %.2f] ; méd sans K %.2f, linéaire K %.2f, linéaire %.2f ; S3 milieu d\'étendue %.2f'
                   % (a, b, n, med, q1, q3, *autres, pub[4]))
meta = [
    ('id', 'zheng2026'),
    ('titre', 'Zheng, Lipp, Farnsworth, …, Lunt, Sperling, Valdes & Mills 2026, Nat. Commun. 17:5995 — « Tight regulation of Earth\'s long-term temperature over Phanerozoic time », GMST par période géologique (CIA → T locale → GMST HadCM3L)'),
    ('statut', 'contrainte'),
    ('niveau', 'absolu (GMST du modèle HadCM3L ; l\'article valide la méthode sur le moderne « relative to the pre-industrial GMST of 15 °C »)'),
    ('bande', 'med = MÉDIANE des estimations par échantillon de la variante principale (GMST_average_corr, Fig. 3a), recalculée sur Data S2 avec le filtre des auteurs (|T_CIA − T_HadCM3L| < 5 °C) ; ±1σ ≈ (med − Q1)/0,675 et (Q3 − med)/0,675 de chaque côté, de cette variante seule ; les médianes des 3 autres variantes (sans correction K, régression linéaire avec et sans K) tombent toutes dans cette bande sur les 12 périodes (contrôlé par le script) : aucun élargissement. BORNE CHAUDE : selon les auteurs, les CIA corrigés du K sont « upper-bound estimates », les non corrigés le cas borne basse, et la vraie valeur est probablement entre les deux ; med est donc l\'extrémité chaude de leur fourchette, pas son milieu — médiane sans K plus froide de 5 à 6 °C à l\'Ordovicien (4,63 contre 10,06), au Dévonien (9,47 contre 15,25) et au Permien (10,80 contre 16,22), de 2,6 °C au Silurien et 3,2 °C au Jurassique, de moins de 2 °C ailleurs (Trias : 0,8 °C plus chaude) ; le bas de la bande contient la médiane sans K mais pas la dispersion de cette variante. Le « central 50 % » de Data S3 et de la Fig. 3 N\'EST PAS l\'interquartile : c\'est le milieu de l\'étendue min–max (fonction custom_range_box_stats, box = 50 % de l\'étendue, med = milieu) — non repris. La dispersion est celle des échantillons (géographie + bruit du traceur + variabilité dans la période), pas l\'erreur sur la moyenne de la période'),
    ('grandeur', 'GMST (température de surface moyenne globale du modèle HadCM3L, air de surface)'),
    ('resolution', 'une période géologique (21–79 Ma ; Quaternaire 2,58 Ma), écrite en palier : deux lignes identiques aux bornes'),
    ('traceurs', 'CIA (indice d\'altération chimique, Al2O3/(Al2O3+CaO*+Na2O+K2O) molaire) de 18 368 roches silicoclastiques fines (SGP phase 2 + compilation cénozoïque), corrigé de la K-métasomatose (Fedo/Panahi, croûte moyenne) ; T locale = moyenne de 3 régressions CIA–T modernes (sédiments fluviaux, WorldClim) ; GMST = celle de l\'état HadCM3L (1, 2, 4× CO2 et « Foster », inter/extrapolé de 0,5 à 256×) qui donne cette T au point paléogéographique'),
    ('partage', 'loi locale → globale = HadCM3L (simulations Valdes 2021 : scotese_02/solara/2co2a/4co2a, coauteurs Valdes, Lunt, Farnsworth, Mills) = les MÊMES simulations que le prior de phanda_judd2024 et que valdes2021_foster/valdes2021_lisse ; paléopositions PALEOMAP (Scotese), comme scotese2021 et PhanDA ; aucune donnée δ18O (indépendante des compilations δ18O de PhanDA, Scotese, Grossman & Joachimski)'),
    ('notes', 'Données Zenodo 10.5281/zenodo.19466041 (CC BY 4.0), Data S2 (GMST par échantillon) et S3 (statistiques par période). Âges en Ma de l\'échelle des auteurs + 75 ans. Un palier par période, trait vertical aux bornes ; à une borne commune, la ligne de la période la plus ancienne vient d\'abord. Statut contrainte : la série est un traceur, mais écrite en paliers de 21 à 79 Ma (2,58 Ma au Quaternaire), plus longs que le seuil de résolution de construction.js ; en traceur elle ne voterait jamais, en contrainte elle vote sur chaque palier (comme inglis2020, tierney2020). L\'état le plus froid du modèle est 0,5× CO2 ; le filtre |ΔT| < 5 °C écarte les échantillons hors de portée (Néogène 1 638 → 887), mais au Néogène la distribution restante s\'entasse sur un plancher : 249 des 887 échantillons à moins de 0,3 °C du minimum (10,92), Q1 = 11,13 ; de même au Paléogène (150 / 1 974) et au Quaternaire (112 / 572), à peine ailleurs (≤ 27 par période ; Trias 22, Q1 10,42 pour un minimum de 8,38) : au Cénozoïque le côté froid de la bande est sous-estimé. Les ' + str(AGE0) + ' échantillons d\'âge exactement 0 sont hors du Quaternaire ]0 ; 2,58] Ma (pd.cut right=False chez les auteurs, même découpe ici), comme dans Data S3. Moustaches de S3 reproduites à 0,01 °C près (contrôle du filtre). ' + ' | '.join(journal)),
]
with open(SORTIE, 'w') as f:
    for k, v in meta: f.write('# ' + k + ': ' + v + '\n')
    f.write('t,bas,med,haut\n')
    for p in pts: f.write('%d,%.4f,%.4f,%.4f\n' % (round(p[0]), p[1], p[2], p[3]))
print('\n'.join(journal))
print(len(pts), 'lignes')
