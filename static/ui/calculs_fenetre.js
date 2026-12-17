// File: CO2/static/ui/calculs_fenetre.js
// Desc: Fenêtre Calculs (onglet ISS en fond) : le détail du calcul en cours, hiérarchisé (une ligne par calcul radiatif, son
//       détail 🧮 / 🧲 / 📛 au clic ; static/shell.js le lui passe), puis le réglage face à CERES, les réglages gardés et les
//       résultats 🧮 / 📡 (API_BILAN/demo/js/calculs_vue.js). À part des autres fenêtres : elle reste ouverte avec elles, posée à
//       gauche sous la rangée des titres, son titre à gauche de Spectrale derrière un trait. Elle s'ouvre seule au début d'un
//       calcul et se referme seule à la fin, sauf si on l'avait ouverte soi-même ; un clic sur son titre la rouvre.
// Version 1.1.0 — détail hiérarchisé du calcul en cours, ouverture et fermeture seules.
// Version 1.0.0
// Date: 2026-12-17
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const MARGE = 8, HAUTEUR_RANGEE = 20, BOUTONS_BAS = 46, FROLE = 4, LARGEUR = 620;   // [px] comme static/ui/fenetres.js
    const panneau = () => document.getElementById('calculs-panel');
    const contenu = () => document.getElementById('calculs-contenu');
    const etapes = () => document.getElementById('calculs-etapes');
    let seule = false;   // ouverte par le calcul (elle se refermera à sa fin), pas par un clic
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
            etapes().addEventListener('click', function (e) {
                const tete = e.target.closest('.iteration-header');
                if (tete !== null) tete.parentElement.classList.toggle('deplie');
            });
            window.IO_LISTENER.on('compute:done', function () {
                etapes().classList.add('fini');
                if (seule && ouverte()) window.CALCULS_FENETRE.basculer();
                seule = false;
            }, 'calculs_fenetre');
        },
        /** Début d'un calcul (static/shell.js, clearConvergenceTrace) : trace vidée, fenêtre ouverte si elle ne l'était pas. */
        debut() {
            etapes().innerHTML = '<h3>⏳ Calcul en cours</h3>';
            etapes().classList.remove('fini');
            if (!ouverte()) { this.basculer(); seule = true; }
        },
        /** Un pas de convergence (HTML de buildStepHtmlForConvergence : en-tête + détail), en tête de la trace. */
        etape(html) {
            etapes().querySelector('h3').insertAdjacentHTML('afterend', '<div class="cv-etape">' + html + '</div>');   // le plus récent en tête
            if (ouverte()) panneau().querySelector('.calculs-defile').scrollTop = 0;
        },
        basculer() {
            seule = false;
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
