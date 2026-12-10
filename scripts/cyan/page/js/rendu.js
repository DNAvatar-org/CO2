// File: CO2/scripts/cyan/page/js/rendu.js
// Desc: Dessin : grille ; sources (bande ±1σ, trait, points de donnée quand on zoome ; segment en pointillé fin quand ses deux
//       points sont plus loin que le seuil de résolution = interpolation qui ne vote pas ; une contrainte n'a de bande et de
//       trait que sur ses paliers) ; ancienne cyan (noir, tirets) ; nouvelle cyan (bande et trait cyan sur C.TRACE : la grille,
//       les appuis hors grille des raccords et les marches des contraintes aux bords datés) ; nombre de voix en bas.
// Version 2.0.3
// Date: [December 08, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    const C = window.CYAN, E = C.ETAT;
    /** Indices [i0, i1] des lignes (âge décroissant) dans la vue, élargis d'un voisin de chaque côté. */
    const fenetre = (rows) => {
        let a = 0, b = rows.length;
        while (a < b) { const m = (a + b) >> 1; if (rows[m][0] > E.t0) a = m + 1; else b = m; }
        let c = a, d = rows.length;
        while (c < d) { const m = (c + d) >> 1; if (rows[m][0] >= E.t1) c = m + 1; else d = m; }
        return [Math.max(0, a - 1), Math.min(rows.length - 1, c)];
    };
    const grille = (ctx) => {
        ctx.font = '10px system-ui'; ctx.lineWidth = 1; ctx.strokeStyle = '#eee'; ctx.fillStyle = '#666';
        const py = C.pas(E.y1 - E.y0, 8);
        for (let T = Math.ceil(E.y0 / py) * py; T <= E.y1; T += py) {
            ctx.beginPath(); ctx.moveTo(C.MARGES.g, C.y(T)); ctx.lineTo(C.L - C.MARGES.d, C.y(T)); ctx.stroke();
            ctx.textAlign = 'right'; ctx.fillText(+T.toFixed(3) + ' °C', C.MARGES.g - 3, C.y(T) + 3);
        }
        const px = C.pas(E.t0 - E.t1, 10);
        for (let t = Math.ceil(E.t1 / px) * px; t <= E.t0; t += px) {
            ctx.beginPath(); ctx.moveTo(C.x(t), C.MARGES.h); ctx.lineTo(C.x(t), C.H - C.MARGES.b); ctx.stroke();
            ctx.textAlign = 'center'; ctx.fillText(C.dateLisible(t).replace(/ \(.*/, ''), C.x(t), C.H - C.MARGES.b + 13);
        }
    };
    const bande = (ctx, rows, i0, i1, couleur, alpha) => {
        ctx.fillStyle = couleur; ctx.globalAlpha = alpha;
        let debut = -1;
        const fermer = (j) => {   // ferme le morceau [debut, j]
            ctx.beginPath();
            for (let i = debut; i <= j; i++) ctx[i === debut ? 'moveTo' : 'lineTo'](C.x(rows[i][0]), C.y(rows[i][3]));
            for (let i = j; i >= debut; i--) ctx.lineTo(C.x(rows[i][0]), C.y(rows[i][1]));
            ctx.closePath(); ctx.fill();
        };
        for (let i = i0; i <= i1; i++) {
            if (rows[i][2] === null) { if (debut >= 0) fermer(i - 1); debut = -1; continue; }
            if (debut < 0) debut = i;
        }
        if (debut >= 0) fermer(i1);
        ctx.globalAlpha = 1;
    };
    const source = (ctx, s) => {
        const vote = s.cr.role === 'vote', st = C.STYLES[s.statut], P = s.pleins;
        if (P.length > 0) {
            const [i0, i1] = fenetre(P);
            const palier = s.statut === 'contrainte';   // contrainte : bande et trait sur ses paliers seulement, rien entre deux lignes différentes
            if (palier) { for (let i = i0; i < i1; i++) if (C.memePalier(P[i], P[i + 1])) bande(ctx, P, i, i + 1, s.couleur, vote ? 0.13 : 0.05); }
            else if (P.length > 1) bande(ctx, P, i0, i1, s.couleur, vote ? 0.13 : 0.05);
            ctx.strokeStyle = s.couleur; ctx.globalAlpha = vote ? 1 : 0.35;
            for (let i = i0; i < i1; i++) {   // segment par segment : résolu (style du statut) ou interpolation longue (pointillé fin)
                const a = P[i], b = P[i + 1], long = a[0] - b[0] > C.seuil((a[0] + b[0]) / 2);
                if (palier && !C.memePalier(a, b)) continue;
                ctx.lineWidth = long ? 0.8 : st.epais; ctx.setLineDash(long ? [1, 3] : st.tirets);
                ctx.beginPath(); ctx.moveTo(C.x(a[0]), C.y(a[2])); ctx.lineTo(C.x(b[0]), C.y(b[2])); ctx.stroke();
            }
            ctx.setLineDash([]);
            if (st.losange || i1 - i0 < 250) {   // les points de donnée eux-mêmes, avec leur ±1σ
                ctx.fillStyle = s.couleur; ctx.lineWidth = 1;
                for (let i = i0; i <= i1; i++) {
                    const r = P[i], x = C.x(r[0]), y = C.y(r[2]);
                    ctx.beginPath(); ctx.moveTo(x, C.y(r[1])); ctx.lineTo(x, C.y(r[3])); ctx.stroke();
                    ctx.beginPath();
                    if (st.losange) { ctx.moveTo(x, y - 4); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 4); ctx.lineTo(x - 4, y); ctx.closePath(); }
                    else ctx.arc(x, y, 2, 0, 2 * Math.PI);
                    ctx.fill();
                }
            }
        }
        ctx.fillStyle = s.couleur;   // lignes partielles : plafonds, planchers, valeurs sans fourchette
        for (const r of s.rows) {
            if (r[1] !== null && r[2] !== null && r[3] !== null) continue;
            if (r[0] > E.t0 || r[0] < E.t1) continue;
            const x = C.x(r[0]), d = s.ancrage.dT;
            if (r[2] !== null) { ctx.beginPath(); ctx.arc(x, C.y(r[2] + d), 4, 0, 2 * Math.PI); ctx.fill(); }
            if (r[3] !== null && r[2] === null) { const y = C.y(r[3] + d); ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.lineTo(x, y + 9); ctx.closePath(); ctx.fill(); }
            if (r[1] !== null && r[2] === null) { const y = C.y(r[1] + d); ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.lineTo(x, y - 9); ctx.closePath(); ctx.fill(); }
        }
        ctx.globalAlpha = 1;
    };
    const trait = (ctx, rows, i0, i1, couleur, epais, tirets) => {
        ctx.strokeStyle = couleur; ctx.lineWidth = epais; ctx.setLineDash(tirets); ctx.beginPath();
        let leve = true;
        for (let i = i0; i <= i1; i++) {
            const r = rows[i];
            if (r[2] === null) { leve = true; continue; }
            ctx[leve ? 'moveTo' : 'lineTo'](C.x(r[0]), C.y(r[2])); leve = false;
        }
        ctx.stroke(); ctx.setLineDash([]);
    };
    C.dessiner = function () {
        const cv = C.CANVAS, dpr = window.devicePixelRatio;
        C.L = cv.clientWidth; C.H = cv.clientHeight; cv.width = C.L * dpr; cv.height = C.H * dpr;
        if (E.yAuto) C.yAuto();
        const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, C.L, C.H);
        grille(ctx);
        ctx.save(); ctx.beginPath(); ctx.rect(C.MARGES.g, C.MARGES.h, C.L - C.MARGES.g - C.MARGES.d, C.H - C.MARGES.h - C.MARGES.b); ctx.clip();
        for (const s of C.SERIES) {
            if (!E.visibles[s.id]) continue;
            if (s.cr.role === 'vote' ? !E.calques.sources : !E.calques.reperes) continue;
            source(ctx, s);
        }
        if (E.calques.ancienne) {
            const [i0, i1] = fenetre(C.ANCIENNE);
            ctx.strokeStyle = '#000'; ctx.lineWidth = 0.8; ctx.setLineDash([3, 3]);
            for (const k of [1, 3]) { ctx.beginPath(); for (let i = i0; i <= i1; i++) ctx[i === i0 ? 'moveTo' : 'lineTo'](C.x(C.ANCIENNE[i][0]), C.y(C.ANCIENNE[i][k])); ctx.stroke(); }
            trait(ctx, C.ANCIENNE, i0, i1, '#000', 1.6, [7, 4]);
        }
        if (E.calques.nouvelle) {
            const [i0, i1] = fenetre(C.TRACE);
            bande(ctx, C.TRACE, i0, i1, C.COULEUR_NOUVELLE, 0.22);
            ctx.strokeStyle = C.COULEUR_NOUVELLE; ctx.lineWidth = 3;   // segment par segment : raccord (aucune voix) en tirets
            for (let i = i0; i < i1; i++) {
                const a = C.TRACE[i], b = C.TRACE[i + 1];
                ctx.setLineDash(a[4] === 0 || b[4] === 0 ? [6, 5] : []);
                ctx.beginPath(); ctx.moveTo(C.x(a[0]), C.y(a[2])); ctx.lineTo(C.x(b[0]), C.y(b[2])); ctx.stroke();
            }
            ctx.setLineDash([]);
        }
        if (E.calques.voix) {
            const [i0, i1] = fenetre(C.NOUVELLE), bas = C.H - C.MARGES.b, haut = 12;
            ctx.fillStyle = 'rgba(0,120,150,0.35)';
            for (let i = i0; i < i1; i++) { const x = C.x(C.NOUVELLE[i][0]), x2 = C.x(C.NOUVELLE[i + 1][0]); ctx.fillRect(x, bas - C.NOUVELLE[i][4] * haut, Math.max(1, x2 - x), C.NOUVELLE[i][4] * haut); }
            ctx.fillStyle = '#05607a'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
            for (let n = 1; n <= 6; n++) ctx.fillText(n + ' voix', C.MARGES.g + 2, bas - n * haut + 9);
        }
        ctx.restore();
        // Encart : qui est qui.
        const x0 = C.MARGES.g + 8, y0 = C.MARGES.h + 8;
        ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(x0, y0, 300, 42); ctx.strokeStyle = '#bbb'; ctx.lineWidth = 1; ctx.strokeRect(x0, y0, 300, 42);
        ctx.font = '12px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#222';
        ctx.strokeStyle = C.COULEUR_NOUVELLE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 8, y0 + 13); ctx.lineTo(x0 + 40, y0 + 13); ctx.stroke();
        ctx.fillText('NOUVELLE cyan (construite des sources)', x0 + 48, y0 + 17);
        ctx.strokeStyle = '#000'; ctx.lineWidth = 1.6; ctx.setLineDash([7, 4]); ctx.beginPath(); ctx.moveTo(x0 + 8, y0 + 31); ctx.lineTo(x0 + 40, y0 + 31); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillText('ANCIENNE cyan (litterature.js)', x0 + 48, y0 + 35);
        ctx.strokeStyle = '#999'; ctx.strokeRect(C.MARGES.g, C.MARGES.h, C.L - C.MARGES.g - C.MARGES.d, C.H - C.MARGES.h - C.MARGES.b);
    };
})();
