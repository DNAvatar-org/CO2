// File: CO2/scripts/cyan/critere/portes.js
// Desc: Les quatre PORTES du critère (API_BILAN/doc/CHI2.md §§ 5, 9), évaluées au décalage δ du score : points au-delà de 2σ,
//       boules de neige datées, réchauffement industriel, chaleur stockée. Une porte sans donnée est « non évaluable »,
//       jamais passée par défaut.
// Version 1.3.1
// Date: [December 08, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const cyan = require('./cyan.js'), points = require('./points.js');

const PART_2SIGMA = 0.05;      // part tolérée de points au-delà de 2σ (une bande gaussienne à 1σ en laisse ≈ 5 %)
const SEUIL_NEIGE_C = -20;     // [°C] gelé : aucun climat publié de la branche chaude sous −10 °C, une boule de neige entre −40 et −73 °C (Pierrehumbert 2005)
// Glaciations globales datées : les paliers gelés des fenêtres de la cyan (leurs bornes y sont LUES, une seule référence) ;
// ici seulement leur nom et leur source, par date d'entrée (années avant 2025). Un palier gelé sans nom : erreur.
const SERIES_GLACIATIONS = ['paleoproterozoique_fenetre', 'cryogenien_fenetre'];
const NOMS_GLACIATIONS = {
    2460000000: ['Makganyene', 'Gumsley et al. 2017, PNAS 114:1811'],
    717000000: ['Sturtien', 'Hoffman et al. 2017, Sci. Adv. 3:e1600983'],
    639000000: ['Marinoen', 'Hoffman et al. 2017']
};
// Réchauffement industriel : σ = 0,10 K, la dispersion entre séries du réchauffement 1850–1900 → 2011–2020 (HadCRUT5 1,12,
// Berkeley 1,18, NOAA v6 1,01 : écart-type 0,086 K) ⊕ 0,057 K, CALCUL DU PROJET sur HadCRUT5 (dispersion de son ensemble + son
// terme de couverture supposé entièrement corrélé dans chaque période : borne haute ; ce n'est pas un chiffre publié), arrondie.
// Les bords de la bande ne conviennent pas (erreurs corrélées dans le temps). Porte : |modèle − cyan lissée| ≤ 2σ.
const SIGMA_PENTE_K = 0.10;
const T1875 = 150, T2000 = 25, T2025 = 0, MILIEU_2011_2020 = 2015.5;
const PREINDUSTRIEL = [1850, 1900];   // [an] la cyan de « 1875 » : sa moyenne sur la période (une année seule porte la variabilité)
const DROITE = [1995, 2025];          // [an] la cyan de 2000 et de 2025 : sa droite des moindres carrés sur ces 31 ans, lue à ces dates
// Chaleur stockée 2005–2025 (« déséquilibre énergétique » des articles), inventaires de chaleur (océan Argo + terres + glace + atmosphère), intervalles tels que
// publiés : Johnson et al. 2016 0,71 ± 0,10 (2005,5–2015,5) ; Loeb et al. 2021 0,77 ± 0,06 (mi-2005 → mi-2019) ; von Schuckmann
// et al. 2023 0,76 ± 0,2 (2006–2020) ; Forster et al. 2026 1,04 [0,82 à 1,25] (2006–2025). Porte : dans l'enveloppe.
// CERES n'est pas une seconde mesure du niveau (il est calé sur l'océan) : seule sa tendance est indépendante.
const EEI_W_M2 = [0.56, 1.25];
// Part de l'océan dans la chaleur stockée : « about 89 % » (von Schuckmann et al. 2023, résumé) — seconde lecture, affichée.
const PART_OCEAN = 0.89;
// Ce que le calcul lui-même laisse sur −ocean au clic 2000 → 2025 : le schéma à un pas d'Euler implicite par clic (le même
// océan rejoué en continu depuis les T de la chaîne donne 0,51 à 0,54 pour 0,565) et la tolérance du solveur (|Δ| ≤ 0,01
// W/m², soit ±0,003 à ±0,012). En deçà de cet écart à un bord, la porte ne tranche pas.
const INCERTITUDE_MODELE_W_M2 = 0.05;

/** 1. Points au-delà de 2σ (p > 1) : au plus 5 % du nombre effectif de points (au moins un toléré). NeffRequis : le N effectif
 *  en deçà duquel la porte fermerait (null quand un seul point au plus est dehors : il est toujours toléré). */
exports.porte1 = function (P, S, diag) {
    const hors = P.map((p, i) => ({ p: p, r: S.juges[i] })).filter((x) => x.r.p > 1), tolere = Math.max(1, Math.floor(PART_2SIGMA * diag.Neff));
    return { nom: 'points au-delà de 2σ', n: hors.length, tolere: tolere, marge: tolere - hors.length, N: P.length, Neff: diag.Neff, rho1: diag.rho1,
        NeffRequis: hors.length <= 1 ? null : hors.length / PART_2SIGMA, ok: hors.length <= tolere, hors: hors };
};

/** 2. Gelé dans chaque glaciation datée (tous les clics strictement à l'intérieur), et nulle part ailleurs : un point gelé
 *  n'est admis que dans une glaciation datée (bornes comprises) ou là où la bande d'une de ses dates candidates descend sous
 *  le seuil. Gelé là où aucune voix ne vote : faux lui aussi. */
const glaciations = function (K) {
    const G = SERIES_GLACIATIONS.flatMap((id) => {
        const P = K.C.SERIES.find((s) => s.id === id).pleins;
        return P.map((a, i) => [a, P[i + 1]]).filter(([a, b]) => K.C.memePalier(a, b) && a[2] < SEUIL_NEIGE_C).map(([a, b]) => {
            if (!(a[0] in NOMS_GLACIATIONS)) throw new Error('porte 2 : ' + id + ' porte un palier gelé à ' + a[0] + ' sans nom ni source');
            return { nom: NOMS_GLACIATIONS[a[0]][0], t0: a[0], t1: b[0], src: NOMS_GLACIATIONS[a[0]][1] };
        });
    });
    for (const t0 in NOMS_GLACIATIONS) if (!G.some((g) => g.t0 === Number(t0))) throw new Error('porte 2 : la glaciation nommée « ' + NOMS_GLACIATIONS[t0][0] + ' » n\'a plus de palier gelé à ' + t0 + ' dans les fenêtres de la cyan');
    return G;
};
exports.porte2 = function (K, clics) {
    const GLACIATIONS = glaciations(K);
    const dans = GLACIATIONS.map((g) => {
        const S = clics.filter((p) => p.t < g.t0 && p.t > g.t1), gel = S.filter((p) => p.T < SEUIL_NEIGE_C).length;
        return { nom: g.nom, src: g.src, clics: S.length, geles: gel, ok: S.length === 0 ? null : gel === S.length };
    });
    const permis = (p) => GLACIATIONS.some((g) => p.t <= g.t0 && p.t >= g.t1)
        || points.candidates(K, p).some((c) => { const B = cyan.bande(K, c.u, 0); return B !== null && B.bas.val < SEUIL_NEIGE_C; });
    const faux = clics.filter((p) => p.T < SEUIL_NEIGE_C && !permis(p));
    const ok = dans.some((g) => g.ok === false) || faux.length > 0 ? false : dans.some((g) => g.ok === null) ? null : true;
    // seuil, interdit : les dates des clics où un gel ferme la porte (le réglage arrête là une chaîne qui y gèle).
    return { nom: 'boules de neige datées', glaciations: dans, faux: faux, fauxSansVoix: faux.filter((p) => K.C.voix(p.t).length === 0).length, ok: ok,
        seuil: SEUIL_NEIGE_C, interdit: clics.filter((p) => !permis(p)).map((p) => p.t) };
};

/** 3. Réchauffement industriel : T(2015,5) interpolé entre 2000 et 2025, moins T(1875). Le modèle est lu sur ses clics
 *  (des états sans variabilité d'une année à l'autre) ; la cyan par la même formule sur son centre LISSÉ : 1875 = moyenne
 *  1850–1900, 2000 et 2025 = sa droite des moindres carrés 1995–2025 lue à ces dates. Pour information : annees (la cyan
 *  aux trois années isolées) et periodes (ses moyennes 2011–2020 − 1850–1900). */
exports.porte3 = function (K, clics) {
    const annees = (a, b) => K.C.NOUVELLE.filter((r) => r[0] <= 2025 - a && r[0] >= 2025 - b).map((r) => [2025 - r[0], r[2]]);
    const moy = (a, b) => { const v = annees(a, b); return v.reduce((s, r) => s + r[1], 0) / v.length; };
    const D = annees(DROITE[0], DROITE[1]), mx = D.reduce((s, r) => s + r[0], 0) / D.length, my = D.reduce((s, r) => s + r[1], 0) / D.length;
    const pente = D.reduce((s, r) => s + (r[0] - mx) * (r[1] - my), 0) / D.reduce((s, r) => s + (r[0] - mx) ** 2, 0);
    const lisse = { [T1875]: moy(PREINDUSTRIEL[0], PREINDUSTRIEL[1]), [T2000]: my + pente * (2000 - mx), [T2025]: my + pente * (2025 - mx) };
    const f = (MILIEU_2011_2020 - 2000) / (T2000 - T2025), lire = (T) => T(T2000) + f * (T(T2025) - T(T2000)) - T(T1875);
    const R = { nom: 'réchauffement industriel', cyan: lire((t) => lisse[t]), annees: lire((t) => K.C.point(t)[2]), periodes: moy(2011, 2020) - moy(1850, 1900), sigma: SIGMA_PENTE_K };
    if ([T1875, T2000, T2025].some((t) => clics.find((p) => p.t === t) === undefined)) return Object.assign(R, { ok: null, manque: 'clics de 1875, 2000 et 2025 requis' });
    const modele = lire((t) => clics.find((p) => p.t === t).T);
    return Object.assign(R, { modele: modele, ok: Math.abs(modele - R.cyan) <= 2 * SIGMA_PENTE_K });
};

/** 4. Chaleur stockée sur le clic 2000 → 2025 : −ocean (champ « ocean » : le flux que la surface reçoit de l'océan profond,
 *  négatif quand il prend la chaleur ; moyenne du clic au sens de son unique pas d'Euler implicite). L'océan profond est le
 *  SEUL réservoir du modèle : −ocean est toute la chaleur que son système gagne (bilan au sommet + géothermie), ce que
 *  mesurent les inventaires (chaleur stockée, quelle qu'en soit l'origine). Le verdict se lit contre les inventaires TOTAUX
 *  (la lecture la plus exigeante au bord bas) : passe ou échoue seulement à plus de INCERTITUDE_MODELE_W_M2 d'un bord,
 *  sinon « au bord, non résolu » (ok null). Deux autres lectures sont rendues sans voter : contre la part de l'océan
 *  (PART_OCEAN) et le bilan au sommet du modèle (toa = −ocean − geo). precedent : −ocean du clic qui arrive en 2000.
 *  Chaîne sans aucun champ « ocean » (antérieure à ce champ), ou sans clic de 2000 ou de 2025 : non évaluable. Chaîne qui
 *  le porte mais dont un de ces deux clics n'a pas « ocean », dont le clic de 2025 n'a pas « geo » ou ne dure pas 25 ans :
 *  erreur. */
exports.porte4 = function (tous, clics) {
    const R = { nom: 'chaleur stockée', reference: EEI_W_M2, incertitude: INCERTITUDE_MODELE_W_M2 };
    if (!tous.some((p) => 'ocean' in p)) return Object.assign(R, { ok: null, manque: 'chaîne sans champ « ocean » (flux de l\'océan profond), antérieure à ce champ' });
    const c = clics.find((p) => p.t === T2025), c2000 = clics.find((p) => p.t === T2000);
    if (c === undefined || c2000 === undefined) return Object.assign(R, { ok: null, manque: 'clics de 2000 et 2025 requis' });
    for (const [q, an] of [[c, 2025], [c2000, 2000]]) if (!Number.isFinite(q.ocean)) throw new Error('porte 4 : la chaîne porte le champ « ocean », mais le clic de ' + an + ' a ocean = ' + q.ocean);
    if (!Number.isFinite(c.geo)) throw new Error('porte 4 : le clic de 2025 a geo = ' + c.geo);
    if (Math.abs(c.dt * 1e6 - (T2000 - T2025)) > 1e-6) throw new Error('porte 4 : le clic de 2025 dure ' + c.dt * 1e6 + ' ans, pas ' + (T2000 - T2025));
    const m = -c.ocean, u = INCERTITUDE_MODELE_W_M2, seul = EEI_W_M2.map((x) => x * PART_OCEAN), dans = (I, x) => x >= I[0] && x <= I[1];
    const marge = Math.min(m - EEI_W_M2[0], EEI_W_M2[1] - m);
    return Object.assign(R, { modele: m, marge: marge, ok: marge >= u ? true : marge <= -u ? false : null,
        oceanSeul: seul, okOceanSeul: dans(seul, m), toa: m - c.geo, okToa: dans(EEI_W_M2, m - c.geo), precedent: -c2000.ocean, precedentAns: c2000.dt * 1e6 });
};
