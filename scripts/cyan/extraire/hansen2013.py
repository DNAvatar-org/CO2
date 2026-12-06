# File: extraire/hansen2013.py
# Desc: Hansen et al. 2013 (Phil. Trans. R. Soc. A 371:20120294) -> series/hansen2013.csv (0-5,333 Ma seulement)
# Version 1.0.1
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/hansen2013.py
# Table.txt (site des auteurs, copie Wayback) : colonnes 3-7 = temps (Myr BP) et δ18O lissés sur 5 points, Tdo, Ts, SL.
# On garde Ts (absolu, °C) pour t <= 5,333 Ma (base du Pliocène). Vérifie la prescription du fichier :
# Ts = 2 Tdo + 12,25 (< 1,8 Ma) ; Ts = 2,5 Tdo + 12,15 (1,8-5,33 Ma) ; Ts = Tdo + 15,15 au-delà (Miocène).

import os

ICI = os.getcwd()
BRUT = os.path.join(ICI, '..', '..', '..', '_donnees_brutes', 'hansen2013', 'Table.txt')
BASE_PLIOCENE = 5.333

rangs = []
n_miocene = [0]
for l in open(BRUT, encoding='ascii'):
    c = l.split()
    if len(c) != 7:
        continue
    try:
        tm, d18, tdo, ts = float(c[2]), float(c[3]), float(c[4]), float(c[5])
    except ValueError:
        continue
    if tm > BASE_PLIOCENE:
        continue
    regle = 'P' if tm < 1.8 else 'Pl'
    ecarts = {'P': ts - (2.0 * tdo + 12.25), 'Pl': ts - (2.5 * tdo + 12.15), 'M': ts - (tdo + 15.15)}
    # transitions lissées autour de 1,8 Ma ; la règle miocène (Ts = Tdo + 15,15) commence dès 5,3308 Ma dans le fichier
    assert abs(ecarts[regle]) < 0.08 or 1.75 < tm < 1.95 or (tm > 5.33 and abs(ecarts['M']) < 0.02), (tm, tdo, ts)
    if abs(ecarts['M']) < 0.02 and tm > 5.3:
        n_miocene[0] += 1
    rangs.append((round(tm * 1e6) + 75, ts))

sortie = os.path.join(ICI, 'series', 'hansen2013.csv')
with open(sortie, 'w', encoding='utf-8') as f:
    f.write(
        "# id: hansen2013\n"
        "# titre: Hansen, Sato, Russell & Kharecha 2013, Phil. Trans. R. Soc. A 371:20120294 — Ts déduite du δ18O benthique (Zachos 2008), 0-5,33 Ma\n"
        "# statut: traceur\n"
        "# niveau: absolu (échelle des auteurs : 14 °C en 1961-1990 d'après Jones, 2001-2010 = Holocène + 0,25 °C, moyenne holocène 14,15 °C)\n"
        "# bande: aucune bande publiée par point : bas = med = haut (voir notes pour les incertitudes globales publiées)\n"
        "# grandeur: GMST (température de surface moyenne globale, Ts)\n"
        "# resolution: native du δ18O de Zachos 2008 lissé sur 5 points (quelques ka au Pléistocène, plus lâche au Pliocène)\n"
        "# traceurs: δ18O benthique (compilation Zachos et al. 2008) → température de l'océan profond Tdo → Ts par facteurs fixés\n"
        "# partage: hansen2013_cenozoique : même fichier, même méthode, sa suite au-delà de 5,333 Ma → une seule source ; scotese2021 : sur 0–14 Ma sa GAT est le δ18O benthique Zachos/Westerhold transposé linéairement → mêmes mesures, même groupe benthique Cénozoïque compté une fois ; westerhold2020_cenogrid : mêmes équations de Hansen appliquées à un δ18O benthique en partie des mêmes sites ; aucun traceur de surface commun avec Snyder 2016, friedrich2016_*, clark2024_texte ; facteur Pliocène tiré de PlioMIP1 (8 AGCM, conditions PRISM3) : même lignée PRISM et familles de modèles en partie communes avec haywood2020_pliomip2 (liste exacte non vérifiée) ; LGM fixé à -4,5 °C par choix des auteurs\n"
        "# notes: SÉRIE TRONQUÉE à 0-5,333 Ma (le fichier couvre 0-65,6 Ma ; le reste du Cénozoïque n'est PAS écrit ici). "
        "Facteur océan profond → surface : ×2 au Pléistocène (< 1,8 Ma ; LGM choisi à -4,5 °C, « approximately 3-6 °C » dans la littérature), ×2,5 au Pliocène (Pliocène = Holocène + 3 ± 1 °C, PlioMIP1). "
        "C'est la source majeure d'écart avec les autres : l'amplitude est imposée, seule la forme vient du δ18O, qui mêle aussi le volume de glace. "
        "Les 2 derniers points (5,3308 et 5,3326 Ma) suivent déjà la règle miocène Ts = Tdo + 15,15 du fichier. Temps : âges du fichier (Myr BP) + 75 ans. 3 temps en double dans le fichier (dont 0,596 Ma) gardés tels quels. Fichier récupéré par la Wayback Machine (site columbia.edu/~mhs119 en 403).\n"
        "t,bas,med,haut\n")
    for t, v in sorted(rangs, key=lambda r: -r[0]):
        f.write('%d,%.2f,%.2f,%.2f\n' % (t, v, v, v))
print(sortie, len(rangs), 'lignes', n_miocene[0], 'déjà en règle miocène')
