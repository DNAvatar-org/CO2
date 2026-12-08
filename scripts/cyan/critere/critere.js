// File: CO2/scripts/cyan/critere/critere.js
// Desc: CRITÈRE D'ACCORD modèle / cyan (API_BILAN/doc/CHI2.md) : juge une courbe de CHAÎNE (orange) contre la bande de la
//       cyan — alertes, portes, score par segment, décalage δ, diagnostics, points hors bande. Outil de réglage, pas un χ²
//       statistique. Usage : node CO2/scripts/cyan/critere/critere.js <courbe de chaîne .js> [--json sortie.json]
// Version 1.3.0
// Date: [December 08, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs');
const cyan = require('./cyan.js'), points = require('./points.js'), score = require('./score.js'), portes = require('./portes.js');

const USAGE = 'usage : node critere.js <courbe de chaîne .js> [--json sortie.json]';
const args = process.argv.slice(2), iJson = args.indexOf('--json');
if (args.length === 0 || args[0].startsWith('--') || (iJson >= 0 && (args[iJson + 1] === undefined || args[iJson + 1].startsWith('--'))) || args.length !== (iJson >= 0 ? 3 : 1)) throw new Error(USAGE);
const K = cyan.charger(), O = points.charger(args[0]);
const f = (x, n) => x.toFixed(n).replace('.', ','), sg = (x, n) => (x >= 0 ? '+' : '') + f(x, n);
const date = (t) => (t >= 1e6 ? f(t / 1e6, 3) + ' Ma' : t >= 2025 ? f(t / 1e3, 1) + ' ka' : 'an ' + f(2025 - t, 0));
const etat = (ok) => (ok === null ? '⬜ non évaluable' : ok ? '✅ passe' : '❌ échoue');
const pc = (x) => (x === null ? '—' : f(100 * x, 0) + ' %');

const exclus = O.points.map((p) => ({ p: p, motif: points.exclusion(K, p) })).filter((x) => x.motif !== null);
const clics = O.points.filter((p) => p.mode === 'clic'), P = O.points.filter((p) => points.exclusion(K, p) === null);
if (P.length === 0) throw new Error(args[0] + ' : aucun clic à juger (' + O.points.length + ' points, tous exclus)');
const S = score.meilleurDelta(K, P), S0 = score.score(K, P, 0), D = score.diagnostics(P, S.juges);
const G = [portes.porte1(P, S, D), portes.porte2(K, clics), portes.porte3(K, clics), portes.porte4(O.points, clics)];
const nonEval = G.filter((g) => g.ok === null).map((g) => g.nom);
const verdict = G.some((g) => g.ok === false) ? 'INCOMPATIBLE' : nonEval.length ? 'aucune porte ne ferme, mais non évaluées : ' + nonEval.join(', ') : 'COMPATIBLE';
const E = score.sansEmprunt(P, S), A = score.amplitudeGlaciaire(K, clics);
const sigmas = (r) => f(Math.sqrt(r.p) + 1, 1) + ' σ de ' + r.bord.id;
const chauds = P.map((p, i) => ({ p: p, r: S.juges[i] })).filter((x) => points.segment(x.p.t) === 'Quaternaire' && x.r.e > 0 && x.r.p > 1);
const nonConverges = P.filter((p) => p.st !== 'converged');

const alertes = [];
if (S.surLaBorne) alertes.push('δ est SUR LA BORNE du balayage (±' + f(score.DELTA_MAX_K, 1) + ' °C) : le minimum du score est peut-être au-delà, le score et les portes sont ceux de la borne');
if (Math.abs(S.delta) > score.DELTA_ALERTE_K) alertes.push('|δ| = ' + f(Math.abs(S.delta), 2) + ' °C dépasse ' + f(score.DELTA_ALERTE_K, 1) + ' °C (2σ de l\'a priori) : le niveau du modèle est hors de l\'étendue que δ représente');
if (nonConverges.length) alertes.push(nonConverges.length + ' clic(s) jugé(s) non convergé(s) : ' + nonConverges.map((p) => date(p.t) + ' ' + p.ep + ' (' + p.st + ')').join(' ; '));
if (chauds.length) alertes.push('Quaternaire : ' + chauds.length + ' point(s) au-dessus de la bande, au-delà de 2σ (amplitude glaciaire écrasée ?)');

const L = [];
L.push('CRITÈRE modèle / cyan — ' + args[0]);
L.push('chaîne : ' + O.meta.n + ' points, bary ' + JSON.stringify(O.meta.bary) + ', ' + (O.meta.genere === undefined ? 'date de génération non renseignée (champ « genere » absent)' : 'engendrée ' + O.meta.genere));
const motifs = {}; for (const x of exclus) motifs[x.motif] = (motifs[x.motif] || 0) + 1;
L.push('jugés : ' + P.length + ' clics ; exclus : ' + (Object.entries(motifs).map(([k, v]) => v + ' ' + k).join(', ') || 'aucun'));
L.push('décalage δ = ' + sg(S.delta, 2) + ' °C (ajouté au modèle face aux séries ancrées sur ERA5) ; a priori (δ/0,35)² = ' + f((S.delta / score.SIGMA_DELTA_K) ** 2, 2));
L.push('ALERTES : ' + (alertes.length ? '' : 'aucune'));
for (const a of alertes) L.push('  ⚠️ ' + a);
L.push('');
L.push('PORTES → ' + verdict);
L.push('  1. ' + etat(G[0].ok) + ' — points au-delà de 2σ : ' + G[0].n + ' pour ' + G[0].tolere + ' tolérés, marge ' + G[0].marge + ' (5 % × N effectif ' + f(G[0].Neff, 1) + ' = ' + f(0.05 * G[0].Neff, 2)
    + ' ; N = ' + G[0].N + ', ρ₁ = ' + (G[0].rho1 === null ? 'non défini' : sg(G[0].rho1, 2)) + ' ; ' + (G[0].NeffRequis === null ? 'un point est toujours toléré' : 'ferme si N effectif < ' + f(G[0].NeffRequis, 0)) + ')');
for (const x of G[0].hors.sort((a, b) => b.r.p - a.r.p)) L.push('       ' + date(x.p.t).padStart(12) + ' ' + x.p.ep + ' : T ' + f(x.p.T, 2) + ', à ' + sigmas(x.r) + (x.r.bord.emprunte ? ' (σ emprunté)' : ''));
L.push('  2. ' + etat(G[1].ok) + ' — boules de neige : ' + G[1].glaciations.map((g) => g.nom + ' ' + (g.clics === 0 ? 'aucun clic (non évaluée)' : g.geles + '/' + g.clics + ' gelés')).join(' ; ')
    + ' ; gelé hors de ce que la cyan permet : ' + G[1].faux.length + (G[1].faux.length ? ' (' + G[1].faux.map((p) => date(p.t) + ' ' + p.ep + ' ' + f(p.T, 1)).join(' ; ') + ')' : '')
    + (G[1].fauxSansVoix ? ', dont ' + G[1].fauxSansVoix + ' là où aucune voix ne vote' : ''));
L.push('  3. ' + etat(G[2].ok) + ' — réchauffement de 1875 à 2015,5 (2015,5 interpolé entre 2000 et 2025) : ' + (G[2].modele === undefined ? G[2].manque : 'modèle ' + f(G[2].modele, 2) + ' °C')
    + ' pour ' + f(G[2].cyan, 2) + ' ± ' + f(2 * G[2].sigma, 2) + ' °C (même lecture de la cyan lissée : moyenne 1850–1900, droite 1995–2025 ; 2σ) ; pour information, la cyan aux trois années isolées : '
    + f(G[2].annees, 2) + ' °C, entre ses moyennes 1850–1900 et 2011–2020 : ' + f(G[2].periodes, 2) + ' °C');
L.push('  4. ' + (G[3].modele !== undefined && G[3].ok === null ? '⬜ au bord, non résolu' : etat(G[3].ok)) + ' — chaleur stockée par le modèle sur le clic 2000 → 2025 (−ocean, son seul réservoir) : '
    + (G[3].modele === undefined ? G[3].manque + ' ; référence ' : 'modèle ' + f(G[3].modele, 4) + ' W/m² pour ') + f(G[3].reference[0], 2) + ' à ' + f(G[3].reference[1], 2) + ' W/m² (inventaires de chaleur TOTAUX 2005–2025)'
    + (G[3].modele === undefined ? '' : ' ; marge ' + f(G[3].marge, 4) + ' W/m², le calcul laisse ±' + f(G[3].incertitude, 2) + ' sur −ocean'));
if (G[3].modele !== undefined) L.push('       autres lectures (ne votent pas) : contre la part de l\'océan, ' + f(G[3].oceanSeul[0], 3) + ' à ' + f(G[3].oceanSeul[1], 3) + ' W/m² → ' + (G[3].okOceanSeul ? 'dedans' : 'DEHORS')
    + ' ; bilan au sommet du modèle (−ocean − geo) ' + f(G[3].toa, 3) + ' W/m² → ' + (G[3].okToa ? 'dedans' : 'DEHORS') + ' (lecture non homogène : sans la chaleur de la géothermie)'
    + ' ; clic précédent (' + f(G[3].precedentAns, 0) + ' ans, arrivée en 2000) : ' + f(G[3].precedent, 3) + ' W/m² (positif : l\'océan prend la chaleur)');
L.push('');
L.push('SCORE = ' + f(S.total, 2) + ' (à δ = 0 : ' + f(S0.total, 2) + ') — somme pondérée des segments + a priori sur δ ; deux scores ne se comparent que sur les mêmes clics jugés');
L.push('  segment          N  poids  pénalité  (moyenne ; max)   dont σ emprunté  position  séquences z     ρ₁  N eff   pente K/doublement : modèle | cyan (N, étendue du CO₂)');
const segs = {};
for (const [nom, , , poids] of points.SEGMENTS) {
    const I = P.map((p, i) => i).filter((i) => points.segment(P[i].t) === nom), Q = I.map((i) => P[i]);
    if (Q.length === 0) { L.push('  ' + nom.padEnd(14) + ' absent'); continue; }
    const s = S.segments[nom], d = score.diagnostics(Q, I.map((i) => S.juges[i])), pe = score.pentes(K, Q), e = E.segments[nom];
    segs[nom] = { score: s, diagnostics: d, pentes: pe, sansEmprunt: e };
    L.push('  ' + nom.padEnd(14) + String(s.n).padStart(4) + String(poids).padStart(6) + f(s.penalite, 2).padStart(10) + ('  (' + f(s.moyenne, 2) + ' ; ' + f(s.max, 2) + ')').padEnd(19)
        + (pc(e.part) + ' (' + e.n + ')').padStart(16) + sg(d.position, 2).padStart(10)
        + (Q.length < score.N_MIN_SUITE ? '—' : d.sequences.z === null ? 'un signe' : f(d.sequences.z, 1)).padStart(13) + (d.rho1 === null ? '—' : sg(d.rho1, 2)).padStart(7) + f(d.Neff, 0).padStart(7)
        + '   ' + (pe === null ? '—' : f(pe.modele, 1) + ' | ' + f(pe.cyan, 1) + ' (' + pe.n + ', ×' + f(pe.etendue, 1) + ')'));
}
L.push('  dont σ emprunté : part de la pénalité qui disparaît en comptant 0 pour les points hors bande dont le σ du bord est celui d\'une autre source (leur nombre)');
L.push('  position : (T − centre) / demi-largeur du côté du point, dans la bande où le point est jugé, moyenne signée (−1 = collé au bord bas) ; N eff = N (1 − ρ₁) / (1 + ρ₁), borné à [1, N]');
L.push('  séquences (dès ' + score.N_MIN_SUITE + ' points) : z < −2 = un biais qui dure, z > +2 = alternance (amplitude écrasée ou bruit) ; pente : dès ' + score.N_MIN_SUITE + ' points et un CO₂ qui varie de plus de ×' + f(score.ETENDUE_CO2_MIN, 1));
L.push('');
L.push('DIAGNOSTICS (ils ne votent pas)');
L.push('  σ empruntés : ' + pc(E.part) + ' du score (' + f(S.total, 2) + ' → ' + f(E.total, 2) + ' en comptant 0 pour ' + Object.values(E.segments).reduce((a, x) => a + x.n, 0) + ' points hors bande à σ emprunté, δ inchangé)');
L.push('  amplitude glaciaire : ' + (A.manque !== undefined ? 'non lue — ' + A.manque
    : 'clic de ' + date(A.tDMG) + ' − clic de 1875 : modèle ' + sg(A.modele, 2) + ' °C ; cyan aux mêmes dates ' + sg(A.cyan, 2) + ' °C (sa bande permet ' + sg(A.cyanMin, 2) + ' à ' + sg(A.cyanMax, 2) + ')'));
L.push('  Quaternaire, points au-dessus de la bande au-delà de 2σ (p > 1) : ' + (chauds.length ? chauds.length : 'aucun'));
for (const x of chauds.sort((a, b) => b.r.p - a.r.p)) L.push('       ' + date(x.p.t).padStart(12) + ' ' + x.p.ep + ' : T ' + f(x.p.T, 2) + ', à ' + sigmas(x.r));
L.push('');
const hors = P.map((p, i) => ({ p: p, r: S.juges[i] })).filter((x) => x.r.p > 0).sort((a, b) => b.r.p - a.r.p);
L.push('HORS BANDE : ' + hors.length + ' / ' + P.length + ' (excès au-delà du bord, σ propre du bord, pénalité)');
for (const x of hors) L.push('  ' + date(x.p.t).padStart(12) + ' ' + (x.p.ep + ' ').padEnd(16) + 'T ' + f(x.p.T, 2).padStart(7) + '  bande ' + f(x.r.B.bas.val, 2) + ' à ' + f(x.r.B.haut.val, 2)
    + '  excès ' + sg(x.r.e, 2) + '  σ ' + f(x.r.sigma, 2) + ' (' + x.r.bord.id + (x.r.bord.emprunte ? ', emprunté' : '') + (x.r.bord.autreCote ? ', σ de l\'autre côté' : '') + (x.r.bord.ancree ? ', ancrée' : '') + ')  p ' + f(x.r.p, 2)
    + (x.r.voisin ? '  [état voisin du bord de fenêtre]' : x.r.u !== x.p.t ? '  [comparé à ' + date(x.r.u) + ']' : ''));
if (exclus.length) { L.push(''); L.push('EXCLUS : ' + exclus.map((x) => date(x.p.t) + ' ' + x.p.ep + ' (' + x.motif + ')').join(' ; ')); }
console.log(L.join('\n'));
if (iJson >= 0) fs.writeFileSync(args[iJson + 1], JSON.stringify({ fichier: args[0], meta: O.meta, delta: S.delta, deltaSurLaBorne: S.surLaBorne, total: S.total, total_delta0: S0.total,
    verdict: verdict, alertes: alertes, portes: G.map((g) => Object.assign({}, g, { hors: undefined })), segments: segs,
    diagnostics: { sansEmprunt: { total: E.total, part: E.part }, amplitudeGlaciaire: A, quaternaireAuDessus2Sigma: chauds.map((x) => ({ t: x.p.t, T: x.p.T, p: x.r.p })) },
    points: P.map((p, i) => ({ t: p.t, segment: points.segment(p.t), ep: p.ep, T: p.T, st: p.st, p: S.juges[i].p, e: S.juges[i].e, sigma: S.juges[i].sigma, bord: S.juges[i].bord.id, emprunte: S.juges[i].bord.emprunte,
        u: S.juges[i].u, voisin: S.juges[i].voisin, bas: S.juges[i].B.bas.val, haut: S.juges[i].B.haut.val })), exclus: exclus.map((x) => ({ t: x.p.t, ep: x.p.ep, motif: x.motif })) }, null, 1));
