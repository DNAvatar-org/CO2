# File: _sondes/r197a_clics/generateur/clics_cyan.py (copie de travail de CO2/scripts/histoire/clics_cyan.py)
# Desc: Écrit API_BILAN/config/clics_cyan.js, les séquences de clics des époques 🪼 🍄 🦕 🦤 🐊 🏔 🦣 (un clic par date de la règle
#       de la courbe cyan) et 🛖 🚂 (dates fixes, gaz mesurés), chacun avec ce qui change en lui (🔺⏳, 🔺⚖️🏭, 🔺⚖️🐄, 🔺🍰🧪🍳, 🔺⚖️✈) — règle et mesures : clics_cyan_page.js, joué
#       dans le banc headless (bench_headless/run.py, moteur chargé) avec la courbe et les mesures injectées :
#         · la nouvelle cyan (CO2/scripts/cyan), centre à composition figée : clics_cyan_courbe.js (node), qui rend aussi
#           l'empreinte de la cyan lue, écrite dans l'en-tête du fichier engendré ;
#         · PhanDA_GMSTandCO2_percentiles.csv — Judd et al. 2024 (Science 385:eadk3705), github.com/EJJudd/PhanDA, 5_Outputs
#           (sha256 22cad7964bac3b679ad83bf8a9c83eb66e995898a01eb9e93142087b2d4f6e1f) : CO2_50 à l'âge moyen de chaque étage ;
#         · antarctica2015co2composite.txt — CO₂, Bereiter et al. 2015 (GRL 42:542), NOAA NCEI ;
#         · edc-ch4-2008.txt — CH₄, EPICA Dome C, Loulergue et al. 2008 (Nature 453:383), NOAA NCEI ;
#         · edc-n2o-2010-800k.txt — N₂O, EPICA Dome C, Schilt et al. 2010 (QSR 29:182) et les mesures compilées (Spahni 2005, Flückiger
#           2002, Stauffer 2002), NOAA NCEI (_donnees_brutes/epica_n2o_schilt2010) : âge (an BP 1950, EDC3), N₂O ppb ; les mesures marquées
#           artefacts (colonne 4 NaN) écartées — toute la glace glaciaire de 13,8 à 28,9 ka BP l'est ;
#         · talos-n2o-140k.txt — N₂O, Talos Dome, Schilt et al. 2010b (EPSL 300:33), NOAA NCEI (même dossier) : âge (an BP 1950,
#           TALDICE-1), N₂O ppb, 0 à 140 ka — le DMG mesuré ; ses mesures s'ajoutent à celles d'EPICA (moyenne à ± 1 ka des deux) ;
#         · law2006.txt — Law Dome, splines annuelles de CO₂, CH₄ (échelle NOAA04) et N₂O, MacFarling Meure et al. 2006 (GRL 33:L14810),
#           NOAA NCEI (_donnees_brutes/law_dome_2006), an 1 à 2004 ;
#         · SO2_CEDS_emissions_by_country_v2024_07_08.csv — émissions de SO₂ par pays (et soutes), kt/an, 1750 à 2022, CEDS
#           v_2024_07_08 (Hoesly et al. 2024, Zenodo 10.5281/zenodo.12803197 ; _donnees_brutes/ceds_v2024_07_08) : le total
#           mondial de chaque année, d'où le sulfate des clics de 🚂 arrivant en 1875, 1950 et 1975 (clics_cyan_page.js).
#       Écrit aussi window.CLICS_CYAN_RACINES, le CO₂ [kg] des racines des époques à CO₂ PhanDA (lu par configTimeline.js) : PhanDA
#       est une pression partielle (µatm écrits « ppm » à 1 atm), sa masse est celle qui donne p_CO₂ = x × P_1atm (clics_cyan_page.js) ;
#       window.CLICS_CYAN_RACINES_CH4, le CH₄ [kg] des racines tenues à la fraction de CH₄ de 🚂 (🪼) ou mesurées (🛖 🚂), et
#       window.CLICS_CYAN_RACINES_N2O, le N₂O [mol/mol] des racines mesurées.
#       Usage (depuis CO2/) : python3 -I scripts/histoire/clics_cyan.py scripts/sources/PhanDA_GMSTandCO2_percentiles.csv
#                             scripts/sources/antarctica2015co2composite.txt scripts/sources/edc-ch4-2008.txt
#                             ../_donnees_brutes/epica_n2o_schilt2010/edc-n2o-2010-800k.txt ../_donnees_brutes/epica_n2o_schilt2010/talos-n2o-140k.txt
#                             ../_donnees_brutes/law_dome_2006/law2006.txt ../_donnees_brutes/ceds_v2024_07_08/SO2_CEDS_emissions_by_country_v2024_07_08.csv
#                             ../API_BILAN/config/clics_cyan.js [arguments de run.py : --hote m4 --api bilan_radiatif/<copie>/]
# Version 1.6.0 — 🚂 : clics de 1950 et 1975, sulfate de la date (CEDS) sur 1875, 1950 et 1975
# Date: [December 15, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import sys, os, json, csv, subprocess, tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
CO2_DIR = os.path.abspath(os.path.join(ICI, '..', '..', '..', 'CO2'))   # copie de travail : le dépôt CO2 est lu, jamais écrit
HISTOIRE = os.path.join(CO2_DIR, 'scripts', 'histoire')
phanda_csv, co2_txt, ch4_txt, n2o_txt, talos_txt, law_txt, ceds_csv, sortie = sys.argv[1:9]
ARGS_RUN = sys.argv[9:]

LIGNES = list(csv.DictReader(open(phanda_csv, encoding='utf-8')))
# CO₂ de PhanDA comme sa température dans la cyan : les étages à leur âge moyen, la tranche PETM en palier sur sa fenêtre.
phanda = [[float(r['AverageAge']) * 1e6, float(r['CO2_50'])] for r in LIGNES if r['Stage'] != 'PETM']
(petm,) = [r for r in LIGNES if r['Stage'] == 'PETM']
# CO₂ du PETM : Tierney et al. 2022 (PNAS 119:e2205326119, Results ; _donnees_brutes/tierney2022_petm) — 2 020 ppm (1 550–2 630,
# IC 95 %), bore apparié pré-PETM / PETM (ODP 1209, DSDP 401) : une mesure de l'événement, là où la tranche PETM de PhanDA
# (CO2_50 1 271, 1 074–1 530) est une assimilation (crédence ≤ 40 %). Même grandeur (pCO₂, µatm), même fenêtre (PhanDA).
CO2_PETM_TIERNEY2022 = 2020.0
phanda_petm = [float(petm['LowerAge']) * 1e6, float(petm['UpperAge']) * 1e6, CO2_PETM_TIERNEY2022]
# Nom de la source d'un CO₂ « pression partielle » : la fenêtre PETM est celle de PhanDA, sa valeur celle de Tierney 2022.
source = lambda src, co2: 'Tierney 2022' if src == 'PhanDA' and co2 == CO2_PETM_TIERNEY2022 else src
co2 = [list(map(float, l.split()[:2])) for l in open(co2_txt, encoding='utf-8-sig') if l[:1] in '-0123456789' and len(l.split()) == 3]
ch4 = [[float(p[1]), float(p[2])] for p in (l.split() for l in open(ch4_txt, encoding='utf-8')) if len(p) == 5 and p[4] in ('b', 'g')]
def nombres(p):
    try:
        return [float(x) for x in p]
    except ValueError:
        return None
n2o = [[v[2], v[3]] for v in (nombres(l.split()) for l in open(n2o_txt, encoding='utf-8')) if v is not None and len(v) == 6 and v[3] == v[3]]
n2o += [[v[1], v[2]] for v in (nombres(l.split()) for l in open(talos_txt, encoding='latin-1')) if v is not None and len(v) == 4 and v[2] == v[2]]
# Law Dome : le premier tableau (splines annuelles, 10 colonnes) — an, CO₂ (col. 6), CH₄ NOAA04 (col. 4), N₂O (col. 9).
law = []
for l in open(law_txt, encoding='latin-1'):   # fichier NOAA en Latin-1 (signe degré)
    v = nombres(l.split())
    if v is None or len(v) != 10 or v[0] != v[4] or v[0] != v[7]:
        if law:
            break
        continue
    law.append([v[0], v[5], v[3], v[8]])

# Montées d'O₂ [kg] : époque → (début en Ma, fin en Ma, écart, note). Deux lectures de la synthèse (encadré O₂ de 🪼,
# configTimeline.js) ; entre elles la montée est linéaire en temps : chaque clic porte la part de sa durée (🔺⚖️🫁).
# Masse = fraction de l'air sec du moteur à la date de fin.
MONTEES_O2 = {'🪼': (481.965, 440.83, 3.6310e17, 'de la montée de l\'O₂ 6,70 → 13,34 % (Mills et al. 2023, fig. 6, lue à 481,965 et 440,83 Ma, linéaire en temps entre les deux)')}

# CEDS : total mondial de SO₂ [kt/an] de chaque année (somme des lignes : pays et « global », les soutes).
CEDS = list(csv.DictReader(open(ceds_csv, encoding='utf-8')))
assert {r['em'] for r in CEDS} == {'SO2'} and {r['units'] for r in CEDS} == {'ktSO2'}, 'CEDS : SO₂ en kt attendu'
so2 = [[int(k[1:]), sum(float(r[k]) for r in CEDS)] for k in CEDS[0] if k[:1] == 'X']

COURBE = json.loads(subprocess.run(['node', os.path.join(HISTOIRE, 'clics_cyan_courbe.js')], capture_output=True, text=True, check=True).stdout)
cyan = COURBE['serie']
print('N₂O : %d mesures ; Law Dome : an %d à %d' % (len(n2o), law[0][0], law[-1][0]), file=sys.stderr)
js = 'window.__DONNEES__ = ' + json.dumps({'cyan': cyan, 'phanda': phanda, 'phandaPetm': phanda_petm, 'co2': co2, 'ch4': ch4, 'n2o': n2o, 'law': law, 'so2': so2,
                                          'o2': [[ep, v[0], v[1], v[2]] for ep, v in MONTEES_O2.items()]}) + ';\n' + open(os.path.join(ICI, 'clics_cyan_page.js'), encoding='utf-8').read()
with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
    f.write(js)
    tmp = f.name
r = subprocess.run([sys.executable, '-I', 'scripts/bench_headless/run.py', tmp, '--timeout', '300', '--var', '__R6__'] + ARGS_RUN,
                   capture_output=True, text=True, cwd=CO2_DIR)
os.remove(tmp)
txt = r.stdout
if 'ERREUR' in txt or '\n{' not in '\n' + txt:
    sys.exit(txt[-3000:] + r.stderr[-2000:])
res = json.loads(txt[txt.index('{'):])

fr = lambda x, d: ('%.' + str(d) + 'f') % x
def date(a):
    return (fr(a / 1e6, 3).replace('.', ',') + ' Ma') if a >= 2.6e6 else (fr(a / 1e3, 1).replace('.', ',') + ' ka') if a >= 1e3 else '%d ans' % round(a)


def bloc(ep, seq, retrait):
    lignes = []
    for k, e in enumerate(seq['clics']):
        n = e['note']
        corps = "{ '🕰': '%s', '🔺⏳': %r, '🔺⚖️🏭': %s, '🔺⚖️🐄': %s }" % (e['🕰'], e['🔺⏳'], ('%.4e' % e['🔺⚖️🏭']), ('%.4e' % e['🔺⚖️🐄']))
        if '🔺🍰🧪🍳' in e:
            corps = corps[:-2] + ", '🔺🍰🧪🍳': %.4e }" % e['🔺🍰🧪🍳']
        com = '→ %s : CO₂ %s ppm (%s), CH₄ %s ppb, N₂O %s ppb' % (date(n['age']), fr(n['co2'], 1).replace('.', ','), source(n['src'], n['co2']), round(n['ch4']), fr(n['n2o'], 1).replace('.', ','))
        if n['src'] == 'PhanDA':
            com += ' ; p_CO₂ %s Pa, %s ppm d\'air sec à %s Pa' % (fr(n['air']['p'], 2).replace('.', ','), fr(n['air']['x'], 1).replace('.', ','), fr(n['air']['P'], 0))
        if '🔺⚖️✈' in e:
            corps = corps[:-2] + ", '🔺⚖️✈': %.4e }" % e['🔺⚖️✈']
            com += ', SO₄ %s kg (CEDS : SO₂ %s Tg/an)' % (('%.3e' % n['so4']['kg']).replace('.', ','), fr(n['so4']['so2'] / 1e3, 1).replace('.', ','))
        if '🔺⚖️🫁' in e:
            corps = corps[:-2] + ", '🔺⚖️🫁': %.4e }" % e['🔺⚖️🫁']
            com += ', %s %% %s' % (fr(100 * e['🔺⚖️🫁'] / MONTEES_O2[ep][2], 1).replace('.', ','), MONTEES_O2[ep][3])
        lignes.append(retrait + corps + (',' if k < len(seq['clics']) - 1 else ' ') + '   // ' + com)
        print('%s %s' % (e['🕰'], com), file=sys.stderr)
    return '\n'.join(lignes)

P_1ATM = res.pop('P_1ATM')
REGLE = res.pop('REGLE')
ka = lambda a: fr(a / 1e3, 1).replace('.', ',')
racines, racinesCH4, racinesN2O = [], [], []
for ep, v in res.items():
    rc = v['racine'] if 'racine' in v else next(iter(v.values()))['racine']
    if rc['src'] == 'PhanDA':
        racines.append("    '%s': %.4e,   // p_CO₂ %s Pa = %s ppm de %s × P_1atm ; air sec %s Pa → %s ppm d'air sec" % (
            ep, rc['kg'], fr(rc['air']['p'], 3).replace('.', ','), fr(rc['regle'], 1).replace('.', ','), source(rc['src'], rc['regle']),
            fr(rc['air']['P'], 0), fr(rc['air']['x'], 1).replace('.', ',')))
    else:
        racines.append("    '%s': %.4e,   // CO₂ %s ppm d'air sec mesuré à ▶ (%s)" % (ep, rc['kg'], fr(rc['regle'], 1).replace('.', ','), rc['src']))
    if rc['n2o'] is not None:
        racinesN2O.append("    '%s': %.4e,   // N₂O %s ppb d'air sec mesuré à ▶ (%s)" % (ep, rc['n2o'], fr(rc['n2o'] * 1e9, 1).replace('.', ','), rc['src']))
    print('racine %s : %s %.1f ppm → p_CO₂ %.3f Pa, P_sec %.0f Pa, x %.1f ppm, %.4e kg' % (ep, rc['src'], rc['regle'], rc['air']['p'], rc['air']['P'], rc['air']['x'], rc['kg']), file=sys.stderr)
    if rc['kgCH4'] is not None:   # racines tenues à la fraction de 🚂 (les autres : null)
        quoi = "celui de 🚂" if rc['src'] == 'PhanDA' else "mesuré à ▶ (%s)" % rc['src']
        racinesCH4.append("    '%s': %.4e,   // CH₄ %s ppb d'air sec, %s, à %s Pa" % (ep, rc['kgCH4'], fr(rc['ch4'], 1).replace('.', ','), quoi, fr(rc['air']['P'], 0)))
        print('racine %s : CH₄ %.3f ppb (%s), %.4e kg' % (ep, rc['ch4'], quoi, rc['kgCH4']), file=sys.stderr)
out = []
for ep, v in res.items():
    if ep == '💀':
        continue
    if 'clics' in v:
        rc = v['racine']
        out.append("    '%s': [   // racine : CO₂ %s ppm (règle à ▶ : %s), CH₄ %d ppb ; %d clics\n%s\n    ]" % (
            ep, fr(rc['co2'], 1).replace('.', ','), fr(rc['regle'], 1).replace('.', ','), round(rc['ch4']), len(v['clics']), bloc(ep, v, '        ')))
    else:
        chemins = []
        for ch, s in v.items():
            chemins.append("        '%s': [   // %d clics\n%s\n        ]" % (ch, len(s['clics']), bloc(ep, s, '            ')))
        rc = next(iter(v.values()))['racine']
        out.append("    '%s': {   // racine : CO₂ %s ppm (règle à ▶ : %s), CH₄ %d ppb\n%s\n    }" % (
            ep, fr(rc['co2'], 1).replace('.', ','), fr(rc['regle'], 1).replace('.', ','), round(rc['ch4']), ',\n'.join(chemins)))

entete = """// File: API_BILAN/config/clics_cyan.js
// Desc: SÉQUENCES DE CLICS des époques à clics de la courbe cyan (🪼 🍄 🦕 🦤 🐊 🏔 🦣 — chemins 🐾 et 🦘) et de 🛖 🚂, lues par
//       config/configTimeline.js (🕰.order) : un clic par date de la règle — les ▶ des époques (points violets), les extrema de la
//       cyan dont elle s'éloigne ensuite d'au moins %(seuil)s °C, le milieu de chaque petit contre-mouvement de %(nMin)s à %(seuil)s °C entre
//       deux extrema (dans un segment sans sens, ses pivots) ; le dernier clic arrive à ◀. Le premier extremum d'une époque est
//       abandonné s'il est au niveau de ▶ (la courbe ne s'en est pas écartée de %(nMin)s °C) ; le chemin 🦘 n'est pas une date de la
//       règle (dernier maximum glaciaire) ; 🛖 et 🚂 ont des dates fixes (clics de 3,9 ka ; 1875, 1950, 1975). Cyan = le centre de la courbe de référence (CO2/scripts/cyan), à composition figée
//       (l'entrée ou la sortie d'une source ne fait pas un extremum), lissée sur %(lissage)s Ma avant 🦣 — empreinte de cette courbe :
//       %(empreinte)s. Règle complète : CO2/scripts/histoire/clics_cyan_page.js. Chaque clic porte CE QUI CHANGE EN LUI : 🔺⏳ [Ma],
//       🔺⚖️🏭 et 🔺⚖️🐄 [kg] (et 🔺⚖️🫁 [kg] sur 🪼, 🔺🍰🧪🍳 [mol/mol] de N₂O sur 🦣 🛖 🚂, 🔺⚖️✈ [kg de SO₄] sur 🚂), l'écart des masses de CO₂ et de CH₄ entre
//       son départ et son arrivée (le premier part de la racine de l'époque) ; CLICS.jouer les cumule, getMasses les ajoute à la racine. CO₂ : carottes antarctiques
//       (Bereiter et al. 2015, ± 1 ka) jusqu'à %(co2)s ka ; au-delà PhanDA (Judd et al. 2024, CO2_50 en ln entre étages, fenêtre
//       PETM de 55,7 à 56 Ma en palier au CO₂ mesuré de l'événement, Tierney et al. 2022, 2 020 ppm), une moyenne d'étage et non
//       une mesure à la date. CH₄ : carottes (Loulergue et al. 2008)
//       sur 🦣 jusqu'à %(co2)s ka (au-delà de sa plus vieille mesure, %(ch4)s ka, la moyenne des mesures à ± 1 ka de celle-ci), règle
//       de Beerling et al. 2011 de 🍄 à 🏔, la fraction de 🚂 sur 🪼 (encadré « CH₄ DES ÉPOQUES »), inchangé ailleurs. N₂O : carottes
//       (EPICA Dome C et Talos Dome, Schilt et al. 2010a, b) sur 🦣 comme le CH₄, celui de la racine ailleurs. 🛖 et 🚂 : gaz mesurés à la date, racine
//       comprise — splines annuelles de Law Dome (MacFarling Meure et al. 2006) de l'an 1 à 2004, carottes à ± 1 ka avant. Sulfate
//       des clics de 🚂 arrivant en 1875, 1950 et 1975 : charge de la racine + excès industriel de 2000 × rapport des émissions mondiales
//       de SO₂ au-dessus de 1860 (CEDS v_2024_07_08, Hoesly et al. 2024 ; la règle de SULFATE_2025_KG, configTimeline.js). ⚠️ Des
//       MESURES imposées : le moteur n'a pas de cycle long du carbone (dégazage, altération) — à ce CO₂ mesuré, quelle température.
//       CO₂ de PhanDA : une PRESSION PARTIELLE (pCO₂ des proxys, µatm écrits « ppm » à 1 atm), tenue à p_CO₂ = x × P_1atm (P_1atm :
//       l'air sec de 📱) à la pression de l'époque ; window.CLICS_CYAN_RACINES : le CO₂ des racines, de même.
//       Engendré par CO2/scripts/histoire/clics_cyan.py — ne pas éditer.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
window.CLICS_CYAN = {
""" % {'seuil': fr(REGLE['seuil'], 0), 'nMin': fr(REGLE['nMin'], 0), 'lissage': fr(REGLE['lissage'] / 1e6, 1).replace('.', ','),
       'empreinte': COURBE['empreinte'], 'co2': ka(REGLE['co2Vieille']), 'ch4': ka(REGLE['ch4Vieille'])}
pied = "\n// CO₂ [kg] des racines des époques à CO₂ PhanDA ou mesuré (configTimeline.js) — P_1atm = %s Pa (air sec de 📱).\nwindow.CLICS_CYAN_RACINES = {\n%s\n};\n" % (
    fr(P_1ATM, 1), '\n'.join(racines))
pied += "\n// CH₄ [kg] des racines tenues à la fraction de CH₄ de 🚂 (configTimeline.js, encadré « CH₄ DES ÉPOQUES ») ou mesurées à ▶.\nwindow.CLICS_CYAN_RACINES_CH4 = {\n%s\n};\n" % '\n'.join(racinesCH4)
pied += "\n// N₂O [mol/mol d'air sec] des racines mesurées à ▶ (configTimeline.js).\nwindow.CLICS_CYAN_RACINES_N2O = {\n%s\n};\n" % '\n'.join(racinesN2O)
open(sortie, 'w', encoding='utf-8').write(entete + ',\n'.join(out) + '\n};\n' + pied)
print('écrit : ' + sortie, file=sys.stderr)
