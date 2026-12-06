// File: CO2/scripts/cyan/page/js/main.js
// Desc: Démarrage : couleurs, construction de la nouvelle cyan (construction.js), légende, interactions, premier dessin.
// Version 2.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    const C = window.CYAN;
    C.SERIES.forEach((s, i) => { s.couleur = C.PALETTE[i % C.PALETTE.length]; C.ETAT.visibles[s.id] = true; });
    C.construire();
    C.CANVAS = document.getElementById('graphe');
    // Vue dans l'adresse : index.html#t_vieux,t_jeune (années avant 2025), ex. #30000,0
    if (location.hash.length > 1) { const [a, b] = location.hash.slice(1).split(',').map(Number); C.ETAT.t0 = a; C.ETAT.t1 = b; C.borner(); }
    C.legende(); C.brancher(); C.dessiner();
})();
