// File: CO2/scripts/cyan/critere/cyan.js
// Desc: La cyan vue par le critère (API_BILAN/doc/CHI2.md) : chargement en node de page/js, BANDE à une date avec le décalage
//       de niveau δ (séries ancrées décalées de −δ, enveloppe refaite ; chaque bord porte le σ propre de la série qui le fixe),
//       et ÉTAT VOISIN d'un bord de fenêtre datée (CHI2 § 9).
// Version 1.3.0 — la cyan est figée : son empreinte est vérifiée au chargement (figee.js).
// Date: [December 09, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const PAGE = path.resolve(__dirname, '../page/js');
const EPS_PAS = 1e-6;   // [pas de grille] recul pour lire l'état « juste de l'autre côté » d'un changement d'état

exports.charger = function () {
    const w = {}; w.window = w; vm.createContext(w);
    for (const f of ['donnees.js', 'credences.js', 'construction.js']) vm.runInContext(fs.readFileSync(path.join(PAGE, f), 'utf8'), w, { filename: f });
    const C = w.CYAN;
    C.construire();
    require('../figee.js').verifier(C);   // la cyan est figée : on ne juge que celle qui est gravée (figee.json)
    // Ancrée = anomalie mise en absolu par construire.js (texte « niveau » ≠ absolu, décalage dT ≠ 0 : les deux doivent
    // s'accorder), ou ERA5 lui-même, dont le niveau est justement l'ambiguïté que δ représente.
    const ancree = {};
    for (const s of C.SERIES.filter((x) => x.cr.role === 'vote')) {
        const anomalie = !s.niveau.startsWith('absolu');
        if (anomalie !== (s.ancrage.dT !== 0)) throw new Error('cyan : ' + s.id + ' — niveau « ' + s.niveau + ' » et ancrage dT = ' + s.ancrage.dT + ' ne s\'accordent pas');
        ancree[s.id] = anomalie || s.id === 'era5_c3s';
    }
    return { C: C, ancree: ancree, sansVoix: C.NOUVELLE.filter((r) => r[4] === 0).map((r) => r[0]) };
};

/** Un bord de la bande. σ nul de ce côté (ancres de l'Hadéen : bas = centre) : celui de l'autre côté, et le bord le dit. */
const bord = function (x, val, sigma, autre, nom, ancree) {
    if (!(sigma > 0) && !(autre > 0)) throw new Error('cyan : ' + x.id + ' vote avec un σ nul des deux côtés');
    return { val: val, sigma: sigma > 0 ? sigma : autre, id: x.id, voix: nom, emprunte: x.emprunte === true, autreCote: !(sigma > 0), ancree: ancree };
};

/** Bande de la cyan à t, séries ancrées décalées de −delta : { bas, haut (bords), centre, nVoix }, ou null sans voix. */
exports.bande = function (K, t, delta) {
    const V = K.C.voix(t);
    if (V.length === 0) return null;
    let bas = null, haut = null, centre = 0;
    for (const v of V) {
        for (const x of v.membres) {
            const d = K.ancree[x.id] ? delta : 0, b = x.v[0] - d, c = x.v[1] - d, h = x.v[2] - d;
            centre += c / v.membres.length / V.length;
            if (bas === null || b < bas.val) bas = bord(x, b, c - b, h - c, v.nom, K.ancree[x.id]);
            if (haut === null || h > haut.val) haut = bord(x, h, h - c, c - b, v.nom, K.ancree[x.id]);
        }
    }
    return { bas: bas, haut: haut, centre: centre, nVoix: V.length };
};

const memeVote = (a, b) => (a === null) === (b === null) && (a === null || (a[0] === b[0] && a[1] === b[1] && a[2] === b[2]));

/** Date où lire l'ÉTAT VOISIN de t, ou null. Une contrainte qui vote change d'état (apparaît, disparaît, change de valeur)
 *  à ses lignes, à un demi-pas de grille de ses lignes (elle vote jusque-là hors de son palier, sauf bords datés : résolution de la grille)
 *  et à mi-chemin de deux lignes ; chaque date possible est vérifiée sur C.vote. Le changement LE PLUS PROCHE de t, à un
 *  demi-pas au plus, donne la seule autre date : juste de l'autre côté. Strictement à l'intérieur d'un palier où elle vote,
 *  l'état est daté : la contrainte ne donne aucune tolérance. À égalité de distance : le changement le plus ancien.
 *  La tolérance se compte depuis une date PUBLIÉE : seule une contrainte dont une ligne (ou l'entrée « depuis ») est à un
 *  demi-pas au plus de t donne un état voisin — sans quoi le demi-pas du vote hors palier et celui-ci s'ajouteraient. */
exports.etatVoisin = function (K, t) {
    const C = K.C, demi = C.pasGrille(t) / 2, eps = C.pasGrille(t) * EPS_PAS;
    let mieux = null;
    for (const s of C.SERIES) {
        if (s.statut !== 'contrainte' || s.cr.role !== 'vote') continue;
        const P = s.pleins;
        if (C.vote(s, t) !== null && P.some((a, i) => i + 1 < P.length && C.memePalier(a, P[i + 1]) && t < a[0] && t > P[i + 1][0])) continue;
        const dates = new Set(s.cr.depuis === undefined ? [] : [s.cr.depuis]);
        if (![...dates, ...P.map((a) => a[0])].some((c) => Math.abs(c - t) <= demi * (1 + 1e-9))) continue;
        P.forEach((a, i) => {
            dates.add(a[0]); dates.add(a[0] + demi); dates.add(a[0] - demi);
            if (i + 1 < P.length && a[0] !== P[i + 1][0]) dates.add((a[0] + P[i + 1][0]) / 2);
        });
        for (const c of dates) {
            const d = Math.abs(c - t);
            if (d > demi * (1 + 1e-9) || (mieux !== null && (d > mieux.d || (d === mieux.d && c <= mieux.c)))) continue;
            const ancien = C.vote(s, c + eps), jeune = C.vote(s, c - eps);
            if (!memeVote(ancien, jeune)) mieux = { d: d, c: c, s: s, ancien: ancien, jeune: jeune };
        }
    }
    if (mieux === null) return null;
    if (mieux.c !== t) return mieux.c + (mieux.c > t ? eps : -eps);
    // t pile sur le changement : la cyan y tient l'un des deux états, l'autre est le voisin
    const ici = C.vote(mieux.s, t);
    if (memeVote(ici, mieux.jeune)) return t + eps;
    if (memeVote(ici, mieux.ancien)) return t - eps;
    throw new Error('cyan : à ' + t + ', ' + mieux.s.id + ' tient un état qui n\'est celui d\'aucun des deux côtés');
};
