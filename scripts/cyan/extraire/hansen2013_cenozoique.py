# File: extraire/hansen2013_cenozoique.py
# Desc: Hansen et al. 2013 — Ts publiée (δ18O de Zachos 2008 lissé 5 points), partie 5,33-65,6 Ma non écrite par hansen2013
# Version 1.0.1
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/hansen2013_cenozoique.py

import os

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes', 'hansen2013_cenozoique', 'Table.txt')
SORTIE = os.path.join(ICI, '..', 'series', 'hansen2013_cenozoique.csv')

T_MIN_MA = 5.3326  # dernier âge écrit par series/hansen2013.csv (segment Quaternaire) : on commence strictement après

lignes = []
for l in open(BRUT, encoding='utf-8'):
    p = l.split()
    if len(p) != 7 or not p[0][0].isdigit():  # lignes de données seulement (en-tête : « Zachos Original … »)
        continue
    age = float(p[2])  # colonne « Time » du lissage 5 points (Myr BP)
    if age <= T_MIN_MA:
        continue
    lignes.append((int(round(age * 1e6)) + 75, float(p[5])))  # colonne Ts (°C)

lignes.sort(key=lambda x: -x[0])

ENTETE = """# id: hansen2013_cenozoique
# titre: Hansen, Sato, Russell & Kharecha 2013, Phil. Trans. R. Soc. A 371:20120294 — Ts déduite du δ18O benthique (Zachos 2008), 5,33-65,6 Ma (suite de hansen2013)
# statut: traceur
# niveau: absolu (échelle des auteurs : 14 °C en 1961-1990 d'après Jones, 2001-2010 = Holocène + 0,25 °C, moyenne holocène 14,15 °C)
# bande: aucune bande publiée par point : bas = med = haut ; seule variante publiée : ΔTs = 1,5 ΔTdo avant 5,33 Ma (≈ 33 °C à 50 Ma au lieu de ≈ 28), non écrite
# grandeur: GMST (température de surface moyenne globale, Ts de Hansen)
# resolution: native du δ18O de Zachos 2008 lissé sur 5 points (de quelques ka au Néogène à plusieurs centaines de ka au Paléocène)
# traceurs: δ18O benthique (compilation Zachos et al. 2008) → température de l'océan profond Tdo → Ts = Tdo + 15,15 (ΔTs = ΔTdo)
# partage: hansen2013 : même fichier, même méthode, c'est sa suite (hansen2013 s'arrête à 5,3326 Ma) → une seule source ; westerhold2020_cenogrid : MÊMES équations, δ18O benthique en partie des mêmes sites (CENOGRID reprend et densifie des sites de Zachos 2008) → à moyenner avec elle et compter une fois ; inglis2020_ddeep1 : même hypothèse ΔGMST = ΔBWT ; burke2018 : sa Fig. 1 est cette courbe (non utilisée) ; GIEC AR6 CCB 2.1 Fig. 1 : cette série + 0,36 °C ; scotese2021 : sur 0–65 Ma sa GAT est le δ18O benthique Zachos 2001/2008 + Westerhold 2020 décalé de ~+11 °C (65–28 Ma) / ~+14 °C (28–14 Ma) puis transposé linéairement (14–0 Ma) → mêmes mesures, groupe benthique Cénozoïque compté une seule fois
# notes: l'hypothèse ΔTs = ΔTdo (amplification polaire constante, pas de glace) fixe l'amplitude ; seule la forme vient du δ18O, qui mêle volume de glace et température après 34 Ma (Hansen répartit le δ18O entre glace et Tdo par les éq. 3.3-3.6). Au-delà de ≈ 35 Ma, δ18O < 1,75 ‰ : Tdo = -4 δ + 12, plus de glace. Temps : âges du lissage (Myr BP) + 75 ans. Lit la colonne Ts publiée, aucun recalcul.
t,bas,med,haut
"""

with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write(ENTETE)
    for t, v in lignes:
        f.write('%d,%.2f,%.2f,%.2f\n' % (t, v, v, v))
print(len(lignes), 'lignes ->', SORTIE)
