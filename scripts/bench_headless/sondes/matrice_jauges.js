// File: CO2/scripts/bench_headless/sondes/matrice_jauges.js
// Desc: Matrice de sensibilité des jauges (METHODE § 2) : 📱 épinglé à la température mesurée de 2000, réfléchi et infrarouge,
//       tous ciels et ciel clair, par zone, face à CERES zonal. Référence = les jauges du dépôt ; puis chaque jauge à 0 % et à
//       100 %, les autres à leur référence, l'état refait à T épinglée (4 + 1 passes). Sortie window.__R__, lue par
//       CO2/scripts/reglage/matrice_vers_js.py (→ API_BILAN/config/matrice_sensibilite.js, le calage 📡 de la fenêtre Tuning).
//       Reprend la sonde r201 (_sondes/r201_matrice/matrice_run.js). Points de la grille : window.__POINTS__.
//       Usage : python3 -I run.py sondes/matrice_jauges.js --var __R__ --timeout 3600 > matrice.out
// Version 1.0.0
// Date: 2026-12-17
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__POINTS__ = 10000;
window.__PROG__ = 'start'; window.__R__ = null; window.__ERR__ = null;
(async () => { try {
    const api = window.getBilanRadiatifAPI(function () {}), D = window.DATA, C = window.CONST;
    const MER = window.MERIDIEN, SO = window.SOLAIRE, RAD = window.RADIATIVE, Z = window.EARTH.ZONES;
    (0, eval)(await (await fetch(window.__API__ + 'data/ceres_zonal.js?z=' + Date.now())).text());
    const CZ = window.CERES_ZONAL.climatZonal;
    if (!(window.__POINTS__ >= 24)) throw new Error('window.__POINTS__ non posé : ' + window.__POINTS__);
    // Référence : les jauges du dépôt ; un cas = une jauge à 0 % ou à 100 %, les autres à leur référence.
    const refBG = Object.assign({}, D['🎚️'].baryByGroup);
    window.CLICS.frise('📱'); await api.run({ epochId: '📱', animEnabled: false, precisionK: 0 });
    const cles = window.FINE_TUNING_BOUNDS.targets.map((t) => t.key);
    const CAS = [{ nom: 'ref', cle: null, pct: null }];
    for (const k of cles) { CAS.push({ nom: k + '@0', cle: k, pct: 0 }); CAS.push({ nom: k + '@100', cle: k, pct: 100 }); }
    window.CONFIG_COMPUTE.maxSpectralBinsConvergence = window.__POINTS__; D['🧮']['🔬🌈'] = window.__POINTS__;
    const tC = window.BENCH_LIT_BY_EPOCH_ID['📱'].tC, T_mes = (tC[0] + tC[1]) / 2 + C.T0_WATER;
    const pin = (T) => { D['🧮']['🧮🌡️'] = T; D['🧮']['🧮🌡️⏮'] = T; D['🧮']['🧮🌡️🚩'] = T; };
    const preparer = (T) => { pin(T); window.ATM.calculateAtmosphereComposition(); window.ATM.updateAtmosphereHeightFromCurrentT();
        window.H2O._lastH2OParamsCache = null; window.H2O.calculateH2OParameters(); pin(T); };
    const r2 = (x) => +x.toFixed(3);
    const sorties = [];
    for (const cas of CAS) {
        const t0 = Date.now();
        window.__PROG__ = 'cas ' + cas.nom;
        window.TUNING.applyTuningPayload({ baryByGroup: refBG });
        if (cas.cle !== null) { const p = {}; p[cas.cle] = cas.pct; window.TUNING.applyTuningPayload({ baryByGroup: p }); }
        for (let k = 0; k < 4; k++) { preparer(T_mes); window.ALBEDO.calculateAlbedo(); pin(T_mes); await window.calculateFluxForT0(null, false); }
        preparer(T_mes); window.ALBEDO.calculateAlbedo(); pin(T_mes); await window.calculateFluxForT0(null, true);
        const olrGlobe = D['📊'].total_flux;
        await window.calculateFluxForT0('⛅', true);
        const clairGlobe = D['📊'].total_flux;
        await window.calculateFluxForT0(null, true);
        // ── Solaire par zone ──
        const S = D['☀️']['🧲☀️🎱'], A = D['🪩']['🍰🪩📿'], md = window._hystDiag.meridien, eps = D['📜']['⚾'];
        const Q = MER.quadratureMu(eps), w = MER.poidsInsolation(eps), s = SO.facteurRayleigh(), u = D['🫧']['🛡'];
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
        if (Math.abs(somme - S * A) > 0.05) throw new Error(cas.nom + ' : réfléchi des zones Σ ' + somme.toFixed(3) + ' ≠ globe ' + (S * A).toFixed(3));
        // ── Infrarouge par zone ──
        const dT0 = MER.ecarts(), ecartsMoteur = MER.ecarts, f0 = Z.map((z) => z.f);
        const olrTous = {}, olrClair = {}, profil = {};
        try {
            for (const z of Z) {
                const Tz = T_mes - dT0[z.cle], decale = {};
                for (const k in dT0) decale[k] = dT0[k] - dT0[z.cle];
                MER.ecarts = () => Object.assign({}, decale);
                Z.forEach((zz) => { zz.f = zz === z ? 1 : 0; });
                preparer(Tz);
                await window.calculateFluxForT0(null, true);
                olrTous[z.cle] = D['📊'].total_flux;
                const pr = RAD.profilAtmosphere(D['📊'].z_range);
                profil[z.cle] = { Ts_C: r2(Tz - C.T0_WATER), fBas: r2(pr.nuage.fBas), fMoyen: r2(pr.nuage.fMoyen), fHaut: r2(pr.nuage.fHaut), Rg: r2(md.Rg[z.cle]) };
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
        const val = { swTous: swTous, swClair: swClair, olrTous: olrTous, olrClair: olrClair };
        const moy = (v) => Z.reduce((a, z) => a + z.f * v[z.cle], 0);
        for (const k in val) val[k].globe = moy(val[k]);
        const lignes = {};
        for (const c of Z.map((z) => z.cle).concat(['globe'])) {
            lignes[c] = { swTous: r2(val.swTous[c]), swClair: r2(val.swClair[c]), olrTous: r2(val.olrTous[c]), olrClair: r2(val.olrClair[c]),
                creSW: r2(val.swClair[c] - val.swTous[c]), creLW: r2(val.olrClair[c] - val.olrTous[c]) };
        }
        sorties.push({ nom: cas.nom, cle: cas.cle, pct: cas.pct, lignes: lignes, zones: profil, colonneUnique: { olrTous: r2(olrGlobe), olrClair: r2(clairGlobe), reflechi: r2(S * A) },
            secondes: Math.round((Date.now() - t0) / 1000) });
    }
    window.TUNING.applyTuningPayload({ baryByGroup: refBG });
    const ceres = {};
    for (const c of Z.map((z) => z.cle).concat(['globe'])) ceres[c] = { swTous: CZ.ztoa_sw_all_clim[c], swClair: CZ.ztoa_sw_clr_t_clim[c],
        olrTous: CZ.ztoa_lw_all_clim[c], olrClair: CZ.ztoa_lw_clr_t_clim[c], creSW: CZ.ztoa_cre_sw_clim[c], creLW: CZ.ztoa_cre_lw_clim[c] };
    window.__R__ = { points: D['📊'].lambda_range.length, T_C: r2(T_mes - C.T0_WATER), jauges: refBG, ceres: ceres, cas: sorties };
    window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e && e.stack || e); window.__PROG__ = 'error'; } })(); 'x'
