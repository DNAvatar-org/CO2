// File: CO2/scripts/quaternaire/dates_extrema.js
// Desc: Dates des clics du chemin 🐾 (🦣, API_BILAN/config/configTimeline.js, DATES_CAROTTES_AN) : les EXTREMA de la courbe cyan
//       (Snyder 2016, CO2/static/histoire/litterature.js, médiane) de 800 à 15 ka, par pas de 1 ka. Un extremum compte si la courbe
//       s'en éloigne ensuite d'au moins PROEMINENCE_K (zigzag : maxima et minima alternés). Entre deux extrema, la courbe est presque
//       monotone ; un point de raccord est ajouté (Douglas–Peucker) là où la courbe s'écarte le plus de la corde des deux voisins, tant
//       que cet écart dépasse CORDE_K ou que le pas dépasse PAS_MAX_KA (au moins 3 ka de chaque bord). Le climat vu par les calottes est
//       interpolé entre le départ et l'arrivée de chaque clic (physics/calottes.js) : le pas suit la corde de la courbe.
//       Usage (depuis CO2/scripts) : node quaternaire/dates_extrema.js → la ligne DATES_CAROTTES_AN à recopier dans la config.
// Version 1.0.0
// Date: [November 27, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
const fs = require('fs'), path = require('path');
const PROEMINENCE_K = 0.5, CORDE_K = 1.0, PAS_MAX_KA = 25, BORD_KA = 3;
const DEBUT_KA = 800, FIN_KA = 15;   // plus vieille carotte (EPICA Dome C) ; dernier clic qui reste dans 🦣 (le suivant passe à 🛖)

global.window = { AN_PRESENT: 2025, TIMELINE: [{ '📅': '⚫', '▶': 4.567e9, '📐': 6371, '🕰': { order: [] } }] };
eval(fs.readFileSync(path.join(__dirname, '..', '..', 'static', 'histoire', 'litterature.js'), 'utf8'));
const L = window.HISTOIRE.litterature;
const ts = [];
for (let t = DEBUT_KA; t >= FIN_KA; t--) ts.push(t);
const T = ts.map((ka) => L.a(ka * 1000)[2]);

/** Indices des extrema alternés (départ et fin compris). */
function zigzag(d) {
    const ext = [0];
    let dir = 0, iE = 0;
    for (let i = 1; i < T.length; i++) {
        if (dir === 0) { if (Math.abs(T[i] - T[0]) >= d) { dir = T[i] > T[0] ? 1 : -1; iE = i; } continue; }
        if (dir === 1) { if (T[i] > T[iE]) iE = i; else if (T[iE] - T[i] >= d) { ext.push(iE); dir = -1; iE = i; } }
        else { if (T[i] < T[iE]) iE = i; else if (T[i] - T[iE] >= d) { ext.push(iE); dir = 1; iE = i; } }
    }
    if (ext[ext.length - 1] !== T.length - 1) ext.push(T.length - 1);
    return ext;
}
const ecartCorde = (a, b, i) => Math.abs(T[i] - (T[a] + (T[b] - T[a]) * (i - a) / (b - a)));
/** Raccords entre extrema voisins. */
function raccorder(ext) {
    const out = [ext[0]];
    const rec = (a, b) => {
        let m = -1, dm = -1;
        for (let i = a + BORD_KA; i <= b - BORD_KA; i++) { const v = ecartCorde(a, b, i); if (v > dm) { dm = v; m = i; } }
        if (m >= 0 && (dm > CORDE_K || ts[a] - ts[b] > PAS_MAX_KA)) {
            if (dm <= CORDE_K) m = Math.round((a + b) / 2);   // pas trop long sur une corde fidèle : couper au milieu
            rec(a, m); rec(m, b);
        } else out.push(b);
    };
    for (let k = 1; k < ext.length; k++) rec(ext[k - 1], ext[k]);
    return out;
}
const idx = raccorder(zigzag(PROEMINENCE_K));
const dates = idx.map((i) => ts[i] * 1000);
const pas = dates.slice(1).map((t, k) => (dates[k] - t) / 1000);
console.error(dates.length + ' dates, pas ' + Math.min(...pas) + '–' + Math.max(...pas) + ' ka');
console.log('const DATES_CAROTTES_AN = [' + dates.map((t) => t.toExponential().replace('e+', 'e')).join(', ') + '];');
