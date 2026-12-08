// File: CO2/scripts/cyan/critere/score.js
// Desc: Pénalité d'un point (distance à la BANDE, rapportée au σ propre du bord), score par segment, recherche du décalage δ,
//       et diagnostics qui ne votent pas (position signée, séquences, N effectif, pente contre ln CO₂, part du score portée par
//       des σ empruntés, amplitude glaciaire) — API_BILAN/doc/CHI2.md §§ 2–4, 6, 9.
// Version 1.2.0
// Date: [December 08, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const cyan = require('./cyan.js'), points = require('./points.js');

exports.PLANCHER_K = 0.2;          // [K] part aléatoire : variabilité d'une année à l'autre + erreur du moteur d'un clic à l'autre
exports.SIGMA_DELTA_K = 0.35;      // [K] a priori sur δ : √(0,25² + 0,25²), deux étendues de ±0,5 lues comme 2σ
exports.DELTA_MAX_K = 1.5;         // [K] borne du balayage de δ
exports.DELTA_ALERTE_K = 2 * exports.SIGMA_DELTA_K;   // [K] 0,7 : 2σ de l'a priori, l'étendue que CHI2 § 3 déclare
const DELTA_PAS_K = 0.01;
exports.N_MIN_SUITE = 4;           // points qu'il faut à un segment pour le test des séquences et la pente contre ln CO₂
exports.ETENDUE_CO2_MIN = 1.2;     // rapport max / min du CO₂ en deçà duquel la pente contre ln CO₂ n'est que du bruit : non affichée
// Amplitude glaciaire : clic le plus proche du DMG (21 ka BP), pris dans la tranche des contraintes du DMG de la cyan
// (Tierney et al. 2020, Annan et al. 2022 : 19–23 ka BP, bornes LUES dans leurs séries), moins le clic de 1875 (1850–1900,
// le préindustriel de la cyan).
exports.DMG_AN = 21075; exports.PREINDUSTRIEL_AN = 150;
const SERIES_DMG = ['tierney2020', 'annan2022'];
const VARIANCE_MIN = 1e-18;        // variance par point de la position sous laquelle ρ₁ n'est que du bruit d'arrondi : non défini
/** Tranche [jeune, ancienne] du DMG : le palier commun des contraintes du DMG de la cyan. */
exports.trancheDMG = function (K) {
    const L = SERIES_DMG.map((id) => K.C.SERIES.find((s) => s.id === id).pleins.map((r) => r[0]));
    if (L.some((x) => x.length !== 2 || x[0] !== L[0][0] || x[1] !== L[0][1])) throw new Error('score : les contraintes du DMG (' + SERIES_DMG.join(', ') + ') n\'ont plus le même palier');
    return [L[0][1], L[0][0]];
};

/** Pénalité de T contre la bande B : { p, e (excès signé, < 0 sous la bande), sigma, bord }. Dedans : p = 0. */
const penalite = function (T, B) {
    const e = T < B.bas.val ? T - B.bas.val : T > B.haut.val ? T - B.haut.val : 0, b = e < 0 ? B.bas : B.haut;
    const s = Math.max(b.sigma, exports.PLANCHER_K);
    return { p: (e / s) * (e / s), e: e, sigma: s, bord: b };
};

const CANDIDATES = new WeakMap();   // point → ses dates candidates (elles ne dépendent pas de δ)

/** Le point p jugé au décalage delta : la date candidate la plus favorable ({ p, e, sigma, bord, u, voisin, B }). */
exports.juger = function (K, p, delta) {
    if (!CANDIDATES.has(p)) CANDIDATES.set(p, points.candidates(K, p));
    let mieux = null;
    for (const c of CANDIDATES.get(p)) {
        const B = cyan.bande(K, c.u, delta);
        if (B === null) continue;
        const r = penalite(p.T, B);
        if (mieux === null || r.p < mieux.p) mieux = Object.assign(r, { u: c.u, voisin: c.voisin, B: B });
    }
    if (mieux === null) throw new Error('score : aucune bande pour le point jugé à t = ' + p.t);
    return mieux;
};

/** Pénalité d'un segment depuis celles de ses points : max(moyenne, maximum / 2). */
const duSegment = function (v) {
    const moyenne = v.reduce((a, x) => a + x, 0) / v.length, max = Math.max(...v);
    return { n: v.length, moyenne: moyenne, max: max, penalite: Math.max(moyenne, max / 2) };
};

/** Score des points P (déjà filtrés) au décalage delta : { segments: { nom: { n, moyenne, max, penalite, poids } }, total, juges }. */
exports.score = function (K, P, delta) {
    const juges = P.map((p) => exports.juger(K, p, delta)), segments = {};
    let total = (delta / exports.SIGMA_DELTA_K) ** 2;
    for (const [nom, , , poids] of points.SEGMENTS) {
        const v = juges.filter((r, i) => points.segment(P[i].t) === nom).map((r) => r.p);
        if (v.length === 0) continue;
        segments[nom] = Object.assign(duSegment(v), { poids: poids });
        total += poids * segments[nom].penalite;
    }
    return { delta: delta, segments: segments, total: total, juges: juges };
};

/** δ qui minimise le score (balayage : le score contient un max, il n'est pas lisse) ; à égalité, le plus petit |δ|.
 *  surLaBorne : l'optimum est à ±DELTA_MAX_K, le vrai minimum est peut-être au-delà. */
exports.meilleurDelta = function (K, P) {
    const n = Math.round(exports.DELTA_MAX_K / DELTA_PAS_K);
    let mieux = null, kMieux = 0;
    for (let k = 0; k <= n; k++) for (const sg of k === 0 ? [1] : [1, -1]) {
        const s = exports.score(K, P, sg * k * DELTA_PAS_K);
        if (mieux === null || s.total < mieux.total - 1e-12) { mieux = s; kMieux = k; }
    }
    return Object.assign(mieux, { surLaBorne: kMieux === n });
};

/** Part du score portée par des σ EMPRUNTÉS : le score refait en comptant 0 pour les points hors bande dont le σ du bord
 *  est celui d'une autre source (δ inchangé). { segments: { nom: { n, penalite, part } }, total, part }. */
exports.sansEmprunt = function (P, S) {
    const segments = {};
    let total = (S.delta / exports.SIGMA_DELTA_K) ** 2;
    for (const [nom, , , poids] of points.SEGMENTS) {
        const J = S.juges.filter((r, i) => points.segment(P[i].t) === nom);
        if (J.length === 0) continue;
        const emprunte = (r) => r.p > 0 && r.bord.emprunte, sans = duSegment(J.map((r) => (emprunte(r) ? 0 : r.p))).penalite, avec = S.segments[nom].penalite;
        segments[nom] = { n: J.filter(emprunte).length, penalite: sans, part: avec > 0 ? 1 - sans / avec : null };
        total += poids * sans;
    }
    return { segments: segments, total: total, part: S.total > 0 ? 1 - total / S.total : null };
};

/** Test des séquences de Wald–Wolfowitz sur les signes s (±1) : { R, attendu, z } ; z = null si un seul signe (variance nulle). */
const sequences = function (s) {
    const np = s.filter((v) => v > 0).length, nm = s.length - np, n = s.length;
    let R = 1;
    for (let i = 1; i < n; i++) if (s[i] !== s[i - 1]) R++;
    const mu = 2 * np * nm / n + 1, v = 2 * np * nm * (2 * np * nm - n) / (n * n * (n - 1));
    return { R: R, attendu: mu, z: v > 0 ? (R - mu) / Math.sqrt(v) : null };
};

/** Position signée de T dans la bande OÙ LE POINT EST JUGÉ (r = juger) : (T − centre) / demi-largeur du côté du point
 *  (côté de largeur nulle — bas = centre à l'Hadéen : celle de l'autre côté). */
exports.position = function (r, T) {
    const B = r.B, h = B.haut.val - B.centre, b = B.centre - B.bas.val, c = T >= B.centre ? (h > 0 ? h : b) : (b > 0 ? b : h);
    if (!(c > 0)) throw new Error('score : bande de largeur nulle à t = ' + r.u);
    return (T - B.centre) / c;
};

/** Diagnostics d'une suite de points P ordonnés dans le temps, jugés J : position moyenne, séquences, autocorrélation ρ₁
 *  de la position, N effectif = N (1 − ρ₁) / (1 + ρ₁) borné à [1, N]. ρ₁ n'existe pas pour un point seul ni pour des
 *  positions toutes égales (à l'arrondi près : variance par point ≤ VARIANCE_MIN) : rho1 = null et N effectif = N. */
exports.diagnostics = function (P, J) {
    const q = P.map((p, i) => exports.position(J[i], p.T)), N = q.length, m = q.reduce((a, x) => a + x, 0) / N;
    let c0 = 0, c1 = 0;
    for (let i = 0; i < N; i++) { c0 += (q[i] - m) ** 2; if (i) c1 += (q[i] - m) * (q[i - 1] - m); }
    const rho = c0 > VARIANCE_MIN * N ? c1 / c0 : null;
    return { n: N, position: m, rho1: rho, Neff: rho === null ? N : Math.min(N, Math.max(1, N * (1 - rho) / (1 + rho))), sequences: sequences(q.map((x) => (x >= 0 ? 1 : -1))) };
};

/** Pentes [K par doublement de CO₂] du modèle et du centre de la cyan, régressés sur le ln du CO₂ du MODÈLE (ppm d'air sec ;
 *  un clic sans CO₂, ppm = 0, n'a pas de ln : il n'entre pas) ; null sous N_MIN_SUITE points à CO₂ > 0 ou si le CO₂ varie de
 *  moins de ETENDUE_CO2_MIN. */
exports.pentes = function (K, P) {
    const Q = P.filter((p) => p.ppm > 0);
    if (Q.length < exports.N_MIN_SUITE) return null;
    const x = Q.map((p) => Math.log(p.ppm)), mx = x.reduce((a, v) => a + v, 0) / x.length, etendue = Math.exp(Math.max(...x) - Math.min(...x));
    if (!(etendue > exports.ETENDUE_CO2_MIN)) return null;
    const sxx = x.reduce((a, v) => a + (v - mx) ** 2, 0);
    const pente = (y) => { const my = y.reduce((a, v) => a + v, 0) / y.length; return x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / sxx * Math.LN2; };
    return { n: Q.length, etendue: etendue, modele: pente(Q.map((p) => p.T)), cyan: pente(Q.map((p) => cyan.bande(K, p.t, 0).centre)) };
};

/** Amplitude glaciaire : clic du DMG − clic de 1875, pour le modèle et pour la cyan lue aux MÊMES dates (centre, et
 *  l'étendue que la bande permet : bas − haut à haut − bas). Sans l'un des deux clics : { manque }. */
exports.amplitudeGlaciaire = function (K, clics) {
    const pi = clics.find((p) => p.t === exports.PREINDUSTRIEL_AN);
    const tranche = exports.trancheDMG(K), T = clics.filter((p) => p.t >= tranche[0] && p.t <= tranche[1]);
    if (pi === undefined || T.length === 0) return { manque: 'clic de 1875 et un clic dans 19–23 ka BP requis' };
    const dmg = T.reduce((a, p) => (Math.abs(p.t - exports.DMG_AN) < Math.abs(a.t - exports.DMG_AN) ? p : a));
    const A = cyan.bande(K, dmg.t, 0), B = cyan.bande(K, pi.t, 0);
    return { tDMG: dmg.t, tPI: pi.t, modele: dmg.T - pi.T, cyan: A.centre - B.centre, cyanMin: A.bas.val - B.haut.val, cyanMax: A.haut.val - B.bas.val };
};
