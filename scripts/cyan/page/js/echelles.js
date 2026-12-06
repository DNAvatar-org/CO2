// File: CO2/scripts/cyan/page/js/echelles.js
// Desc: Échelles d'un panneau : t → x, T → y, graduations ; décalage absolu d'une série.
// Version 1.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
// L'ancrage de chaque série est calculé par construire.js (s.ancrage = { dT, pourquoi }) ; une anomalie sans ancrage y plante.
window.CYAN.decalage = (s) => s.ancrage.dT;
window.CYAN.echelle = function (P, l, h, ymin, ymax) {
    const G = 46, D = 8, HA = 8, B = 26;
    return {
        G, D, HA, B, l, h, ymin, ymax,
        x: (t) => G + (P.vieux - t) / (P.vieux - P.jeune) * (l - G - D),
        t: (x) => P.vieux - (x - G) / (l - G - D) * (P.vieux - P.jeune),
        y: (T) => HA + (ymax - T) / (ymax - ymin) * (h - HA - B)
    };
};
window.CYAN.pas = function (etendue) {
    const brut = etendue / 6, p = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
};
window.CYAN.etiquetteT = function (P, t) {
    const u = P.unite;
    if (u === 'CE') return String(Math.round(2025 - t));
    const d = u === 'ka' ? 1e3 : u === 'Ma' ? 1e6 : 1e9;
    return +(t / d).toFixed(2) + ' ' + u;
};
