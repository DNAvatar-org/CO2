// File: CO2/scripts/histoire/clics_cyan_courbe.js
// Desc: Partie NODE de clics_cyan.py : la courbe sur laquelle la règle des clics cherche ses extrema — le centre de la cyan
//       (CO2/scripts/cyan, CYAN.construire) à COMPOSITION FIGÉE. Entre deux dates voisines de la grille, la variation est
//       celle des seules séries qui votent aux DEUX dates, groupées comme à la plus vieille ; les variations sont cumulées
//       depuis la plus vieille date. L'entrée ou la sortie d'une série (un saut du centre sans changement de climat) ne
//       fait donc ni extremum ni clic. Une série et celles auxquelles elle CÈDE (credences.js, cede) sont la même voix qui
//       continue : la tranche PETM de PhanDA remplace ses étages, une fenêtre de glaciation globale remplace KT2018 — le
//       passage de l'une à l'autre est un changement de climat, il est compté. Sans aucune série commune aux deux dates
//       (raccord, ou toutes les voix renouvelées d'un coup), la variation est celle du centre de la cyan.
//       Une série qui sort à un autre niveau que celui où elle est entrée laisse sa différence dans la courbe : le point
//       PETM d'Inglis (entrée comptée, sortie non) y laisse +0,7 K après 55,65 Ma. Les paliers par période de Zheng sont
//       lus tels qu'ils sont écrits : leurs marches aux limites de période (jusqu'à 3 K en un pas) restent dans la courbe.
//       Écrit sur la sortie standard { serie: [[t (années avant 2025), T (°C)], …], empreinte } : la courbe du plus vieux
//       au plus jeune, et son empreinte (sha256 de la série écrite, 12 caractères) — elle ne change que si une valeur change.
//       Usage : node clics_cyan_courbe.js
// Version 1.2.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const PAGE = path.resolve(__dirname, '../cyan/page/js'), FICHIERS = ['donnees.js', 'credences.js', 'construction.js'];
const w = {}; w.window = w; vm.createContext(w);
for (const f of FICHIERS) vm.runInContext(fs.readFileSync(path.join(PAGE, f), 'utf8'), w, { filename: f });
const C = w.CYAN;
C.construire();
const N = C.NOUVELLE;
/** Groupe → la série qui lui cède : les membres de ce groupe portent son identité. */
const CEDANT = {};
for (const [id, cr] of Object.entries(C.CREDENCES)) {
    if (!('cede' in cr)) continue;
    for (const g of cr.cede) {
        if (g in CEDANT) throw new Error('[clics_cyan_courbe] deux séries cèdent au groupe ' + g + ' : ' + CEDANT[g] + ', ' + id);
        CEDANT[g] = id;
    }
}
/** Les voix à t par identité : { identité: { g: groupe, m: moyenne des médianes de ses membres } }. */
const etat = (t) => {
    const E = {};
    for (const v of C.voix(t)) for (const x of v.membres) {
        if (v.nom in CEDANT && v.membres.length > 1) throw new Error('[clics_cyan_courbe] le groupe cédé ' + v.nom + ' a ' + v.membres.length + ' membres à t = ' + t + ' : l\'identité du cédant ne vaut que pour un seul');
        const k = v.nom in CEDANT ? CEDANT[v.nom] : x.id;
        if (!(k in E)) E[k] = { g: v.nom, n: 0, s: 0 };
        E[k].n++; E[k].s += x.v[1];
    }
    for (const e of Object.values(E)) e.m = e.s / e.n;
    return E;
};
/** Centre des identités de ids, groupées comme dans E1 (la date la plus vieille), leurs valeurs prises dans E. */
const centre = (E1, ids, E) => {
    const G = {};
    for (const k of ids) { if (!(E1[k].g in G)) G[E1[k].g] = []; G[E1[k].g].push(E[k].m); }
    const M = Object.values(G).map((g) => g.reduce((a, x) => a + x, 0) / g.length);
    return M.reduce((a, x) => a + x, 0) / M.length;
};
const serie = [[N[0][0], N[0][2]]];
let E1 = etat(N[0][0]);
for (let i = 1; i < N.length; i++) {
    const E2 = etat(N[i][0]), ids = Object.keys(E1).filter((k) => k in E2);
    const d = ids.length > 0 ? centre(E1, ids, E2) - centre(E1, ids, E1) : N[i][2] - N[i - 1][2];
    serie.push([N[i][0], serie[i - 1][1] + d]);
    E1 = E2;
}
for (const r of serie) if (!Number.isFinite(r[1])) throw new Error('[clics_cyan_courbe] valeur non finie à t = ' + r[0]);
const ecrite = serie.map((r) => [r[0], +r[1].toFixed(4)]);
const empreinte = crypto.createHash('sha256').update(JSON.stringify(ecrite)).digest('hex').slice(0, 12);
process.stdout.write(JSON.stringify({ serie: ecrite, empreinte: empreinte }));
