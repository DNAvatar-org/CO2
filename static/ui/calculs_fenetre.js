// File: CO2/static/ui/calculs_fenetre.js
// Desc: Fenêtre Calculs (onglet ISS en fond), à part des autres : elle reste ouverte avec elles, posée à gauche sous la rangée
//       des titres, son titre à gauche de Spectrale derrière un trait. En tête les étapes de chaque calcul (static/ui/journal_calcul.js,
//       qui l'ouvre au début d'un calcul et la referme à sa fin, ou à un clic sur son titre), puis le réglage face à CERES, les
//       réglages gardés et les résultats 🧮 / 📡 (API_BILAN/demo/js/calculs_vue.js).
// Version 1.4.0 — le réglage CERES (compensation et calculs des jauges) fermé au départ.
// Version 1.3.0 — étapes et réglage CERES fermables chacun par un bouton −/+.
// Version 1.2.0 — les étapes du journal du moteur (la trace de Science retirée) ; ouverture par journal_calcul.js.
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
            const tete = contenu().querySelector('.jv-tete');
            tete.insertAdjacentHTML('afterbegin', '<button type="button" class="calculs-plie" data-cible="calculs-contenu" title="Fermer / ouvrir le réglage face à CERES">+</button>');
            contenu().classList.add('fermee');   // fermé au départ : les étapes prennent la fenêtre
            panneau().addEventListener('click', function (e) {
                if (!e.target.classList.contains('calculs-plie')) return;
                const ferme = document.getElementById(e.target.dataset.cible).classList.toggle('fermee');
                e.target.textContent = ferme ? '+' : '−';
            });
            window.addEventListener('resize', function () { if (ouverte()) poser(); });
        },
        ouverte: ouverte,
        /** Ouvre (true) ou ferme (false) ; c'est journal_calcul.js qui décide (calcul, clic sur le titre, Échap). */
        montrer(oui) {
            panneau().classList.toggle('ouverte', oui);
            titre().classList.toggle('deplie', oui);
            if (oui) { poser(); window.CALCULS_VUE.rafraichir(contenu()); }
        },
        /** Après chaque réglage des jauges : la compensation suit. */
        rafraichir() {
            if (ouverte()) window.CALCULS_VUE.rafraichir(contenu());
        },
    };
})();
