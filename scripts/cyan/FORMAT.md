# Séries de la future courbe cyan — format commun

Copyright 2026 DNAvatar.org - Arnaud Maignan

Une source = un fichier `series/<id>.csv`, écrit par `extraire/<id>.py` (stdlib seule, `python3 -I`) à partir des fichiers
bruts de `_donnees_brutes/<id>/` (avec leur `SOURCE.md` : URL, citation, DOI, licence, date de téléchargement).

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

- `t` : années AVANT 2025 (BP 1950 → + 75 ; an CE → 2025 − an). Ordre décroissant.
- `med` : la valeur centrale publiée (médiane ou moyenne : la dire dans `bande`).
- `bas`/`haut` : ±1σ (16/84 %) ; une fourchette publiée sans loi (contrainte) est écrite telle quelle et `bande` le dit.
- Une anomalie reste une anomalie (niveau = sa référence) : le passage en absolu se fait UNE fois, au tracé, documenté.
- Aucune valeur numérisée à l'œil sur une figure si un fichier de données existe ; si seule une figure existe, le dire dans
  `notes` (« numérisé ») ou ne pas faire la série.
