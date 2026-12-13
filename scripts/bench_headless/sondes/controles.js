// File: CO2/scripts/bench_headless/sondes/controles.js
// Desc: SONDE « contrôles 📱 » : le modèle en face des mesures de API_BILAN/data/controles_mesures.js (CERES EBAF, eau
//       précipitable) et de data/isccp_h_2010.js (nuages vus d'en haut), à deux états de 📱 :
//         · « modèle » : la température que le modèle trouve au clic frise de 📱 — l'an 2000 de la chaîne de clics (calottes
//           portées, océan profond en retard : EPOCH.🚩) ;
//         · « T mesurée » : surface imposée au milieu de la fourchette mesurée (bande cyan à ▶, tC du banc), stratosphère
//           laissée à son équilibre (4 transferts) — l'écart de flux y dit ce qui manque ou déborde, sans rétroaction.
//       Ciel clair « modèle » : la MÊME atmosphère et la même surface sans leurs nuages, à comparer au ciel clair de la région
//       totale de CERES Ed4.1 (CONTROLES_MESURES.cielClairModele) :
//         · infrarouge : transfert sous le retrait '⛅' (calculateFluxForT0, RETRAIT_COUCHE : τ des nuages à 0, profil, vapeur
//           et stratosphère de l'état) ;
//         · solaire : albédo au sommet du bilan méridien, Σ_z w_z A_z(Rg_z), aux albédos de surface Rg_z de l'état, colonne
//           de chaque zone sans nuages (fractions à 0, MERIDIEN.colonnesZones puis tableColonne) — ni glace, ni vapeur, ni profil refaits.
//       Usage : python3 scripts/bench_headless/run.py scripts/bench_headless/sondes/controles.js --timeout 1800
// Version 1.3.0
// - v1.3.0 (2026-12-10): T mesurée = milieu de la bande cyan (la graine de l'époque est l'arrivée de la chaîne) ; état « modèle ».
// Date: [December 10, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__ = 'start'; window.__R6__ = []; window.__ERR__ = null;
(async () => { try {
    const api = window.getBilanRadiatifAPI(function () {}), D = window.DATA, C = window.CONST;
    const M = window.CONTROLES_MESURES, CE = M.ceres, KC = M.cielClairModele, IS = window.ISCCP_H_2010;
    window.CLICS.frise('📱'); await api.run({ epochId: '📱', animEnabled: false, precisionK: 0 });
    const tC = window.BENCH_LIT_BY_EPOCH_ID['📱'].tC;
    const T_eq = D['🧮']['🧮🌡️'], T_mes = (tC[0] + tC[1]) / 2 + C.T0_WATER;
    const pin = (T) => { D['🧮']['🧮🌡️'] = T; D['🧮']['🧮🌡️⏮'] = T; D['🧮']['🧮🌡️🚩'] = T; };
    const evaluer = async (T, figer) => {
        pin(T); window.ATM.calculateAtmosphereComposition(); window.ATM.updateAtmosphereHeightFromCurrentT();
        window.H2O._lastH2OParamsCache = null; window.H2O.calculateH2OParameters(); window.ALBEDO.calculateAlbedo(); pin(T);
        await window.calculateFluxForT0(null, figer);
    };
    const etat = async (nom, T) => {
        for (let k = 0; k < 4; k++) await evaluer(T, false);          // la stratosphère converge à T fixée
        await evaluer(T, true);                                        // état mesuré : albédo, profil et transfert sous la même stratosphère
        const S = D['☀️']['🧲☀️🎱'], A = D['🪩']['🍰🪩📿'], olr = D['📊'].total_flux;
        const pr = window.RADIATIVE.profilAtmosphere(D['📊'].z_range);
        let pwv = 0; for (const c of pr.couches) pwv += c.n_H2O * c.delta_z_real * C.M_H2O * C.BOLTZMANN_KB / C.R_GAS;
        const vu = window.NUAGES_ISCCP.vusDenHaut(window.RADIATIVE.colonneNuageuse());   // vue ISCCP de CET état (🪩👁 n'est posé qu'en fin de calcul)
        // Ciel clair solaire : l'albédo méridien de l'état (meridien.A, puis voile) recalculé à ses Rg de zone, avec et sans nuages.
        const md = window._hystDiag.meridien, eps = D['📜']['⚾'], MER = window.MERIDIEN, SO = window.SOLAIRE;
        const Q = MER.quadratureMu(eps), w = MER.poidsInsolation(eps), s = SO.facteurRayleigh(), u = SO.colonneOzone();
        const albedoMeridien = (col) => {
            const t = MER.tableColonne(col, Q, s, u);
            let a = 0;
            for (const z in t) a += w[z] * t[z].A(md.Rg[z]);
            return window.applyVeilToPlanetaryAlbedo01(a);
        };
        const col = MER.colonnesZones(window.RADIATIVE.colonneNuageuse());   // la colonne aux fractions de chaque zone
        const Arefait = albedoMeridien(col);
        // Ce ne sont pas deux sommes du même nombre. Le moteur (MERIDIEN.resoudre, coP) évalue 1 − A_zone(albédo de surface) à
        // CHAQUE latitude de la glace, avec la calotte, la neige et la banquise de cette latitude, et pondère par l'insolation de la
        // latitude ; ici A_zone est évalué une fois par zone, à l'albédo de surface MOYEN de la zone. A_zone n'étant pas linéaire en
        // albédo de surface, les deux diffèrent : 5 × 10⁻⁶ mesuré à 📱 (cause lue dans le code, non décomposée numériquement).
        // Au-delà de 10⁻⁴ (0,03 W/m²), ce ne serait plus le même état.
        if (Math.abs(Arefait - A) > 1e-4) throw new Error('albédo méridien refait ' + Arefait + ' ≠ 🍰🪩📿 ' + A + ' : le ciel clair ne serait pas celui de cet état');
        const clair = {};
        for (const z in col) clair[z] = Object.assign({}, col[z], { fBas: 0, fMoyen: 0, fHaut: 0 });
        const Ac = albedoMeridien(clair);
        // Ciel clair infrarouge : même profil, nuages retirés du transfert ; puis le transfert de l'état, qui rend DATA['📊'].
        await window.calculateFluxForT0('⛅', true);
        const olrC = D['📊'].total_flux;
        await window.calculateFluxForT0(null, true);
        if (Math.abs(D['📊'].total_flux - olr) > 1e-9) throw new Error('OLR remis ' + D['📊'].total_flux + ' ≠ ' + olr);
        const r = (x) => +x.toFixed(2);
        const lignes = [
            ['OLR tous ciels', olr, CE.olr],
            ['SW réfléchi', S * A, CE.swReflechi],
            ['albédo planétaire', A, CE.swReflechi / CE.solaire],
            ['OLR ciel clair (modèle)', olrC, CE.olrClair + KC.dOlrClair],
            ['SW clair réfléchi (modèle)', S * (Ac + A - Arefait), CE.swClair + KC.dSwClair],   // ramené à l'albédo du moteur
            ['effet nuages LW', olrC - olr, CE.creLW + KC.dOlrClair],     // (olrClair + dOlrClair) − olr
            ['effet nuages SW', S * Ac - S * Arefait, CE.creSW + KC.dSwClair],   // (swClair + dSwClair) − swReflechi ; les deux par zone
            ['eau précipitable kg/m²', pwv, (M.eauPrecipitable.min + M.eauPrecipitable.max) / 2],
            ['nuages vus total', vu.total.a, IS.total.a],
            ['nuages vus bas', vu.niveaux.L.a, IS.niveaux.L.a],
            ['nuages vus moyens', vu.niveaux.M.a, IS.niveaux.M.a],
            ['nuages vus hauts', vu.niveaux.H.a, IS.niveaux.H.a],
            ['τ vus moyens', vu.niveaux.M.tau, IS.niveaux.M.tau],
            ['τ vus hauts', vu.niveaux.H.tau, IS.niveaux.H.tau]
        ];
        window.__R6__.push({ etat: nom, T_C: r(T - C.T0_WATER), S: r(S), Tstrato: D['🫧']['🌡️🫧🛩'].map(r),
            controles: lignes.map(([q, mod, mes]) => ({ q, modele: r(mod), mesure: r(mes), ecart: r(mod - mes) })) });
    };
    await etat('T mesurée', T_mes);
    await etat('modèle', T_eq);
    window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e && e.stack || e); window.__PROG__ = 'error'; } })();
'launched'
