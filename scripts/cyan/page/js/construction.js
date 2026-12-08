// File: CO2/scripts/cyan/page/js/construction.js
// Desc: CONSTRUCTION DE LA NOUVELLE CYAN, la même pour la page et pour node (construire.js) :
//       1. une source vote à la date t si son rôle est 'vote' (credences.js) et si elle RÉSOUT t : ses deux points qui
//          encadrent t sont à moins de C.seuil(t) l'un de l'autre (sinon c'est une interpolation trop longue pour la date) ;
//          le seuil d'une ère est au moins égal au plus grand pas des séries admises à la résoudre : une courbe vote sur
//          toute son étendue dans l'ère, ou pas du tout (un morceau fait sauter le centre et sortir la série de la bande là
//          où elle se tait) ; le seuil reste un CHOIX : il dit quelles séries sont admises ;
//       2. une contrainte vote sur son palier (deux lignes voisines de mêmes valeurs), ou à SA date seulement (± un demi-pas
//          de grille) pour un point isolé — jamais étalée sur le seuil de résolution ; le bord d'un palier vote lui aussi
//          jusqu'à un demi-pas hors du palier : c'est la résolution de la grille (sans cela le Marinoen, 3,8 Ma pour un pas
//          de 5 Ma, tomberait entre deux dates) ; deux lignes de même date : la seconde du fichier (la sortie d'une
//          glaciation après sa dernière ligne) ; une borne seule (plafond) ne vote pas ;
//          un ÉVÉNEMENT plus court que le pas de grille (hiver d'impact K/Pg : des décennies) est tracé et ne vote pas (rôle
//          'evenement') ; un événement qui dure au moins un pas (tranche PETM de PhanDA, 0,3 Ma) vote en palier sur sa fenêtre ;
//       3. une série qui ne résout que des tranches longues (cr.depuis) ne vote qu'aux âges > depuis ;
//       4. une source qui « cède » (credences.js, cede: [groupes]) se tait là où l'un de ces groupes vote : KT2018 ignore les
//          glaciations globales, les fenêtres datées le remplacent ; les étages de PhanDA cèdent à sa tranche PETM ;
//       5. les sources d'un même groupe de dépendance sont moyennées : une voix par groupe ;
//       6. cyan = MOYENNE des voix ; bande = ENVELOPPE des bandes ±1σ de toutes les voix (du plus bas des bas au plus haut des
//          hauts) — maximaliste : l'écart entre sources ET leur σ, additionnés, jamais l'un à la place de l'autre ;
//          bande d'une voix = enveloppe des bandes ±1σ de ses membres, autour de leur moyenne ;
//       7. σ MANQUANT (source qui ne publie pas de bande : bas = med = haut) : elle prend, de chaque côté, le plus grand σ
//          publié par une autre source qui vote à la même date ; si aucune n'en publie, le σ publié le plus proche dans le temps
//          (C.SIGMA, calculé sur la grille avant les voix) ;
//       8. RACCORD : là où aucune source ne vote, la cyan et sa bande sont interpolées linéairement entre les deux dates voisines
//          qui ont des voix (la page le trace en tirets et la bulle le dit) — pas d'interruption.
// Version 1.7.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.CYAN = window.CYAN || {};
(function () {
    const C = window.CYAN;
    /** Pas maximal (années) entre les deux points qui encadrent t pour qu'une source « résolve » t. */
    C.SEUILS = [[175, 1.5, 'instrumental (depuis 1850) : l\'année'],
        [1200, 250, 'dernier millénaire : 250 ans (Kaufman 100 ans, Osman 200 ans ; Clark et Snyder, pas de 1 ka, et CENOGRID, 2 ka, ne votent pas)'],
        [30e3, 1500, 'Holocène, déglaciation : le millénaire (1,5 ka : pas de Hansen 2013 jusqu\'à 1,2 ka ; CENOGRID, cases de 2 ka, ne vote pas)'],
        [5e6, 10e3, 'Quaternaire, Pliocène : 10 ka (un cycle glaciaire dure 40–100 ka)'],
        [66e6, 8e6, 'Cénozoïque : l\'étage (8 Ma : pas de PhanDA jusqu\'à 7,5 Ma)'],
        [541e6, 16e6, 'Phanérozoïque : l\'étage (16 Ma : pas de PhanDA jusqu\'à 15,6 Ma, de Scotese jusqu\'à 13 Ma)'],
        [Infinity, 100e6, 'Précambrien : 100 Ma']];
    C.seuil = (t) => C.SEUILS.find((s) => t <= s[0])[1];
    /** Grille des dates de la cyan (années avant 2025), du plus vieux au plus jeune. */
    C.PAS_GRILLE = [[4.6e9, 541e6, 5e6], [541e6, 66e6, 500e3], [66e6, 5e6, 50e3], [5e6, 30e3, 1000], [30e3, 175, 50], [175, 0, 1]];
    C.pasGrille = (t) => C.PAS_GRILLE.find((p) => t > p[1] || p[1] === 0)[2];
    C.grille = function () {
        const g = [];
        for (const [a, b, p] of C.PAS_GRILLE) for (let t = a; t > b; t -= p) g.push(t);
        g.push(0);
        return g;
    };
    C.groupeA = (cr, t) => typeof cr.groupe === 'string' ? cr.groupe : cr.groupe.find((x) => t < x[0])[1];
    /** Lignes complètes (bas, med, haut), triées par âge décroissant, mises en absolu. */
    C.preparer = function (s) {
        const d = s.ancrage.dT;
        s.pleins = s.rows.filter((r) => r[1] !== null && r[2] !== null && r[3] !== null).map((r) => [r[0], r[1] + d, r[2] + d, r[3] + d]);
        s.cr = C.CREDENCES[s.id];
        if (s.cr === undefined) throw new Error('credences.js : pas de ligne pour ' + s.id);
    };
    /** Deux lignes voisines x, y d'une contrainte forment un palier : dates différentes, mêmes valeurs (x ou y absente en bout de table). */
    C.memePalier = (x, y) => x !== undefined && y !== undefined && x[0] !== y[0] && x[1] === y[1] && x[2] === y[2] && x[3] === y[3];
    /** Valeur [bas, med, haut] de la série à t si elle résout t, sinon null. */
    C.valeur = function (s, t) {
        const P = s.pleins;
        if (P.length === 0 || t > P[0][0] + C.seuil(t) / 2 || t < P[P.length - 1][0] - C.seuil(t) / 2) return null;
        let lo = 0, hi = P.length - 1;   // dichotomie : P[lo][0] ≥ t ≥ P[hi][0]
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][0] >= t) lo = m; else hi = m; }
        const a = P[lo], b = P[hi];
        // la ligne la plus proche ; deux lignes de MÊME date (fin d'une glaciation et sa sortie) : la seconde du fichier, la sortie
        const proche = a[0] !== b[0] && Math.abs(a[0] - t) <= Math.abs(b[0] - t) ? a : b;
        if (s.statut === 'contrainte') {
            if (C.memePalier(a, b) && t <= a[0] && t >= b[0]) return [a[1], a[2], a[3]];
            return Math.abs(proche[0] - t) <= C.pasGrille(t) / 2 ? [proche[1], proche[2], proche[3]] : null;
        }
        if (t <= a[0] && t >= b[0] && a[0] - b[0] <= C.seuil(t)) {
            const w = a[0] === b[0] ? 0 : (a[0] - t) / (a[0] - b[0]);
            return [1, 2, 3].map((k) => a[k] + w * (b[k] - a[k]));
        }
        return null;   // une courbe ne vote qu'entre deux de ses points assez proches : son point isolé (ex. « aujourd'hui » de Scotese) ne vote pas
    };
    /** Valeur de s à t si s VOTE à t : rôle 'vote', âge > cr.depuis s'il est donné (série qui ne résout que des tranches
     *  longues : elle ne vote qu'aux âges où les autres voix sont aussi grossières), et s résout t. Sinon null. */
    C.vote = (s, t) => s.cr.role === 'vote' && (s.cr.depuis === undefined || t > s.cr.depuis) ? C.valeur(s, t) : null;
    /** Les voix à t : [{ nom, m, bas, haut, membres: [{ id, v }] }]. */
    C.voix = function (t) {
        const G = {};
        for (const s of C.SERIES) {
            const v = C.vote(s, t);
            if (v === null) continue;
            const g = C.groupeA(s.cr, t);
            (G[g] = G[g] || []).push({ id: s.id, v: v, cede: s.cr.cede });
        }
        if (C.SIGMA !== undefined) {   // 7. σ manquant : le plus grand voisin (après la construction de C.SIGMA)
            const s = C.sigmaA(t);
            for (const M of Object.values(G)) for (const x of M) if (x.v[0] === x.v[2]) { x.v = [x.v[1] - s[0], x.v[1], x.v[1] + s[1]]; x.emprunte = true; }
        }
        for (const [g, M] of Object.entries(G)) if (M.some((x) => x.cede !== undefined && x.cede.some((c) => G[c] !== undefined))) delete G[g];
        return Object.entries(G).map(([nom, M]) => {
            const m = M.reduce((x, y) => x + y.v[1], 0) / M.length;
            return { nom: nom, m: m, membres: M,
                bas: m - Math.min(...M.map((x) => x.v[0])),
                haut: Math.max(...M.map((x) => x.v[2])) - m };
        });
    };
    /** Point de la cyan à t : [t, bas, m, haut, nombre de voix] ou null. */
    C.point = function (t) {
        const V = C.voix(t);
        if (V.length === 0) return null;
        const m = V.reduce((x, y) => x + y.m, 0) / V.length;
        return [t, Math.min(...V.map((v) => v.m - v.bas)), m, Math.max(...V.map((v) => v.m + v.haut)), V.length];
    };
    /** Plus grands σ publiés [bas, haut] parmi les sources qui votent à t (bande non nulle), ou null. */
    C.sigmaPublie = function (t) {
        let b = 0, h = 0, n = 0;
        for (const s of C.SERIES) {
            const v = C.vote(s, t);
            if (v === null || v[0] === v[2]) continue;
            b = Math.max(b, v[1] - v[0]); h = Math.max(h, v[2] - v[1]); n++;
        }
        return n === 0 ? null : [b, h];
    };
    /** σ d'emprunt à t : celui du point de grille le plus proche. */
    C.sigmaA = function (t) {
        const g = C.GRILLE;
        let a = 0, b = g.length - 1;
        while (b - a > 1) { const m = (a + b) >> 1; if (g[m] >= t) a = m; else b = m; }
        return C.SIGMA[Math.abs(g[a] - t) <= Math.abs(g[b] - t) ? a : b];
    };
    C.construire = function () {
        C.SERIES.forEach(C.preparer);
        C.GRILLE = C.grille();
        // σ publié à chaque date ; là où aucune source votante n'en publie, celui de la date la plus proche qui en a un.
        const brut = C.GRILLE.map(C.sigmaPublie), avec = brut.map((s, i) => i).filter((i) => brut[i] !== null);
        let k = 0;
        C.SIGMA = C.GRILLE.map((t, i) => {
            while (k + 1 < avec.length && Math.abs(C.GRILLE[avec[k + 1]] - t) <= Math.abs(C.GRILLE[avec[k]] - t)) k++;
            return brut[avec[k]];
        });
        C.NOUVELLE = C.GRILLE.map((t) => C.point(t) || [t, null, null, null, 0]);
        // 8. raccords : interpolation linéaire entre les deux dates voisines qui ont des voix (bords : la plus proche).
        const V = C.NOUVELLE.map((r, i) => i).filter((i) => C.NOUVELLE[i][4] > 0);
        let j = 0;
        C.NOUVELLE.forEach((r, i) => {
            if (r[4] > 0) return;
            while (j + 1 < V.length && V[j + 1] < i) j++;
            const a = V[j] < i ? C.NOUVELLE[V[j]] : null, b = V.find((x) => x > i);
            const B = b === undefined ? null : C.NOUVELLE[b];
            const A = a === null ? B : a, Z = B === null ? A : B;
            const w = A[0] === Z[0] ? 0 : (A[0] - r[0]) / (A[0] - Z[0]);
            for (const q of [1, 2, 3]) r[q] = A[q] + w * (Z[q] - A[q]);
        });
    };
})();
