# File: CO2/scripts/histoire/clics_cyan.py
# Desc: Écrit API_BILAN/config/clics_cyan.js, les séquences de clics des époques 🪼 🍄 🦕 🦤 🐊 🏔 🦣 : un clic par date de la règle
#       de la courbe cyan, chacun avec ce qui change en lui (🔺⏳, 🔺⚖️🏭, 🔺⚖️🐄) — règle et mesures : clics_cyan_page.js, joué
#       dans le banc headless (bench_headless/run.py, moteur chargé) avec les mesures injectées :
#         · PhanDA_GMSTandCO2_percentiles.csv — Judd et al. 2024 (Science 385:eadk3705), github.com/EJJudd/PhanDA, 5_Outputs
#           (sha256 22cad7964bac3b679ad83bf8a9c83eb66e995898a01eb9e93142087b2d4f6e1f) : CO2_50 à l'âge moyen de chaque étage ;
#         · antarctica2015co2composite.txt — CO₂, Bereiter et al. 2015 (GRL 42:542), NOAA NCEI ;
#         · edc-ch4-2008.txt — CH₄, EPICA Dome C, Loulergue et al. 2008 (Nature 453:383), NOAA NCEI.
#       Usage (depuis CO2/) : python3 -I scripts/histoire/clics_cyan.py scripts/sources/PhanDA_GMSTandCO2_percentiles.csv
#                             scripts/sources/antarctica2015co2composite.txt scripts/sources/edc-ch4-2008.txt ../API_BILAN/config/clics_cyan.js
# Version 1.0.0
# Date: [November 29, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import sys, os, json, csv, subprocess, tempfile

ICI = os.path.dirname(os.path.abspath(__file__))
CO2_DIR = os.path.abspath(os.path.join(ICI, '..', '..'))
phanda_csv, co2_txt, ch4_txt, sortie = sys.argv[1:5]

phanda = [[float(r['AverageAge']) * 1e6, float(r['CO2_50'])] for r in csv.DictReader(open(phanda_csv, encoding='utf-8'))]
co2 = [list(map(float, l.split()[:2])) for l in open(co2_txt, encoding='utf-8-sig') if l[:1] in '-0123456789' and len(l.split()) == 3]
ch4 = [[float(p[1]), float(p[2])] for p in (l.split() for l in open(ch4_txt, encoding='utf-8')) if len(p) == 5 and p[4] in ('b', 'g')]

# O₂ porté par un clic [kg] : (époque, date d'arrivée en Ma) → (écart, note). Fourchettes publiées dans l'encadré O₂ de 🪼 (configTimeline.js).
DELTA_O2 = {('🪼', 440.83): (2.8294e17, 'O₂ 9 → 14 % (oxygénation ordovicienne, encadré O₂ de 🪼 dans configTimeline.js)')}

js = 'window.__DONNEES__ = ' + json.dumps({'phanda': phanda, 'co2': co2, 'ch4': ch4,
                                          'o2': [[ep, ma, v[0]] for (ep, ma), v in DELTA_O2.items()]}) + ';\n' + open(os.path.join(ICI, 'clics_cyan_page.js'), encoding='utf-8').read()
with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
    f.write(js)
    tmp = f.name
r = subprocess.run([sys.executable, '-I', 'scripts/bench_headless/run.py', tmp, '--timeout', '300', '--var', '__R6__'],
                   capture_output=True, text=True, cwd=CO2_DIR)
os.remove(tmp)
txt = r.stdout
if 'ERREUR' in txt or '\n{' not in '\n' + txt:
    sys.exit(txt[-3000:] + r.stderr[-2000:])
res = json.loads(txt[txt.index('{'):])

fr = lambda x, d: ('%.' + str(d) + 'f') % x
def date(a):
    return (fr(a / 1e6, 3).replace('.', ',') + ' Ma') if a >= 1e6 else ('%d ka' % round(a / 1e3)) if a >= 1e3 else '%d ans' % round(a)


def bloc(ep, seq, retrait):
    lignes = []
    for k, e in enumerate(seq['clics']):
        n = e['note']
        corps = "{ '🕰': '%s', '🔺⏳': %r, '🔺⚖️🏭': %s, '🔺⚖️🐄': %s }" % (e['🕰'], e['🔺⏳'], ('%.4e' % e['🔺⚖️🏭']), ('%.4e' % e['🔺⚖️🐄']))
        com = '→ %s : CO₂ %s ppm (%s), CH₄ %s ppb' % (date(n['age']), fr(n['co2'], 1).replace('.', ','), n['src'], round(n['ch4']))
        o2 = DELTA_O2.get((ep, round(n['age'] / 1e6, 3)))
        if o2 is not None:
            corps = corps[:-2] + ", '🔺⚖️🫁': %.4e }" % o2[0]
            com += ', ' + o2[1]
        lignes.append(retrait + corps + (',' if k < len(seq['clics']) - 1 else ' ') + '   // ' + com)
        print('%s %s' % (e['🕰'], com), file=sys.stderr)
    return '\n'.join(lignes)

out = []
for ep, v in res.items():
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
// Desc: SÉQUENCES DE CLICS des époques à clics de la courbe cyan (🪼 🍄 🦕 🦤 🐊 🏔 🦣 — chemins 🐾 et 🦘), lues par
//       config/configTimeline.js (🕰.order) : un clic par date de la règle — les ▶ des époques (points violets), les extrema de la
//       cyan dont elle s'éloigne ensuite d'au moins 2 °C, le milieu de chaque petit contre-mouvement de 1 à 2 °C entre deux extrema ;
//       le dernier clic arrive à ◀. Chaque clic porte CE QUI CHANGE EN LUI : 🔺⏳ [Ma], 🔺⚖️🏭 et 🔺⚖️🐄 [kg] (et 🔺⚖️🫁 [kg] sur 🪼), l'écart des masses de
//       CO₂ et de CH₄ mesurées entre son départ et son arrivée (le premier part de la racine de l'époque) ; CLICS.jouer les cumule,
//       getMasses les ajoute à la racine. CO₂ : carottes antarctiques (Bereiter et al. 2015, ± 1 ka) jusqu'à 805,7 ka, PhanDA
//       (Judd et al. 2024, CO2_50 en ln entre étages) au-delà ; CH₄ : carottes (Loulergue et al. 2008) sur 🦣, règle de Beerling et
//       al. 2011 de 🍄 à 🏔 (encadré « CH₄ DES ÉPOQUES »), inchangé ailleurs. ⚠️ Des MESURES imposées : le moteur n'a pas de cycle
//       long du carbone (dégazage, altération) — à ce CO₂ mesuré, quelle température.
//       Engendré par CO2/scripts/histoire/clics_cyan.py — ne pas éditer.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
window.CLICS_CYAN = {
"""
open(sortie, 'w', encoding='utf-8').write(entete + ',\n'.join(out) + '\n};\n')
print('écrit : ' + sortie, file=sys.stderr)
