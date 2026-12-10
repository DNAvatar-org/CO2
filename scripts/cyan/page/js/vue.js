// File: CO2/scripts/cyan/page/js/vue.js
// Desc: Transformations de la vue (t → x, T → y, et inverses), bornes du zoom, échelle des °C automatique sur ce qui est vu.
// Version 2.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    const C = window.CYAN, E = C.ETAT;
    C.MARGES = { g: 52, d: 10, h: 10, b: 26 };
    C.x = (t) => C.MARGES.g + (E.t0 - t) / (E.t0 - E.t1) * (C.L - C.MARGES.g - C.MARGES.d);
    C.t = (x) => E.t0 - (x - C.MARGES.g) / (C.L - C.MARGES.g - C.MARGES.d) * (E.t0 - E.t1);
    C.y = (T) => C.MARGES.h + (E.y1 - T) / (E.y1 - E.y0) * (C.H - C.MARGES.h - C.MARGES.b);
    C.T = (y) => E.y1 - (y - C.MARGES.h) / (C.H - C.MARGES.h - C.MARGES.b) * (E.y1 - E.y0);
    /** Pas de vue plus large que [4,6 Ga ; 0] ni plus étroite qu'une année. */
    C.borner = function () {
        let span = Math.min(Math.max(E.t0 - E.t1, 1), 4.6e9);
        let c = (E.t0 + E.t1) / 2;
        c = Math.min(Math.max(c, span / 2), 4.6e9 - span / 2);
        E.t0 = c + span / 2; E.t1 = c - span / 2;
    };
    /** Échelle des °C sur la nouvelle et l'ancienne cyan et les sources qui votent, dans la fenêtre de temps (bornée −80 / 100 °C). */
    C.yAuto = function () {
        let lo = Infinity, hi = -Infinity;
        const prendre = (rows) => { for (const r of rows) if (r[0] <= E.t0 && r[0] >= E.t1 && r[2] !== null) { lo = Math.min(lo, r[1]); hi = Math.max(hi, r[3]); } };
        if (E.calques.nouvelle) {   // le tracé (grille, appuis, marches), et la cyan aux deux bords de la fenêtre
            prendre(C.TRACE);
            for (const t of [E.t0, E.t1]) { const p = C.point(t) || C.raccord(t); lo = Math.min(lo, p[1]); hi = Math.max(hi, p[3]); }
        }
        if (E.calques.ancienne) prendre(C.ANCIENNE);
        if (E.calques.sources) for (const s of C.SERIES) if (E.visibles[s.id] && s.cr.role === 'vote') prendre(s.pleins);
        if (!(hi > lo)) { lo = 0; hi = 30; }
        lo = Math.max(lo, -80); hi = Math.min(hi, 100);
        const m = (hi - lo) * 0.06 + 0.05;
        E.y0 = lo - m; E.y1 = hi + m;
    };
    C.pas = function (etendue, n) {
        const brut = etendue / n, p = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / p;
        return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
    };
    C.dateLisible = function (t) {
        if (t < 2000) return String(Math.round((2025 - t) * 10) / 10) + (t < 200 ? '' : ' (' + Math.round(t) + ' ans avant 2025)');
        if (t < 1e6) return +(t / 1e3).toFixed(t < 1e5 ? 2 : 1) + ' ka';
        if (t < 1e9) return +(t / 1e6).toFixed(t < 1e7 ? 3 : 1) + ' Ma';
        return +(t / 1e9).toFixed(3) + ' Ga';
    };
})();
