// File: organigramme/pictos_gaz.js
// Desc: Bouton provisoire : les gaz de l'organigramme (CO₂, CH₄, H₂O, N₂O, O₃) en molécules (X.png)
//       ou en images représentatives (_X.png). Change la config des nœuds ET l'image déjà posée,
//       pour qu'un organigramme reconstruit garde le mode choisi.
// Version 1.3.0 — le mode vaut aussi pour les boutons d'événement (pictosMolecules) ; 1.2.0 : images par défaut ; 💈 propose les images, ⚛️ les molécules ; rangé à droite de Précision (main.js poserBandeauBas)
// Date: [December 03, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan

// Contrat : script classique, chargé APRÈS organigramme/configOrganigramme.js et organigramme/organigramme.js.

(function () {
    'use strict';

    // id du nœud (configOrganigramme.nodes) → nom de l'image dans fonts/pics/
    const PICTOS_GAZ = { co2: 'CO2', methane: 'CH4', h2o: 'H2O', n2o: 'N2O', o3: 'O3' };
    const nodes = window.configOrganigramme.nodes;
    let molecules = false;   // par défaut les images (configOrganigramme : fonts/pics/_X.png)

    function basculerPictosGaz() {
        molecules = !molecules;
        const prefixe = molecules ? '' : '_';
        for (const id in PICTOS_GAZ) {
            const chemin = 'fonts/pics/' + prefixe + PICTOS_GAZ[id] + '.png';
            nodes.find(n => n.id === id).logo = chemin;
            document.querySelector('#cell-' + id + ' .flux-circle-bg img').src = chemin;
        }
        const bouton = document.getElementById('pictos-gaz-btn');
        // Le bouton montre le mode qu'il propose : 💈 (images) quand les gaz sont en molécules, ⚛️ (molécules) sinon.
        bouton.textContent = molecules ? '💈' : '⚛️';
        bouton.setAttribute('data-tooltip', molecules ? 'Afficher les gaz en images' : 'Afficher les gaz en molécules');
        window.updateEpochActions();   // boutons d'événement : png en mode dessins, emoji en mode molécules (timeline/events.js)
    }

    window.basculerPictosGaz = basculerPictosGaz;
    /** Mode molécules (true) ou dessins (false) : les gaz, et les boutons d'événement qui ont une image. */
    window.pictosMolecules = function () { return molecules; };
})();
