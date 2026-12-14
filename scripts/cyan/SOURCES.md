# Sources de la courbe cyan — inventaire, groupes, premières lectures

Copyright 2026 DNAvatar.org - Arnaud Maignan

**FIGÉE le 9 décembre 2026, sur décision de l'utilisateur** (« on l'a bien cernée épistémologiquement »). Regravée le 10 décembre 2026 à sa demande,
pour une seule règle : les glaciations datées sont tracées à leurs dates publiées (« Paliers et grille », bords datés). Les séries
(`series/`), les rôles et groupes (`page/js/credences.js`) et les règles (`page/js/construction.js`) ne changent plus. La
courbe gravée est `CO2/static/histoire/cyan_figee.js` (tracée par l'onglet Histoire) ; son empreinte est dans `figee.json`,
et le critère (`critere/cyan.js`) refuse de juger une cyan dont l'empreinte a changé. La regraver
(`node figer.js --refiger`) est une décision de l'utilisateur. Les décisions restées « à confirmer » dans
`API_BILAN/doc/COMPTE_RENDU_CYAN_CRITERE_2026-12-08.md` § 2 sont closes par cette gravure, dans l'état où elles y sont
écrites. La fourchette de chaque époque du moteur (et la graine de ⚫) sont encore lues dans l'ancienne courbe
(`CO2/static/histoire/litterature.js`, `L.a`) ; la graine des autres époques est l'arrivée de la chaîne de clics
(`API_BILAN/config/etats_chaine.js`).

53 séries au format commun (`FORMAT.md`), dans `series/`, écrites par les scripts de `extraire/` depuis
`_donnees_brutes/<id>/` (SOURCE.md : URL, citation, licence), sauf huit : les deux séries de PhanDA sont lues dans
`CO2/scripts/sources/PhanDA_GMSTandCO2_percentiles.csv` (fichier des auteurs, sans SOURCE.md), et six séries (snyder2016,
kt2018, hadeen_ancres, paleoproterozoique_fenetre, cryogenien_fenetre, instrumental_copernicus) sont sorties de l'ancienne
cyan (`CO2/static/histoire/litterature.js`) par `extraire/litterature_actuelle.js`. Graphe : `page/index.html` (ouvrable
en file://), régénéré par `node construire.js`. Chaque segment a été relu par un agent sceptique ; les défauts majeurs
trouvés ont été corrigés (Westerhold : niveau ; Scotese : partage benthique ; Blake 2010 : plafond, pas fourchette ;
Robert & Chaussidon : σ nul).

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

> Les sections 2 à 4 sont les PREMIÈRES LECTURES, écrites avant la construction : gardées pour mémoire. L'état en vigueur
> (rôles, groupes, règles, mesures) est dans `page/js/credences.js`, au § 5 et au § 6.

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

## 5. Construction de la cyan (page/js/construction.js)

Règles (les mêmes pour la page et pour node : `critere/cyan.js`, `histoire/clics_cyan_courbe.js`) :

- votent les séries de rôle « vote » de `page/js/credences.js` ; modèles de climat, séries locales, bornes seules
  (plafonds), dérivées, composantes, contrôles et événements sont des repères tracés ; KT2018 vote au Précambrien et cède
  aux fenêtres de glaciation datées ;
- une COURBE vote à la date t si ses deux points qui encadrent t sont à moins du seuil de l'ère (`C.SEUILS`) ; le seuil
  d'une ère est au moins égal au plus grand pas des séries admises à la résoudre : une courbe vote sur toute son étendue
  dans l'ère, ou pas du tout. Le seuil reste un CHOIX : c'est lui qui dit quelles séries sont admises (colonne de droite) ;
- une CONTRAINTE (valeur d'un intervalle ou d'une date) vote sur son palier si ses bornes sont publiées (deux lignes
  voisines de mêmes valeurs), sinon à sa date seulement (± un demi-pas de grille), sans interpolation entre deux lignes
  différentes ; le bord d'un palier vote lui aussi jusqu'à un demi-pas de grille hors du palier, sauf celui d'une glaciation
  datée (bords datés : « Paliers et grille ») ; de plusieurs lignes de
  même date, la dernière du fichier vote (la sortie d'une glaciation est écrite après sa dernière ligne) — voir « Paliers
  et grille » ;
- un ÉVÉNEMENT plus court que le pas de grille est tracé et ne vote pas ; s'il dure au moins un pas, il vote en palier sur sa
  fenêtre, pas au-delà ;
- une voix par groupe de dépendance (moyenne de ses membres) ; cyan = moyenne des voix ; bande = ENVELOPPE des bandes ±1σ
  de toutes les voix et de leurs membres (écarts + σ, additionnés) ; le groupe d'une source qui « cède » se tait là où
  l'un des groupes à qui elle cède vote ; σ non publié → le plus grand σ publié par une autre source à la même date ; à
  défaut (501 dates : de 5,0 à 4,501 Ma, où Hansen et CENOGRID votent seuls, et 4 505 Ma), le σ publié le plus proche
  dans le temps — PhanDA à 5,05 Ma jusqu'à 4,78 Ma, puis Clark à 4,5 Ma : une marche du σ emprunté à 4,775 Ma ; hors
  grille (`C.point` à la date d'un clic), le σ emprunté est celui de la date de grille la plus proche (17 des 109 clics
  sont hors grille, 9 y prennent un σ différent de celui des votants à leur date, de 0,22 °C au plus) ;
- RACCORD : là où personne ne vote, interpolation linéaire entre les deux VOTES voisins — dates de grille qui ont des
  voix, et lignes hors grille des contraintes qui votent. Sans ces lignes, les 18 dates de 4 600 à 4 515 Ma prolongeaient
  l'océan de magma d'après l'impact lunaire (2 550 °C), alors que la seule source de cet intervalle, le corps noir de
  `hadeen_ancres` (lignes à 4 700 et 4 510,001 Ma, qu'aucune date de grille ne voit), y donne −78 °C ; la bulle et le
  trait en tirets de la page lisent la même fonction (`C.raccord`, `C.TRACE`) ;
- les crédences (%) sont des PROPOSITIONS affichées, pas des poids ; l'ancienne cyan (litterature.js) est tracée en noir.

| Ère (âge avant 2025) | Seuil | Plus grand pas des séries qui votent (mesuré) | Ne votent pas, par leur pas |
|---|---|---|---|
| instrumental (≤ 175 ans : depuis 1850) | 1,5 an | 1 an | kaufman, osman, clark |
| dernier millénaire (175 ans – 1,2 ka) | 250 ans | osman2021 200 ans ; kaufman2020 100 ans | clark2024 (1 050 ans), snyder2016 (1 ka), westerhold (2 ka) |
| Holocène, déglaciation (1,2 – 30 ka) | 1,5 ka | hansen2013 1,2 ka ; clark, snyder, friedrich 1 ka | westerhold2020_cenogrid (cases de 2 ka) |
| Quaternaire, Pliocène (30 ka – 5 Ma) | 10 ka | hansen2013 2,4 ka ; westerhold 2 ka | phanda (jusqu'à 1,8 Ma), scotese (jusqu'à 3 Ma) |
| Cénozoïque (5 – 66 Ma) | 8 Ma | phanda 7,5 Ma ; scotese 5 Ma | zheng2026 (par `depuis`) |
| Phanérozoïque (66 – 541 Ma) | 16 Ma | phanda 15,6 Ma ; scotese 13 Ma | kt2018 (40 Ma) |
| Précambrien (> 541 Ma) | 100 Ma | kt2018 40,5 Ma | — |

Ce que ces seuils ont d'arbitraire :

- deux seuils sont très au-dessus du plus grand pas (10 ka pour 2,4 ka ; 100 Ma pour 40,5 Ma) : ils n'excluent personne
  de plus ;
- **dernier millénaire** : la borne de 1,2 ka est choisie juste au-dessus du point de Clark à 1 125 ans (an 900 ; son
  point suivant est 1950) : sans elle, Clark votait jusqu'à 1775 par UNE interpolation de 1 050 ans. Toute valeur du seuil
  entre 200 et 999 ans donne la même cyan. Votent Kaufman et Osman. Prix : la bande fait une marche à 1,2 ka (1,23 →
  0,54 °C de large) ; Clark interpolé passe sous la bande à 5 dates sur 21 (de 0,04 °C au plus) ; snyder2016, dont le
  dernier point est à 1 ka, se tait aussi ;
- **zheng2026** vote au Phanérozoïque par paliers de période (25 à 79 Ma pour ceux qui votent, au-delà de 66 Ma),
  plus longs que le seuil de 16 Ma : exception assumée (statut contrainte, `depuis: 66000075`), parce que c'est la
  seule voix qui ne passe ni par le δ18O ni par HadCM3L ;
- **frontière à 5 Ma** : PhanDA et Scotese cessent de voter (leur pas d'un étage ne résout pas les cycles glaciaires) :
  le centre saute de +0,8 °C, sans changement de climat.

**Paliers et grille** (décisions) :

- *le bord d'un palier vote jusqu'à un demi-pas de grille hors du palier* : c'est la résolution de la grille. Il ne reste
  que pour les paliers du DMG de Tierney 2020 et d'Annan 2022 (23,075–19,075 ka), qui votent aussi à 23,1 et 19,05 ka,
  25 ans hors du palier ;
- *les glaciations datées par U-Pb ont leurs dates propres* (`bordsDates` dans `credences.js` : `cryogenien_fenetre`,
  `paleoproterozoique_fenetre`) : leur palier ne vote que de sa première à sa dernière date, et chaque date où leur vote
  change est ajoutée au tracé avec ses deux côtés, à un an près. La cyan est donc boule de neige de 717 à 659 Ma, de 639
  à 635,2 Ma et de 2 460 à 2 426 Ma, aux dates publiées ; la sortie (40 / 50 / 60) est tracée à 659 et à 635,2 Ma et
  vote un demi-pas (2,5 Ma) après, comme tout point isolé. Avant, le pas de 5 Ma donnait une boule de neige à 640 Ma,
  1 Ma avant l'entrée publiée du Marinoen, et à 2 425 Ma, 1 Ma après la fin publiée ; la sortie du Sturtien n'était pas
  tracée. Ces deux dates sont les seules lignes de grille que la règle change ;
- *l'entrée du Marinoen est la moins sûre de ces dates* : Hoffman et al. 2017 la placent entre 649,9 et 639,0 Ma ; la série
  en prend la borne jeune (639,0 Ma), les trois autres bords du Cryogénien sont datés à moins de 1 Ma ;
- *la grille elle-même n'est pas modifiée* : seules ces dates s'y ajoutent dans le tracé (`C.TRACE`), pas dans `C.GRILLE` ;
- *à égale distance de deux lignes de dates différentes*, la plus ancienne vote (4 505 Ma : 217 / 217 / 247) ; la règle
  « la dernière du fichier » ne joue qu'entre lignes de même date (`hadeen_ancres` en a trois à 4 509,999 Ma : 2 550,
  2 171, 1 984 °C — celle du milieu n'est jamais lue) ;
- *défaut connu à 541 Ma* : le demi-pas d'une ligne isolée est celui de la date LUE, pas celui de la ligne. Le pas de
  grille passant de 0,5 à 5 Ma à 541 Ma, la dernière ligne de Zheng (540 Ma) cesse de voter à 540,25 Ma puis revote de
  541,0 à 542,5 Ma. Aucune date de grille n'est touchée (541 et 540,5 Ma sont des raccords, 545 Ma est KT2018 seul), et
  aucun clic jugé : seul `C.point` hors grille l'est. Les raccords de 541 et 540,5 Ma en héritent : leurs appuis sont la
  date de grille 545 Ma et la ligne de Zheng à 540,000075 Ma, pas ces votes hors grille plus proches (KT2018 et Zheng
  jusqu'à 541,000001 Ma, 14,14 °C ; Zheng seul dès 540,250075 Ma, 15,46 °C) ; le raccord y vaut 19,75 et 20,62 °C, une
  bosse de 5,6 °C en tirets au-dessus de ses deux votes voisins. Sans effet sur le critère (clics exclus à un pas d'un
  raccord).

**CENOGRID** (westerhold2020_cenogrid) : la série est NOTRE conversion du δ18O de Westerhold par les équations de Hansen,
calées sur un autre δ18O ; aucune température n'est publiée par ses auteurs. Elle vote dans le groupe benthique, avec
Hansen, pour que la bande porte l'incertitude de la méthode (deux δ18O, mêmes équations). Quatre points, à juger :

- *niveau* : traitée comme une anomalie, sa moyenne 0–5 ka est mise sur le préindustriel + Kaufman : +0,32 °C. La fenêtre
  est un choix (celle de Snyder) : +0,2 à +0,3 °C de 0–2 à 0–5 ka, +0,8 avec 0–8 ka, +1,4 avec 0–10 ka — ses cases de
  6 ka et plus sont plus froides que ses cases de 0–4 ka (12,9 °C à 6 ka contre 13,6–13,8, après ancrage), alors que
  Kaufman et Hansen sont déjà au niveau de l'Holocène à 6 ka (14,0 °C) : c'est la série qui est en retard, pas le
  climat. Avec 0–5 ka, la série interpolée dépasse la bande du dernier millénaire de 0,05 °C au plus (10 dates sur 21) ;
  avec 0–8 ka elle la dépasserait de 0,35 à 0,55 °C aux 21 dates ;
- *écart à Hansen après ancrage* (moyenne pondérée par le temps des deux séries interpolées) : −0,64 °C (30 ka–2,58 Ma),
  −0,98 (Pliocène), −0,34 (5,33–23 Ma), +1,25 (23–65,5 Ma ; +1,66 de 34 à 65,5 Ma). Un décalage constant ne peut pas
  accorder les deux séries : la bande les couvre toutes les deux ;
- *sous 30 ka* elle ne vote pas, par la règle du pas (2 ka > 1,5 ka). Ce choix cache un désaccord : elle est sous Hansen
  de 0,4 à 0,9 °C entre 18 et 28 ka et de 1,7 à 3,7 °C entre 8 et 16 ka, y compris quand Hansen est moyenné dans les
  mêmes cases de 2 ka — ce n'est pas un effet de résolution. La même série vote au-delà de 30 ka, où le même retard
  peut exister à chaque déglaciation ;
- *si elle ne votait pas du tout* (mesuré) : bande du Pliocène 4,3 → 3,4 °C, saut à 5 Ma +0,8 → +1,8 °C, et la série
  serait hors de la bande à 326 dates sur 2 550 entre 30 ka et 2,58 Ma, 1 049 sur 3 640 entre 2,58 et 66 Ma.

**Hansen 2013 redaté** (hansen2013_cenozoique) : la série est publiée sur l'échelle d'âge de Zachos 2008 (K/Pg à 65 Ma,
Cande & Kent 1995) ; CENOGRID (Westerhold 2020) est sur l'échelle astronomique (K/Pg à 66,0 Ma). Sans redatage, les mêmes
événements du δ18O tombaient à des dates différentes dans les deux séries d'un même groupe, et la bande portait des bosses
fantômes (PETM de Hansen à 54,92 Ma, 0,95 Ma après celui de CENOGRID). `extraire/hansen2013_cenozoique.py` redate par
interpolation linéaire entre six repères pris dans les deux δ18O — MMCT 13,82 → 13,82, Mi-1 23,10 → 23,05, Oi-1 33,58 →
33,73, MECO 40,21 → 40,29, PETM 54,92 → 55,87, K/Pg 65,0 → 66,0 Ma —, au-delà du dernier au même décalage. Effet sur la
cyan figée : bosse fantôme de 55,0–54,85 Ma −0,2 à −0,4 °C, PETM +0,4 °C à 55,9–55,85 Ma, le début de série passe
de 65,5 à 66,5 Ma (saut −0,5 → +0,2 °C) ; tous les écarts sous 0,5 °C.

**Événements courts** :

- *hiver d'impact K/Pg* de Scotese (66 Ma, 8,4 °C) : valeur posée à la main par les auteurs (« have not been sampled in the
  isotopic record »), qui dure des décennies — environ trois ordres de grandeur sous le pas de grille de 50 ka. Interpolée entre 70
  et 65 Ma, elle pèserait sur 28 dates. Elle est dans `scotese2021_kpg` (rôle « evenement » : tracée, ne vote pas). C'est
  une décision de ce projet : les auteurs disent ces excursions « not well-resolved » par leur échelle mais gardent
  l'événement, et leur feuille au pas de 1 Ma donne encore 15,7 °C à 66 Ma, où la voix Scotese de la cyan vaut 23,5.
  Effet mesuré sur la chaîne du modèle existante : son clic à 66,0 Ma (20,4 °C) était dans la bande quand le point
  l'élargissait ; il est maintenant 1,2 °C sous la bande (21,6 / 25,0 / 28,3) ;
- *PETM* : la tranche de PhanDA (55,7–56 Ma, 33,6 °C ; 16/84 % 31,6–36,2) est dans `phanda_judd2024_petm`, en palier sur
  sa fenêtre de 0,3 Ma (7 dates) ; les étages de PhanDA lui cèdent. Tierney 2022 vote ses deux tranches (avant, pendant)
  chacune à sa date, sans interpolation entre elles ; la date de la première (56,1 Ma) n'est pas publiée (« just prior
  to the event ») : elle est posée par ce projet, 100 ka avant le PETM, et fait une bosse d'une date (voix DeepMIP
  26,3 → 27,4 → 26,3 ; centre +0,45 °C à 56,1 Ma). Inglis 2020 vote son PETM à 56,0 Ma (bornes non publiées) et ses
  deux intervalles aux bornes publiées en palier (57–56 Ma et 53,3–49,1 Ma) ; à 56,0 Ma, la fin du premier palier et
  le PETM ont la même date : la seconde ligne du fichier, le PETM, vote. Relevé : 56,05 Ma 21,0 / 26,5 / 29,6 ;
  56,0 Ma 20,8 / 30,7 / 36,2 ; 55,85 Ma 23,1 / 30,9 / 36,8 ; 55,65 Ma 24,0 / 27,2 / 30,7. Limites : (1) dans la fenêtre,
  Hansen et Scotese, qui ne contiennent pas le PETM (≈ 25 °C), votent toujours et tirent le centre vers le bas ; le bas
  de bande (20,8) est Hansen moins un σ emprunté à Inglis ; (2) hors de 56,0 Ma, seuls la tranche de PhanDA et CENOGRID
  portent l'événement ; (3) la ligne « PETM » de Scotese (25,2 °C, pas une excursion) reste dans sa série ; (4) après la
  fenêtre, PhanDA revient à son interpolation entre milieux d'étage (27,96 °C à 55,65 Ma), alors que l'étage qui contient
  cette date, l'Yprésien, est publié à 32,3 °C (30,8–35,9) : le haut de la bande est sous cette médiane à 27 dates
  (55,65 → 54,35 Ma), dont 7 sous son 16ᵉ centile. C'est l'effet de l'interpolation entre milieux d'étage, la même à
  chaque frontière d'étage : cinq autres étages sont dans ce cas (« Ce que la bande ne couvre pas »). L'autre choix,
  PhanDA en paliers d'étage, supprime le saut de sortie du PETM mais fait 9 sauts de plus de 1 °C au Cénozoïque au lieu
  de 3 (toutes paires de dates voisines comptées) et élargit la bande de 5,33–66 Ma de 8,81 à 9,22 °C (mesuré sur cet
  état) ;
- *σ d'Inglis prêté sur toute la durée de ses paliers* : aux 105 dates de 57 → 56,05 Ma et 53,3 → 49,1 Ma, Hansen,
  CENOGRID et Scotese, qui ne publient pas de bande, prennent côté froid le σ d'Inglis (4,0 °C au premier palier,
  3,8 °C au second), et c'est l'une d'elles qui porte le bas de la bande. Il est de 1,2 à 3,2 °C plus bas que si chaque
  intervalle d'Inglis votait à une seule date (mesuré sur 103 dates : 23,0 → 19,8 à 57 Ma ; 22,5 → 21,3 à 50 Ma).

**Bandes de PhanDA** : percentiles 16 et 84 % publiés, écrits tels quels (`extraire/phanda_judd2024.py`).

**Mesuré** (`CYAN.NOUVELLE`, 8 725 dates dont 101 raccords). Conventions : une paire = deux dates de grille voisines qui ont
des voix (les raccords sont sautés) ; elle appartient au segment de sa date la plus jeune ; « changement de composition » =
l'ensemble des séries qui votent ou leur groupement diffère ; « saut » = écart du centre sur la paire ; largeur = médiane
pondérée par le temps. Bornes des segments de `API_BILAN/doc/CHI2.md`, mais prises ici ]borne jeune, borne ancienne]
(2025 compris), à l'inverse du critère ([borne jeune, borne ancienne[) : la paire 4,4 → 4,0 Ga est donc rangée au
Précambrien.

| Segment | Changements de composition | dont sauts > 0,5 °C | dont sauts > 1 °C | Largeur de bande (°C) |
|---|---|---|---|---|
| instrumental (0 – 175 a) | 4 | 0 | 0 | 0,19 |
| Holocène (175 a – 11,7 ka) | 3 | 0 | 0 | 1,76 (dernier millénaire : 0,51) |
| Quaternaire (11,7 ka – 2,58 Ma) | 7 | 1 | 0 | 4,63 |
| Cénozoïque (2,58 – 66 Ma) | 15 | 8 | 2 | 8,71 (Pliocène 4,30 ; 5,33–66 Ma 8,81) |
| Phanérozoïque (66 – 538,8 Ma) | 2 | 1 | 1 | 20,09 |
| Précambrien (538,8 Ma – 4,0 Ga) | 8 | 8 | 8 | 15,91 |

Les sauts, un par un : Quaternaire, −0,5 °C à 24 ka (entrée d'Osman). Cénozoïque, plus de 1 °C : entrée (+4,1) et sortie
(−2,8) du PETM ; de 0,5 à 1 °C : +0,6 à 65 Ma (Scotese passe dans le
groupe benthique), −0,5 à 55,95 Ma (Inglis et Tierney ne votent plus), −0,6 à 53,3 et +0,6 à 49,1 Ma (intervalle EECO
d'Inglis), +0,8 à 5 Ma (frontière d'ère), +0,8 à 4,5 Ma (début de Clark). Phanérozoïque : +5,5 °C à 481,5 Ma (début de
PhanDA). Précambrien : les entrées et sorties des trois glaciations datées (six paires), et deux paires qui enjambent
un raccord : 4,4 → 4,0 Ga (Hadéen → KT2018, −31,4 °C) et 545 → 540 Ma (KT2018 → Scotese et Zheng, +8,6 °C). Sur la
grille, le Marinoen n'apparaît plus que par sa sortie (640 → 635 Ma, +36,3 °C, comptée dans les six, puis 635 → 630 Ma) :
son entrée (639 Ma) et le saut de +98 °C de sa sortie (635,2 Ma) sont dans le tracé (`C.TRACE`), pas dans `CYAN.NOUVELLE`. Aucun de ces sauts n'est un changement de climat, sauf le PETM et les glaciations ; la règle des clics les ignore
(centre à composition figée).

Dates clés (bas / centre / haut) : 2000 : 14,10 / 14,16 / 14,19 ; 1850–1900 : 13,50 ; 2011–2020 : 14,60 (+1,10) ;
1825 : 13,26 / 13,49 / 13,72 ; DMG 21 ka BP (t = 21 075) : 5,96 / 8,41 / 11,27 ; 125 ka : 11,5 / 14,3 / 16,8 ; 3,2 Ma : 14,6 / 16,3 /
17,6 ; 33,3 Ma : 16,5 / 21,4 / 26,0 ; 51 Ma : 21,2 / 28,5 / 35,3 ; 66 Ma : 21,6 / 25,0 / 28,3 ; 450 Ma : 3,1 / 17,6 /
31,6 ; 635 Ma (sortie du Marinoen) : 40 / 50 / 60.

Ce que la bande ne couvre pas :

- PhanDA et Scotese interpolés entre 175 ans et 5 Ma (527 et 255 dates sur ≈ 5 500, de 2,6 et 1,1 °C au plus : leur
  pas d'un étage ne résout pas les cycles glaciaires) ;
- CENOGRID sous 30 ka (123 dates sur 597, 1,5 °C au plus) ;
- les valeurs d'ÉTAGE de PhanDA. Au-delà de 5 Ma, la bande couvre PhanDA interpolée entre milieux d'étage (0 date
  dehors sur 2 051), pas la médiane publiée de chaque étage sur toute sa durée : cette médiane est au-dessus du haut de
  la bande à 95 dates (dates de grille au-delà de 5 Ma, bornes d'étage comprises, tranche PETM à part), et à 17 de ces
  dates toute la bande 16–84 % de l'étage est dehors. Aucune médiane d'étage n'est sous la bande.

| Étage de PhanDA (bornes) | Médiane publiée (16–84 %) | Dates où elle dépasse le haut de la bande | Écart max | dont 16–84 % entièrement dehors |
|---|---|---|---|---|
| Tortonien (11,63–7,25 Ma) | 20,6 °C (19,5–21,5) | 29 sur 88 (8,65 → 7,25 Ma) | 1,66 °C | 10 (7,7 → 7,25 Ma) |
| Yprésien (55,7–48,07 Ma) | 32,3 °C (30,8–35,9) | 27 sur 152 (55,65 → 54,35 Ma) | 1,99 °C | 7 (55,65 → 55,3 Ma) |
| Sélandien/Danien (66–59,24 Ma) | 28,8 °C (26,9–30,9) | 29 sur 136 (66 → 65,3 et 59,9 → 59,25 Ma) | 0,56 °C | 0 |
| Ludfordien (425,01–422,73 Ma) | 34,0 °C (31,3–37,3) | 1 sur 5 (425 Ma) | 0,71 °C | 0 |
| Katien (452,75–445,21 Ma) | 27,8 °C (24,4–31,5) | 2 sur 15 (446 et 445,5 Ma) | 0,80 °C | 0 |
| Trémadocien (486,85–477,08 Ma) | 32,1 °C (24,0–35,7) | 7 sur 19 (485 → 482 Ma) | 4,01 °C | 0 |

Cause : l'interpolation entre milieux d'étage (la valeur d'un étage n'est atteinte qu'à son milieu) ; pour le
Trémadocien, PhanDA ne vote pas avant son premier milieu d'étage (481,965 Ma).

Au DMG, le bord haut (11,27) est Hansen 9,8 + un σ de 1,5 emprunté à Friedrich, alors que l'amplitude glaciaire de
Hansen est imposée, pas mesurée.

Ce que le CENTRE amortit (la bande, elle, couvre les deux lectures) :

- *transition Éocène–Oligocène* : de 34,4 à 33,5 Ma le centre perd 1,43 °C (22,95 → 21,52), la voix benthique 2,39 °C
  (20,54 → 18,15 : Hansen −1,77, CENOGRID −4,51, Scotese −0,90) ; PhanDA, interpolée entre milieux d'étage, n'en perd que
  0,46 (25,35 → 24,89) et compte pour une voix sur deux. Bande : 17,7–26,6 puis 16,8–26,1 °C. La position signée d'un
  point du modèle autour de l'EOT ne mesure donc pas son écart à la marche observée ;
- *Oligocène – Miocène moyen (33 → 14 Ma, 381 dates)* : le centre (20,3 à 22,1 °C) est de 1,4 à 3,3 °C au-dessus de la
  voix benthique (17,7 à 20,4), tiré par PhanDA (22,1 à 24,6). C'est la règle (moyenne des voix, PhanDA vote faute de
  mieux) ; un modèle proche de la voix benthique y est jugé contre le bord BAS de la bande.

**Journal des états** (mêmes conventions ; seuils ronds d541cf4 → seuils sans coupure 1617bea → cette version) :

| Segment | Changements | Sauts > 0,5 °C | Sauts > 1 °C | Largeur (°C) |
|---|---|---|---|---|
| Holocène | 4 → 3 → 3 | 0 | 0 | 1,76 (dernier millénaire 0,53 → 0,80 → 0,51) |
| Quaternaire | 15 → 7 → 7 | 6 → 1 → 1 | 3 → 0 → 0 | 4,74 → 4,75 → 4,63 |
| Cénozoïque | 21 → 15 → 16 | 11 → 11 → 9 | 6 → 0 → 2 | 7,25 → 8,68 → 8,71 |
| Phanérozoïque | 13 → 2 → 2 | 11 → 1 → 1 | 10 → 1 → 1 | 19,28 → 20,22 → 20,09 |

Avec les seuils ronds (1 ka, 5 Ma, 10 Ma), les séries au pas irrégulier votaient par morceaux (hansen2013 en 5 morceaux
sous 30 ka, phanda_judd2024 en 8, scotese2021 en 2) : le centre sautait à chaque entrée ou sortie et la série qui se
taisait sortait de la bande (PhanDA à 397 dates sur 1 214 entre 5,33 et 66 Ma, à 51 sur 831 au-delà ; hansen2013 à 65 sur
567 sous 30 ka ; 0 partout maintenant). Le prix des seuils sans coupure (effet de la règle seule, d541cf4 → 1617bea) :
la bande s'élargit (Cénozoïque 7,25 → 8,68 °C, Phanérozoïque 19,28 → 20,22 °C) et le centre bouge là où PhanDA ne
votait pas (+3,45 °C à 33,3 Ma ; 51 Ma : 26,7 → 29,1, puis 28,5 dans cette version, où l'intervalle EECO d'Inglis vote
en palier : troisième voix), et de +0,45 °C au DMG, où Hansen ne se tait plus. La version actuelle ajoute : l'ère du
dernier millénaire, l'ancrage de CENOGRID, les événements courts, les bandes 16/84 % de PhanDA, les intervalles d'Inglis
en palier, la date 1825 rendue à Kaufman et Osman, les entrées et sorties des glaciations datées à leurs dates publiées
(« Paliers et grille »), et `zheng2026` qui ne vote plus son palier du Paléogène à la seule date
66,0 Ma.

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
  Scotese ± σ. C'est le cas, avec les seuils sans coupure, pour Scotese et pour PhanDA interpolée entre milieux d'étage
  (enveloppe ; Scotese, sans σ publié, emprunte le plus grand σ publié à la même date) ; ce ne l'est pas pour les valeurs
  d'étage de PhanDA, dont la médiane publiée dépasse la bande à 95 dates (§ 5, « Ce que la bande ne couvre pas »).
  Exemple 450 Ma : PhanDA 24,3–31,6, Scotese 8,1–22,3 (σ de Zheng), Zheng 3,1–17,3 → bande
  3,1–31,6 °C. PhanDA (assimilée dans HadCM3L) reste votante faute de mieux, son
  ambiguïté de modèle couverte par la largeur de la bande ; la voix indépendante cherchée est Zheng 2026 (ci-dessous).
- **Précambrien et Hadéen** : σ très grand assumé (ex. Hadéen 4,49 Ga, ≈ 280 °C) — « énorme, mais honnête ». Ce qui
  compte : que le modèle montre les grands changements justifiés par la géologie (boules de neige datées). Le χ² y reste
  en degrés, mais la bande large le rend surtout qualitatif.
- **Crédences et groupes** : l'utilisateur ne peut pas les juger et s'en remet à l'IA ; d'où une relecture sceptique
  indépendante des groupes de dépendance.
- **Groupes relus (relecture sceptique + réfutation, 2026-12-06)** : instrumental = UNE voix (mêmes relevés bruts) ;
  shakun2012 → 'locale' (pas une GMST) ; scotese2021 voix propre au-delà de 65 Ma (lithologie, pas HadCM3L) ; snowball
  paléoprotérozoïque en palier (−48, bande −73/+22) ; snyder2016 ancré sur Kaufman (et non la médiane PhanDA). Non appliqué
  faute de preuve : PhanDA et tierney2022_petm dans un même groupe au PETM (sites DeepMIP dans PhanSST non vérifiés).
- **Zheng et al. 2026** (Nat. Commun. 17:5995, CIA) : 3ᵉ voix au Phanérozoïque, `depuis: 66000075` (une valeur par période :
  ne vote qu'où les autres voix sont à l'étage). Médianes recalculées sur Data S2 (le « med » publié en S3 est le milieu de
  l'étendue, pas une médiane). Centre = variante corrigée du K = borne chaude des auteurs. Bande du Phanérozoïque : 9 → 20 °C.
