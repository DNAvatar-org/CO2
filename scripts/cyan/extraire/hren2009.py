# File: extraire/hren2009.py
# Desc: Camp tempéré : δ18O + δD des cherts de Buck Reef, eau ≤ 40 °C à 3,42 Ga (résumé)
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Valeurs lues dans le TEXTE publié (pas de fichier de données) ; chaque valeur est adossée à un fragment
# qui doit se trouver mot pour mot dans le fichier brut, sinon le script s'arrête (crash-first).
import html, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.normpath(os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes'))
SORTIE = os.path.join(ICI, '..', 'series', 'hren2009.csv')

# (fichier brut relatif à _donnees_brutes/, fragment exact qui porte la valeur)
PREUVES = [
    ('hren2009/nature08518.html', 'far cooler (≤40 °C)'),
    ('hren2009/nature08518.html', '3.42-billion-year-old Buck Reef Chert'),
]

ENTETE = {
    'id': 'hren2009',
    'titre': 'Hren, Tice & Chamberlain 2009, Nature 462:205 — δ18O et δD des cherts de Buck Reef, 3,42 Ga',
    'statut': 'traceur',
    'niveau': 'absolu',
    'bande': 'borne haute seule (≤ 40 °C, résumé) : bas et med VIDES',
    'grandeur': "autre — température de l'eau de formation des cherts (marin peu profond à profond), PAS la GMST",
    'resolution': 'un point (3,42 Ga)',
    'traceurs': "δ18O et δD couplés des cherts (s'affranchit du δ18O de l'eau)",
    'partage': "Buck Reef Chert = même formation que l'échantillon 99SA03 de tartese2017 ; Barberton comme lowe2020, blake2010, knauth_lowe2003 ; C. P. Chamberlain co-auteur de lowe2020 ; méthode δD propre ; camp « tempéré » avec blake2010 et marty2018",
    'notes': "conclut aussi à un océan archéen appauvri en 18O ; contesté par lowe2020 (rééquilibrage de l'hydrogène) ; valeur lue dans le résumé (page HTML Nature)",
}

# t (années avant 2025 ; âges géologiques en Ga, le décalage de 75 ans est négligé), bas, med, haut — None = vide
LIGNES = [
    (3420000000, None, None, 40),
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
