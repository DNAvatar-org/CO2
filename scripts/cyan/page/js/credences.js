// File: CO2/scripts/cyan/page/js/credences.js
// Desc: LE TERRITOIRE DES DÉCISIONS de la cyan, une ligne par série : rôle (vote / repère), groupe de dépendance (une voix par
//       groupe), crédence en % (PROPOSITION de l'IA, à laquelle l'utilisateur s'en remet : SOURCES.md § 6) et sa raison. Lu par
//       construction.js et par la page (légende). Rôles : 'vote' ; 'modele' (repère : un modèle de climat ne juge pas un
//       modèle) ; 'derivee' (construite sur d'autres séries de la liste) ; 'locale' (pas une moyenne globale : série locale, ou
//       borne seule tirée d'indices locaux) ; 'composante' (contenue dans une autre série qui vote) ; 'controle' (mer seule ou
//       peau : contrôle de pente, le niveau n'a pas de sens) ; 'evenement' (plus court que le pas de grille : montré, ne vote
//       pas). groupe = nom, ou [[t_max, nom], …] quand la dépendance change avec l'âge (t en années avant 2025) ; depuis = âge
//       minimal du vote (série en tranches longues) ; cede = groupes devant lesquels la série se tait ; bordsDates = contrainte
//       dont les bords de palier sont des dates publiées (U-Pb) : le palier ne vote pas hors de ses dates, qui sont tracées.
// Version 1.3.0 — bordsDates.
// Date: [December 10, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.CYAN = window.CYAN || {};
window.CYAN.CREDENCES = {
    // ── Instrumental : UNE voix — mêmes relevés bruts (ICOADS, GHCN) ; seules les corrections de biais, l'homogénéisation et
    //    l'interpolation diffèrent : leur enveloppe est l'incertitude structurelle ; ERA5 assimile une partie des mêmes observations ──
    hadcrut5: { role: 'vote', groupe: 'instrumental', credence: 95, pourquoi: 'mesure directe, stations + navires/bouées ; σ d\'ensemble publié' },
    berkeley_earth: { role: 'vote', groupe: 'instrumental', credence: 95, pourquoi: 'mesure directe ; même océan que HadCRUT5' },
    gistemp_v4: { role: 'vote', groupe: 'instrumental', credence: 95, pourquoi: 'mesure directe ; σ de Lenssen 2019' },
    noaaglobaltemp_v6: { role: 'vote', groupe: 'instrumental', credence: 90, pourquoi: 'mesure directe, mêmes entrées que GISTEMP ; aucun σ publié' },
    era5_c3s: { role: 'vote', groupe: 'instrumental', credence: 85, pourquoi: 'réanalyse : observations assimilées dans un modèle de prévision ; seule série absolue' },
    instrumental_copernicus: { role: 'derivee', groupe: 'reanalyse', credence: 85, pourquoi: 'courbe de litterature.js : ERA5 + pente satellite, construite sur les séries ci-dessus' },
    absolu_estimations: { role: 'derivee', groupe: 'absolu', credence: 70, pourquoi: 'niveaux absolus publiés (Berkeley, Jones, ERA5) : ils fixent le niveau, pas la courbe' },
    // ── Instrumental : contrôles de pente (autre grandeur, ne votent pas) ──
    hadsst4: { role: 'controle', groupe: 'HadSST4', credence: 90, pourquoi: 'mer seule, sans aucune station : contrôle de l\'effet urbain sur la pente ; c\'est la partie océan de hadcrut5 et berkeley_earth' },
    ersst_v5: { role: 'controle', groupe: 'GHCN-ERSST', credence: 85, pourquoi: 'mer seule, interpolée (sous la banquise SST quasi fixe) ; partie océan de gistemp_v4 et noaaglobaltemp_v6 ; aucun σ publié' },
    airs_peau: { role: 'controle', groupe: 'AIRS', credence: 60, pourquoi: 'satellite, indépendant des stations ; température de PEAU, pas l\'air à 2 m ; v7 non validée (pente 2003–2017 −40 % sous v6) ; dérive d\'Aqua après 2023' },
    // ── Holocène et déglaciation ──
    kaufman2020: { role: 'vote', groupe: 'stacks', credence: 70, pourquoi: 'traceurs, 5 méthodes de mise en pile, 1 319 séries ; biais saisonnier débattu (Bova 2021)' },
    shakun2012: { role: 'locale', groupe: 'stacks', credence: 60, pourquoi: '80 séries locales moyennées par aire, NON mises à l\'échelle d\'une GMST (amplitude glaciaire −3,55 °C à 22 ka, plus faible que celle des reconstructions globales) ; mêmes auteurs et carottes que clark2024' },
    osman2021: { role: 'vote', groupe: 'iCESM', credence: 55, pourquoi: 'assimilation : traceurs + modèle iCESM ; son niveau absolu est celui du modèle' },
    tierney2020: { role: 'vote', groupe: 'iCESM', credence: 55, pourquoi: 'assimilation, mêmes auteurs et modèle qu\'Osman ; son niveau est ancré par Kaufman (groupe stacks)' },
    annan2022: { role: 'vote', groupe: 'annan', credence: 60, pourquoi: 'traceurs + ensemble de modèles PMIP ; partage TEA20 (1 compilation sur 3) avec iCESM, prior différent, résultat différent de 1,6 °C' },
    // ── Quaternaire et Pliocène ──
    snyder2016: { role: 'vote', groupe: 'SST-echelle', credence: 50, pourquoi: 'SST mises à l\'échelle globale par un facteur tiré de modèles ; série de litterature.js' },
    clark2024: { role: 'vote', groupe: 'SST-echelle', credence: 60, pourquoi: '128 SST, facteur d\'échelle dépendant de l\'état, ±1σ publié' },
    friedrich2016_traceurs: { role: 'vote', groupe: 'SST-echelle', credence: 45, pourquoi: '14 séries longues seulement ; amplitude recalée sur un modèle' },
    friedrich2016_loveclim: { role: 'modele', groupe: 'loveclim', credence: 30, pourquoi: 'modèle de climat LOVECLIM : repère' },
    haywood2020_pliomip2: { role: 'modele', groupe: 'pliomip', credence: 40, pourquoi: 'ensemble de modèles PlioMIP2 : repère' },
    mcclymont2020_pliovar: { role: 'locale', groupe: 'pliovar', credence: 60, pourquoi: 'SST seule (GMSST), pas une GMST' },
    hansen2013: { role: 'vote', groupe: 'benthique', credence: 45, pourquoi: 'δ18O benthique → T par des relations simples (glace, fond → surface) ; amplitude imposée (DMG −4,5 °C, facteur Pliocène tiré de PlioMIP1) ; pas de σ publié' },
    // ── Cénozoïque ──
    hansen2013_cenozoique: { role: 'vote', groupe: 'benthique', credence: 45, pourquoi: 'suite de hansen2013, mêmes relations' },
    westerhold2020_cenogrid: { role: 'vote', groupe: 'benthique', credence: 35, pourquoi: 'δ18O CENOGRID (mesure plus récente que Zachos 2008) converti par NOUS avec les équations de Hansen ; niveau publié par personne : traité en anomalie, sa moyenne 0–5 ka mise sur le préindustriel + Kaufman (choix du projet) ; son écart à Hansen (−1,0 à +1,7 °C selon l\'époque, moyennes pondérées par le temps) est l\'incertitude de la méthode benthique, que la bande doit porter' },
    inglis2020: { role: 'vote', groupe: 'DeepMIP', credence: 60, pourquoi: 'six méthodes mises en commun (surface, fond, mixte) ; Ddeep-1 repose sur le δ18O benthique comme Hansen (1 méthode sur 6)' },
    inglis2020_dsurf1: { role: 'composante', groupe: 'DeepMIP', credence: 55, pourquoi: 'contenue dans inglis2020' },
    inglis2020_dsurf2: { role: 'composante', groupe: 'DeepMIP', credence: 40, pourquoi: 'contenue dans inglis2020 ; σ ≈ 9 °C' },
    inglis2020_dsurf3: { role: 'composante', groupe: 'DeepMIP', credence: 55, pourquoi: 'contenue dans inglis2020' },
    inglis2020_dsurf4: { role: 'composante', groupe: 'DeepMIP', credence: 55, pourquoi: 'contenue dans inglis2020' },
    inglis2020_ddeep1: { role: 'composante', groupe: 'DeepMIP', credence: 55, pourquoi: 'contenue dans inglis2020' },
    inglis2020_dcomb1: { role: 'composante', groupe: 'DeepMIP', credence: 55, pourquoi: 'contenue dans inglis2020' },
    burke2018: { role: 'vote', groupe: 'DeepMIP', credence: 45, pourquoi: 'version antérieure de la méthode Dsurf1 d\'Inglis' },
    tierney2022_petm: { role: 'vote', groupe: 'DeepMIP', credence: 55, pourquoi: 'assimilation au PETM, SST DeepMIP en grande partie communes avec Inglis ; deux tranches (avant, pendant), chacune à sa date ; la date de la première (56,1 Ma) est posée par le projet, 100 ka avant le PETM : non publiée' },
    // ── Phanérozoïque ──
    phanda_judd2024: { role: 'vote', groupe: 'd18O-phan', cede: ['phanda-petm'], credence: 50, pourquoi: 'assimilation de SST (PhanSST) dans HadCM3L, le modèle de Valdes : vote faute de mieux, sa dépendance au modèle couverte par la largeur de bande ; aucune donnée continentale' },
    phanda_judd2024_petm: { role: 'vote', groupe: 'phanda-petm', credence: 50, pourquoi: 'la tranche PETM de PhanDA (55,7–56 Ma), en palier : elle vote sur sa fenêtre de 0,3 Ma et pas au-delà ; les étages de PhanDA lui cèdent' },
    scotese2021_kpg: { role: 'evenement', groupe: 'scotese', credence: 20, pourquoi: 'hiver d\'impact K/Pg : valeur posée par les auteurs (8,4 °C), des décennies, environ trois ordres de grandeur sous le pas de grille ; les auteurs disent ces excursions mal résolues par leur échelle : repère, choix du projet' },
    scotese2021: { role: 'vote', groupe: [[65e6, 'benthique'], [Infinity, 'scotese']], credence: 35, pourquoi: 'ceintures de Köppen (lithologie) + correction δ18O tropical lissé (Song 2019, aussi dans PhanSST), retouché à la main ; pas de HadCM3L ; aucun σ publié' },
    zheng2026: { role: 'vote', groupe: 'zheng-CIA', depuis: 66000075, credence: 40, pourquoi: 'altération chimique (CIA) de 18 368 roches : aucun δ18O, indépendant des données de PhanDA et de Scotese ; mais passage local → global par HadCM3L ; une valeur par PÉRIODE (25–79 Ma pour celles qui votent) dont la bande (dispersion des échantillons) couvre la variabilité dans la période : ne vote qu\'avant 66 Ma, où les autres voix sont à l\'étage ; centre = borne chaude des auteurs (CIA corrigé du K)' },
    grossman_joachimski2022: { role: 'locale', groupe: 'd18O-phan', credence: 55, pourquoi: 'SST tropicale, pas une GMST' },
    valdes2021_foster: { role: 'modele', groupe: 'HadCM3L', credence: 30, pourquoi: 'modèle HadCM3L forcé par un CO2 supposé : repère' },
    valdes2021_lisse: { role: 'modele', groupe: 'HadCM3L', credence: 30, pourquoi: 'même modèle, autre CO2 : repère' },
    // ── Précambrien et Hadéen ──
    kt2018: { role: 'vote', groupe: 'kt2018', cede: ['snowball-cryo', 'snowball-paleo'], credence: 35, pourquoi: 'modèle du cycle du carbone ; vote par décision (seule courbe globale du Précambrien) ; ignore les glaciations : cède aux fenêtres datées' },
    paleoproterozoique_fenetre: { role: 'vote', groupe: 'snowball-paleo', credence: 30, bordsDates: true, pourquoi: 'glaciation datée ; T = modèles publiés (Pierrehumbert 2005) ; série de litterature.js' },
    cryogenien_fenetre: { role: 'vote', groupe: 'snowball-cryo', credence: 35, bordsDates: true, pourquoi: 'snowballs datés (U-Pb ; l\'entrée du Marinoen est publiée entre 649,9 et 639,0 Ma, la série en prend la borne jeune) ; T = modèles publiés ; série de litterature.js' },
    hadeen_ancres: { role: 'vote', groupe: 'hadeen', credence: 25, pourquoi: 'équations et ordres de grandeur (corps noir, Zahnle 2010) ; série de litterature.js' },
    catling_zahnle2020_glaciations: { role: 'locale', groupe: 'glaciations-archeennes', credence: 50, pourquoi: 'plafonds tirés de dépôts glaciaires locaux (trois dates) : ils bornent la moyenne globale, ne fixent pas de valeur ; aucune ligne complète, donc aucune voix' },
    knauth_lowe2003: { role: 'locale', groupe: 'cherts-chauds', credence: 25, pourquoi: 'chert local ; δ18O de l\'eau de mer supposé' },
    robert_chaussidon2006: { role: 'locale', groupe: 'cherts-chauds', credence: 25, pourquoi: 'chert local ; valeur sans fourchette' },
    tartese2017: { role: 'locale', groupe: 'cherts-chauds', credence: 25, pourquoi: 'δ18O maximal des cherts + 3 ‰ : borne construite' },
    lowe2020: { role: 'locale', groupe: 'cherts-chauds', credence: 30, pourquoi: 'un seul chert (Buck Reef)' },
    blake2010: { role: 'locale', groupe: 'tempere', credence: 40, pourquoi: 'phosphates, plafond' },
    hren2009: { role: 'locale', groupe: 'tempere', credence: 40, pourquoi: 'δD + δ18O des cherts, plafond' },
    marty2018: { role: 'locale', groupe: 'tempere', credence: 35, pourquoi: 'gaz nobles des inclusions, un site' }
};
