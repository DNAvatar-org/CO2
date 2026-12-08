// File: CO2/scripts/cyan/critere/niveau_libre.js
// Desc: DIAGNOSTIC hors critère : le score « à niveau libre ». Chaque segment est recalé de SON décalage (ajouté au modèle,
//       balayé de −10 à +10 °C, bande de la cyan à δ = 0), celui qui minimise sa pénalité ; à égalité, le plus petit |décalage|.
//       Ce qui reste est le désaccord de FORME à l'intérieur du segment ; les décalages, comparés entre segments, disent le
//       désaccord entre époques ; leur part commune est le niveau. Ne ferme aucune porte et n'entre pas dans le score.
//       Usage : node CO2/scripts/cyan/critere/niveau_libre.js <courbe de chaîne .js> [--json sortie.json]
// Version 1.0.0
// Date: [December 08, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs');
const cyan = require('./cyan.js'), points = require('./points.js'), score = require('./score.js');

const DECALAGE_MAX_K = 10, PAS_K = 0.02;
const args = process.argv.slice(2), iJson = args.indexOf('--json');
if (args.length !== (iJson >= 0 ? 3 : 1) || args[0].startsWith('--')) throw new Error('usage : node niveau_libre.js <courbe de chaîne .js> [--json sortie.json]');
const K = cyan.charger(), O = points.charger(args[0]);
const P = O.points.filter((p) => points.exclusion(K, p) === null);
const f = (x, n) => x.toFixed(n).replace('.', ','), sg = (x, n) => (x >= 0 ? '+' : '') + f(x, n);

/** Pénalité du segment (max(moyenne, max / 2)) quand ses points Q sont décalés de d, bande à δ = 0. */
const duSegment = function (Q, d) {
    const v = Q.map((p) => { const T = p.T; p.T = T + d; const r = score.juger(K, p, 0).p; p.T = T; return r; });
    return Math.max(v.reduce((a, x) => a + x, 0) / v.length, Math.max(...v) / 2);
};

const n = Math.round(DECALAGE_MAX_K / PAS_K), segments = {};
let brut = 0, libre = 0;
for (const [nom, , , poids] of points.SEGMENTS) {
    const Q = P.filter((p) => points.segment(p.t) === nom);
    if (Q.length === 0) continue;
    const p0 = duSegment(Q, 0);
    let mieux = p0, dMieux = 0;
    for (let k = 1; k <= n; k++) for (const s of [1, -1]) {
        const x = duSegment(Q, s * k * PAS_K);
        if (x < mieux - 1e-12) { mieux = x; dMieux = s * k * PAS_K; }
    }
    segments[nom] = { n: Q.length, poids: poids, decalage: dMieux, penalite0: p0, penaliteLibre: mieux, surLaBorne: Math.abs(dMieux) >= DECALAGE_MAX_K - PAS_K / 2 };
    brut += poids * p0; libre += poids * mieux;
}
const L = ['NIVEAU LIBRE — ' + args[0], 'segment            n   décalage   pénalité à 0   pénalité recalée   (× poids)'];
for (const [nom, s] of Object.entries(segments))
    L.push('  ' + nom.padEnd(15) + String(s.n).padStart(3) + '   ' + sg(s.decalage, 2).padStart(7) + (s.surLaBorne ? ' !' : '  ') + f(s.penalite0, 3).padStart(13) + f(s.penaliteLibre, 3).padStart(18) + '   × ' + s.poids);
L.push('score sans décalage (δ = 0, sans a priori) : ' + f(brut, 3) + ' ; à niveau libre : ' + f(libre, 3));
console.log(L.join('\n'));
if (iJson >= 0) fs.writeFileSync(args[iJson + 1], JSON.stringify({ fichier: args[0], brut: brut, libre: libre, segments: segments }, null, 1));
