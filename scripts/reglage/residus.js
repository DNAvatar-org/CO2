// File: CO2/scripts/reglage/residus.js
// Desc: Écarts orange − cyan POINT PAR POINT, pour la descente de reglage.py : mêmes cyan, σ et événements que
//       CO2/scripts/histoire/valider.js v1.0.0 (σ = σ_cyan ⊕ σ_moteur 0,5 K ⊕ σ_CO₂ PhanDA ; boule de neige T̄ < −20 °C ;
//       glaciations datées), sur la coupe 🦠 → 2025 (depuis l'arrivée dans 🦠 à 4,031 Ga, comme les rapports r129 → r146).
//       Usage : node residus.js <courbe.json> → JSON { points: [{ t, T, r, s }], evenements: { sturtien, marinoen, faux } }.
// Version 1.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const RACINE = path.resolve(__dirname, '../../..');
const SIGMA_MOTEUR = 0.5, ECS_MODELE_K = 3.6, SEUIL_NEIGE = -20, COUPE = 4.04e9;
const PHANDA = path.resolve(__dirname, '../sources/PhanDA_GMSTandCO2_percentiles.csv');
const GLACIATIONS = [['sturtien', 717e6, 659e6], ['marinoen', 639e6, 635.2e6], ['makganyene', 2.46e9, 2.426e9]];

const w = {}; w.window = w; vm.createContext(w);
for (const f of ['API_BILAN/config/clics_cyan.js', 'API_BILAN/config/configTimeline.js', 'API_BILAN/data/alphabet.js', 'CO2/static/histoire/litterature.js'])
    vm.runInContext(fs.readFileSync(path.join(RACINE, f), 'utf8'), w, { filename: f });
const L = w.HISTOIRE.litterature;
const lignes = fs.readFileSync(PHANDA, 'utf8').trim().split('\n'), h = lignes[0].split(',');
const etages = lignes.slice(1).map((l) => { const c = l.split(','), v = (k) => parseFloat(c[h.indexOf(k)]); return { haut: v('UpperAge'), bas: v('LowerAge'), c16: v('CO2_16'), c84: v('CO2_84') }; });
const sigmaCO2 = (t) => { const a = t / 1e6, e = etages.find((r) => a >= r.haut && a < r.bas); return e && a > 0.0117 ? ECS_MODELE_K / Math.LN2 * Math.log(e.c84 / e.c16) / 2 : 0; };

const C = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const pts = C.points.filter((p) => p.t < COUPE).sort((a, b) => b.t - a.t).map((p) => {
    const c = L.a(p.t), r = p.T - c[2], sc = r >= 0 ? c[3] - c[2] : c[2] - c[1];
    return { t: p.t, T: p.T, etape: p.etape, r: r, s: Math.hypot(sc, SIGMA_MOTEUR, sigmaCO2(p.t)) };
});
const ev = {};
for (const [nom, t0, t1] of GLACIATIONS) {
    const S = pts.filter((p) => p.t <= t0 && p.t >= t1);
    ev[nom] = S.length === 0 ? null : S.some((p) => p.T < SEUIL_NEIGE);
}
const dans = (t) => GLACIATIONS.some(([, t0, t1]) => t <= t0 + 1e6 && t >= t1 - 1e6);
ev.faux = pts.filter((p) => p.T < SEUIL_NEIGE && !dans(p.t)).length;
process.stdout.write(JSON.stringify({ points: pts, evenements: ev }));
