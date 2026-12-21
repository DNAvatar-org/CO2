// File: CO2/static/ui/tuning_fenetre.js
// Desc: Fenêtre Tuning (à gauche de Bench) : les jauges du moteur (API_BILAN/demo/js/jauges_vue.js) sur le DATA de l'index.
//       Un glissé passe par sync_panels (applyTuningFromScie) : l'index l'applique et le diffuse à Science et au Bench, sans
//       relancer de calcul. À l'ouverture, la vue relit les jauges (Science a pu les changer).
// Version 1.4.0 — Histoire reçoit aussi le réglage proche ; ses boutons 📡 📐 passent par ceux de Tuning.
// Version 1.3.0 — le réglage en cours (📡 / 📐) est envoyé à Histoire (branches des scénarios).
// Version 1.2.0 — chaque réglage rafraîchit la fenêtre Calculs, qui reçoit les résultats 🧮 / 📡.
// Version 1.1.0 — équations rendues par MathJax à l'ouverture.
// Date: 2026-12-17
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const conteneur = () => document.getElementById('tuning-jauges');
    // Le réglage en cours (📡, 📐 ou null, jauges_vue.js) va à Histoire, qui montre les branches des scénarios de ce réglage ;
    // Histoire le redemande à son chargement (histoire:pret).
    // Histoire reçoit le réglage exact (📡, 📐 ou null : ✋ modifié à la main) et le réglage proche, dont elle montre l'orange.
    const posterReglage = () => document.getElementById('histoire-iframe').contentWindow.postMessage(
        { type: 'histoire:reglage', reglage: window.ETATS_REGLAGE.exact(), proche: window.ETATS_REGLAGE.proche(), logoPerso: window.ETATS_REGLAGE.LOGO_PERSO }, '*');
    window.addEventListener('jauges:reglage', posterReglage);
    // Les boutons 📡 📐 d'Histoire font ce que font ceux de Tuning (vue montée au démarrage, même fenêtre fermée).
    const BOUTONS = { '📡': '.jv-mesures', '📐': '.jv-pente' };
    window.addEventListener('message', (e) => {
        if (e.data.type === 'histoire:pret') posterReglage();
        if (e.data.type === 'histoire:poserReglage') conteneur().querySelector(BOUTONS[e.data.reglage]).click();
    });
    window.TUNING_FENETRE = {
        /** Construit les jauges (initAfterLoad, loader_panels.js : DATA et sync_panels prêts). */
        monter() {
            window.JAUGES_VUE.monter(conteneur(), function (bary) {
                window.applyTuningFromScie({ baryByGroup: bary, run: false });
                window.CALCULS_FENETRE.rafraichir();
            });
        },
        /** À l'ouverture : relit les jauges, et MathJax (chargé par l'index) rend les équations. */
        rafraichir() {
            window.JAUGES_VUE.rafraichir(conteneur());
            window.MathJax.typesetPromise([conteneur()]);
        }
    };
})();
