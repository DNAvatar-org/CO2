// File: CO2/static/ui/orange_rejouer.js
// Desc: Le petit bouton 🎢 de la frise (organigramme.js, à droite de la date de chaque époque sauf ⚫) : il rejoue l'arrivée de
//       la courbe orange dans l'époque. L'état ENTIER du point orange d'avant (DATA, puits, son point d'Histoire) est chargé
//       (static/etats_orange/NN.js, engendré avec les états d'époque par scripts/bench_headless/etats_chaine.py), remis sans
//       calcul comme une progression gardée (progression.js), puis le clic d'arrivée de la chaîne est joué comme un clic
//       d'événement (events.js jouerClic : tictime, passage animé dans l'époque). Sans ces fichiers (chaîne pas encore jouée),
//       le clic ne fait qu'une erreur en console.
// Version 1.4.0 — départ de l'orange du réglage le plus proche des jauges en cours (📐 ou 📡, etats_orange/reglages.js).
//       Fiche : API_BILAN/doc/WIP/r213_tropopause_zones.md § Étape 29.
// Version 1.3.0 — le clic attend le dessin de l'état remis (bandeau de calcul gardé) ; 1.2.0 : état copié, fichier hors cache. 1.1.0 : jauges de l'écran gardées.
// Date: [December 18, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.ORANGE_REJOUER = (function () {
    'use strict';
    const O = window.ETATS_ORANGE;
    if (O.v !== window.EMBARQUE.etatVersion) console.error('[orange] static/etats_orange/ est de la version ' + O.v + ', le moteur de la ' + window.EMBARQUE.etatVersion + ' : relancer scripts/bench_headless/etats_chaine.py');
    if (O.reglages.v !== window.EMBARQUE.etatVersion) console.error('[orange] static/etats_orange/reglages.js est de la version ' + O.reglages.v + ', le moteur de la ' + window.EMBARQUE.etatVersion + ' : relancer fin_chaine.py puis etats_orange_reglages.py');

    /** L'état d'avant l'arrivée dans ep remis, les jauges de l'écran gardées (celles de l'état sont celles de la chaîne qui l'a
     *  engendré), puis son clic d'arrivée joué : la réponse de la chaîne au réglage en cours, sans la rejouer. */
    function jouer(cle) {
        const G = O.etats[cle], ep = G.ep, jauges = window.DATA['🎚️'];
        console.info('[orange] ' + ep + ' : depuis ' + G.depuis + ', clic ' + G.cle + ' ; la chaîne y arrivait à ' + (G.T - 273.15).toFixed(2) + ' °C');
        // Le clic attend la fin du dessin de l'état remis (flux:lastDrawn, émis par reprendre, tout de suite ou après le
        // spectre) : sinon ce dessin finit pendant le calcul et en cache le bandeau (loader_panels.js).
        const IO = window.IO_LISTENER;
        const cliquer = function () {
            IO.off('flux:lastDrawn', cliquer);
            window.DATA['🎚️'] = jauges;
            window.TUNING.fillDataTuningFromBary();
            window.jouerClic(G.cle);
        };
        IO.on('flux:lastDrawn', cliquer, 'orange_rejouer');
        // Une COPIE de l'état : reprendre pose ses objets dans DATA, que le calcul réécrit ; l'état gardé doit rester celui du
        // point orange pour le 🎢 suivant.
        window.PROGRESSION.reprendre(structuredClone(G));
    }

    return {
        /** Clic sur le 🎢 de l'époque ep : son état chargé à la première demande (~250 Ko), puis rejoué. */
        rejouer: function (ep) {
            if (!(ep in O.fichiers)) console.error('[orange] aucun point orange gardé pour ' + ep + ' : relancer scripts/bench_headless/etats_chaine.py');
            // Une époque que la fin de chaîne du réglage traverse part de SON orange (clé « 📐 📱 ») ; les autres, de la chaîne complète.
            const r = window.ETATS_REGLAGE.proche(), F = O.reglages.fichiers[r];
            const cle = ep in F ? r + ' ' + ep : ep, fichier = ep in F ? F[ep] : O.fichiers[ep];
            if (cle in O.etats) { jouer(cle); return; }
            const s = document.createElement('script');
            // Hors cache : le fichier garde son nom d'une chaîne à l'autre (etats_chaine.py) ; ~250 Ko, une fois par page et par époque.
            s.src = 'static/etats_orange/' + fichier + '?' + Date.now();
            s.onload = function () { jouer(cle); };
            document.head.appendChild(s);
        }
    };
})();
