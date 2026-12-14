# File: extraire/hansen2013_cenozoique.py
# Desc: Hansen et al. 2013 — Ts publiée (δ18O de Zachos 2008 lissé 5 points), partie 5,33-65,6 Ma non écrite par hansen2013
#       Âges redatés sur l'échelle astronomique de CENOGRID (Westerhold et al. 2020) : voir REDATAGE.
# Version 1.1.0
# Date: [December 14, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/hansen2013_cenozoique.py

import os

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes', 'hansen2013_cenozoique', 'Table.txt')
SORTIE = os.path.join(ICI, '..', 'series', 'hansen2013_cenozoique.csv')

T_MIN_MA = 5.3326  # dernier âge écrit par series/hansen2013.csv (segment Quaternaire) : on commence strictement après

# REDATAGE [âge du fichier (Ma), âge CENOGRID (Ma)] : le Paléogène du fichier de Hansen est sur l'échelle de Cande & Kent 1995
# (PETM à 54,92 Ma, limite K-Pg à 65,0 Ma), environ 1 Ma plus jeune que l'échelle astronomique de CENOGRID ; son Néogène est déjà
# aligné. Points d'attache : les mêmes événements du δ18O benthique repérés dans les deux fichiers (Hansen lissé sur 5 points,
# CENOGRID LOESS 10 points) — MMCT (plus forte marche en 12,5-15,5 Ma), Mi-1 (maximum en 22-24,6 Ma), Oi-1 (plus forte marche en
# 32,5-35 Ma), MECO (minimum en 39,3-41,2 Ma), PETM (minimum en 54-57 Ma) — et la limite K-Pg des deux échelles (65,0 Cande &
# Kent 1995 ; 66,0 Westerhold et al. 2020). Âge interpolé linéairement entre deux points d'attache ; au-delà du dernier, même écart.
REDATAGE = [(0.0, 0.0), (13.8195, 13.816), (23.095, 23.046), (33.581, 33.732), (40.207, 40.29), (54.9178, 55.87), (65.0, 66.0)]


def redate(a):
    for (x0, y0), (x1, y1) in zip(REDATAGE, REDATAGE[1:]):
        if a <= x1:
            return y0 + (a - x0) * (y1 - y0) / (x1 - x0)
    return a + REDATAGE[-1][1] - REDATAGE[-1][0]


lignes = []
for l in open(BRUT, encoding='utf-8'):
    p = l.split()
    if len(p) != 7 or not p[0][0].isdigit():  # lignes de données seulement (en-tête : « Zachos Original … »)
        continue
    age = float(p[2])  # colonne « Time » du lissage 5 points (Myr BP)
    if age <= T_MIN_MA:
        continue
    lignes.append((int(round(redate(age) * 1e6)) + 75, float(p[5])))  # colonne Ts (°C), âge redaté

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
# notes: l'hypothèse ΔTs = ΔTdo (amplification polaire constante, pas de glace) fixe l'amplitude ; seule la forme vient du δ18O, qui mêle volume de glace et température après 34 Ma (Hansen répartit le δ18O entre glace et Tdo par les éq. 3.3-3.6). Au-delà de ≈ 35 Ma, δ18O < 1,75 ‰ : Tdo = -4 δ + 12, plus de glace. Temps : âges du lissage (Myr BP) redatés sur l'échelle astronomique de CENOGRID par six événements du δ18O benthique communs aux deux fichiers et la limite K-Pg (Paléogène du fichier sur Cande & Kent 1995 : PETM 54,92 → 55,87 Ma, K-Pg 65,0 → 66,0 Ma ; Néogène inchangé à 0,05 Ma près ; extraire/hansen2013_cenozoique.py), + 75 ans. Lit la colonne Ts publiée, aucun recalcul.
t,bas,med,haut
"""

with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write(ENTETE)
    for t, v in lignes:
        f.write('%d,%.2f,%.2f,%.2f\n' % (t, v, v, v))
print(len(lignes), 'lignes ->', SORTIE)
