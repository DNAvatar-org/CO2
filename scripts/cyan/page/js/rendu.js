// File: CO2/scripts/cyan/page/js/rendu.js
// Desc: Dessin d'un panneau : grille, puis pour chaque série visible et ancrée sa bande ±1σ, sa valeur centrale, ses losanges.
// Version 1.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
/** Lignes de la série dans le panneau, plus un voisin de chaque côté (le trait sort proprement du cadre). */
window.CYAN.dansPanneau = function (P, s) {
    const r = s.rows, i0 = r.findIndex((x) => x[0] <= P.vieux), dernier = r.length - 1 - [...r].reverse().findIndex((x) => x[0] >= P.jeune);
    if (i0 === -1 || dernier === r.length || i0 > dernier + 1) return [];
    return r.slice(Math.max(0, i0 - 1), Math.min(r.length, dernier + 2));
};
window.CYAN.dessiner = function (P) {
    const C = window.CYAN, cv = P.canvas, dpr = window.devicePixelRatio, l = cv.clientWidth, h = cv.clientHeight;
    cv.width = l * dpr; cv.height = h * dpr;
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, l, h);
    const vues = C.SERIES.filter((s) => C.ETAT.visibles[s.id]).map((s) => ({ s, d: C.decalage(s), rows: C.dansPanneau(P, s) }))
        .filter((v) => v.rows.length > 0);
    let ymin = Infinity, ymax = -Infinity;
    for (const v of vues) if (v.s.globale) for (const r of v.rows) if (r[0] <= P.vieux && r[0] >= P.jeune) for (const T of r.slice(1)) if (T !== null) { ymin = Math.min(ymin, T + v.d); ymax = Math.max(ymax, T + v.d); }
    if (P.bornes) { ymin = Math.max(ymin, P.bornes[0]); ymax = Math.min(ymax, P.bornes[1]); }
    if (!(ymax > ymin)) { ymin = 0; ymax = 30; }
    const m = (ymax - ymin) * 0.05, E = C.echelle(P, l, h, ymin - m, ymax + m);
    P.E = E; P.vues = vues;
    // grille
    ctx.font = '10px system-ui'; ctx.strokeStyle = '#eee'; ctx.fillStyle = '#666'; ctx.lineWidth = 1;
    const pt = C.pas(E.ymax - E.ymin);
    for (let T = Math.ceil(E.ymin / pt) * pt; T <= E.ymax; T += pt) {
        ctx.beginPath(); ctx.moveTo(E.G, E.y(T)); ctx.lineTo(l - E.D, E.y(T)); ctx.stroke();
        ctx.textAlign = 'right'; ctx.fillText(+T.toFixed(2) + ' °C', E.G - 3, E.y(T) + 3);
    }
    const px = C.pas(P.vieux - P.jeune);
    for (let t = Math.ceil(P.jeune / px) * px; t <= P.vieux; t += px) {
        ctx.beginPath(); ctx.moveTo(E.x(t), E.HA); ctx.lineTo(E.x(t), h - E.B); ctx.stroke();
        ctx.textAlign = 'center'; ctx.fillText(C.etiquetteT(P, t), E.x(t), h - E.B + 13);
    }
    ctx.save(); ctx.beginPath(); ctx.rect(E.G, E.HA, l - E.G - E.D, h - E.HA - E.B); ctx.clip();
    // Lignes complètes (bande + trait) ; lignes partielles = bornes seules (▼ plafond, ▲ plancher) ou valeur sans fourchette.
    for (const v of vues) { v.pleins = v.rows.filter((r) => r[1] !== null && r[2] !== null && r[3] !== null); v.partiels = v.rows.filter((r) => !v.pleins.includes(r)); }
    for (const v of vues) {   // bandes d'abord
        if (v.pleins.length === 0) continue;
        ctx.fillStyle = v.s.couleur; ctx.globalAlpha = v.s.statut === 'contrainte' ? 0.10 : 0.16;
        if (v.pleins.length === 1) { const r = v.pleins[0]; ctx.fillRect(E.x(r[0]) - 3, E.y(r[3] + v.d), 6, E.y(r[1] + v.d) - E.y(r[3] + v.d)); continue; }
        ctx.beginPath();
        v.pleins.forEach((r, i) => i === 0 ? ctx.moveTo(E.x(r[0]), E.y(r[3] + v.d)) : ctx.lineTo(E.x(r[0]), E.y(r[3] + v.d)));
        for (let i = v.pleins.length - 1; i >= 0; i--) ctx.lineTo(E.x(v.pleins[i][0]), E.y(v.pleins[i][1] + v.d));
        ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const v of vues) {   // puis les traits
        const st = C.STYLES[v.s.statut];
        ctx.globalAlpha = v.s.globale ? 1 : 0.4;
        ctx.fillStyle = v.s.couleur; ctx.strokeStyle = v.s.couleur; ctx.lineWidth = 1.5;
        for (const r of v.partiels) {
            const x = E.x(r[0]);
            if (r[3] !== null && r[2] === null) { const y = E.y(r[3] + v.d); ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 9); ctx.closePath(); ctx.fill(); }
            if (r[1] !== null && r[2] === null) { const y = E.y(r[1] + v.d); ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.lineTo(x, y - 9); ctx.closePath(); ctx.fill(); }
            if (r[2] !== null) { const y = E.y(r[2] + v.d); ctx.beginPath(); ctx.arc(x, y, 4, 0, 2 * Math.PI); ctx.fill();
                if (r[1] !== null) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, E.y(r[1] + v.d)); ctx.stroke(); }
                if (r[3] !== null) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, E.y(r[3] + v.d)); ctx.stroke(); } }
        }
        if (v.pleins.length === 0) continue;
        ctx.strokeStyle = v.s.couleur; ctx.lineWidth = st.epais; ctx.setLineDash(st.tirets);
        ctx.beginPath(); v.pleins.forEach((r, i) => i === 0 ? ctx.moveTo(E.x(r[0]), E.y(r[2] + v.d)) : ctx.lineTo(E.x(r[0]), E.y(r[2] + v.d))); ctx.stroke();
        ctx.setLineDash([]);
        if (st.losange || v.pleins.length < 12) for (const r of v.pleins) {
            const x = E.x(r[0]), y = E.y(r[2] + v.d);
            ctx.beginPath(); ctx.moveTo(x, E.y(r[1] + v.d)); ctx.lineTo(x, E.y(r[3] + v.d)); ctx.stroke();
            ctx.fillStyle = v.s.couleur; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 4); ctx.lineTo(x - 4, y); ctx.closePath(); ctx.fill();
        }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    ctx.strokeStyle = '#999'; ctx.strokeRect(E.G, E.HA, l - E.G - E.D, h - E.HA - E.B);
};
