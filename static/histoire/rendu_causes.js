// File: CO2/static/histoire/rendu_causes.js
// Desc: Cadres des CAUSES des variations du CO₂ (static/histoire/causes_co2.js) sur la page Histoire : un petit cadre à bords
//       ronds par intervalle visible, sa liste, relié par un trait au milieu de l'intervalle sur la courbe cyan (H.cyan.a, rendu_cyan.js). Hauteur du cadre
//       en sinusoïde de son rang (trait plus ou moins long, au-dessus ou au-dessous de la courbe) ; un cadre qui en chevauche un
//       autre essaie l'autre côté, sinon il n'est pas dessiné à ce zoom. Survol : le texte entier et sa source.
//       H.dessinerCauses(ctx, px, py, zones) est appelé par rendu.js (px, py : échelles de la vue ; zones : survol).
// Version 1.0.1
// Date: [December 09, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const H = window.HISTOIRE;
    const COUL = { 'mesuré': '#7bed9f', 'modèle': '#ffbe76', 'inconnu': 'rgba(197, 198, 199, 0.7)' };
    const C = { ligne: 12, marge: 5, rayon: 6, ecart: 6, base: 48, ampl: 70, periode: 5 };   // px ; periode : rangs par tour de sinusoïde
    const recouvre = (a, b) => a.x0 < b.x1 + C.ecart && b.x0 < a.x1 + C.ecart && a.y0 < b.y1 + C.ecart && b.y0 < a.y1 + C.ecart;

    H.dessinerCauses = function (ctx, px, py, zones) {
        const v = H.vue, poses = [];
        ctx.save();
        ctx.textAlign = 'left'; ctx.lineWidth = 1;
        H.causesCO2.forEach((c, k) => {   // k : rang dans la liste entière, stable quand la vue glisse
            const tm = (c.t0 + c.t1) / 2, xa = px(tm);
            if (xa < 0 || xa > v.width) return;
            const ya = py(H.cyan.a(tm)[2]), coul = COUL[c.statut];
            const lignes = [c.titre].concat(c.lignes);
            ctx.font = 'bold 10px Tahoma';
            const lTitre = ctx.measureText(c.titre).width;
            ctx.font = '10px Tahoma';
            const l = Math.max(lTitre, ...c.lignes.map((t) => ctx.measureText('· ' + t).width)) + 2 * C.marge;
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
            Object.assign(r, { c: c, xa: xa, ya: ya, coul: coul, l: l, h: h, lignes: lignes });
            poses.push(r);
        });
        // Les traits d'abord (du point de la courbe au bord de son cadre), les cadres ensuite : aucun trait ne passe sur un cadre.
        for (const r of poses) {
            ctx.strokeStyle = r.coul;
            ctx.beginPath(); ctx.moveTo(r.xa, r.ya); ctx.lineTo(r.xa, r.signe > 0 ? r.y1 : r.y0); ctx.stroke();
            ctx.fillStyle = r.coul; ctx.beginPath(); ctx.arc(r.xa, r.ya, 2.5, 0, 2 * Math.PI); ctx.fill();
        }
        for (const r of poses) {
            const c = r.c, coul = r.coul, l = r.l, h = r.h, lignes = r.lignes;
            ctx.strokeStyle = coul; ctx.fillStyle = 'rgba(11, 12, 16, 0.88)';
            ctx.beginPath(); ctx.roundRect(r.x0, r.y0, l, h, C.rayon); ctx.fill(); ctx.stroke();
            ctx.fillStyle = coul;
            lignes.forEach((t, i) => {
                ctx.font = i === 0 ? 'bold 10px Tahoma' : '10px Tahoma';
                ctx.fillText((i === 0 ? '' : '· ') + t, r.x0 + C.marge, r.y0 + C.marge / 2 + (i + 1) * C.ligne - 2);
            });
            zones.push({ x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1,
                texte: 'Cause du CO₂ (' + c.statut + ') — ' + c.titre + ' : ' + c.lignes.join(' ; ') + '. Source : ' + c.src });
        }
        ctx.restore();
    };
})();
