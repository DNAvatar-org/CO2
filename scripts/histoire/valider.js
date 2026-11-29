// File: CO2/scripts/histoire/valider.js
// Desc: VALIDATEUR de la courbe orange contre la cyan, en quatre étages fixés AVANT de regarder le résultat :
//         1. variations : χ²_ν des écarts pondérés par la bande cyan (± 1σ, asymétrique) et l'incertitude du moteur (σ_m = 0,5 K,
//            échantillonnage spectral mesuré), avant et après UN décalage global δ (ce que les jauges bary pourront faire) ;
//            test des séquences de Wald–Wolfowitz sur le signe des écarts (un biais qui dure = une erreur physique) ;
//            N effectif par l'autocorrélation d'ordre 1 des écarts ;
//         2. par segment (Hadéen, Précambrien, Phanérozoïque, Quaternaire, instrumental) ;
//         3. événements : boule de neige là où la géologie la date (Makganyene, Sturtien, Marinoen), nulle part ailleurs ;
//         4. liste des points hors fourchette, triés par écart en σ.
//       Usage : node CO2/scripts/histoire/valider.js [courbe_modele.js | courbe_clics.tsv] [--json sortie.json]
//       ❔ Seuil de boule de neige : T̄ < −20 °C (choix : aucun climat de la branche chaude publié n'est sous −10 °C, une boule
//       de neige est entre −40 et −73 °C, Pierrehumbert 2005) ; σ_m = 0,5 K (doc : incertitude du moteur 2026-11-04).
// Version 1.0.0
// Date: [November 29, 2026] [20:00 UTC+1]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const RACINE = path.resolve(__dirname, '../../..');
const SIGMA_MOTEUR = 0.5;      // [K]
const SEUIL_NEIGE = -20;       // [°C]
// Glaciations globales datées [t0, t1] en années avant 2025 (la cyan : litterature.js L.glaciations et la fenêtre de Gumsley 2017).
const GLACIATIONS = [
    { nom: 'Makganyene', t0: 2.46e9, t1: 2.426e9, src: 'Gumsley et al. 2017, PNAS 114:1811' },
    { nom: 'Sturtien', t0: 717e6, t1: 659e6, src: 'Hoffman et al. 2017, Sci. Adv. 3:e1600983' },
    { nom: 'Marinoen', t0: 639e6, t1: 635.2e6, src: 'Hoffman et al. 2017' }
];
const SEGMENTS = [['Hadéen', 4.0e9, Infinity], ['Précambrien', 538.8e6, 4.0e9], ['Phanérozoïque', 2.0e6, 538.8e6],
    ['Quaternaire', 175, 2.0e6], ['instrumental', -Infinity, 175]];

function chargerCyan() {
    const w = {}; w.window = w; vm.createContext(w);
    for (const f of ['API_BILAN/config/clics_cyan.js', 'API_BILAN/config/configTimeline.js', 'API_BILAN/data/alphabet.js', 'CO2/static/histoire/litterature.js']) {
        vm.runInContext(fs.readFileSync(path.join(RACINE, f), 'utf8'), w, { filename: f });
    }
    return w.HISTOIRE.litterature;
}
function chargerOrange(f) {
    if (f.endsWith('.tsv')) {
        const L = fs.readFileSync(f, 'utf8').split('\n').filter((l) => l && l[0] !== '#');
        const h = L[0].split('\t');
        return L.slice(1).map((l) => { const c = l.split('\t'), o = {}; h.forEach((k, i) => { o[k] = c[i]; }); return o; })
            .map((o) => ({ t: parseFloat(o.t_Ma) * 1e6, T: parseFloat(o.T_C), ep: o.epoque, etape: o.etape, st: o.statut }));
    }
    const w = {}; w.window = w; vm.createContext(w);
    vm.runInContext(fs.readFileSync(f, 'utf8'), w, { filename: f });
    return w.HISTOIRE.modele.points.map((p) => ({ t: p.t, T: p.T, ep: p.ep, etape: p.etape, st: p.st }));
}
/** Test des séquences de Wald–Wolfowitz sur les signes s (±1) : { R, attendu, z }. */
function sequences(s) {
    const np = s.filter((v) => v > 0).length, nm = s.length - np;
    let R = 1;
    for (let i = 1; i < s.length; i++) if (s[i] !== s[i - 1]) R++;
    const n = np + nm, mu = 2 * np * nm / n + 1, v = 2 * np * nm * (2 * np * nm - n) / (n * n * (n - 1));
    return { R: R, attendu: mu, z: v > 0 ? (R - mu) / Math.sqrt(v) : 0 };
}
function stats(P) {
    // P : [{ r (écart °C), s (σ total) }], ordonnés dans le temps
    const N = P.length;
    if (N < 2) return null;
    let a = 0, b = 0;
    for (const p of P) { a += p.r / (p.s * p.s); b += 1 / (p.s * p.s); }
    const delta = a / b;
    const chi = (d) => P.reduce((x, p) => x + ((p.r - d) / p.s) ** 2, 0);
    const z = P.map((p) => (p.r - delta) / p.s), m = z.reduce((x, v) => x + v, 0) / N;
    let c0 = 0, c1 = 0;
    for (let i = 0; i < N; i++) { c0 += (z[i] - m) ** 2; if (i) c1 += (z[i] - m) * (z[i - 1] - m); }
    const rho = c0 > 0 ? c1 / c0 : 0, Neff = Math.max(2, N * (1 - rho) / (1 + rho));
    const dedans = P.filter((p) => Math.abs(p.r) <= p.s).length;
    return { N: N, Neff: Neff, rho1: rho, chi2nu_brut: chi(0) / N, delta: delta, chi2nu_decale: chi(delta) / (N - 1),
        part_1sigma: dedans / N, sequences: sequences(z.map((v) => (v >= 0 ? 1 : -1))) };
}
function main() {
    const args = process.argv.slice(2);
    const fOrange = args[0] && !args[0].startsWith('--') ? args[0] : path.join(RACINE, 'CO2/static/histoire/courbe_modele.js');
    const iJson = args.indexOf('--json');
    const L = chargerCyan(), O = chargerOrange(fOrange).filter((p) => isFinite(p.T)).sort((a, b) => b.t - a.t);
    const pts = O.map((p) => {
        const c = L.a(p.t), r = p.T - c[2], sc = r >= 0 ? c[3] - c[2] : c[2] - c[1];
        return Object.assign({}, p, { bas: c[1], mid: c[2], haut: c[3], r: r, sc: sc, s: Math.hypot(sc, SIGMA_MOTEUR), src: c[4] });
    });
    const out = { orange: fOrange, sigma_moteur: SIGMA_MOTEUR, global: stats(pts), segments: {}, evenements: [], hors: [] };
    for (const [nom, t0, t1] of SEGMENTS) {
        const S = pts.filter((p) => p.t >= t0 && p.t < t1);
        if (S.length) out.segments[nom] = stats(S) || { N: S.length };
    }
    // 3. événements
    for (const g of GLACIATIONS) {
        const S = pts.filter((p) => p.t <= g.t0 && p.t >= g.t1);
        out.evenements.push({ evenement: g.nom + ' (boule de neige datée)', points: S.length, neige: S.filter((p) => p.T < SEUIL_NEIGE).length,
            ok: S.length === 0 ? null : S.some((p) => p.T < SEUIL_NEIGE), src: g.src });
    }
    const dansGlaciation = (t) => GLACIATIONS.some((g) => t <= g.t0 + 1e6 && t >= g.t1 - 1e6);
    const faux = pts.filter((p) => p.t < 4.4e9 && p.T < SEUIL_NEIGE && !dansGlaciation(p.t));
    out.evenements.push({ evenement: 'aucune boule de neige hors des glaciations datées', points: faux.length, ok: faux.length === 0,
        detail: faux.map((p) => (p.t / 1e6).toFixed(2) + ' Ma ' + p.ep + ' ' + p.T.toFixed(1) + ' °C') });
    // 4. hors fourchette (|r| > σ_cyan ⊕ σ_m)
    out.hors = pts.filter((p) => Math.abs(p.r) > p.s).map((p) => ({ t_Ma: +(p.t / 1e6).toFixed(4), ep: p.ep, etape: p.etape, T: p.T,
        cyan: [+p.bas.toFixed(2), +p.mid.toFixed(2), +p.haut.toFixed(2)], ecart_sigma: +(p.r / p.s).toFixed(2) }))
        .sort((a, b) => Math.abs(b.ecart_sigma) - Math.abs(a.ecart_sigma));
    // rapport
    const g = out.global, f = (v, n) => (v === undefined || v === null ? '—' : v.toFixed(n));
    console.log('VALIDATION orange / cyan — ' + path.relative(RACINE, fOrange) + ' — ' + pts.length + ' points, σ_moteur ' + SIGMA_MOTEUR + ' K');
    console.log('\n1. Variations');
    console.log('   χ²_ν brut ' + f(g.chi2nu_brut, 2) + ' ; décalage global δ = ' + f(g.delta, 2) + ' °C ; χ²_ν après δ ' + f(g.chi2nu_decale, 2)
        + ' ; dans ± 1σ : ' + Math.round(100 * g.part_1sigma) + ' % (attendu ≈ 68 %)');
    console.log('   N = ' + g.N + ', autocorrélation ρ₁ = ' + f(g.rho1, 2) + ', N effectif ≈ ' + f(g.Neff, 0)
        + ' ; séquences R = ' + g.sequences.R + ' pour ' + f(g.sequences.attendu, 1) + ' attendues (z = ' + f(g.sequences.z, 1) + ')');
    console.log('   critère : χ²_ν après δ ≤ 1,5 et z des séquences > −2 → ' + (g.chi2nu_decale <= 1.5 && g.sequences.z > -2 ? 'PASSE' : 'ÉCHOUE'));
    console.log('\n2. Segments  (N, χ²_ν brut, δ, χ²_ν après δ, dans ±1σ)');
    for (const k in out.segments) {
        const s = out.segments[k];
        console.log('   ' + k.padEnd(14) + String(s.N).padStart(4) + '  ' + f(s.chi2nu_brut, 2).padStart(8) + '  ' + f(s.delta, 2).padStart(7)
            + '  ' + f(s.chi2nu_decale, 2).padStart(8) + '  ' + (s.part_1sigma === undefined ? '' : Math.round(100 * s.part_1sigma) + ' %'));
    }
    console.log('\n3. Événements');
    for (const e of out.evenements) console.log('   ' + (e.ok === null ? '⬜ non joué —' : e.ok ? '✅' : '❌') + ' ' + e.evenement + ' : ' + (e.neige !== undefined ? e.neige + '/' + e.points + ' points gelés' : e.points + ' point(s)')
        + (e.detail && e.detail.length ? ' — ' + e.detail.slice(0, 8).join(' ; ') + (e.detail.length > 8 ? ' …' : '') : ''));
    console.log('\n4. Hors fourchette : ' + out.hors.length + ' / ' + pts.length);
    for (const h of out.hors.slice(0, 40)) console.log('   ' + String(h.t_Ma).padStart(10) + ' Ma ' + (h.ep || '').padEnd(14) + ' T ' + h.T.toFixed(2).padStart(7)
        + '  cyan ' + h.cyan.join(' / ') + '  ' + (h.ecart_sigma > 0 ? '+' : '') + h.ecart_sigma + ' σ');
    if (out.hors.length > 40) console.log('   … ' + (out.hors.length - 40) + ' autres');
    if (iJson >= 0) fs.writeFileSync(args[iJson + 1], JSON.stringify(out, null, 1));
}
main();
