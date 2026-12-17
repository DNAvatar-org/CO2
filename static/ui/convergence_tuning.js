// File: CO2/static/ui/convergence_tuning.js
// Desc: 📡 calage CERES (fenêtre Tuning) : les jauges les plus près de CERES (API_BILAN/demo/js/calage_ceres.js, calerANet) dont le
//       moteur, calculé pour de vrai sur l'époque affichée, arrive à la température voulue. L'inconnue est l'écart de bilan au
//       globe à T mesurée (moteur − CERES, W/m²) : le calage le tient exactement, le calcul réel dit où le moteur s'équilibre. Pas
//       par sécante tant que la cible n'est pas encadrée, puis fausse position bornée (dichotomie si elle stagne).
// Version 1.1.0 — porté par le bouton 📡 calage CERES ; jauges en borne gardées par calcul.
// Version 1.0.0
// Date: 2026-12-17
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const TOLERANCE_K = 0.05;    // [K] arrêt : sous le bruit du solveur (METHODE règle 5)
    const CALCULS_MAX = 8;
    const LAMBDA = 1.33;         // [W/m²/K] premier pas seulement (δT = δF / 1,33, sensibilité du moteur à T fixée) ; ensuite la sécante
    const PAS_MAX = 3;           // [W/m²] un pas de sécante ne dépasse pas cela

    /** Clic sur l'époque affichée (même chemin qu'un clic de la frise) ; rend la température calculée en °C. */
    async function calculer() {
        const avant = window.SYNC_STATE.runningCompute, t0 = performance.now();
        document.querySelector('.epoch-btn[data-epoch="' + window.DATA['📜']['🗿'] + '"]').click();
        while (window.SYNC_STATE.runningCompute === avant) {
            if (performance.now() - t0 > 20000) throw new Error('[CONVERGENCE_TUNING] le clic d\'époque n\'a lancé aucun calcul');
            await new Promise(function (r) { setTimeout(r, 200); });
        }
        await window.SYNC_STATE.runningCompute;
        return window.DATA['🧮']['🧮🌡️'] - window.CONST.T0_WATER;
    }

    let enCours = false;
    /** poser(pct) applique un réglage ; suivi(R) reçoit l'avancement { cible, epoque, pas: [{ dnet, T, bornes }], fini }. */
    async function lancer(cible, poser, suivi) {
        if (enCours) throw new Error('[CONVERGENCE_TUNING] une convergence est déjà en cours');
        enCours = true;
        const R = { cible: cible, epoque: window.DATA['📜']['🗿'], pas: [], fini: false };
        const essai = async function (dnet) {
            const C = window.CALAGE_CERES.calerANet(dnet);
            poser(C.pct);
            const p = { dnet: dnet, T: null, bornes: C.bornes.length, bornesNoms: C.bornes, pct: C.pct };
            R.pas.push(p);
            suivi(R);
            p.T = await calculer();
            suivi(R);
            return p;
        };
        try {
            let p = await essai(0), bas = null, haut = null;   // bas : T sous la cible, haut : au-dessus
            for (let n = 1; n < CALCULS_MAX && Math.abs(p.T - cible) > TOLERANCE_K; n++) {
                if (p.T < cible) bas = p; else haut = p;
                let x;
                if (bas !== null && haut !== null) {
                    x = bas.dnet + (cible - bas.T) * (haut.dnet - bas.dnet) / (haut.T - bas.T);
                    const marge = 0.1 * Math.abs(haut.dnet - bas.dnet);   // fausse position qui colle à un bord : dichotomie
                    if (Math.abs(x - bas.dnet) < marge || Math.abs(x - haut.dnet) < marge) x = (bas.dnet + haut.dnet) / 2;
                } else {
                    const q = R.pas.length > 1 ? R.pas[R.pas.length - 2] : null;
                    const pente = q !== null && Math.abs(p.T - q.T) > 0.01 ? (p.dnet - q.dnet) / (p.T - q.T) : LAMBDA;
                    x = p.dnet + Math.max(-PAS_MAX, Math.min(PAS_MAX, (cible - p.T) * Math.max(0.3, pente)));
                }
                p = await essai(x);
            }
            const meilleur = R.pas.slice().sort(function (a, b) { return Math.abs(a.T - cible) - Math.abs(b.T - cible); })[0];
            if (meilleur !== p) { poser(meilleur.pct); meilleur.T = await calculer(); }   // le moteur affiché est celui du réglage gardé
            R.meilleur = meilleur;
            R.fini = true;
            suivi(R);
        } finally {
            enCours = false;
        }
    }

    window.CONVERGENCE_TUNING = { lancer: lancer, enCours: function () { return enCours; } };
})();
