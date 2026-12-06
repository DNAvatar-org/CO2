# Sources de la future courbe cyan — inventaire, groupes, premières lectures

Copyright 2026 DNAvatar.org - Arnaud Maignan

47 séries au format commun (`FORMAT.md`), dans `series/`, chacune extraite par `extraire/<id>` depuis
`_donnees_brutes/<id>/` (SOURCE.md : URL, citation, licence). Graphe : `page/index.html` (ouvrable en file://), régénéré
par `node construire.js`. Chaque segment a été relu par un agent sceptique ; les défauts majeurs ont été corrigés
(Westerhold : niveau ; Scotese : partage benthique ; Blake 2010 : plafond, pas fourchette ; Robert & Chaussidon : σ nul).

## 1. Une seule échelle absolue (ancrage)

Une anomalie n'a pas de niveau : on lui ajoute le niveau absolu de sa période de référence. Choix fait (dans
`construire.js`, modifiable) :

- **ERA5 1991–2020 = 14,38 °C** : la seule série absolue mesurée (réanalyse) sur toute une période de référence moderne ;
- le réchauffement entre périodes de référence est **mesuré** par HadCRUT5, NOAA v6 et Berkeley : 1850–1900 = 13,49 °C,
  1961–1990 = 13,85 °C ;
- les références holocènes (0–4 ka de Tierney, 11,5–6,5 ka de Shakun) sont rattachées au préindustriel par **Kaufman 2020**,
  seule série continue de 12 ka à 1800–1900.

Ce que ça laisse ouvert : le niveau absolu lui-même est incertain d'environ ±0,5 °C (GISS), et les estimations publiées ne
s'accordent pas (Berkeley 14,10 °C en 1951–1980, soit ≈ 0,3 °C au-dessus de cette chaîne ; Jones 1999 14,0 °C en 1961–1990).
Les séries « absolues » des modèles (Osman/iCESM, Valdes/HadCM3L) portent le niveau de LEUR modèle : Valdes met le
préindustriel à 15,0–15,5 °C, 1,5–2 °C au-dessus des mesures.

## 2. Groupes de dépendance proposés (à moyenner, compter une fois)

| Segment | Groupe | Séries | Pourquoi |
|---|---|---|---|
| Instrumental | GHCN+ERSST | gistemp_v4, noaaglobaltemp_v6 | mêmes entrées, seule l'interpolation change |
| Instrumental | HadSST4 | hadcrut5, berkeley_earth | même océan (70 % de la surface), stations communes |
| Instrumental | réanalyse | era5_c3s | en partie indépendante (satellites, modèle) |
| Instrumental | (dérivées) | instrumental_copernicus, absolu_estimations | construites sur les précédentes : pas de voix |
| Holocène / DMG | iCESM-DASH | osman2021, tierney2020 | mêmes auteurs, modèle, code, SST |
| Holocène / DMG | stacks | kaufman2020, shakun2012 | séries en partie communes (via Marcott 2013) |
| Holocène / DMG | — | annan2022 | SST de Tierney, mais modèles PMIP : partiellement liée |
| Quaternaire | SST mises à l'échelle | snyder2016, friedrich2016_traceurs, clark2024_texte | mêmes familles de carottes, même type de facteur d'échelle |
| Cénozoïque | benthique | hansen2013, hansen2013_cenozoique, westerhold2020_cenogrid, scotese2021 (0–65 Ma) | mêmes δ18O benthiques (Zachos ⊂ CENOGRID), conversions voisines |
| Cénozoïque | DeepMIP | inglis2020 (+ ses 6 méthodes), burke2018, tierney2022_petm | même compilation de surface (Hollis 2019) ; inglis2020 combinée contient les autres |
| Phanérozoïque | δ18O | phanda_judd2024, scotese2021 (> 65 Ma), grossman_joachimski2022 | mêmes compilations de traceurs |
| Phanérozoïque | HadCM3L | valdes2021_foster, valdes2021_lisse | même modèle (2 scénarios de CO2) ; c'est aussi l'a priori de PhanDA |
| Précambrien | « chaud » (cherts) | knauth_lowe2003, robert_chaussidon2006, tartese2017, lowe2020 | même compilation δ18O, mêmes auteurs, même hypothèse δ18O eau ≈ actuelle |
| Précambrien | « tempéré » | blake2010, hren2009, marty2018 | traceurs différents (phosphates, δD, gaz nobles) — plafonds |
| Précambrien | modèle | kt2018 | seule courbe continue ; modèle du cycle du carbone |

## 3. Ce que le graphe montre déjà (relevé numérique aux dates clés, sources globales seulement)

| Date | Voix | Écart entre valeurs centrales | Remarque |
|---|---|---|---|
| 2000 | 5 mesures | 0,05 °C | forcé par l'ancrage ; le vrai doute est le niveau (±0,5) |
| 1850–1900 | 4 mesures | 0,17 °C | Valdes (modèle) 15,0–15,5 hors du lot |
| 6 ka | 6 reconstructions | 1,4 °C | Osman 13,3 vs Kaufman 14,0 — le « conundrum » holocène |
| DMG 21 ka | 7 reconstructions | 6,4–9,8 °C (Osman 6,4 ; Hansen 9,8) | PhanDA, Scotese, Valdes y valent 11–15 : leur pas (étage, 5 Ma) ne résout pas le DMG |
| Pliocène 3,2 Ma | 8 | 2,5 °C | accord correct |
| Miocène 15 Ma | 6 | 7,9 °C | Valdes 16, PhanDA 24 |
| EECO 51 Ma | 13 | 9,5 °C | méthodes d'Inglis 22,8–29,8 ; PhanDA 31,7 ; Valdes 22 |
| PETM 56 Ma | 14 | 13 °C | Tierney 34 vs Valdes 21 |
| Crétacé 90 Ma | 4 | 13,7 °C | PhanDA 34 vs Valdes 21 |
| Ordovicien 450 Ma | 4 | 12,7 °C | PhanDA 28 vs Scotese 15 vs Valdes 18 |
| Archéen 3,5 Ga | — | 20 °C → 70 °C | aucune moyenne globale mesurée : cherts locaux (chaud) vs plafonds (tempéré) ; seule KT2018 est globale |

## 4. Questions de méthode que le graphe pose

1. **La résolution décide de ce qu'on compare.** Une série au pas de l'étage ou de 5 Ma interpolée au DMG donne une valeur
   sans sens (PhanDA 13,4, Valdes 15 au DMG). Il faut soit lisser les séries fines au pas des grossières, soit ne faire voter à
   une date que les séries qui la résolvent. Même question pour la chaîne orange : un clic tombe à une date précise
   (un maximum glaciaire), une moyenne d'étage non.
2. **Les modèles de climat dans la cyan ?** Valdes (HadCM3L), Friedrich-LOVECLIM, PlioMIP2 et KT2018 sont des modèles, pas des
   reconstructions. Les mettre dans la cyan, c'est juger notre modèle sur d'autres modèles. Proposition : ils restent sur le
   graphe comme repères, hors de la moyenne — sauf KT2018 au Précambrien, seule courbe globale (à décider).
3. **Moyenne contre médiane** : avec 2 à 4 groupes indépendants par date, la médiane n'a presque pas de sens ; la moyenne
   des groupes (chaque groupe = moyenne de ses séries) est le choix le plus simple. Le σ maximaliste = max(σ publiés, écart des
   groupes à la moyenne) — au Phanérozoïque il vaudra 5–7 °C, au DMG 1,5–2 °C, en 2000 le ±0,5 du niveau absolu.
4. **Les séries non globales** (cherts, SST tropicale, SST seule) sont tracées pâles : elles bornent, elles ne votent pas.

## 5. Construction de la nouvelle cyan (page/js/construction.js, décisions du 2026-12-06)

- votent : les séries de rôle « vote » de `page/js/credences.js` (modèles de climat, séries locales, dérivées et composantes =
  repères ; KT2018 vote au Précambrien mais cède aux fenêtres de glaciation datées) ;
- à la date t, une série vote si ses deux points qui encadrent t sont à moins du seuil de résolution de l'ère (`C.SEUILS`) ;
  une contrainte vote sur son palier ou près de son point ;
- **seuils sans coupure** (construction.js v1.4.0, relecture indépendante du 2026-12-06) : le seuil d'une ère est juste
  au-dessus du plus grand pas des séries qui la résolvent ; une série vote sur toute son étendue dans l'ère, ou pas du tout.
  Avec les seuils ronds d'avant (1 ka, 5 Ma, 10 Ma), les séries au pas irrégulier votaient par morceaux (hansen2013 en 5
  morceaux sous 30 ka, phanda_judd2024 en 8, scotese2021 en 2) : le centre sautait à chaque entrée ou sortie, et la série
  qui se taisait sortait de la bande — contraire à la décision « la bande couvre PhanDA ± σ ET Scotese ± σ ».

  | Ère | Seuil | Plus grand pas des séries qui votent (mesuré) | Ne votent pas, par leur pas |
  |---|---|---|---|
  | instrumental (< 200 ans) | 1,5 an | 1 an | — |
  | Holocène, déglaciation (< 30 ka) | 1,5 ka (était 1 ka) | hansen2013 1,2 ka ; clark, snyder, friedrich 1 ka | westerhold2020_cenogrid (cases de 2 ka) |
  | Quaternaire, Pliocène (< 5 Ma) | 10 ka | hansen2013 2,4 ka ; westerhold 2 ka | phanda (≈ 1 Ma), scotese (1 Ma) |
  | Cénozoïque (< 66 Ma) | 8 Ma (était 5 Ma) | phanda 7,5 Ma ; scotese 5 Ma ; inglis2020 4,8 Ma | — |
  | Phanérozoïque (< 541 Ma) | 16 Ma (était 10 Ma) | phanda 15,6 Ma ; scotese 13 Ma | — (zheng2026 : paliers par période) |
  | Précambrien | 100 Ma | kt2018 40,5 Ma | — |

  Sous 30 ka, 3 ka aurait aussi évité la coupure, mais aurait fait voter CENOGRID à l'Holocène : son propre en-tête
  interdit de lire son décalage de −1 °C (δ18O plus lourd que celui de Zachos) comme un écart entre sources, et il aurait
  abaissé le bas de la bande de 1,3 °C à 8 ka et de 2,8 °C à 11 ka. Non retenu.

  Mesuré avant → après (même état des groupes, Zheng compris) : changements de composition des voix 15 → 7 au Quaternaire
  (dont sauts du centre > 1 °C : 3 → 0), 18 → 13 au Cénozoïque (5 → 0), 14 → 2 au Phanérozoïque (11 → 1 : l'entrée de
  PhanDA à 481,5 Ma, limite réelle de la série) ; dates où PhanDA est hors de la bande : 397 → 0 sur 1 220 entre 5 et 66 Ma (il y vote à 686 → 1 220
  dates), 51 → 0 entre 66 et 541 Ma (vote à 626 → 831 dates) ; hansen2013 hors bande sous 30 ka : 65 → 0 (vote à 425 → 567
  dates) ; PhanDA et Scotese restent hors bande avant 5 Ma, où leur pas d'un étage ne résout pas les cycles glaciaires : voulu ;
  largeur médiane 1,76 → 1,76 °C à l'Holocène, 4,76 → 4,84 au Quaternaire, 4,91 → 5,28 au Cénozoïque, 19,4 → 20,3 au
  Phanérozoïque ; DMG (21,05 ka) 5,96 / 7,96 / 9,89 (3 voix) → 5,96 / 8,41 / 11,27 (4 voix, le benthique de Hansen, 9,8,
  ne se tait plus) ; 51 Ma 21,2 / 26,7 / 30,3 (1 voix) → 23,4 / 29,1 / 34,6 (2 voix) ; instrumental inchangé ;
- une voix par groupe de dépendance (moyenne de ses membres) ; cyan = moyenne des voix ; bande = ENVELOPPE des bandes ±1σ de toutes les voix et de leurs membres (écarts + σ, additionnés) ; σ non publié → le plus grand σ publié par une autre source à la même date ;
- les crédences (%) sont des PROPOSITIONS affichées, pas encore des poids ;
- l'ancienne cyan (litterature.js) est tracée en noir pour comparaison. Clark 2024 complet (Data S1) remplace les 5 valeurs du texte.

## 6. Décisions de l'utilisateur sur l'usage de la cyan (2026-12-06, suite)

- **Objet** : les 4,5 Ga servent à valider un modèle GLOBAL ; ce qui compte vraiment est 1850 → 2300. Que le modèle reste dans
  la bande de la littérature sur tout le passé est la condition de crédibilité de l'industriel et du futur, « indispensable,
  limite suffisante faute de mieux ».
- **Grandeur** : la courbe reste en air à 2 m (convention du débat), son ambiguïté de niveau (≈ ±0,5 °C, GISS) est assumée
  « faute de mieux ». Elle sera traitée dans le χ² comme UN décalage commun à tous les points (pas un élargissement point par
  point) : juger les variations avant le niveau.
- **χ²** : outil de réglage (barycentres, ce qui manque au modèle), pas un résultat affiché. Il mesure la distance à la
  BANDE, pas au centre : un point dans la bande est compatible. Les dates de raccord (aucune voix) en sortent.
- **Phanérozoïque** : un écart de 13 °C entre PhanDA et Scotese est en soi un σ ; la bande doit couvrir PhanDA ± σ ET
  Scotese ± σ. C'est déjà le cas (enveloppe ; Scotese, sans σ publié, emprunte celui de PhanDA). Exemple 450 Ma : PhanDA
  24,8–30,8, Scotese 12,1–18,2 → bande 12,1–30,8 °C. PhanDA (assimilée dans HadCM3L) reste votante faute de mieux, son
  ambiguïté de modèle couverte par la largeur de la bande ; recherche d'une voix indépendante en cours.
- **Précambrien et Hadéen** : σ très grand assumé (ex. Hadéen 4,49 Ga, ≈ 280 °C) — « énorme, mais honnête ». Ce qui
  compte : que le modèle montre les grands changements justifiés par la géologie (boules de neige datées). Le χ² y reste
  en degrés, mais la bande large le rend surtout qualitatif.
- **Crédences et groupes** : l'utilisateur ne peut pas les juger et s'en remet à l'IA ; d'où une relecture sceptique
  indépendante des groupes de dépendance.
- **Groupes relus (relecture sceptique + réfutation, 2026-12-06)** : instrumental = UNE voix (mêmes relevés bruts) ;
  shakun2012 → 'locale' (pas une GMST) ; scotese2021 voix propre au-delà de 65 Ma (lithologie, pas HadCM3L) ; snowball
  paléoprotérozoïque en palier (−48, bande −73/+22) ; snyder2016 ancré sur Kaufman (et non la médiane PhanDA). Non appliqué
  faute de preuve : PhanDA et tierney2022_petm dans un même groupe au PETM (sites DeepMIP dans PhanSST non vérifiés).
- **Zheng et al. 2026** (Nat. Commun. 17:5995, CIA) : 3ᵉ voix au Phanérozoïque, `depuis: 66e6` (une valeur par période :
  ne vote qu'où les autres voix sont à l'étage). Médianes recalculées sur Data S2 (le « med » publié en S3 est le milieu de
  l'étendue, pas une médiane). Centre = variante corrigée du K = borne chaude des auteurs. Bande du Phanérozoïque : 9 → 19 °C.
