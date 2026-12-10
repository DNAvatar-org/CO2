// File: CO2/scripts/cyan/critere/points.js
// Desc: Les points du modèle jugés par le critère : lecture d'une courbe de CHAÎNE (window.HISTOIRE.modele), segments de
//       l'échelle internationale, exclusions, dates candidates (datation du Quaternaire, état voisin d'un bord de fenêtre).
//       Segment = [borne jeune, borne ancienne[ : le clic pile sur une borne compte avec l'ère ancienne, dont il clôt la chaîne.
// Version 1.2.0
// Date: [December 08, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs'), vm = require('vm');
const cyan = require('./cyan.js');

// [nom, borne jeune, borne ancienne (années avant 2025), poids dans le score]. 11,7 ka b2k = 11 725 avant 2025.
exports.SEGMENTS = [['instrumental', 0, 175, 2], ['Holocène', 175, 11725, 1], ['Quaternaire', 11725, 2.58e6, 1], ['Cénozoïque', 2.58e6, 66e6, 1],
    ['Phanérozoïque', 66e6, 538.8e6, 1], ['Précambrien', 538.8e6, 4.0e9, 1], ['Hadéen', 4.0e9, Infinity, 1]];
exports.segment = (t) => exports.SEGMENTS.find((s) => t >= s[1] && t < s[2])[0];
const DATATION_QUATERNAIRE_AN = 1000, PAS_DATATION_AN = 100;   // [an] tolérance de datation au Quaternaire (CHI2 § 1), et son pas
const MODES = ['clic', 'frise'];

/** La chaîne du fichier f : { meta, points (du plus ancien au plus jeune) }. Tout point porte t ≥ 0 et T finis, un CO₂ ppm
 *  fini et ≥ 0, un mode connu et son état de convergence st ; deux clics n'ont pas la même date ; la chaîne porte ses
 *  barycentres : sinon erreur (un T absent compterait « dans la bande »). */
exports.charger = function (f) {
    const w = {}; w.window = w; vm.createContext(w);
    vm.runInContext(fs.readFileSync(f, 'utf8'), w, { filename: f });
    const M = w.HISTOIRE.modele;
    if (M.points.length === 0) throw new Error(f + ' : chaîne vide (aucun point)');
    if (M.bary === undefined || M.bary === null) throw new Error(f + ' : chaîne sans barycentres (champ « bary »)');
    M.points.forEach((p, i) => {
        const ou = f + ' : point ' + i + ' (' + p.etape + ')';
        if (!Number.isFinite(p.t) || p.t < 0) throw new Error(ou + ' — date t = ' + p.t);
        if (!Number.isFinite(p.T)) throw new Error(ou + ' — température T = ' + p.T);
        if (!Number.isFinite(p.ppm) || p.ppm < 0) throw new Error(ou + ' — CO₂ ppm = ' + p.ppm);
        if (!MODES.includes(p.mode)) throw new Error(ou + ' — mode « ' + p.mode + ' » inconnu');
        if (typeof p.st !== 'string') throw new Error(ou + ' — état de convergence st = ' + p.st);
        if (p.mode === 'clic' && M.points.some((q, k) => k < i && q.mode === 'clic' && q.t === p.t)) throw new Error(ou + ' — deux clics à la même date t = ' + p.t);
    });
    return { meta: { mode: M.mode, bary: M.bary, genere: M.genere, n: M.points.length }, points: M.points.slice().sort((a, b) => b.t - a.t) };
};

/** Motif d'exclusion du point p, ou null : frise (état initial imposé), date sans voix, ou à un pas de grille au plus d'un raccord. */
exports.exclusion = function (K, p) {
    if (p.mode !== 'clic') return 'frise';
    if (K.C.voix(p.t).length === 0) return 'sans voix';
    const pas = K.C.pasGrille(p.t);
    return K.sansVoix.some((g) => Math.abs(g - p.t) <= pas) ? 'raccord à un pas de grille au plus' : null;
};

/** Dates où le point peut être comparé : [{ u, voisin }]. La sienne ; ± 1 ka par pas de 100 ans au Quaternaire ; et, au bord
 *  d'une fenêtre datée, UNE seule autre date : l'état voisin (cyan.etatVoisin), à un demi-pas de grille au plus. */
exports.candidates = function (K, p) {
    const L = [{ u: p.t, voisin: false }];
    if (exports.segment(p.t) === 'Quaternaire')
        for (let d = PAS_DATATION_AN; d <= DATATION_QUATERNAIRE_AN; d += PAS_DATATION_AN) L.push({ u: p.t - d, voisin: false }, { u: p.t + d, voisin: false });
    const v = cyan.etatVoisin(K, p.t);
    if (v !== null) L.push({ u: v, voisin: true });
    return L.filter((x) => x.u >= 0);
};
