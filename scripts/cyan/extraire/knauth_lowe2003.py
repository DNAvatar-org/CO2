# File: extraire/knauth_lowe2003.py
# Desc: Camp chaud historique : 70 ± 15 °C à ~3,5 Ga par le δ18O des cherts (Knauth & Lowe 2003), valeur citée par les articles téléchargés
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Valeurs lues dans le TEXTE publié (pas de fichier de données) ; chaque valeur est adossée à un fragment
# qui doit se trouver mot pour mot dans le fichier brut, sinon le script s'arrête (crash-first).
import html, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.normpath(os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes'))
SORTIE = os.path.join(ICI, '..', 'series', 'knauth_lowe2003.csv')

# (fichier brut relatif à _donnees_brutes/, fragment exact qui porte la valeur)
PREUVES = [
    ('hren2009/nature08518.html', 'were between 55 °C and 85 °C'),
    ('blake2010/nature08952.html', 'temperatures of 55–85 °C during the early Palaeoarchaean era (∼3.5 billion years ago)'),
    ('lowe2020/lowe2020_ajs_66073.txt', 'Early Archean surface temperatures of 70615 °C were estimated'),
    ('catling_zahnle2020/Catling2020_Zahnle_Archean_Atmosphere_Review.txt', 'suggests Archean ocean temperatures of 50° to 85°C (227)'),
]

ENTETE = {
    'id': 'knauth_lowe2003',
    'titre': 'Knauth & Lowe 2003, GSA Bull. 115:566 (repris par Knauth 2005, Palaeo3 219:53) — δ18O des cherts du Swaziland, ~3,5 Ga',
    'statut': 'traceur',
    'niveau': 'absolu',
    'bande': 'fourchette publiée 70 ± 15 °C = 55–85 °C (pas de loi déclarée), med = 70',
    'grandeur': "autre — température de l'océan / « surface temperature » locale (cherts de Barberton), PAS une moyenne globale calculée",
    'resolution': 'un point (~3,5 Ga)',
    'traceurs': "δ18O des cherts, fractionnement silice–eau (Knauth & Epstein 1976), δ18O de l'eau de mer supposé = 0 ‰",
    'partage': 'socle du camp « chaud » : robert_chaussidon2006 (sa courbe δ18O est la référence de leur Fig. 4), tartese2017 (même compilation δ18O des cherts), lowe2020 (même auteur D. Lowe, mêmes ceintures de Barberton) ; hren2009 et blake2010 la citent pour la contester ; Charnay 2020 et Catling & Zahnle 2020 la reprennent',
    'notes': "article payant NON téléchargé : valeurs lues dans le texte des articles qui le citent (Hren 2009 et Blake 2010 : 55–85 °C ; Lowe et al. 2020, co-auteur : 70 ± 15 °C ; fichiers dans _donnees_brutes/hren2009, blake2010, lowe2020, catling_zahnle2020) ; Knauth 2005 donne 50–85 °C pour l'océan archéen (Catling & Zahnle 2020, réf. 227), non écrit en rangée séparée (même auteur, mêmes données) ; dépend entièrement de l'hypothèse δ18O eau = 0 ‰",
}

# t (années avant 2025 ; âges géologiques en Ga, le décalage de 75 ans est négligé), bas, med, haut — None = vide
LIGNES = [
    (3500000000, 55, 70, 85),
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
