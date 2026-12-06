# File: extraire/tartese2017.py
# Desc: Camp chaud corrigé : T de formation des cherts avec δ18O de l'eau de mer mesuré dans la matière organique (texte de l'article)
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Valeurs lues dans le TEXTE publié (pas de fichier de données) ; chaque valeur est adossée à un fragment
# qui doit se trouver mot pour mot dans le fichier brut, sinon le script s'arrête (crash-first).
import html, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.normpath(os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes'))
SORTIE = os.path.join(ICI, '..', 'series', 'tartese2017.csv')

# (fichier brut relatif à _donnees_brutes/, fragment exact qui porte la valeur)
PREUVES = [
    ('tartese2017/GPL1706_article.html', 'ocean bottom-water temperatures were ~50-60 °C higher than today'),
    ('tartese2017/GPL1706_article.html', 'record formation T decreasing from 50-60 °C during the Archean to 0-15 °C for the recent Phanerozoic'),
    ('tartese2017/GPL1706_article.html', 'Elevated T around 35-50 °C at 2.2-2.5 Ga'),
    ('tartese2017/GPL1706_article.html', '30 °C for the past 1.5 Ga'),
]

ENTETE = {
    'id': 'tartese2017',
    'titre': "Tartèse, Chaussidon, Gurenko, Delarue & Robert 2017, Geochem. Persp. Lett. 3:55–65 — T de formation des cherts, δ18O de l'eau de mer = 0 ± 5 ‰ (matière carbonée)",
    'statut': 'traceur',
    'niveau': 'absolu',
    'bande': 'fourchettes du texte (pas de loi), med = milieu',
    'grandeur': 'autre — température de formation des cherts (eaux de fond / interstitielles marines), PAS la GMST',
    'resolution': "ancres : « 50-60 °C pendant l'Archéen » écrit aux âges extrêmes des échantillons archéens du Tableau 1 (3,42 Ga Buck Reef, 2,7 Ga Wabigoon) ; « 35-50 °C à 2,2-2,5 Ga » aux deux bornes",
    'traceurs': "δ18O des cherts (compilation) + δ18O de la matière carbonée (SIMS, TC/EA) → δ18O de l'eau de mer",
    'partage': 'même compilation δ18O des cherts que knauth_lowe2003 ; mêmes auteurs que robert_chaussidon2006 ; Buck Reef (99SA03, 3,42 Ga) = même chert que hren2009 ; Barberton comme lowe2020, blake2010 ; camp « chaud » — à moyenner avec knauth_lowe2003, robert_chaussidon2006, lowe2020',
    'notes': "borne seule non écrite : T < ~30 °C depuis 1,5 Ga ; le résumé dit aussi eaux de fond ~50-60 °C AU-DESSUS d'aujourd'hui à ~3,5 Ga ; les auteurs abaissent de 10-20 °C les T antérieures (diagenèse) ; ils notent eux-mêmes le conflit de 35-50 °C à 2,2-2,5 Ga avec les glaciations ; âges des échantillons : GPL1706_T1.xlsx",
}

# t (années avant 2025 ; âges géologiques en Ga, le décalage de 75 ans est négligé), bas, med, haut — None = vide
LIGNES = [
    (3420000000, 50, 55, 60),
    (2700000000, 50, 55, 60),
    (2500000000, 35, 42.5, 50),
    (2200000000, 35, 42.5, 50),
]


def texte(chemin):
    t = open(os.path.join(BRUT, chemin), encoding='utf-8', errors='replace').read()
    if chemin.endswith('.html'):
        t = re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S)
        t = html.unescape(re.sub(r'<[^>]+>', ' ', t))
    return re.sub(r'\s+', ' ', t)


for chemin, fragment in PREUVES:
    if fragment not in texte(chemin):
        raise SystemExit('fragment absent de ' + chemin + ' : ' + fragment)


def champ(v):
    return '' if v is None else ('%g' % v)


with open(SORTIE, 'w', encoding='utf-8') as f:
    for cle in ('id', 'titre', 'statut', 'niveau', 'bande', 'grandeur', 'resolution', 'traceurs', 'partage', 'notes'):
        f.write('# ' + cle + ': ' + ENTETE[cle] + '\n')
    f.write('t,bas,med,haut\n')
    for t, bas, med, haut in sorted(LIGNES, key=lambda r: -r[0]):
        f.write('%d,%s,%s,%s\n' % (t, champ(bas), champ(med), champ(haut)))
print(SORTIE, len(LIGNES), 'lignes')
