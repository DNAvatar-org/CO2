// File: CO2/scripts/cyan/page/js/main.js
// Desc: Démarrage : couleurs, panneaux, légende, premier dessin ; redessin au redimensionnement.
// Version 1.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    const C = window.CYAN;
    // Une série qui n'est pas une moyenne globale (grandeur « autre… » ou SST seule) est tracée pâle : c'est un repère, pas une GMST.
    C.SERIES.forEach((s, i) => { s.couleur = C.PALETTE[i % C.PALETTE.length]; s.globale = !/^(autre|GMSST)/.test(s.grandeur); C.ETAT.visibles[s.id] = true; });
    const zone = document.getElementById('panneaux');
    for (const P of C.PANNEAUX) {
        const d = document.createElement('div'); d.className = 'panneau';
        d.innerHTML = '<h2>' + P.titre + '</h2>';
        P.canvas = document.createElement('canvas'); d.appendChild(P.canvas); zone.appendChild(d);
        C.survol(P);
    }
    C.toutDessiner = () => C.PANNEAUX.forEach(C.dessiner);
    C.legende(); C.toutDessiner();
    window.addEventListener('resize', C.toutDessiner);
})();
