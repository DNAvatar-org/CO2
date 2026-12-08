# File: extraire/westerhold2020_cenogrid.py
# Desc: CENOGRID (Westerhold 2020), δ18O benthique en cases de 2 ka, converti en Ts par les équations de Hansen 2013
# Version 1.1.1
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/westerhold2020_cenogrid.py

import os

ICI = os.path.dirname(os.path.abspath(__file__))
BRUT = os.path.join(ICI, '..', '..', '..', '..', '_donnees_brutes', 'westerhold2020_cenogrid', 'S34_binned_loess.tab')
SORTIE = os.path.join(ICI, '..', 'series', 'westerhold2020_cenogrid.csv')

COL_AGE = 'Tuned time [Ma]'
COL_D18O = 'Foram benth δ18O [‰ PDB] (ISOBENbinned_d18Ointerp)'


def tdo(d18o):
    # Hansen et al. 2013, éq. 3.1, 3.5, 3.6 : température de l'océan profond (°C)
    if d18o < 1.75:
        return -4.0 * d18o + 12.0
    if d18o < 3.25:
        return 5.0 - 8.0 * (d18o - 1.75) / 3.0
    return 1.0 - 4.4 * (d18o - 3.25) / 3.0


def ts(age_ma, t_do):
    # Hansen et al. 2013, § 4 : ΔTs = 2 ΔTdo (Pléistocène), 2,5 ΔTdo (Pliocène), ΔTdo (avant 5,33 Ma),
    # niveau absolu de Hansen (moyenne holocène 14,15 °C). Constantes relues dans leur Table.txt
    # (colonnes Tdo, Ts) : bornes 1,81 et 5,33 Ma, écart < 0,006 °C hors arrondi.
    if age_ma < 1.81:
        return 2.0 * t_do + 12.25
    if age_ma < 5.33:
        return 2.5 * t_do + 12.15
    return t_do + 15.15


texte = open(BRUT, encoding='utf-8').read()
corps = texte.split('*/\n', 1)[1].splitlines()
entete = corps[0].split('\t')
i_age = entete.index(COL_AGE)
i_d = entete.index(COL_D18O)

lignes = []
for l in corps[1:]:
    p = l.split('\t')
    if p[i_d] == '':
        continue
    age = float(p[i_age])
    v = round(ts(age, tdo(float(p[i_d]))), 3)
    t = int(round(age * 1e6)) + 75
    lignes.append((t, v))

lignes.sort(key=lambda x: -x[0])

ENTETE = """# id: westerhold2020_cenogrid
# titre: Westerhold et al. 2020, Science 369:1383 — CENOGRID, δ18O benthique (cases 2 ka) converti en Ts par les équations de Hansen et al. 2013
# statut: traceur
# niveau: à ancrer sur 0-5 ka — les valeurs écrites sont les °C bruts des équations de Hansen 2013 (calées sur le δ18O de Zachos 2008) appliquées au δ18O CENOGRID ; ce niveau n'est publié par personne (Holocène brut 13,0 °C sur t = 75 à 8 075, contre 14,15 chez Hansen). Choix du projet : construire.js traite la série comme une anomalie et met sa moyenne 0–5 ka sur le préindustriel + Kaufman (+0,32 °C ; +0,2 à +0,3 de 0–2 à 0–5 ka, +0,8 avec 0–8 ka, +1,4 avec 0–10 ka : ses cases de 6 ka et plus sont plus froides que ses cases de 0–4 ka, alors que Kaufman et Hansen sont déjà au niveau de l'Holocène à 6 ka — la série est en retard, pas le climat). Écart à hansen2013/hansen2013_cenozoique APRÈS ancrage, mesuré par ce projet (moyenne pondérée par le temps des deux séries interpolées) : −0,64 °C (30 ka-2,58 Ma), −0,98 (2,58-5,33 Ma), −0,34 (5,33-23 Ma), +1,25 (23-65,5 Ma) : les deux conversions benthiques diffèrent de 2 °C d'un bout à l'autre du Cénozoïque, par leur δ18O (CENOGRID ≠ Zachos 2008)
# bande: aucune incertitude publiée ni par Westerhold 2020 ni par Hansen 2013 pour Ts → bas = med = haut (σ à prendre de l'écart entre sources)
# grandeur: Ts de Hansen 2013 (≈ GMST) ; CENOGRID lui-même ne donne que du δ18O benthique (‰ VPDB), PAS une température
# resolution: 2 ka (cases de Westerhold, cases vides interpolées par les auteurs : colonne ISOBENbinned_d18Ointerp)
# traceurs: δ18O de foraminifères benthiques (Cibicidoides surtout, sites ODP/IODP 1262-1265, 1218, 926, 1146, U1337, U1338…)
# partage: hansen2013 (0-5,33 Ma) et hansen2013_cenozoique (5,33-65,6 Ma) : MÊMES équations δ18O→Tdo→Ts, données benthiques en partie communes (Zachos 2008 contient plusieurs des mêmes sites) → à moyenner avec hansen2013/hansen2013_cenozoique et à compter une fois ; inglis2020_ddeep1 : δ18O benthique et même hypothèse ΔGMST = ΔTdo avant le Pliocène ; burke2018 : sa Fig. 1 est la même conversion (non utilisée) ; GIEC AR6 CCB 2.1 Fig. 1 = exactement cette conversion ; phanda_judd2024 : n'assimile que des traceurs de SURFACE, pas de benthique → indépendant pour les données ; scotese2021 : sur 0–65 Ma sa GAT est ce δ18O benthique (Westerhold 2020 + Zachos 2001/2008) décalé de ~+11 °C (65–28 Ma) / ~+14 °C (28–14 Ma) puis transposé linéairement (14–0 Ma) → mêmes mesures, groupe benthique Cénozoïque (avec hansen2013/hansen2013_cenozoique) compté une seule fois
# notes: la conversion n'est PAS publiée par Westerhold 2020 ; elle est appliquée ici comme dans le GIEC AR6 (Table 2.SM.1 : « 2000-year-binned dataset, converted to GMST based on equations in Hansen et al. (2013) »). Équations : Tdo = -4 δ + 12 (δ < 1,75), 5 - 8(δ-1,75)/3 (δ < 3,25), 1 - 4,4(δ-3,25)/3 (sinon) ; Ts = 2 Tdo + 12,25 (< 1,81 Ma), 2,5 Tdo + 12,15 (1,81-5,33 Ma), Tdo + 15,15 (> 5,33 Ma), constantes relues dans le Table.txt de Hansen (www.columbia.edu/~mhs119/Sensitivity+SL+CO2/Table.txt), qui les reproduit à 0,006 °C. DOUTE : les équations sont calées sur le δ18O de Zachos 2008 ; CENOGRID est plus lourd de 0,2-0,45 ‰ au Néogène (0-8 ka : 3,68 contre 3,25-3,39 ‰ dans le Table.txt de Hansen → Holocène 13,0 °C au lieu de 14,15) et plus léger au Paléogène (34-66 Ma) ; écarts en °C par époque dans « niveau » ; AR6 ne fait aucun recalage, ce projet ancre l'Holocène (construire.js) (un recalage δ18O CENOGRID−Zachos par époque ne serait publié par personne : non écrit). Le GIEC ajoute +0,36 °C pour passer de 1961-1990 à 1850-1900 : non fait ici. Variante publiée par Hansen (ΔTs = 1,5 ΔTdo avant 5,33 Ma, ≈ 33 °C à 50 Ma) non écrite. Données 0-67,1 Ma écrites en entier (segment demandé 5-66 Ma). Oscillations orbitales gardées (pas de lissage). t = âge (Ma) × 1e6 + 75.
t,bas,med,haut
"""

with open(SORTIE, 'w', encoding='utf-8') as f:
    f.write(ENTETE)
    for t, v in lignes:
        f.write('%d,%.3f,%.3f,%.3f\n' % (t, v, v, v))

print(len(lignes), 'lignes ->', SORTIE)
