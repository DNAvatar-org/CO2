// File: CO2/scripts/cyan/figee.js
// Desc: LA CYAN FIGÉE. Les lignes de la cyan telles qu'on les grave (C.TRACE de page/js/construction.js, au millième de °C,
//       avec les sources qui votent à chaque date) et leur empreinte (SHA-256). L'empreinte gravée est dans figee.json ;
//       critere/cyan.js refuse de juger si la cyan construite ou le fichier tracé (CO2/static/histoire/cyan_figee.js) n'a
//       pas cette empreinte. Graver : figer.js.
// Version 1.0.1
// Date: [December 09, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const crypto = require('crypto'), fs = require('fs'), path = require('path'), vm = require('vm');
const GRAVURE = path.join(__dirname, 'figee.json');
const TRACE = path.join(__dirname, '..', '..', 'static', 'histoire', 'cyan_figee.js');   // la cyan tracée par l'onglet Histoire (window.HISTOIRE.cyan)
const arrondi = (x) => Math.round(x * 1000) / 1000;

/** Les lignes à graver : { voix : libellés distincts (indice 0 = raccord, aucune source), lignes : [t, bas, centre, haut, indice] }. */
exports.lignes = function (C) {
    // Libellé court d'une série : « auteurs année » ; un titre sans année avant sa parenthèse s'arrête à la parenthèse.
    const libelle = (titre) => { const m = /^[^(]*?\b(?:19|20)\d\d\b/.exec(titre); return m === null ? titre.split(' (')[0] : m[0]; };
    const court = Object.fromEntries(C.SERIES.map((s) => [s.id, libelle(s.titre)]));
    const voix = [''], rang = new Map([['', 0]]);
    const lignes = C.TRACE.map((r) => {
        const nom = r[4] === 0 ? '' : C.voix(r[0]).map((v) => v.membres.map((m) => court[m.id]).join(', ')).join(' · ');
        if (!rang.has(nom)) { rang.set(nom, voix.length); voix.push(nom); }
        return [r[0], arrondi(r[1]), arrondi(r[2]), arrondi(r[3]), rang.get(nom)];
    });
    return { voix: voix, lignes: lignes };
};

exports.empreinte = (L) => crypto.createHash('sha256').update(JSON.stringify(L)).digest('hex');

/** La gravure : { figee : date, empreinte, n }. */
exports.gravure = () => JSON.parse(fs.readFileSync(GRAVURE, 'utf8'));
exports.GRAVURE = GRAVURE;
exports.TRACE = TRACE;

/** Crash si la cyan construite, ou celle du fichier tracé, n'est pas celle qui est gravée. */
exports.verifier = function (C) {
    const G = exports.gravure(), e = exports.empreinte(exports.lignes(C));
    if (e !== G.empreinte) throw new Error('cyan : la courbe construite (' + e.slice(0, 12) + ') n\'est plus celle figée le ' + G.figee
        + ' (' + G.empreinte.slice(0, 12) + ') — series/, credences.js ou construction.js ont changé. La cyan est figée : la refaire est '
        + 'une décision de l\'utilisateur (node CO2/scripts/cyan/figer.js --refiger).');
    const w = {}; w.window = w; vm.createContext(w);
    vm.runInContext(fs.readFileSync(TRACE, 'utf8'), w, { filename: TRACE });
    const K = w.HISTOIRE.cyan, t = exports.empreinte({ voix: K.voix, lignes: K.lignes });
    if (t !== G.empreinte) throw new Error('cyan : le fichier tracé ' + TRACE + ' (' + t.slice(0, 12) + ') ne porte pas la cyan figée le ' + G.figee
        + ' (' + G.empreinte.slice(0, 12) + ') — il s\'engendre par figer.js, jamais à la main. Le regraver est une décision de '
        + 'l\'utilisateur (node CO2/scripts/cyan/figer.js --refiger).');
};
