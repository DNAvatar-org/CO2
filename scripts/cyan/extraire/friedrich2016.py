# File: extraire/friedrich2016.py
# Desc: Friedrich et al. 2016 (Sci. Adv.) -> series/friedrich2016_traceurs.csv et series/friedrich2016_loveclim.csv
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lancer depuis CO2/scripts/cyan : python3 -I extraire/friedrich2016.py
# Fichier NOAA : age_calkaBP, tempanom-mod, tempanom-pxy ; anomalies de moyenne nulle sur 0-783 ka (vérifié ici).
# L'article réfère ses figures au préindustriel = « moyenne du dernier millénaire » de la reconstruction combinée,
# qui vaut la seule colonne modèle entre 10 et 0 ka : on retire la valeur modèle à 0 ka (3,41 °C) aux deux colonnes.

import os

ICI = os.getcwd()
BRUT = os.path.join(ICI, '..', '..', '..', '_donnees_brutes', 'friedrich2016', 'friedrich2016temp.txt')
SIGMA = 1.50  # K, ±1 SD : « uncertainty ranges in this article refer to ±1 SD » ; ±1,50 K pour chaque méthode

lignes = [l.rstrip('\n') for l in open(BRUT, encoding='utf-8-sig') if not l.startswith('#')]
assert lignes[0].split('\t')[:3] == ['age_calkaBP', 'tempanom-mod', 'tempanom-pxy'], lignes[0]
donnees = []
for l in lignes[1:]:
    if not l.strip():
        continue
    a, m, p = l.split('\t')[:3]
    donnees.append((int(a), float(m), float(p)))

moy_mod = sum(d[1] for d in donnees) / len(donnees)
pxy = [d[2] for d in donnees if d[2] != -999]
moy_pxy = sum(pxy) / len(pxy)
assert abs(moy_mod) < 0.01 and abs(moy_pxy) < 0.01, (moy_mod, moy_pxy)
PI = [d[1] for d in donnees if d[0] == 0][0]
assert abs(PI - 3.41) < 1e-9

ENTETE_COMMUN = (
    "# niveau: anomalie préindustrielle de l'article (« most recent millennium » de la reconstruction = modèle à 0 ka) ; "
    "fichier NOAA brut = anomalie de moyenne nulle sur 0-783 ka, décalé ici de -3,41 °C\n"
    "# bande: ±1σ publié (±1,50 K ; « uncertainty ranges in this article refer to ±1 SD »), constant ; med = valeur du fichier\n"
    "# grandeur: GMST au sens SAT globale (air près de la surface, moyenne globale annuelle)\n"
    "# resolution: 1 ka (pas du fichier, enregistrements splinés à 1 ka)\n"
)


def ecrire(chemin, entete, rangs):
    with open(chemin, 'w', encoding='utf-8') as f:
        f.write(entete)
        f.write('t,bas,med,haut\n')
        for t, v in sorted(rangs, key=lambda r: -r[0]):
            f.write('%d,%.2f,%.2f,%.2f\n' % (t, v - SIGMA, v, v + SIGMA))
    print(chemin, len(rangs), 'lignes')


tr = [(a * 1000 + 75, p - PI) for a, m, p in donnees if p != -999]
ecrire(os.path.join(ICI, 'series', 'friedrich2016_traceurs.csv'),
       "# id: friedrich2016_traceurs\n"
       "# titre: Friedrich et al. 2016, Sci. Adv. 2:e1501923 — SAT globale 784 ka, méthode 1 (14 SST × Ψ)\n"
       "# statut: traceur\n" + ENTETE_COMMUN +
       "# traceurs: 14 enregistrements longs de SST (alkénones, Mg/Ca, faune…), EOF1/PC1, facteur Ψ = 1,95 ± 0,22 (8 modèles PMIP3, rapport ΔSAT globale / ΔSST aux 14 sites, LGM-PI)\n"
       "# partage: Snyder 2016 et Clark 2024 : compilations de SST qui recoupent très probablement ces 14 séries longues (recouvrement non vérifié site par site : tables S1/S2 de Friedrich non téléchargées) ; friedrich2016_loveclim : même article, amplitude du modèle recalée sur 63 SST\n"
       "# notes: couvre 9-783 ka (pas de traceur après 9 ka). Facteur SST→globale Ψ = 1,95 (de 1,75 à 2,35 selon le modèle PMIP3) : il inclut le sous-échantillonnage des 14 sites ET le contraste terre/mer. "
       "LGM-Holocène (10 ka) ≈ 5,0 °C selon l'article. Le décalage au préindustriel de la colonne traceur n'est pas détaillé par l'article : même décalage que la reconstruction combinée appliqué (choix documenté). "
       "La combinaison publiée (Fig. 2B, ±2,12 K) = moyenne de cette série et de friedrich2016_loveclim.\n",
       tr)

mo = [(a * 1000 + 75, m - PI) for a, m, p in donnees]
ecrire(os.path.join(ICI, 'series', 'friedrich2016_loveclim.csv'),
       "# id: friedrich2016_loveclim\n"
       "# titre: Friedrich et al. 2016, Sci. Adv. 2:e1501923 — SAT globale 784 ka, méthode 2 (simulation transitoire LOVECLIM recalée)\n"
       "# statut: modele\n" + ENTETE_COMMUN +
       "# traceurs: aucun en entrée du modèle (forçages : orbite, GES des carottes de glace, calottes) ; amplitude multipliée par Γ = 1,97 (rapport des écarts-types SST traceurs/modèle sur 63 carottes, 140-10 ka) et Ω (SAT/SST du modèle)\n"
       "# partage: friedrich2016_traceurs (même article ; recalage d'amplitude sur 63 SST qui recoupent Snyder 2016 et Clark 2024) ; GES des carottes EPICA/Vostok comme les autres modèles forcés\n"
       "# notes: pas strictement un modèle sans données : son amplitude glaciaire-interglaciaire est multipliée par ~2 pour coller aux SST. LGM-Holocène (10 ka) ≈ 6,5 °C selon l'article. "
       "±1,50 K « supposé similaire » à la méthode 1 par les auteurs (pas une incertitude propre au modèle).\n",
       mo)
