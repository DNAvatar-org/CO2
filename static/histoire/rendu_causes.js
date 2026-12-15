// File: CO2/static/histoire/rendu_causes.js
// Desc: Cadres des CAUSES sur la courbe cyan de la page Histoire : variations du CO₂ (static/histoire/causes_co2.js) et écarts
//       de la température à sa tendance (static/histoire/causes_temperature.js : El Niño, La Niña, Pinatubo). Un petit cadre à
//       bords ronds par intervalle visible, sa liste, relié par un trait au milieu de l'intervalle sur la cyan (H.cyan.a,
//       rendu_cyan.js). Hauteur du cadre en sinusoïde de son rang (trait plus ou moins long, au-dessus ou au-dessous de la
//       courbe) ; un cadre qui en chevauche un autre essaie l'autre côté, sinon il n'est pas dessiné à ce zoom. Un épisode de
//       température n'est dessiné que si le zoom le résout (pxMin pixels pour sa durée) ; son écart est calculé ici : moyenne,
//       sur ses années, de la cyan moins sa droite des moindres carrés (H.causesT.droite). Survol : le texte entier et sa source.
//       H.dessinerCauses(ctx, px, py, zones) est appelé par rendu.js (px, py : échelles de la vue ; zones : survol).
// Version 1.1.0
// Date: [December 15, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const H = window.HISTOIRE;
    const COUL = { 'mesuré': '#7bed9f', 'modèle': '#ffbe76', 'inconnu': 'rgba(197, 198, 199, 0.7)' };
    const C = { ligne: 12, marge: 5, rayon: 6, ecart: 6, base: 48, ampl: 70, periode: 5 };   // px ; periode : rangs par tour de sinusoïde
    const recouvre = (a, b) => a.x0 < b.x1 + C.ecart && b.x0 < a.x1 + C.ecart && a.y0 < b.y1 + C.ecart && b.y0 < a.y1 + C.ecart;

    /** Tendance de la cyan : droite des moindres carrés de ses lignes entre H.causesT.droite [t0, t1] (années avant 2025). */
    const tendance = (function () {
        const [t0, t1] = H.causesT.droite;
        const P = H.cyan.lignes.filter((r) => r[0] <= t0 && r[0] >= t1), n = P.length;
        const mt = P.reduce((s, r) => s + r[0], 0) / n, mT = P.reduce((s, r) => s + r[2], 0) / n;
        const pente = P.reduce((s, r) => s + (r[0] - mt) * (r[2] - mT), 0) / P.reduce((s, r) => s + (r[0] - mt) * (r[0] - mt), 0);
        return (t) => mT + pente * (t - mt);
    })();

    /** Écart d'un épisode à la tendance [°C] : moyenne sur ses années civiles (t entiers entre ses bords), écrit avec son signe. */
    const ecart = function (c) {
        let s = 0, n = 0;
        for (let t = Math.ceil(c.t1); t <= Math.floor(c.t0); t++) { s += H.cyan.a(t)[2] - tendance(t); n++; }
        const e = s / n;
        return (e < 0 ? '−' : '+') + Math.abs(e).toFixed(2).replace('.', ',') + ' °C ' + (e < 0 ? 'sous' : 'sur') + ' la tendance';
    };

    // pxMin : largeur à l'écran sous laquelle l'intervalle n'est pas dessiné ; lignes : la liste du cadre.
    const LISTES = [
        { causes: H.causesCO2, pxMin: 0, lignes: (c) => c.lignes,
          bulle: (c, lignes) => 'Cause du CO₂ (' + c.statut + ') — ' + c.titre + ' : ' + lignes.join(' ; ') + '. Source : ' + c.src },
        { causes: H.causesT.evenements, pxMin: 14, lignes: (c) => c.lignes.concat([ecart(c)]),
          bulle: (c, lignes) => 'Écart de la cyan à sa tendance (épisode ' + c.statut + ') — ' + c.titre + ' : ' + lignes.join(' ; ')
              + '. Tendance : droite de la cyan de ' + (H.AN_PRESENT - H.causesT.droite[0]) + ' à ' + (H.AN_PRESENT - H.causesT.droite[1])
              + ' ; le modèle, un équilibre forcé par clic, ne produit pas ces écarts. Source : ' + c.src }
    ];

    H.dessinerCauses = function (ctx, px, py, zones) {
        const v = H.vue, poses = [];
        ctx.save();
        ctx.textAlign = 'left'; ctx.lineWidth = 1;
        for (const L of LISTES) L.causes.forEach((c, k) => {   // k : rang dans sa liste entière, stable quand la vue glisse
            const tm = (c.t0 + c.t1) / 2, xa = px(tm);
            if (xa < 0 || xa > v.width || (c.t0 - c.t1) * v.xScale < L.pxMin) return;
            const ya = py(H.cyan.a(tm)[2]), coul = COUL[c.statut];
            const corps = L.lignes(c), lignes = [c.titre].concat(corps);
            ctx.font = 'bold 10px Tahoma';
            const lTitre = ctx.measureText(c.titre).width;
            ctx.font = '10px Tahoma';
            const l = Math.max(lTitre, ...corps.map((t) => ctx.measureText('· ' + t).width)) + 2 * C.marge;
            const h = lignes.length * C.ligne + C.marge;
            // Sinusoïde du rang : décalage vertical du cadre, jamais nul (le cadre ne couvre pas la courbe).
            const s = Math.sin(2 * Math.PI * k / C.periode + Math.PI / 4);
            const essai = (signe) => {
                const dy = signe * (C.base + C.ampl * Math.abs(s));
                const yc = ya - dy, x0 = Math.min(Math.max(xa - l / 2, 2), v.width - l - 2);
                return { x0: x0, x1: x0 + l, y0: signe > 0 ? yc - h : yc, y1: signe > 0 ? yc : yc + h, signe: signe };
            };
            const signe = s >= 0 ? 1 : -1;
            const r = [essai(signe), essai(-signe)].find((b) => b.y0 > 140 && b.y1 < v.height - 60 && !poses.some((p) => recouvre(p, b)));
            if (r === undefined) return;
            Object.assign(r, { c: c, xa: xa, ya: ya, coul: coul, l: l, h: h, lignes: lignes, bulle: L.bulle(c, corps) });
            poses.push(r);
        });
        // Les traits d'abord (du point de la courbe au bord de son cadre), les cadres ensuite : aucun trait ne passe sur un cadre.
        for (const r of poses) {
            ctx.strokeStyle = r.coul;
            ctx.beginPath(); ctx.moveTo(r.xa, r.ya); ctx.lineTo(r.xa, r.signe > 0 ? r.y1 : r.y0); ctx.stroke();
            ctx.fillStyle = r.coul; ctx.beginPath(); ctx.arc(r.xa, r.ya, 2.5, 0, 2 * Math.PI); ctx.fill();
        }
        for (const r of poses) {
            const coul = r.coul, l = r.l, h = r.h, lignes = r.lignes;
            ctx.strokeStyle = coul; ctx.fillStyle = 'rgba(11, 12, 16, 0.88)';
            ctx.beginPath(); ctx.roundRect(r.x0, r.y0, l, h, C.rayon); ctx.fill(); ctx.stroke();
            ctx.fillStyle = coul;
            lignes.forEach((t, i) => {
                ctx.font = i === 0 ? 'bold 10px Tahoma' : '10px Tahoma';
                ctx.fillText((i === 0 ? '' : '· ') + t, r.x0 + C.marge, r.y0 + C.marge / 2 + (i + 1) * C.ligne - 2);
            });
            zones.push({ x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1, texte: r.bulle });
        }
        ctx.restore();
    };
})();
