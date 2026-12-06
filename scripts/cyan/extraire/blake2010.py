# File: extraire/blake2010.py
# Desc: Camp tempéré : δ18O des phosphates de Barberton, 26–35 °C à 3,2–3,5 Ga (résumé)
# Version 1.0.1 — borne haute seule (bas, med vides), comme hren2009
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Valeurs lues dans le TEXTE publié (pas de fichier de données) ; chaque valeur est adossée à un fragment
# qui doit se trouver mot pour mot dans le fichier brut, sinon le script s'arrête (crash-first).
import html, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.normpath(os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes'))
SORTIE = os.path.join(ICI, '..', 'series', 'blake2010.csv')

# (fichier brut relatif à _donnees_brutes/, fragment exact qui porte la valeur)
PREUVES = [
    ('blake2010/nature08952.html', 'range from 26 °C to 35 °C'),
    ('blake2010/nature08952.html', '3.2–3.5-billion-year-old Barberton'),
]

ENTETE = {
    'id': 'blake2010',
    'titre': 'Blake, Chang & Lepland 2010, Nature 464:1029 — δ18O des phosphates sédimentaires, Barberton 3,2–3,5 Ga',
    'statut': 'traceur',
    'niveau': 'absolu',
    'bande': "borne haute seule : bas et med VIDES, haut = 35 °C (haut de la fourchette 26–35 °C du résumé, pas de loi). Les δ18OP les plus élevés donnent les T les PLUS BASSES de l'échantillon (les moins altérées) ; ce sont des plafonds parce que (1) δ18O eau = 0 ‰ est supposé, une eau appauvrie en 18O donnerait une T plus basse, et (2) l'altération ne fait que baisser δ18OP, donc monter T (Catling & Zahnle 2020 : « upper limits »)",
    'grandeur': "autre — température de l'eau de mer locale, PAS la GMST",
    'resolution': 'un intervalle (3,5–3,2 Ga) écrit aux deux bornes',
    'traceurs': 'δ18O des phosphates (apatite) sédimentaires',
    'partage': 'Barberton comme hren2009, lowe2020, tartese2017, knauth_lowe2003 (autre minéral : traceur indépendant des cherts) ; même hypothèse δ18O eau = 0 ‰ que le camp chaud ; camp « tempéré » avec hren2009 et marty2018',
    'notes': "valeur lue dans le résumé (page HTML Nature) ; si l'eau était appauvrie en 18O (hren2009, Galili 2019), la T serait plus basse encore",
}

# t (années avant 2025 ; âges géologiques en Ga, le décalage de 75 ans est négligé), bas, med, haut — None = vide
LIGNES = [
    (3500000000, None, None, 35),
    (3200000000, None, None, 35),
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
