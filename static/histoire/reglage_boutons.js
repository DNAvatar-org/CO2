// File: CO2/static/histoire/reglage_boutons.js
// Desc: Le réglage des jauges dans Histoire, sous le titre : les boutons 📡 CERES et 📐 min∂ (les mêmes que ceux de la
//       fenêtre Tuning, à qui l'index les transmet : static/ui/tuning_fenetre.js), allumés quand les jauges sont leur réglage, et
//       ✋ allumé quand elles sont modifiées à la main (l'orange montrée est alors celle du réglage le plus proche).
// Version 1.1.0 — « Équerre » renommé « min∂ ». fiche : API_BILAN/doc/WIP/r213_tropopause_zones.md § Étape 34.
// Version 1.0.0 — fiche : API_BILAN/doc/WIP/r213_tropopause_zones.md § Étape 30
// Date: [December 21, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const H = window.HISTOIRE;
    const boite = document.createElement('div');
    boite.id = 'reglage';
    boite.innerHTML = '<button type="button" data-reglage="📡" title="📡 CERES : les jauges qui collent le mieux aux flux mesurés au sommet (CERES) et aux températures MSU, par zone, à la température mesurée">📡 CERES</button>'
        + '<button type="button" data-reglage="📐" title="📐 min∂ : les jauges de la pente la plus douce (le moins de réchauffement pour le même effet de serre ajouté)">📐 min∂</button>'
        + '<span class="perso" title="jauges modifiées à la main : l\'orange montrée est celle du réglage le plus proche"></span>';
    document.body.appendChild(boite);
    boite.addEventListener('click', function (e) {
        if (!('reglage' in e.target.dataset)) return;
        window.parent.postMessage({ type: 'histoire:poserReglage', reglage: e.target.dataset.reglage }, '*');
    });
    /** Allume le bouton du réglage exact, ou ✋ (H.reglage, posé par main.js à chaque histoire:reglage). */
    H.afficherReglage = function () {
        boite.querySelectorAll('button').forEach(function (b) { b.classList.toggle('allume', b.dataset.reglage === H.reglage); });
        const perso = boite.querySelector('.perso');
        perso.textContent = H.LOGO_PERSO;   // logo de l'index (ui/etats_reglage.js), reçu avec le réglage
        perso.classList.toggle('allume', H.reglage === null);
    };
})();
