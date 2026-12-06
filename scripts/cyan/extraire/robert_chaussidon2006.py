# File: extraire/robert_chaussidon2006.py
# Desc: Camp chaud : T de l'eau de mer par δ30Si des cherts, ~70 °C à 3,5 Ga → ~20 °C à 0,8 Ga (résumé de l'article)
# Version 1.0.1 — bas et haut vides (aucune fourchette publiée), plus de bande de largeur nulle
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Valeurs lues dans le TEXTE publié (pas de fichier de données) ; chaque valeur est adossée à un fragment
# qui doit se trouver mot pour mot dans le fichier brut, sinon le script s'arrête (crash-first).
import html, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.normpath(os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes'))
SORTIE = os.path.join(ICI, '..', 'series', 'robert_chaussidon2006.csv')

# (fichier brut relatif à _donnees_brutes/, fragment exact qui porte la valeur)
PREUVES = [
    ('robert_chaussidon2006/nature05239.html', 'from about 70 °C 3,500 million years ago to about 20 °C 800 million years ago'),
]

ENTETE = {
    'id': 'robert_chaussidon2006',
    'titre': "Robert & Chaussidon 2006, Nature 443:969 — courbe de paléotempérature de l'océan précambrien par le δ30Si des cherts",
    'statut': 'traceur',
    'niveau': 'absolu',
    'bande': "aucune publiée dans le résumé (« about ») : med seul, bas et haut VIDES (jamais une bande de largeur nulle) ; l'aire grise de leur Fig. 4 n'est pas reprise (figure seule, non numérisée)",
    'grandeur': "autre — température de l'eau de mer (formation des cherts), PAS la GMST",
    'resolution': "deux valeurs du résumé (3,5 Ga et 0,8 Ga) ; pas d'interpolation",
    'traceurs': 'δ30Si et δ18O des cherts + modèle du cycle du silicium',
    'partage': 'δ18O des cherts de knauth_lowe2003 (leur courbe sert de référence) ; mêmes auteurs (Robert, Chaussidon) que tartese2017 ; camp « chaud » avec knauth_lowe2003, tartese2017, lowe2020 — à moyenner avec eux',
    'notes': "Charnay 2020 range cette étude dans la fourchette 60–80 °C du camp chaud ; le modèle Si convertit δ30Si en T, ce n'est pas une mesure thermométrique directe ; valeur lue dans le résumé (page HTML Nature)",
}

# t (années avant 2025 ; âges géologiques en Ga, le décalage de 75 ans est négligé), bas, med, haut — None = vide
LIGNES = [
    (3500000000, None, 70, None),
    (800000000, None, 20, None),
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
