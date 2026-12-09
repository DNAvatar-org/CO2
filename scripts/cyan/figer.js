// File: CO2/scripts/cyan/figer.js
// Desc: GRAVE la cyan : construit la courbe (page/js : donnees.js, credences.js, construction.js), écrit ses lignes dans
//       CO2/static/histoire/cyan_figee.js (window.HISTOIRE.cyan, tracé de l'onglet Histoire) puis son empreinte dans figee.json
//       (vérifiée par critere/cyan.js), à la date locale. Une cyan déjà gravée ne se regrave qu'avec --refiger : décision de
//       l'utilisateur. Usage : node CO2/scripts/cyan/figer.js [--refiger]
// Version 1.0.1
// Date: [December 09, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const F = require('./figee.js');
const PAGE = path.join(__dirname, 'page', 'js');
const MOIS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

if (fs.existsSync(F.GRAVURE) && !process.argv.includes('--refiger'))
    throw new Error('la cyan est déjà figée (' + F.gravure().figee + ') : --refiger pour la regraver, sur décision de l\'utilisateur');

const w = {}; w.window = w; vm.createContext(w);
for (const f of ['donnees.js', 'credences.js', 'construction.js']) vm.runInContext(fs.readFileSync(path.join(PAGE, f), 'utf8'), w, { filename: f });
w.CYAN.construire();
const L = F.lignes(w.CYAN), e = F.empreinte(L);
// La date LOCALE, une fois : champ figee (AAAA-MM-JJ) et ligne Date de l'en-tête engendré ([mois anglais JJ, AAAA]).
const d = new Date(), jj = String(d.getDate()).padStart(2, '0');
const jour = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + jj;
const dateEntete = '[' + MOIS[d.getMonth()] + ' ' + jj + ', ' + d.getFullYear() + ']';

// Le tracé d'abord, la gravure ensuite : figee.json n'existe qu'avec son fichier tracé.
fs.writeFileSync(F.TRACE, '// File: CO2/static/histoire/cyan_figee.js\n'
    + '// Desc: LA CYAN FIGÉE — température moyenne de surface publiée (°C, air à 2 m), t en années avant 2025 : moyenne des voix,\n'
    + '//       bande = enveloppe des ± 1σ de toutes les voix (CO2/scripts/cyan/, SOURCES.md). Engendré par CO2/scripts/cyan/figer.js,\n'
    + '//       jamais édité à la main. lignes : [t, bas, centre, haut, indice dans voix] ; indice 0 = raccord, aucune source.\n'
    + '// Version 1.0.0\n// Date: ' + dateEntete + '\n// Copyright ' + d.getFullYear() + ' DNAvatar.org - Arnaud Maignan\n'
    + 'window.HISTOIRE = window.HISTOIRE || {};\n'
    + 'window.HISTOIRE.cyan = ' + JSON.stringify({ figee: jour, empreinte: e, voix: L.voix }).slice(0, -1) + ',\n"lignes":[\n'
    + L.lignes.map((r) => JSON.stringify(r)).join(',\n') + '\n]};\n');
fs.writeFileSync(F.GRAVURE, JSON.stringify({ figee: jour, empreinte: e, n: L.lignes.length }, null, 1) + '\n');
console.log('cyan figée le ' + jour + ' : ' + L.lignes.length + ' lignes, ' + (L.voix.length - 1) + ' ensembles de voix, empreinte ' + e);
