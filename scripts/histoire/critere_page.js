// File: CO2/scripts/histoire/critere_page.js
// Desc: Engendre CO2/static/histoire/critere_modele.js (window.HISTOIRE.critere) : le jugement du critère d'accord à la cyan
//       (scripts/cyan/critere/critere.js, API_BILAN/doc/CHI2.md) sur une courbe de chaîne, et les contrôles de 📱 contre CERES
//       (sortie de la sonde scripts/bench_headless/sondes/controles.js). Rien n'est recalculé par la page Histoire.
//       Usage : node CO2/scripts/histoire/critere_page.js <courbe de chaîne .js> <sortie de la sonde controles.js>
// Version 1.0.0
// Date: [December 09, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');

const args = process.argv.slice(2);
if (args.length !== 2) throw new Error('usage : node critere_page.js <courbe de chaîne .js> <sortie de la sonde controles.js>');
const SORTIE = path.join(__dirname, '..', '..', 'static', 'histoire', 'critere_modele.js');

// Le critère, tel quel : son JSON, écrit dans un dossier temporaire.
const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'critere-'));
const json = path.join(dossier, 'critere.json');
execFileSync(process.execPath, [path.join(__dirname, '..', 'cyan', 'critere', 'critere.js'), args[0], '--json', json], { stdio: ['ignore', 'ignore', 'inherit'] });
const C = JSON.parse(fs.readFileSync(json, 'utf8'));
fs.rmSync(dossier, { recursive: true });

// La sonde : sa sortie de banc porte une ligne d'avancement, puis le tableau JSON des deux états de 📱.
const brut = fs.readFileSync(args[1], 'utf8');
const sonde = JSON.parse(brut.slice(brut.indexOf('[')));
const mesuree = sonde.find((e) => e.etat === 'T mesurée');
const GRANDEURS = ['effet nuages SW', 'SW réfléchi', 'OLR tous ciels', 'OLR ciel clair (modèle)', 'effet nuages LW', 'eau précipitable kg/m²'];

const r = (x, n) => +x.toFixed(n);
const segments = Object.entries(C.segments).map(([nom, s]) => ({ nom: nom, n: s.score.n, poids: s.score.poids, penalite: r(s.score.penalite, 3) }));
const portes = C.portes.map((g) => { const p = Object.assign({}, g); delete p.interdit; return p; });
const critere = {
    chaine: path.basename(args[0]),
    genere: C.meta.genere,
    n: C.meta.n,
    bary: C.meta.bary,
    score: r(C.total, 2),
    scoreSansDecalage: r(C.total_delta0, 2),
    delta: r(C.delta, 2),
    niveau: r(C.total - segments.reduce((S, s) => S + s.poids * s.penalite, 0), 2),   // part du score due au décalage δ
    juges: C.points.length,
    portes: portes,
    segments: segments,
    horsBande: C.points.filter((p) => p.p > 0).map((p) => ({ t: p.t, ep: p.ep, T: p.T, bas: r(p.bas, 2), haut: r(p.haut, 2), exces: r(p.e, 2),
        sigma: r(p.sigma, 2), bord: p.bord, emprunte: p.emprunte, penalite: r(p.p, 2) })),
    controles: { T_C: mesuree.T_C, lignes: GRANDEURS.map((q) => mesuree.controles.find((c) => c.q === q)) }
};

fs.writeFileSync(SORTIE, '// File: CO2/static/histoire/critere_modele.js\n'
    + '// Desc: CRITÈRE D\'ACCORD de la courbe orange à la cyan et contrôles CERES de 📱 — ENGENDRÉ par CO2/scripts/histoire/critere_page.js,\n'
    + '//       ne pas éditer. Chaîne jugée : ' + critere.chaine + ' ; sonde : ' + path.basename(args[1]) + '.\n'
    + '// Copyright 2026 DNAvatar.org - Arnaud Maignan\n'
    + 'window.HISTOIRE = window.HISTOIRE || {};\n'
    + 'window.HISTOIRE.critere = ' + JSON.stringify(critere, null, 1) + ';\n');
console.log(SORTIE + ' : score ' + critere.score + ', δ ' + critere.delta + ', ' + critere.horsBande.length + ' clics hors bande sur ' + critere.juges);
