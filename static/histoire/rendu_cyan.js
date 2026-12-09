// File: CO2/static/histoire/rendu_cyan.js
// Desc: Tracé de la cyan figée (cyan_figee.js, window.HISTOIRE.cyan) : bande (enveloppe des ± 1σ de toutes les voix), centre
//       (moyenne des voix) en pointillés, plus espacés sur un raccord (aucune source à cette date) ; survol : valeur, bande
//       et sources qui votent. H.cyan.a(t) donne la courbe à une date.
// Version 1.0.0
// Date: [December 09, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const H = window.HISTOIRE, K = H.cyan, R = K.lignes;   // [t, bas, centre, haut, indice de voix], du plus vieux au plus jeune
    const ECART_SURVOL = 6;   // [px] entre deux zones de survol
    const fmt = (r) => r[2].toFixed(1).replace('.', ',') + ' °C [' + r[1].toFixed(1).replace('.', ',') + ' ; ' + r[3].toFixed(1).replace('.', ',') + ']';

    /** Rang de la dernière ligne dont la date est ≥ t (lignes d'âge décroissant). */
    const rang = function (t) {
        let a = 0, b = R.length - 1;
        while (b - a > 1) { const m = (a + b) >> 1; if (R[m][0] >= t) a = m; else b = m; }
        return R[b][0] >= t ? b : a;
    };

    /** La cyan à t (années avant 2025) : [t, bas, centre, haut], interpolée entre deux lignes comme le trait. */
    K.a = function (t) {
        if (t > R[0][0] || t < R[R.length - 1][0]) throw new Error('[cyan] t = ' + t + ' ans hors de la courbe [' + R[R.length - 1][0] + ' ; ' + R[0][0] + ']');
        const k = rang(t), a = R[k];
        if (a[0] === t) return a;
        const b = R[k + 1], w = (a[0] - t) / (a[0] - b[0]);
        return [t, a[1] + w * (b[1] - a[1]), a[2] + w * (b[2] - a[2]), a[3] + w * (b[3] - a[3])];
    };

    /** Lignes visibles, avec une ligne de marge de chaque côté : [premier rang, dernier rang]. */
    const visibles = function (px) {
        const v = H.vue;
        let i0 = 0, i1 = R.length - 1;
        while (i0 + 1 < R.length && px(R[i0 + 1][0]) < 0) i0++;
        while (i1 > 0 && px(R[i1 - 1][0]) > v.width) i1--;
        return [i0, i1];
    };

    /** La bande, et les zones de survol de la courbe. */
    H.dessinerCyanBande = function (ctx, px, py, zones, couleur) {
        const [i0, i1] = visibles(px);
        ctx.beginPath();
        for (let i = i0; i <= i1; i++) { const x = px(R[i][0]), y = py(R[i][3]); i === i0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        for (let i = i1; i >= i0; i--) ctx.lineTo(px(R[i][0]), py(R[i][1]));
        ctx.closePath(); ctx.fillStyle = couleur; ctx.fill();
        let dernier = -Infinity;
        for (let i = i0; i <= i1; i++) {
            const r = R[i], x = px(r[0]);
            if (x - dernier < ECART_SURVOL) continue;
            dernier = x;
            zones.push({ x0: x - ECART_SURVOL / 2, x1: x + ECART_SURVOL / 2, y0: py(r[3]) - 4, y1: py(r[1]) + 4,
                texte: fmt(r) + ' — ' + (r[4] === 0 ? 'raccord : aucune source ne résout cette date, trait droit entre les votes voisins' : K.voix[r[4]]) });
        }
    };

    /** Le centre, en pointillés par-dessus les modèles ; un raccord se lit à ses points plus espacés. */
    H.dessinerCyanCentre = function (ctx, px, py, couleur) {
        const [i0, i1] = visibles(px);
        ctx.strokeStyle = couleur; ctx.lineWidth = 2; ctx.lineCap = 'round';
        for (const raccord of [false, true]) {
            ctx.setLineDash(raccord ? [2, 10] : [2, 4]);
            ctx.beginPath();
            let suite = false;   // le segment précédent était du même trait : le pointillé continue sans repartir
            for (let i = i0; i < i1; i++) {
                // Un segment est un raccord si l'une de ses deux lignes n'a aucune voix.
                if ((R[i][4] === 0 || R[i + 1][4] === 0) !== raccord) { suite = false; continue; }
                if (!suite) ctx.moveTo(px(R[i][0]), py(R[i][2]));
                ctx.lineTo(px(R[i + 1][0]), py(R[i + 1][2]));
                suite = true;
            }
            ctx.stroke();
        }
        ctx.setLineDash([]); ctx.lineCap = 'butt';
    };
})();
