// File: CO2/static/ui/orange_rejouer.js
// Desc: Le petit bouton 🎢 de la frise (organigramme.js, à droite de la date de chaque époque sauf ⚫) : il rejoue l'arrivée de
//       la courbe orange dans l'époque. L'état ENTIER du point orange d'avant (DATA, puits, son point d'Histoire) est chargé
//       (static/etats_orange/NN.js, engendré avec les états d'époque par scripts/bench_headless/etats_chaine.py), remis sans
//       calcul comme une progression gardée (progression.js), puis le clic d'arrivée de la chaîne est joué comme un clic
//       d'événement (events.js jouerClic : tictime, passage animé dans l'époque). Sans ces fichiers (chaîne pas encore jouée),
//       le clic ne fait qu'une erreur en console.
// Version 1.1.0 — le clic rejoué garde les jauges de l'écran.
// Date: [December 18, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.ORANGE_REJOUER = (function () {
    'use strict';
    const O = window.ETATS_ORANGE;
    if (O.v !== window.EMBARQUE.etatVersion) console.error('[orange] static/etats_orange/ est de la version ' + O.v + ', le moteur de la ' + window.EMBARQUE.etatVersion + ' : relancer scripts/bench_headless/etats_chaine.py');

    /** L'état d'avant l'arrivée dans ep remis, les jauges de l'écran gardées (celles de l'état sont celles de la chaîne qui l'a
     *  engendré), puis son clic d'arrivée joué : la réponse de la chaîne au réglage en cours, sans la rejouer. */
    function jouer(ep) {
        const G = O.etats[ep], jauges = window.DATA['🎚️'];
        console.info('[orange] ' + ep + ' : depuis ' + G.depuis + ', clic ' + G.cle + ' ; la chaîne y arrivait à ' + (G.T - 273.15).toFixed(2) + ' °C');
        window.PROGRESSION.reprendre(G);
        window.DATA['🎚️'] = jauges;
        window.TUNING.fillDataTuningFromBary();
        window.jouerClic(G.cle);
    }

    return {
        /** Clic sur le 🎢 de l'époque ep : son état chargé à la première demande (~250 Ko), puis rejoué. */
        rejouer: function (ep) {
            if (!(ep in O.fichiers)) console.error('[orange] aucun point orange gardé pour ' + ep + ' : relancer scripts/bench_headless/etats_chaine.py');
            if (ep in O.etats) { jouer(ep); return; }
            const s = document.createElement('script');
            s.src = 'static/etats_orange/' + O.fichiers[ep];
            s.onload = function () { jouer(ep); };
            document.head.appendChild(s);
        }
    };
})();
