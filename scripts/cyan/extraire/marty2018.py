# File: extraire/marty2018.py
# Desc: Camp tempéré : inclusions fluides du quartz de Dresser (3,49 Ga), eau de mer 20–40 °C (texte de l'article)
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Valeurs lues dans le TEXTE publié (pas de fichier de données) ; chaque valeur est adossée à un fragment
# qui doit se trouver mot pour mot dans le fichier brut, sinon le script s'arrête (crash-first).
import html, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.normpath(os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes'))
SORTIE = os.path.join(ICI, '..', 'series', 'marty2018.csv')

# (fichier brut relatif à _donnees_brutes/, fragment exact qui porte la valeur)
PREUVES = [
    ('marty2018/marty2018_crte.txt', 'a seawater temperature in the range 20–40 8C'),
    ('marty2018/marty2018_crte.txt', '3.49-Ga-old Dresser'),
    ('marty2018/marty2018_crte.txt', 'temperature of surface water in which atmospheric noble gases were dissolved'),
]

ENTETE = {
    'id': 'marty2018',
    'titre': 'Marty, Avice, Bekaert & Broadley 2018, C. R. Geoscience 350:154–163 — inclusions fluides du quartz, formation de Dresser 3,49 Ga',
    'statut': 'traceur',
    'niveau': 'absolu',
    'bande': 'fourchette du texte 20–40 °C (intersection de la corrélation PI-02-39-02 avec les courbes de solubilité, Fig. 2 ; pas de loi), med = milieu',
    'grandeur': "autre — température de l'eau de mer (ou de l'eau de surface où les gaz nobles se sont dissous, selon les auteurs), PAS la GMST",
    'resolution': 'un point (3,49 Ga), un échantillon',
    'traceurs': 'Cl, K, Ar des inclusions fluides (Ar–Ar étendu), solubilités Hamme & Emerson 2004',
    'partage': "indépendante des isotopes de l'O (ni chert, ni phosphate) ; Pilbara (pas Barberton) ; B. Marty co-auteur de Charnay 2020 (qui la cite) ; camp « tempéré » avec hren2009 et blake2010",
    'notes': "un seul échantillon ; la fourchette suppose une salinité moderne (solution choisie par l'intersection) ; licence CC BY-NC-ND 4.0",
}

# t (années avant 2025 ; âges géologiques en Ga, le décalage de 75 ans est négligé), bas, med, haut — None = vide
LIGNES = [
    (3490000000, 20, 30, 40),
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
