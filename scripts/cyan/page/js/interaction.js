// File: CO2/scripts/cyan/page/js/interaction.js
// Desc: Molette = zoom du temps centré sur le curseur ; Shift + molette = zoom des °C ; glisser = déplacer ; double-clic =
//       °C automatiques. Survol : à la date pointée, la nouvelle cyan (m, bande, voix), l'ancienne, chaque voix et ses
//       membres, puis les repères cochés.
// Version 2.0.3
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    const C = window.CYAN, E = C.ETAT;
    /** Valeur d'une série à t par simple interpolation entre ses deux points (repères : sans critère de résolution) ;
     *  une série d'UN point est lue à moins d'un demi-pas de grille de sa date. Une contrainte ne passe pas par ici : elle est
     *  lue par C.valeur (son palier ou sa date), jamais interpolée entre deux lignes différentes. */
    const interp = (P, t) => {
        if (P.length === 1) return Math.abs(t - P[0][0]) <= C.pasGrille(t) / 2 ? [P[0][1], P[0][2], P[0][3]] : null;
        if (P.length === 0 || t > P[0][0] || t < P[P.length - 1][0]) return null;
        let lo = 0, hi = P.length - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][0] >= t) lo = m; else hi = m; }
        const a = P[lo], b = P[hi], w = a[0] === b[0] ? 0 : (a[0] - t) / (a[0] - b[0]);
        return [1, 2, 3].map((k) => a[k] + w * (b[k] - a[k]));
    };
    const f = (x) => (x >= 0 ? ' ' : '') + x.toFixed(2);
    C.texteSurvol = function (t) {
        const L = ['date : ' + C.dateLisible(t) + '   (seuil de résolution ' + C.dateLisible(C.seuil(t)).replace(/ \(.*/, '') + ')'];
        const p = C.point(t), o = interp(C.ANCIENNE, t), q = interp(C.NOUVELLE, t);
        L.push('NOUVELLE cyan  ' + (p === null ? f(q[1]) + '  [' + f(q[0]) + ' ; ' + f(q[2]) + ']  RACCORD : aucune voix, interpolé entre les dates voisines' : f(p[2]) + '  [' + f(p[1]) + ' ; ' + f(p[3]) + ']  ' + p[4] + ' voix'));
        L.push('ancienne cyan  ' + (o === null ? '—' : f(o[1]) + '  [' + f(o[0]) + ' ; ' + f(o[2]) + ']'));
        for (const v of C.voix(t)) {
            L.push('  voix ' + v.nom.padEnd(18) + f(v.m) + '  −' + v.bas.toFixed(2) + ' +' + v.haut.toFixed(2));
            for (const m of v.membres) L.push('      ' + m.id.padEnd(26) + f(m.v[1]) + '  [' + f(m.v[0]) + ' ; ' + f(m.v[2]) + ']  ' + C.CREDENCES[m.id].credence + ' %' + (m.emprunte ? '  σ non publié : emprunté au plus grand voisin' : ''));
        }
        const R = [], votants = new Set(C.voix(t).flatMap((v) => v.membres.map((m) => m.id)));
        for (const s of C.SERIES) {
            if (votants.has(s.id)) continue;
            if (!E.visibles[s.id] || (s.cr.role !== 'vote' ? !E.calques.reperes : !E.calques.sources)) continue;
            const v = s.statut === 'contrainte' ? C.valeur(s, t) : interp(s.pleins, t);   // contrainte : son palier ou sa date, jamais d'interpolation
            if (v !== null) R.push('      ' + s.id.padEnd(26) + f(v[1]) + '  [' + f(v[0]) + ' ; ' + f(v[2]) + ']  ' + s.cr.credence + ' %' + (s.cr.role === 'vote' ? (C.vote(s, t) !== null ? '  (cède à ' + s.cr.cede.join(', ') + ')' : s.cr.depuis !== undefined && t <= s.cr.depuis ? '  (ne vote qu\'avant ' + C.dateLisible(s.cr.depuis) + ')' : '  (interpolation trop longue : ne vote pas)') : '  (' + s.cr.role + ')'));
        }
        if (R.length > 0) L.push('  ne votent pas ici :', ...R);
        return L.join('\n');
    };
    C.brancher = function () {
        const cv = C.CANVAS, bulle = document.getElementById('bulle');
        let glisse = null;
        cv.addEventListener('wheel', (e) => {
            e.preventDefault();
            // Sur macOS, Shift transforme la molette verticale en horizontale : deltaY vaut 0 et le sens est dans deltaX.
            const d = e.shiftKey ? e.deltaY + e.deltaX : e.deltaY;
            const k = d > 0 ? 1.18 : 1 / 1.18;
            if (e.shiftKey) { const T = C.T(e.offsetY); E.y0 = T - (T - E.y0) * k; E.y1 = T + (E.y1 - T) * k; E.yAuto = false; }
            else { const t = C.t(e.offsetX); E.t0 = t + (E.t0 - t) * k; E.t1 = t - (t - E.t1) * k; C.borner(); }
            C.dessiner();
        }, { passive: false });
        cv.addEventListener('mousedown', (e) => { glisse = { x: e.offsetX, y: e.offsetY, t0: E.t0, t1: E.t1, y0: E.y0, y1: E.y1 }; });
        window.addEventListener('mouseup', () => { glisse = null; });
        cv.addEventListener('dblclick', () => { E.yAuto = true; C.dessiner(); });
        cv.addEventListener('mouseleave', () => { bulle.style.display = 'none'; });
        cv.addEventListener('mousemove', (e) => {
            if (glisse !== null) {
                const dt = (e.offsetX - glisse.x) / (C.L - C.MARGES.g - C.MARGES.d) * (glisse.t0 - glisse.t1);
                E.t0 = glisse.t0 + dt; E.t1 = glisse.t1 + dt; C.borner();
                if (!E.yAuto) { const dT = (e.offsetY - glisse.y) / (C.H - C.MARGES.h - C.MARGES.b) * (glisse.y1 - glisse.y0); E.y0 = glisse.y0 + dT; E.y1 = glisse.y1 + dT; }
                C.dessiner(); return;
            }
            bulle.textContent = C.texteSurvol(C.t(e.offsetX)); bulle.style.display = 'block';
            const l = bulle.offsetWidth, h = bulle.offsetHeight;
            bulle.style.left = (e.clientX + 16 + l > window.innerWidth ? e.clientX - l - 12 : e.clientX + 16) + 'px';
            bulle.style.top = Math.max(4, Math.min(e.clientY + 12, window.innerHeight - h - 4)) + 'px';
        });
        for (const k of Object.keys(E.calques)) {
            const cb = document.getElementById('c_' + k);
            cb.onchange = () => { E.calques[k] = cb.checked; C.dessiner(); };
        }
        const nav = document.getElementById('sauts');
        for (const [nom, t0, t1] of C.SAUTS) {
            const b = document.createElement('button'); b.textContent = nom;
            b.onclick = () => { E.t0 = t0; E.t1 = t1; E.yAuto = true; C.borner(); C.dessiner(); };
            nav.appendChild(b);
        }
        window.addEventListener('resize', C.dessiner);
    };
})();
