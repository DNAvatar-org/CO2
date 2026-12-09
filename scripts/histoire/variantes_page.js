// File: CO2/scripts/histoire/variantes_page.js
// Desc: Engendre CO2/static/histoire/courbe_modele_variantes.js (window.HISTOIRE.variantes) : des chaînes déjà jouées avec un
//       autre état du moteur, tracées en fin dans l'onglet Histoire à côté de l'orange pour voir ce qu'une loi déplace.
//       Usage : node CO2/scripts/histoire/variantes_page.js "<nom affiché>=<courbe de chaîne .js>" …
// Version 1.0.0
// Date: [December 09, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const args = process.argv.slice(2);
if (args.length === 0) throw new Error('usage : node variantes_page.js "<nom affiché>=<courbe de chaîne .js>" …');
const SORTIE = path.join(__dirname, '..', '..', 'static', 'histoire', 'courbe_modele_variantes.js');
const CHAMPS = ['etape', 'dt', 'T', 'st', 'glace', 'ppm', 'Tint', 'geo', 'TW', 't'];   // ce que lit le tracé d'une courbe (rendu.js)

const variantes = args.map((a) => {
    const i = a.indexOf('=');
    if (i < 1) throw new Error('argument sans « = » : ' + a);
    const w = {}; w.window = w; vm.createContext(w);
    vm.runInContext(fs.readFileSync(a.slice(i + 1), 'utf8'), w);
    return { nom: a.slice(0, i), points: w.HISTOIRE.modele.points.map((p) => Object.fromEntries(CHAMPS.map((c) => [c, p[c]]))) };
});
fs.writeFileSync(SORTIE, '// File: CO2/static/histoire/courbe_modele_variantes.js\n'
    + '// Desc: VARIANTES de la chaîne du modèle (autres états du moteur), tracées en fin à côté de l\'orange. Engendré par\n'
    + '//       CO2/scripts/histoire/variantes_page.js, ne pas éditer.\n'
    + '// Version 1.0.0\n// Date: [December 09, 2026]\n// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
    + 'window.HISTOIRE = window.HISTOIRE || {};\nwindow.HISTOIRE.variantes = ' + JSON.stringify(variantes) + ';\n');
console.log(SORTIE + ' : ' + variantes.map((v) => v.nom + ' (' + v.points.length + ' points)').join(' ; '));
