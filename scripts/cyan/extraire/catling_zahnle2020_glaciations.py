# File: extraire/catling_zahnle2020_glaciations.py
# Desc: Bornes hautes de T moyenne globale tirées des glaciations archéennes (3,5 ; 2,9 ; 2,7 Ga), Catling & Zahnle 2020
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Valeurs lues dans le TEXTE publié (pas de fichier de données) ; chaque valeur est adossée à un fragment
# qui doit se trouver mot pour mot dans le fichier brut, sinon le script s'arrête (crash-first).
import html, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.normpath(os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes'))
SORTIE = os.path.join(ICI, '..', 'series', 'catling_zahnle2020_glaciations.csv')

# (fichier brut relatif à _donnees_brutes/, fragment exact qui porte la valeur)
PREUVES = [
    ('catling_zahnle2020/Catling2020_Zahnle_Archean_Atmosphere_Review.txt', 'Glacial rocks are reported from 3.5, 2.9, and 2.7 Ga ago'),
    ('catling_zahnle2020/Catling2020_Zahnle_Archean_Atmosphere_Review.txt', 'average global temperatures below ~20°C (223)'),
    ('catling_zahnle2020/Catling2020_Zahnle_Archean_Atmosphere_Review.txt', 'a more conservative 25°C'),
]

ENTETE = {
    'id': 'catling_zahnle2020_glaciations',
    'titre': 'Catling & Zahnle 2020, Sci. Adv. 6:eaax1420 — glaciations archéennes (Barberton 3,5 ; Pongola 2,9 ; Inde/Montana 2,7 Ga) ⇒ GMST < 20 °C (25 °C conservatif)',
    'statut': 'contrainte',
    'niveau': 'absolu',
    'bande': 'borne haute seule : haut = 25 °C (limite « plus conservatrice » des flèches rouges, Fig. 5B) ; bas et med VIDES ; 20 °C = seuil cénozoïque des pôles englacés',
    'grandeur': 'GMST (borne haute, épisodique)',
    'resolution': 'trois dates de dépôts glaciaires',
    'traceurs': 'diamictites, dropstones, galets striés (Pongola à 43–48° de paléolatitude)',
    'partage': 'dépôt de Barberton 3,5 Ga = celui de de Wit & Furnes 2016 (Charnay 2020 en tire < 20 °C) ; seuil 20 °C = analogie cénozoïque (Zachos 2008), pas une mesure archéenne ; la Huronienne est déjà dans paleoproterozoique_fenetre',
    'notes': "borne valable « au moins épisodiquement » (durée des glaciations inconnue) : ne contraint pas l'Archéen entre ces dates ; la fourchette 0–40 °C du même article n'est PAS écrite ici : elle vient de KT2018 (réf. 34), doublon de kt2018",
}

# t (années avant 2025 ; âges géologiques en Ga, le décalage de 75 ans est négligé), bas, med, haut — None = vide
LIGNES = [
    (3500000000, None, None, 25),
    (2900000000, None, None, 25),
    (2700000000, None, None, 25),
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
