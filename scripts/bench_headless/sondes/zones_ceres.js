// File: CO2/scripts/bench_headless/sondes/zones_ceres.js
// Desc: SONDE « le bilan au sommet zone par zone » : pour chaque zone du moteur (tropiques, 30–60°, 60–90°), le solaire réfléchi
//       et l'infrarouge sortant, tous ciels et ciel clair, et les effets des nuages, en face de CERES EBAF Ed4.2.1 par zone
//       (API_BILAN/data/ceres_zonal.js : climatologie zonale 2005–2015, ciel clair de la RÉGION TOTALE, la définition d'un modèle).
//       📱 à la température GLOBALE mesurée (milieu de la bande cyan à ▶), stratosphère à son équilibre ; rien n'est modifié dans le
//       moteur. Seule la moyenne globale est imposée : chaque zone reste à l'état du moteur (ses écarts méridiens, sa banquise) ;
//       l'écart zonal juge donc aussi l'état zonal du moteur, peu aux tropiques, beaucoup aux pôles.
//       · Solaire : l'albédo de chaque zone tel que le bilan méridien le calcule (MERIDIEN.tableColonne aux albédos de surface de
//         la zone, colonne aux fractions de nuages de la zone), ciel clair = mêmes colonnes sans nuages ; insolation de la zone.
//       · Infrarouge : un transfert sur la colonne de la zone seule — sa troposphère (Te.zones), sa surface (émission et vapeur à
//         SA température), ses fractions de nuages (fZones) — sous la stratosphère de l'état. Moyen : les parts de zone mises à
//         1 / 0 / 0 le temps du transfert (EARTH.ZONES[].f), et les écarts de surface décalés pour que chaque zone garde la
//         sienne (MERIDIEN.ecarts) ; tout est remis en place après. Ciel clair : retrait '⛅' (τ des nuages à 0).
//       Contrôles de la sonde : Σ f_z × réfléchi_z = réfléchi du globe ; la somme des zones d'infrarouge, à comparer à la colonne
//       unique (elles diffèrent par la non-linéarité de σT⁴ et de la vapeur, pas par une erreur).
//       Points de la grille spectrale : window.__POINTS__ (obligatoire) — 10 000 pour juger la physique (à 2 000, le bruit
//       d'échantillonnage vaut ±3 W/m² sur le ciel clair, ECHECS r164), 2 000 pour voir ce que calcule le moteur.
//       Usage : (echo "window.__POINTS__=10000;"; cat scripts/bench_headless/sondes/zones_ceres.js) > z.js
//               python3 scripts/bench_headless/run.py z.js --var __R__ --timeout 1800
// Version 1.0.0
// Date: [December 11, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__ = 'start'; window.__R__ = null; window.__ERR__ = null;
(async () => { try {
    const api = window.getBilanRadiatifAPI(function () {}), D = window.DATA, C = window.CONST;
    const MER = window.MERIDIEN, SO = window.SOLAIRE, RAD = window.RADIATIVE, Z = window.EARTH.ZONES;
    (0, eval)(await (await fetch(window.__API__ + 'data/ceres_zonal.js?z=' + Date.now())).text());
    const CZ = window.CERES_ZONAL.climatZonal;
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
    const olrGlobe = D['📊'].total_flux;
    await window.calculateFluxForT0('⛅', true);
    const clairGlobe = D['📊'].total_flux;
    await window.calculateFluxForT0(null, true);

    // ── Solaire par zone ────────────────────────────────────────────────────────────────────────────────────────────────
    const S = D['☀️']['🧲☀️🎱'], A = D['🪩']['🍰🪩📿'], md = window._hystDiag.meridien, eps = D['📜']['⚾'];
    const Q = MER.quadratureMu(eps), w = MER.poidsInsolation(eps), s = SO.facteurRayleigh(), u = SO.colonneOzone();
    const col = MER.colonnesZones(RAD.colonneNuageuse()), clair = {};
    for (const k in col) clair[k] = Object.assign({}, col[k], { fBas: 0, fMoyen: 0, fHaut: 0 });
    const tTous = MER.tableColonne(col, Q, s, u), tClair = MER.tableColonne(clair, Q, s, u);
    const solaire = {}, swTous = {}, swClair = {};
    let somme = 0;
    for (const z of Z) {
        solaire[z.cle] = S * w[z.cle] / z.f;
        swTous[z.cle] = solaire[z.cle] * window.applyVeilToPlanetaryAlbedo01(tTous[z.cle].A(md.Rg[z.cle]));
        swClair[z.cle] = solaire[z.cle] * window.applyVeilToPlanetaryAlbedo01(tClair[z.cle].A(md.Rg[z.cle]));
        somme += z.f * swTous[z.cle];
    }
    if (Math.abs(somme - S * A) > 0.05) throw new Error('réfléchi des zones Σ ' + somme.toFixed(3) + ' ≠ globe ' + (S * A).toFixed(3) + ' W/m²');

    // ── Infrarouge par zone ─────────────────────────────────────────────────────────────────────────────────────────────
    const dT0 = MER.ecarts(), ecartsMoteur = MER.ecarts, f0 = Z.map((z) => z.f);
    const olrTous = {}, olrClair = {}, profil = {};
    try {
        for (const z of Z) {
            window.__PROG__ = 'zone ' + z.cle;
            const Tz = T_mes - dT0[z.cle];
            const decale = {};
            for (const k in dT0) decale[k] = dT0[k] - dT0[z.cle];                 // T_z − (dT_k − dT_z) = T_mes − dT_k : chaque surface reste la sienne
            MER.ecarts = () => Object.assign({}, decale);
            Z.forEach((zz) => { zz.f = zz === z ? 1 : 0; });
            preparer(Tz);
            await window.calculateFluxForT0(null, true);
            olrTous[z.cle] = D['📊'].total_flux;
            const pr = RAD.profilAtmosphere(D['📊'].z_range);
            profil[z.cle] = { Ts_C: +(Tz - C.T0_WATER).toFixed(2), fBas: +pr.nuage.fBas.toFixed(3), fMoyen: +pr.nuage.fMoyen.toFixed(3), fHaut: +pr.nuage.fHaut.toFixed(3) };
            await window.calculateFluxForT0('⛅', true);
            olrClair[z.cle] = D['📊'].total_flux;
            Z.forEach((zz, i) => { zz.f = f0[i]; });
            MER.ecarts = ecartsMoteur;
        }
    } finally {
        Z.forEach((zz, i) => { zz.f = f0[i]; });
        MER.ecarts = ecartsMoteur;
        preparer(T_mes);
    }

    // ── Sortie ──────────────────────────────────────────────────────────────────────────────────────────────────────────
    const r2 = (x) => +x.toFixed(2), lignes = [];
    const cles = Z.map((z) => z.cle).concat(['globe']);
    const moy = (v) => Z.reduce((a, z) => a + z.f * v[z.cle], 0);
    const val = { solaire: solaire, swTous: swTous, swClair: swClair, olrTous: olrTous, olrClair: olrClair };
    for (const k in val) val[k].globe = moy(val[k]);
    const ceres = { solaire: null, swTous: 'ztoa_sw_all_clim', swClair: 'ztoa_sw_clr_t_clim', olrTous: 'ztoa_lw_all_clim', olrClair: 'ztoa_lw_clr_t_clim' };
    for (const c of cles) {
        const m = { zone: c };
        for (const k in val) {
            m[k] = r2(val[k][c]);
            if (ceres[k] !== null) m[k + '_ceres'] = CZ[ceres[k]][c];
        }
        m.creLW = r2(val.olrClair[c] - val.olrTous[c]); m.creLW_ceres = CZ.ztoa_cre_lw_clim[c];
        m.creSW = r2(val.swClair[c] - val.swTous[c]); m.creSW_ceres = CZ.ztoa_cre_sw_clim[c];
        lignes.push(m);
    }
    window.__R__ = { points: D['📊'].lambda_range.length, T_C: r2(T_mes - C.T0_WATER), colonneUnique: { olrTous: r2(olrGlobe), olrClair: r2(clairGlobe), reflechi: r2(S * A) },
        zones: profil, lignes: lignes };
    window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e && e.stack || e); window.__PROG__ = 'error'; } })(); 'x'
