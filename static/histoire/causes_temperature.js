// File: CO2/static/histoire/causes_temperature.js
// Desc: CAUSES DOCUMENTÉES des écarts de la cyan à sa tendance, d'une année à l'autre : épisodes El Niño / La Niña (indice ONI
//       de la NOAA, _donnees_brutes/oni_noaa_cpc/) et éruption du Pinatubo. Le modèle calcule un équilibre forcé par clic : il ne
//       produit pas ces écarts. Une entrée par épisode : t0 → t1 [années avant 2025, bords des années civiles couvertes], son
//       nom, son statut ('mesuré' : épisode lu dans l'indice ; 'modèle' : chiffre de la source issu d'un modèle) et sa source.
//       droite : [t0, t1] de la tendance, droite des moindres carrés de la cyan ; l'écart affiché est calculé sur la cyan par
//       static/histoire/rendu_causes.js (aucun chiffre de température ici).
// Version 1.0.0
// Date: [December 15, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
window.HISTOIRE = window.HISTOIRE || {};
window.HISTOIRE.causesT = {
    droite: [55, 0],   // 1970 → 2025
    evenements: [
        { t0: 33.5, t1: 31.5, titre: 'Pinatubo (juin 1991)', lignes: ['voile de sulfate stratosphérique'], statut: 'modèle',
          src: 'charge stratosphérique ~5,4 Tg de soufre fin 1991 (Sukhodolov et al. 2018, modèle en accord avec HIRS) ; l\'indice ONI est positif en 1991–92 : ce creux n\'est pas une La Niña' },
        { t0: 27.5, t1: 26.5, titre: 'El Niño 1997–98', lignes: [], statut: 'mesuré',
          src: 'indice ONI (NOAA CPC), maximum +2,37 °C' },
        { t0: 26.5, t1: 24.5, titre: 'La Niña 1998–2000', lignes: [], statut: 'mesuré',
          src: 'indice ONI (NOAA CPC), minimum −1,53 °C' },
        { t0: 17.5, t1: 16.5, titre: 'La Niña 2007–08', lignes: [], statut: 'mesuré',
          src: 'indice ONI (NOAA CPC), minimum −1,76 °C' },
        { t0: 14.5, t1: 12.5, titre: 'La Niña 2010–12', lignes: [], statut: 'mesuré',
          src: 'indice ONI (NOAA CPC), minimum −1,57 °C' },
        { t0: 9.5, t1: 8.5, titre: 'El Niño 2015–16', lignes: [], statut: 'mesuré',
          src: 'indice ONI (NOAA CPC), maximum +2,59 °C' },
        { t0: 4.5, t1: 2.5, titre: 'La Niña 2020–22', lignes: [], statut: 'mesuré',
          src: 'indice ONI (NOAA CPC), minimum −1,11 °C' },
        { t0: 2.5, t1: 0.5, titre: 'El Niño 2023–24', lignes: [], statut: 'mesuré',
          src: 'indice ONI (NOAA CPC), maximum +1,99 °C' }
    ]
};
