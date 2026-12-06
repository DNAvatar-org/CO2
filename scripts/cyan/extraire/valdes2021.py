# File: CO2/scripts/cyan/extraire/valdes2021.py
# Desc: Valdes, Scotese & Lunt 2021 (Clim. Past 17:1483) — GMST annuelle de HadCM3L, 2 × 109 simulations (pages BRIDGE) → series/valdes2021_foster.csv et series/valdes2021_lisse.csv
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/valdes2021.py
# Chaque simulation a deux pages HTML sauvées : <n>_<code>.html (âge, CO2) et <n>_<code>.means.html (moyennes globales).
# Les fichiers sont préfixés d'un numéro car les codes BRIDGE ne diffèrent parfois que par la casse (texPz / teXPz)
# et le disque est insensible à la casse.

import glob
import html
import os
import re

BRUT = '../../../_donnees_brutes/valdes2021/bridge'


def texte(chemin):
    h = open(chemin, encoding='latin-1').read()
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h)))


def sequence(nom):
    rangs = []
    for moy in sorted(glob.glob(os.path.join(BRUT, nom, '*.means.html'))):
        desc = moy.replace('.means.html', '.html')
        d, m = texte(desc), texte(moy)
        age = float(re.search(r'This is the ([\d.]+) ?Ma simulation', d).group(1))
        ann = re.search(r'Temperature at 2m \(in C\) Global Mean (\S+) (\S+) (\S+)', m)
        code = os.path.basename(moy).split('_', 1)[1].replace('.means.html', '')
        rangs.append((round(age * 1e6) + 75, float(ann.group(3)), code, age))
    assert len(rangs) == 109, (nom, len(rangs))
    rangs.sort(key=lambda r: -r[0])
    return rangs


COMMUN = """# statut: modele
# niveau: absolu
# bande: aucune incertitude publiée (une simulation par étage) : bas = med = haut ; med = « Temperature at 2m, Global Mean, ANN » de la page des moyennes BRIDGE de chaque simulation (moyenne des 100 dernières années du run, « Averaging period » de la page)
# grandeur: GMST de modèle (air à 2 m, moyenne globale annuelle) de HadCM3L (atmosphère-océan-végétation couplés)
# resolution: un étage géologique (109 simulations de 541 Ma à 0 Ma, pas de 2 à 7 Ma)
# traceurs: aucun (modèle) ; forçages : paléogéographies PALEOMAP de Scotese & Wright 2018 (PaleoDEM), constante solaire croissante, CO2 imposé, glaces prescrites d'après Scotese
"""


def ecrire(id_, titre, partage, notes, rangs):
    sortie = 'series/%s.csv' % id_
    with open(sortie, 'w', encoding='utf-8') as f:
        f.write('# id: %s\n# titre: %s\n' % (id_, titre))
        f.write(COMMUN)
        f.write('# partage: %s\n# notes: %s\n' % (partage, notes))
        f.write('t,bas,med,haut\n')
        for t, g, _, _ in rangs:
            f.write('%d,%.3f,%.3f,%.3f\n' % (t, g, g, g))
    print(sortie, len(rangs), 'lignes', rangs[0][:2], rangs[-1][:2])


PARTAGE = ("{autre} : même modèle, mêmes cartes, seul le CO2 diffère (à ne compter qu'une fois avec elle) ; "
           "phanda_judd2024 : même modèle HadCM3L(-BRIDGE), mêmes paléogéographies Scotese, PhanDA assimile ses traceurs dans un ensemble "
           "de simulations de cette même famille (le prior de PhanDA est ce modèle) ; scotese2021 : mêmes cartes PALEOMAP, et le tableur de "
           "Scotese 2021 tire ses températures d'océan profond et polaires de Valdes ; les grilles Zenodo de Scotese (10.5281/zenodo.5718392) "
           "sont ces sorties HadCM3L retouchées vers le δ18O. Aucune température de traceur assimilée (le CO2, lui, est en partie calé sur des données : voir notes).")

foster = sequence('scotese_02')
lisse = sequence('scotese_spinupa')

ecrire('valdes2021_foster',
       'Valdes, Scotese & Lunt 2021, Clim. Past 17:1483–1506 — HadCM3L, 109 étages, CO2 de Foster et al. 2017 (séquence BRIDGE scotese_02), GMST',
       PARTAGE.format(autre='valdes2021_lisse'),
       "CO2 = reconstruction par traceurs de Foster et al. 2017 (Table 2 du papier, colonne « Foster CO2 ») ; avant 420 Ma, extension "
       "proposée par les auteurs, relevée parce que les premiers runs cambriens étaient trop froids face aux données (Henkes et al. 2018) : "
       "le CO2 n'est donc pas indépendant des traceurs de température au Paléozoïque inférieur. Runs de 2 000 à 8 000 ans jusqu'aux critères "
       "de convergence du papier (Gregory : surface à 0,3 °C de l'équilibre). À 0 Ma (préindustriel, 276 ppm, cartes Scotese) le modèle "
       "donne 15,01 °C, soit ~1 °C au-dessus du préindustriel observé (~13,7–14 °C, notre comparaison, pas celle du papier) : décalage "
       "possible de toute la série. Valeurs relevées dans le texte des pages HTML BRIDGE (pas de figure numérisée). Âges = « This is the "
       "X Ma simulation », pris BP 1950.",
       foster)
ecrire('valdes2021_lisse',
       'Valdes, Scotese & Lunt 2021, Clim. Past 17:1483–1506 — HadCM3L, 109 étages, CO2 « lissé » (séquence BRIDGE scotese_spinupa), GMST',
       PARTAGE.format(autre='valdes2021_foster'),
       "CO2 = courbe « lissée » (Table 2, colonne « smooth CO2 ») : valeurs de CO2 CHOISIES pour que des simulations antérieures "
       "(paléogéographies confidentielles) collent au mieux à des données terrestres confidentielles (Harris et al. 2017), puis interpolées "
       "à chaque étage : ce modèle est donc calé sur des traceurs, pas indépendant. Runs de 5 050 ans ; ils servent d'état initial aux runs "
       "Foster. À 0 Ma (280 ppm) : 15,48 °C. Valeurs relevées dans le texte des pages HTML BRIDGE. Âges pris BP 1950.",
       lisse)
