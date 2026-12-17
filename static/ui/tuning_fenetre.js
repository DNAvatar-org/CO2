// File: CO2/static/ui/tuning_fenetre.js
// Desc: Fenêtre Tuning (à gauche de Bench) : les jauges du moteur (API_BILAN/demo/js/jauges_vue.js) sur le DATA de l'index.
//       Un glissé passe par sync_panels (applyTuningFromScie) : l'index l'applique et le diffuse à Science et au Bench, sans
//       relancer de calcul. À l'ouverture, la vue relit les jauges (Science a pu les changer).
// Version 1.3.0 — 🎯 convergence (convergence_tuning.js).
// Version 1.2.0 — chaque réglage rafraîchit la fenêtre Calculs, qui reçoit les résultats 🧮 / 📡.
// Version 1.1.0 — équations rendues par MathJax à l'ouverture.
// Date: 2026-12-17
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const conteneur = () => document.getElementById('tuning-jauges');
    window.TUNING_FENETRE = {
        /** Construit les jauges (initAfterLoad, loader_panels.js : DATA et sync_panels prêts). */
        monter() {
            window.JAUGES_VUE.monter(conteneur(), function (bary) {
                window.applyTuningFromScie({ baryByGroup: bary, run: false });
                window.CALCULS_FENETRE.rafraichir();
            }, function (nom, resultat) { window.CALCULS_FENETRE.afficher(nom, resultat); }, function (cible, rafraichir) {
                const poser = function (bary) { window.applyTuningFromScie({ baryByGroup: bary, run: false }); rafraichir(); };
                return window.CONVERGENCE_TUNING.lancer(cible, poser, function (R) { window.CALCULS_FENETRE.afficher('convergence', R); });
            });
        },
        /** À l'ouverture : relit les jauges, et MathJax (chargé par l'index) rend les équations. */
        rafraichir() {
            window.JAUGES_VUE.rafraichir(conteneur());
            window.MathJax.typesetPromise([conteneur()]);
        }
    };
})();
