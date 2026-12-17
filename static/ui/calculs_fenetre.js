// File: CO2/static/ui/calculs_fenetre.js
// Desc: Fenêtre Calculs (onglet ISS en fond) : la compensation du réglage courant face à CERES, les réglages gardés et les
//       résultats des boutons 🧮 / 📡 (API_BILAN/demo/js/calculs_vue.js). À part des autres fenêtres : elle reste ouverte avec
//       elles, posée à gauche sous la rangée des titres, son titre à gauche de Spectrale derrière un trait.
// Version 1.0.0
// Date: 2026-12-17
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const MARGE = 8, HAUTEUR_RANGEE = 20, BOUTONS_BAS = 46, FROLE = 4, LARGEUR = 620;   // [px] comme static/ui/fenetres.js
    const panneau = () => document.getElementById('calculs-panel');
    const contenu = () => document.getElementById('calculs-contenu');
    const titre = () => document.querySelector('.fenetre-tete[data-calculs]');
    const ouverte = () => panneau().classList.contains('ouverte');

    /** À gauche du panneau ISS, sous la rangée des titres, jusqu'au-dessus de ⓒ. */
    function poser() {
        const page = document.getElementById('iss-panel').getBoundingClientRect(), s = panneau().style;
        const haut = page.top + MARGE + HAUTEUR_RANGEE + MARGE;
        s.left = (page.left + MARGE) + 'px';
        s.top = haut + 'px';
        s.width = Math.min(LARGEUR, page.width - 2 * MARGE) + 'px';
        s.height = (page.bottom - BOUTONS_BAS - FROLE - haut) + 'px';
    }

    window.CALCULS_FENETRE = {
        /** Construit la vue (initAfterLoad, loader_panels.js). Un réglage rappelé passe par sync_panels, et Tuning le relit. */
        monter() {
            window.CALCULS_VUE.monter(contenu(), function (bary) {
                window.applyTuningFromScie({ baryByGroup: bary, run: false });
                window.JAUGES_VUE.rafraichir(document.getElementById('tuning-jauges'));
            });
            window.addEventListener('resize', function () { if (ouverte()) poser(); });
        },
        basculer() {
            panneau().classList.toggle('ouverte');
            titre().classList.toggle('deplie', ouverte());
            if (ouverte()) { poser(); window.CALCULS_VUE.rafraichir(contenu()); }
        },
        /** Après chaque réglage des jauges : la compensation suit. */
        rafraichir() {
            if (ouverte()) window.CALCULS_VUE.rafraichir(contenu());
        },
        /** Résultat d'un bouton 🧮 / 📡 de la fenêtre Tuning : la fenêtre s'ouvre dessus. */
        afficher(nom, resultat) {
            window.CALCULS_VUE.resultat(nom, resultat);
            if (!ouverte()) this.basculer();
            window.CALCULS_VUE.rafraichir(contenu());
        }
    };
})();
