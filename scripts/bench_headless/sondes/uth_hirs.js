// File: CO2/scripts/bench_headless/sondes/uth_hirs.js
// Desc: SONDE « humidité de la haute troposphère vue par satellite » : la température de brillance du canal 12 de HIRS (bande de
//       la vapeur d'eau à 6,7 µm), ciel clair, au nadir, que donne la colonne de chaque zone du moteur, en face de la mesure (CDR
//       NOAA, API_BILAN/data/uth_hirs.js, engendré par scripts/mesures/uth_hirs_reference.py). Plus froide que la mesure : la haute
//       troposphère du moteur est plus humide, plus froide (la température y est jugée par la sonde msu_amsu.js), OU échantillonnée
//       autrement (ciel clair contre pixels clairs, colonne zonale moyenne contre pixels hétérogènes : la brillance varie à peu
//       près comme ln UTH, la moyenne d'un champ hétérogène est plus chaude que la brillance de sa colonne moyenne).
//       · colonne de chaque zone seule (comme sondes/zones_ceres.js : parts de zone 1 / 0 / 0 le temps du transfert, écarts de
//         surface décalés pour que chaque zone garde la sienne), nuages retirés (retrait '⛅') ;
//       · NADIR : la diffusivité du transfert (EARTH.DIFFUSIVITE, 1,66 : le flux d'un demi-espace) mise à 1 le temps du transfert —
//         le même schéma rend alors π × la luminance au nadir ; la brillance au flux (1,66) est donnée aussi, pour mémoire ;
//       · brillance : la température T telle que Σ R(ν_j) πB(λ_j, T) Δλ_j = Σ R(ν_j) F_j sur les points de la grille, R la réponse
//         spectrale du canal, Δλ_j la largeur de chaque point lue sur l'émission de la surface (earth_flux = πB(T_s) Δλ_j) ;
//         pour comparaison, la même brillance avec une fenêtre rectangulaire 1 440–1 520 cm⁻¹ : un AUTRE opérateur, pas une
//         borne de l'erreur de lecture de la réponse (la fenêtre supprime le lobe réel vers 1 530 cm⁻¹ ; la lecture de la figure
//         peut s'écarter de 0,1 à 0,15 sur le flanc 1 445–1 465 cm⁻¹).
//       ⚠️ Le satellite ne voit que les pixels clairs, plus secs que la moyenne : sa brillance est plus CHAUDE que celle d'un ciel
//       clair de modèle (nuages retirés de toutes les colonnes) — John et al. 2011 (JGR 116:D14108, doi 10.1029/2010JD015355) :
//       environ −9 %HR, série tropicale QUOTIDIENNE (extrait, article non ouvert ; le CDR est mensuel et son tri des nuages
//       n'est pas forcément celui simulé) ; en K du canal 12 : non converti, plausiblement plusieurs K ;
//       le biais de colonne moyenne s'y ajoute (de l'ordre de 2 K, estimé, non sourcé).
//       Points de la grille spectrale : window.__POINTS__ (obligatoire ; 10 000 conseillé).
//       Usage : (echo "window.__POINTS__=10000;"; cat scripts/bench_headless/sondes/uth_hirs.js) > u.js
//               python3 scripts/bench_headless/run.py u.js --var __R__ --timeout 1800
// Version 1.0.0
// Date: [December 11, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__ = 'start'; window.__R__ = null; window.__ERR__ = null;
(async () => { try {
    const api = window.getBilanRadiatifAPI(function () {}), D = window.DATA, C = window.CONST, E = window.EARTH;
    const MER = window.MERIDIEN, Z = E.ZONES, PHYS = window.PHYS;
    (0, eval)(await (await fetch(window.__API__ + 'data/uth_hirs.js?z=' + Date.now())).text());
    const U = window.UTH_HIRS;
    if (!(window.__POINTS__ >= 24)) throw new Error('window.__POINTS__ (points de la grille spectrale) non posé : ' + window.__POINTS__);
    window.CLICS.frise('📱'); await api.run({ epochId: '📱', animEnabled: false, precisionK: 0 });
    window.CONFIG_COMPUTE.maxSpectralBinsConvergence = window.__POINTS__; D['🧮']['🔬🌈'] = window.__POINTS__;
    const tC = window.BENCH_LIT_BY_EPOCH_ID['📱'].tC, T_mes = (tC[0] + tC[1]) / 2 + C.T0_WATER;
    const pin = (T) => { D['🧮']['🧮🌡️'] = T; D['🧮']['🧮🌡️⏮'] = T; D['🧮']['🧮🌡️🚩'] = T; };
    const preparer = (T) => { pin(T); window.ATM.calculateAtmosphereComposition(); window.ATM.updateAtmosphereHeightFromCurrentT();
        window.H2O._lastH2OParamsCache = null; window.H2O.calculateH2OParameters(); pin(T); };
    window.__PROG__ = 'état';
    for (let k = 0; k < 4; k++) { preparer(T_mes); window.ALBEDO.calculateAlbedo(); pin(T_mes); await window.calculateFluxForT0(null, false); }
    preparer(T_mes); window.ALBEDO.calculateAlbedo(); pin(T_mes); await window.calculateFluxForT0(null, true);

    // Réponse spectrale : relevée (interpolée en ν) ou fenêtre rectangulaire
    const SRF = U.reponseSpectrale.cm1_rel;
    const releve = (nu) => {
        if (nu <= SRF[0][0] || nu >= SRF[SRF.length - 1][0]) return 0;
        const k = SRF.findIndex((p) => p[0] >= nu);
        const a = SRF[k - 1], b = SRF[k];
        return a[1] + (b[1] - a[1]) * (nu - a[0]) / (b[0] - a[0]);
    };
    const fenetre = (nu) => (nu >= 1440 && nu <= 1520 ? 1 : 0);
    const brillance = (R) => {
        const S = D['📊'], Ts = D['🧮']['🧮🌡️'];
        const pts = [];
        S.lambda_range.forEach((l, j) => {
            const r = R(1e-2 / l);
            if (r > 0) pts.push({ l: l, r: r, F: S.flux_final[j], d: S.earth_flux[j] / (Math.PI * PHYS.planckFunction(l, Ts)) });
        });
        if (pts.length < 10) throw new Error('canal 12 : ' + pts.length + ' points de la grille seulement');
        const cible = pts.reduce((s, p) => s + p.r * p.F, 0);
        const emis = (T) => pts.reduce((s, p) => s + p.r * Math.PI * PHYS.planckFunction(p.l, T) * p.d, 0);
        let lo = 150, hi = 330;
        for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (emis(m) < cible) lo = m; else hi = m; }
        return { T: (lo + hi) / 2, n: pts.length };
    };

    const dT0 = MER.ecarts(), ecartsMoteur = MER.ecarts, f0 = Z.map((z) => z.f), D0 = E.DIFFUSIVITE;
    const r2 = (x) => +x.toFixed(2), lignes = [];
    try {
        for (const z of Z) {
            window.__PROG__ = 'zone ' + z.cle;
            const Tz = T_mes - dT0[z.cle], decale = {};
            for (const k in dT0) decale[k] = dT0[k] - dT0[z.cle];
            MER.ecarts = () => Object.assign({}, decale);
            Z.forEach((zz) => { zz.f = zz === z ? 1 : 0; });
            preparer(Tz);
            E.DIFFUSIVITE = 1;
            await window.calculateFluxForT0('⛅', true);
            const nadir = brillance(releve), nadirFenetre = brillance(fenetre);
            E.DIFFUSIVITE = D0;
            await window.calculateFluxForT0('⛅', true);
            const flux = brillance(releve);
            lignes.push({ zone: z.cle, Ts_C: r2(Tz - C.T0_WATER), points: nadir.n, nadir: r2(nadir.T), nadirFenetre: r2(nadirFenetre.T), auFlux: r2(flux.T),
                mesure: U.brillanceK[z.cle], ecart: r2(nadir.T - U.brillanceK[z.cle]) });
            Z.forEach((zz, i) => { zz.f = f0[i]; });
            MER.ecarts = ecartsMoteur;
        }
    } finally {
        E.DIFFUSIVITE = D0;
        Z.forEach((zz, i) => { zz.f = f0[i]; });
        MER.ecarts = ecartsMoteur;
        preparer(T_mes);
    }
    const g = (k) => Z.reduce((s, z, i) => s + z.f * lignes[i][k], 0);
    lignes.push({ zone: 'globe', nadir: r2(g('nadir')), nadirFenetre: r2(g('nadirFenetre')), auFlux: r2(g('auFlux')), mesure: U.brillanceK.globe,
        ecart: r2(g('nadir') - U.brillanceK.globe) });
    window.__R__ = { points: D['📊'].lambda_range.length, T_C: r2(T_mes - C.T0_WATER), lignes: lignes };
    window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e && e.stack || e); window.__PROG__ = 'error'; } })(); 'x'
