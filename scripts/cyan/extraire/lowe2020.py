# File: extraire/lowe2020.py
# Desc: Camp chaud récent : triple isotope de l'O des cherts de Barberton, 66–76 °C entre 3,472 et 3,239 Ga (résumé)
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Valeurs lues dans le TEXTE publié (pas de fichier de données) ; chaque valeur est adossée à un fragment
# qui doit se trouver mot pour mot dans le fichier brut, sinon le script s'arrête (crash-first).
import html, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.normpath(os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes'))
SORTIE = os.path.join(ICI, '..', 'series', 'lowe2020.csv')

# (fichier brut relatif à _donnees_brutes/, fragment exact qui porte la valeur)
PREUVES = [
    ('lowe2020/lowe2020_ajs_66073.txt', 'perhaps as high as 66 to 76 °C'),
    ('lowe2020/lowe2020_ajs_66073.txt', '3.472 Ga to 3.239 Ga cherts'),
]

ENTETE = {
    'id': 'lowe2020',
    'titre': "Lowe, Ibarra, Drabon & Chamberlain 2020, Am. J. Sci. 320:790–814 — triple isotope de l'O des cherts de Barberton, 3,47–3,24 Ga",
    'statut': 'traceur',
    'niveau': 'absolu',
    'bande': 'fourchette du résumé 66–76 °C (« perhaps as high as », pas de loi), med = milieu',
    'grandeur': "autre — « surface temperature » locale d'un plateau marin ouvert peu profond, PAS une moyenne globale",
    'resolution': 'intervalle 3,472–3,239 Ga écrit aux deux bornes',
    'traceurs': "Δ'17O et δ'18O des cherts, eau de mer supposée moderne et sans glace",
    'partage': 'D. Lowe co-auteur de knauth_lowe2003 (mêmes ceintures de Barberton, nouveaux échantillons, nouvelle méthode) ; C. P. Chamberlain co-auteur de hren2009 ; même hypothèse δ18O eau ≈ moderne que tartese2017 ; camp « chaud »',
    'notes': 'fourchette haute assumée (« perhaps as high as ») ; tri géologique des échantillons (intrusions, eaux météoriques écartées) ; les auteurs contestent le thermomètre δD de hren2009 (rééquilibrage de H au-dessus de ~200 °C)',
}

# t (années avant 2025 ; âges géologiques en Ga, le décalage de 75 ans est négligé), bas, med, haut — None = vide
LIGNES = [
    (3472000000, 66, 71, 76),
    (3239000000, 66, 71, 76),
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
