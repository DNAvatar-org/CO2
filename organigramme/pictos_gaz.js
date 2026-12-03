// File: organigramme/pictos_gaz.js
// Desc: Bouton provisoire : les gaz de l'organigramme (CO₂, CH₄, H₂O, N₂O, O₃) en molécules (X.png)
//       ou en images représentatives (_X.png). Change la config des nœuds ET l'image déjà posée,
//       pour qu'un organigramme reconstruit garde le mode choisi.
// Version 1.0.0
// Date: [December 03, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan

// Contrat : script classique, chargé APRÈS organigramme/configOrganigramme.js et organigramme/organigramme.js.

(function () {
    'use strict';

    // id du nœud (configOrganigramme.nodes) → nom de l'image dans fonts/pics/
    const PICTOS_GAZ = { co2: 'CO2', methane: 'CH4', h2o: 'H2O', n2o: 'N2O', o3: 'O3' };
    const nodes = window.configOrganigramme.nodes;
    let molecules = true;

    function basculerPictosGaz() {
        molecules = !molecules;
        const prefixe = molecules ? '' : '_';
        for (const id in PICTOS_GAZ) {
            const chemin = 'fonts/pics/' + prefixe + PICTOS_GAZ[id] + '.png';
            nodes.find(n => n.id === id).logo = chemin;
            document.querySelector('#cell-' + id + ' .flux-circle-bg img').src = chemin;
        }
        const bouton = document.getElementById('pictos-gaz-btn');
        bouton.textContent = molecules ? '⚛️' : '🐄';
        bouton.setAttribute('aria-pressed', String(molecules));
        bouton.setAttribute('data-tooltip', molecules ? 'Gaz en molécules — cliquer pour les images' : 'Gaz en images — cliquer pour les molécules');
    }

    window.basculerPictosGaz = basculerPictosGaz;
})();
