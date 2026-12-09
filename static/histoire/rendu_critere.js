// File: CO2/static/histoire/rendu_critere.js
// Desc: Les clics de la courbe orange qui SORTENT DE LA BANDE du critère d'accord (static/histoire/critere_modele.js) : un
//       cercle rouge autour du point, et la bande du critère à cette date en trait vertical à embouts. Survol : l'écart.
//       H.dessinerCritere(ctx, px, py, zones) est appelé par rendu.js (px, py : échelles de la vue ; zones : survol).
// Version 1.0.0
// Date: [December 09, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const H = window.HISTOIRE;
    const COULEUR = '#ff5252', RAYON = 7, EMBOUT = 4;   // px
    const f = (x, n) => x.toFixed(n).replace('.', ',');
    const date = (t) => (t >= 1e6 ? f(t / 1e6, 3) + ' Ma' : t >= 2025 ? f(t / 1e3, 1) + ' ka' : 'an ' + f(2025 - t, 0));

    H.dessinerCritere = function (ctx, px, py, zones) {
        const K = H.critere, v = H.vue;
        // Le critère juge la chaîne enregistrée : une courbe orange refaite par le banc de l'index n'est plus celle-là.
        if (H.modele.genere !== K.genere || H.modele.points.length !== K.n) return;
        ctx.save();
        ctx.strokeStyle = COULEUR; ctx.lineWidth = 1.5;
        for (const p of K.horsBande) {
            const x = px(p.t);
            if (x < -RAYON || x > v.width + RAYON) continue;
            const y = py(p.T), yBas = py(p.bas), yHaut = py(p.haut);
            ctx.beginPath();
            ctx.moveTo(x, yBas); ctx.lineTo(x, yHaut);
            ctx.moveTo(x - EMBOUT, yBas); ctx.lineTo(x + EMBOUT, yBas);
            ctx.moveTo(x - EMBOUT, yHaut); ctx.lineTo(x + EMBOUT, yHaut);
            ctx.stroke();
            ctx.beginPath(); ctx.arc(x, y, RAYON, 0, 2 * Math.PI); ctx.stroke();
            zones.push({ x0: x - RAYON - 2, x1: x + RAYON + 2, y0: Math.min(y - RAYON, yHaut) - 2, y1: Math.max(y + RAYON, yBas) + 2,
                texte: 'Hors de la bande du critère — ' + date(p.t) + ' ' + p.ep + ' : modèle ' + f(p.T, 2) + ' °C, bande ' + f(p.bas, 2) + ' à ' + f(p.haut, 2)
                    + ' °C, écart ' + (p.exces < 0 ? '−' : '+') + f(Math.abs(p.exces), 2) + ' °C (bord : ' + p.bord + ', σ ' + f(p.sigma, 2) + ' °C'
                    + (p.emprunte ? ' emprunté à la source voisine' : '') + ') ; pénalité ' + f(p.penalite, 2) });
        }
        ctx.restore();
    };
})();
