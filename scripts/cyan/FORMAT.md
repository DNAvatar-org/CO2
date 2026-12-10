# Séries de la courbe cyan — format commun

Copyright 2026 DNAvatar.org - Arnaud Maignan

Une source = un fichier `series/<id>.csv`, écrit par un script de `extraire/` (Python : stdlib seule, `python3 -I`) à
partir des fichiers bruts de `_donnees_brutes/<id>/` (avec leur `SOURCE.md` : URL, citation, DOI, licence, date de
téléchargement). Deux exceptions :

- PhanDA (`phanda_judd2024`, `phanda_judd2024_petm`) : le fichier des auteurs est dans
  `CO2/scripts/sources/PhanDA_GMSTandCO2_percentiles.csv`, sans `SOURCE.md` ;
- six séries sont sorties de l'ancienne cyan (`CO2/static/histoire/litterature.js`) par `extraire/litterature_actuelle.js` :
  snyder2016, kt2018, hadeen_ancres, paleoproterozoique_fenetre, cryogenien_fenetre, instrumental_copernicus.

En-tête (lignes `#`), puis `t,bas,med,haut` :

```
# id: kaufman2020
# titre: Kaufman et al. 2020, Sci. Data 7:201 — Temp12k, GMST, ensemble de 5 méthodes
# statut: mesure | traceur | assimilation | modele | contrainte
# niveau: absolu | anomalie <période de référence, ex. 1850-1900 ou 1961-1990 ou 0-1 ka BP ou 1000-2000 CE>
# bande: comment bas/haut ont été obtenus (ex. « 16/84 % publiés », « ±1σ publié », « 2,5/97,5 % → 1σ, z = 1,96 »)
# grandeur: GMST (air 2 m + SST) | GMSST (mer seule) | GAST | autre — dire laquelle
# resolution: pas de temps natif (ex. 1 an, 200 ans, 1 ka, un étage)
# traceurs: ce qui est mesuré (δ18O benthique, TEX86, Mg/Ca, alkénones, pollens, stations, satellites…)
# partage: sources de cette liste dont elle partage données ou modèle (ex. « PhanDA : mêmes compilations δ18O »)
# notes: tout le reste (conversion, choix fait, ce qui est douteux)
t,bas,med,haut
```

- `t` : années AVANT 2025 (BP 1950 → + 75 ; an CE → 2025 − an). Ordre décroissant. Le + 75 n'est pas appliqué partout
  aux séries en Ma : Scotese, Valdes, CENOGRID, Zheng, Grossman & Joachimski, Hansen (les deux séries), Clark, PlioMIP2
  et PlioVAR l'écrivent (66 Ma = 66000075) ; PhanDA, Inglis, Burke, Tierney 2022 et les séries du Précambrien l'omettent
  (56 Ma = 56000000), ainsi que snyder2016, qui garde les âges de litterature.js (dernier point t = 1 000). Deux séries datées du même
  âge ne tombent donc pas toujours sur la même valeur de `t` : `depuis: 66000075` (`page/js/credences.js`) en dépend.
- `med` : la valeur centrale publiée (médiane ou moyenne : la dire dans `bande`).
- `bas`/`haut` : ±1σ (16/84 %) ; une fourchette publiée sans loi (contrainte) est écrite telle quelle et `bande` le dit.
  Un champ vide = non publié : une ligne partielle (borne seule : plafond ou plancher ; valeur sans fourchette) est tracée
  et ne vote pas.
- `niveau` : une anomalie reste une anomalie (niveau = sa référence) ; le passage en absolu se fait UNE fois, dans
  `construire.js` (table ANCRAGES), documenté. Tout niveau qui ne commence pas par `absolu` exige une ligne d'ancrage ;
  c'est aussi le cas d'une série en °C dont le niveau n'est publié par personne (westerhold2020_cenogrid : « à ancrer »).
- Aucune valeur numérisée à l'œil sur une figure si un fichier de données existe ; si seule une figure existe, le dire dans
  `notes` (« numérisé ») ou ne pas faire la série.

## Ce dont le vote dépend (`page/js/construction.js`)

- **Statut `contrainte` = un mode de vote.** Une série de ce statut n'est jamais interpolée entre deux lignes
  différentes : elle vote sur ses paliers, et à la date de chacune de ses autres lignes (± un demi-pas de grille). Le
  statut est donc donné à toute série écrite en valeurs d'intervalle ou de date, quelle que soit sa nature : fourchette
  sans loi (fenêtres de glaciation, Hadéen), mais aussi assimilation en tranches (tierney2020, tierney2022_petm,
  phanda_judd2024_petm), traceur par période (zheng2026), intervalles DeepMIP (inglis2020). La nature de la source est
  dite dans `titre`, `traceurs` et `notes`.
- **Palier** = deux lignes VOISINES de dates différentes et de mêmes valeurs (bas, med, haut) : les deux bornes publiées
  d'un intervalle. La série vote sur tout l'intervalle, et son bord jusqu'à un demi-pas de grille au-delà — sauf si sa ligne de
  `credences.js` porte `bordsDates` (glaciations datées par U-Pb) : elle ne vote alors que de sa première à sa dernière
  date, et ces dates sont ajoutées au tracé.
- **Plusieurs lignes de même date** : la dernière du fichier vote à cette date. L'ordre de ces lignes fait partie de la
  donnée : la sortie d'une glaciation est écrite après la dernière ligne de la glaciation (cryogenien_fenetre), le PETM
  d'Inglis après la fin de son palier du Paléocène terminal (inglis2020, 56 Ma).
- **Rôle** (dans `page/js/credences.js`, pas dans le CSV) : `vote`, ou un rôle de repère (`modele`, `derivee`, `locale`,
  `composante`, `controle`, `evenement`). Un événement plus court que le pas de grille est écrit dans sa propre série,
  de rôle `evenement` : tracé, il ne vote pas (scotese2021_kpg, l'hiver d'impact à 66 Ma, sorti de scotese2021).
