// File: CO2/static/ui/etats_reglage.js
// Desc: Le réglage (📐 Équerre ou 📡 CERES) dont les jauges en cours sont les plus proches, et ce qu'il change au départ des
//       clics : un clic frise sur une époque que la fin de chaîne du réglage traverse (🦣, 🛖, 🚂, 📱) part de l'état où CETTE
//       chaîne y arrive (graine, océan profond, calottes, intérieur : static/etats_orange/reglages.js) au lieu de celui de la
//       chaîne complète (config/etats_chaine.js) ; le point magenta tombe ainsi sur l'orange du réglage. Le 🎢 part de même de
//       son orange (orange_rejouer.js).
// Version 1.0.0 — fiche : API_BILAN/doc/WIP/r213_tropopause_zones.md § Étape 29
// Date: [December 21, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.ETATS_REGLAGE = (function () {
    'use strict';
    const R = window.ETATS_ORANGE.reglages;
    // Les entrées de la chaîne complète que les réglages remplacent, gardées pour revenir à elles quand le réglage change.
    const ORIGINE = {};
    for (const r of Object.keys(R.arrivees)) for (const ep of Object.keys(R.arrivees[r])) ORIGINE[ep] = window.ETATS_CHAINE[ep];

    /** Le réglage dont les jauges en cours sont les plus proches (somme des écarts en points) : des jauges retouchées restent
     *  sur la chaîne du réglage d'où elles viennent. */
    function proche() {
        const bg = window.DATA['🎚️'].baryByGroup, A = window.ACP_JAUGES;
        const ecart = (j) => Object.keys(j).reduce((s, k) => s + Math.abs(bg[k] - j[k]), 0);
        return ecart(A.JAUGES_PENTE) <= ecart(A.JAUGES_CERES) ? '📐' : '📡';
    }

    /** Avant un clic frise : les graines des époques traversées par la fin de chaîne du réglage proche sont les siennes. */
    function poserGraines() {
        const G = R.arrivees[proche()];
        for (const ep of Object.keys(ORIGINE)) window.ETATS_CHAINE[ep] = ep in G ? G[ep] : ORIGINE[ep];
    }

    return { proche: proche, poserGraines: poserGraines };
})();
