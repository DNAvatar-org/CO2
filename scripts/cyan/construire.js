// File: CO2/scripts/cyan/construire.js
// Desc: Lit series/*.csv (FORMAT.md) et écrit page/js/donnees.js pour la page de comparaison, ouvrable en file:// :
//       window.CYAN.SERIES (les séries, ancrées) et window.CYAN.ANCIENNE (la courbe de CO2/static/histoire/litterature.js sur
//       la grille, avec API_BILAN config/clics_cyan.js, configTimeline.js et data/alphabet.js). Aucune règle de vote ici :
//       la cyan est construite par page/js/construction.js. Usage : node construire.js
// Version 1.3.2
// Date: [December 08, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs'), path = require('path');
const DOS = path.join(__dirname, 'series');
const SERIES = fs.readdirSync(DOS).filter((f) => f.endsWith('.csv')).sort().map((f) => {
    const lignes = fs.readFileSync(path.join(DOS, f), 'utf8').split('\n').filter((l) => l.trim() !== '');
    const meta = {};
    for (const l of lignes.filter((l) => l.startsWith('#'))) {
        const i = l.indexOf(':');
        meta[l.slice(1, i).trim()] = l.slice(i + 1).trim();
    }
    const donnees = lignes.filter((l) => !l.startsWith('#'));
    if (donnees[0] !== 't,bas,med,haut') throw new Error(f + ' : en-tête de colonnes ' + donnees[0]);
    // Champ vide = non publié (borne seule, ou valeur sans fourchette) : null, jamais 0.
    const rows = donnees.slice(1).map((l) => l.split(',').map((x) => x.trim() === '' ? null : Number(x)));
    for (const r of rows) if (r.length !== 4 || !Number.isFinite(r[0]) || r.slice(1).every((x) => x === null)
        || r.slice(1).some((x) => x !== null && !Number.isFinite(x))) throw new Error(f + ' : ligne ' + r);
    for (const k of ['id', 'titre', 'statut', 'niveau', 'bande', 'grandeur', 'resolution', 'traceurs', 'partage'])
        if (meta[k] === undefined) throw new Error(f + ' : champ manquant ' + k);
    return Object.assign(meta, { fichier: f, rows: rows });
});

// ANCRAGES : une anomalie devient absolue en lui ajoutant le niveau absolu de sa période de référence. Une seule échelle :
// ERA5 1991–2020 (T2m globale absolue, seule série absolue mesurée sur toute la période) ; le réchauffement entre périodes
// de référence est MESURÉ par les séries instrumentales elles-mêmes (moyenne de HadCRUT5, NOAA v6, Berkeley) ; les
// références holocènes sont rattachées au préindustriel par Kaufman 2020 (seule série continue 12 ka → 1800–1900).
const S = Object.fromEntries(SERIES.map((x) => [x.id, x]));
const moy = (id, a, b) => {   // moyenne de med sur t ∈ [b, a] (années avant 2025), crash si vide
    const v = S[id].rows.filter((r) => r[0] <= a && r[0] >= b).map((r) => r[2]);
    if (v.length === 0) throw new Error('moy ' + id + ' ' + a + ' ' + b);
    return v.reduce((x, y) => x + y, 0) / v.length;
};
const ce = (an) => 2025 - an;
const REF9120 = moy('era5_c3s', ce(1991), ce(2020));
const INSTR = ['hadcrut5', 'noaaglobaltemp_v6', 'berkeley_earth'];
const niveauPeriode = (a, b) => REF9120 - INSTR.map((id) => moy(id, ce(1991), ce(2020)) - moy(id, ce(a), ce(b))).reduce((x, y) => x + y, 0) / INSTR.length;
const PI = niveauPeriode(1850, 1900), P1870 = niveauPeriode(1870, 1899), P6190 = niveauPeriode(1961, 1990);
const KPI = moy('kaufman2020', ce(1800), ce(1900));   // 0 à 100 BP par construction, à peu près
const k = (a, b) => PI + moy('kaufman2020', a, b) - KPI;
const r2 = (x) => Math.round(x * 100) / 100;
const instr = (id) => ({ dT: r2(REF9120 - moy(id, ce(1991), ce(2020))), pourquoi: 'moyenne 1991–2020 mise sur ERA5 (' + r2(REF9120) + ' °C)' });
const ANCRAGES = {
    hadcrut5: instr('hadcrut5'), gistemp_v4: instr('gistemp_v4'), noaaglobaltemp_v6: instr('noaaglobaltemp_v6'), berkeley_earth: instr('berkeley_earth'),
    annan2022: { dT: r2(PI), pourquoi: 'préindustriel = 1850–1900 = ' + r2(PI) + ' °C (ERA5 − réchauffement mesuré)' },
    friedrich2016_traceurs: { dT: r2(PI), pourquoi: 'préindustriel = 1850–1900 = ' + r2(PI) + ' °C' },
    friedrich2016_loveclim: { dT: r2(PI), pourquoi: 'préindustriel = 1850–1900 = ' + r2(PI) + ' °C' },
    haywood2020_pliomip2: { dT: r2(PI), pourquoi: 'préindustriel = 1850–1900 = ' + r2(PI) + ' °C' },
    clark2024: { dT: r2(PI), pourquoi: 'préindustriel = 1850–1900 = ' + r2(PI) + ' °C' },
    mcclymont2020_pliovar: { dT: r2(P1870), pourquoi: '1870–1899 = ' + r2(P1870) + ' °C' },
    burke2018: { dT: r2(P6190), pourquoi: '« fin du XXe siècle » pris = 1961–1990 = ' + r2(P6190) + ' °C (choix : période non précisée)' },
    kaufman2020: { dT: r2(PI - KPI), pourquoi: '1800–1900 ≈ préindustriel = ' + r2(PI) + ' °C' },
    tierney2020: { dT: r2(k(4075, 75)), pourquoi: '0–4 ka BP = préindustriel + Kaufman(0–4 ka) = ' + r2(k(4075, 75)) + ' °C' },
    // contrôles de PENTE (autre grandeur : SST, peau) : niveau mis sur ERA5 sur une période commune, seule la pente compte
    hadsst4: Object.assign(instr('hadsst4'), { pourquoi: 'contrôle de pente : moyenne 1991–2020 mise sur ERA5 (' + r2(REF9120) + ' °C) ; SST, le niveau n\'a pas de sens' }),
    ersst_v5: Object.assign(instr('ersst_v5'), { pourquoi: 'contrôle de pente : moyenne 1991–2020 mise sur ERA5 (' + r2(REF9120) + ' °C) ; SST, le niveau n\'a pas de sens' }),
    airs_peau: { dT: r2(moy('era5_c3s', ce(2007), ce(2016)) - moy('airs_peau', ce(2007), ce(2016))), pourquoi: 'contrôle de pente : moyenne 2007–2016 mise sur ERA5 ; peau, le niveau n\'a pas de sens' },
    snyder2016: { dT: r2(k(5075, 75)), pourquoi: '0–5 ka BP = préindustriel + Kaufman(0–5 ka) = ' + r2(k(5075, 75)) + ' °C' },
    westerhold2020_cenogrid: { dT: r2(k(5075, 75) - moy('westerhold2020_cenogrid', 5075, 75)), pourquoi: 'niveau non publié (équations de Hansen sur un autre δ18O) : 0–5 ka BP (la fenêtre de Snyder) mis sur préindustriel + Kaufman(0–5 ka) = ' + r2(k(5075, 75)) + ' °C ; fenêtre choisie : +0,2 à +0,3 °C de 0–2 à 0–5 ka, +0,8 avec 0–8 ka, dont les cases de 6 et 8 ka sont plus froides que celles de 0–4 ka (série en retard sur Kaufman et Hansen)' },
    shakun2012: { dT: r2(k(11575, 6575)), pourquoi: '11,5–6,5 ka BP = préindustriel + Kaufman(11,5–6,5 ka) = ' + r2(k(11575, 6575)) + ' °C' }
};
for (const x of SERIES) {
    if (x.niveau.startsWith('absolu')) x.ancrage = { dT: 0, pourquoi: 'absolu publié' };
    else x.ancrage = ANCRAGES[x.id];
    if (x.ancrage === undefined) throw new Error(x.id + ' : anomalie sans ancrage (' + x.niveau + ')');
}
console.log('ERA5 1991–2020 ' + r2(REF9120) + ' ; 1850–1900 ' + r2(PI) + ' ; 1961–1990 ' + r2(P6190) + '\n' + JSON.stringify(ANCRAGES, null, 0).replace(/},/g, '},\n'));
// L'ANCIENNE CYAN (CO2/static/histoire/litterature.js, L.a) échantillonnée sur la grille de la nouvelle, pour comparaison.
const vm = require('vm'), RACINE = path.resolve(__dirname, '../../..');
const w = {}; w.window = w; vm.createContext(w);
for (const f of ['API_BILAN/config/clics_cyan.js', 'API_BILAN/config/configTimeline.js', 'API_BILAN/data/alphabet.js', 'CO2/static/histoire/litterature.js', 'CO2/scripts/cyan/page/js/construction.js'])
    vm.runInContext(fs.readFileSync(path.join(RACINE, f), 'utf8'), w, { filename: f });
const LA = w.HISTOIRE.litterature;
const ANCIENNE = w.CYAN.grille().map((t) => { const c = LA.a(t); return [t, c[1], c[2], c[3]].map((x) => +x.toPrecision(6)); });
fs.writeFileSync(path.join(__dirname, 'page/js/donnees.js'),
    '// File: CO2/scripts/cyan/page/js/donnees.js\n// Desc: ENGENDRÉ par construire.js depuis series/*.csv (SERIES) et CO2/static/histoire/litterature.js (ANCIENNE) — ne pas éditer.\n'
    + '// Copyright 2026 DNAvatar.org - Arnaud Maignan\nwindow.CYAN = window.CYAN || {};\nwindow.CYAN.SERIES = '
    + JSON.stringify(SERIES) + ';\nwindow.CYAN.ANCIENNE = ' + JSON.stringify(ANCIENNE) + ';\n');
console.log(SERIES.length + ' séries : ' + SERIES.map((s) => s.id + '(' + s.rows.length + ')').join(' '));
