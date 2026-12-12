// File: CO2/scripts/bench_headless/sondes/eau_nuages_zones.js
// Desc: SONDE (lecture seule) : eau LIQUIDE des nuages du moteur sur l'océan, par zone, à 📱, surface à la température mesurée
//       (milieu de la bande cyan à ▶), face à la mesure micro-ondes AMSR-E 2010 (CO2/scripts/mesures/amsre_lwp_zonal.py).
//       Par population (océan, continent) : eau liquide moyenne DANS le nuage des nuages bas et moyens (W_l = ρ_w Σ(τ_l r_l)/1,5,
//       solaire.js etatMoyen), τ et rayon effectif ; par zone : eau tout ciel de l'océan = f_B·W_l(bas) + f_M·W_l(moyens)
//       (fractions GOCCP de la zone, vraies fractions en recouvrement aléatoire).
//       Usage : python3 -I scripts/bench_headless/run.py scripts/bench_headless/sondes/eau_nuages_zones.js --var __R__
// Version 1.0.0
// Date: [December 12, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__ = 'start'; window.__R__ = null; window.__ERR__ = null;
(async () => { try {
    const api = window.getBilanRadiatifAPI(function () {}), D = window.DATA;
    const MER = window.MERIDIEN, RAD = window.RADIATIVE, Z = window.EARTH.ZONES, S = window.SOLAIRE, C = window.CONST;
    window.CLICS.frise('📱'); window.__PROG__ = '📱';
    await api.run({ epochId: '📱', animEnabled: false, precisionK: 0 });
    const tc = window.BENCH_LIT_BY_EPOCH_ID['📱'].tC, tC = (tc[0] + tc[1]) / 2;
    const T_mes = tC + C.T0_WATER;
    const pin = () => { D['🧮']['🧮🌡️'] = T_mes; D['🧮']['🧮🌡️⏮'] = T_mes; D['🧮']['🧮🌡️🚩'] = T_mes; };
    for (let k = 0; k < 5; k++) {
        pin(); window.ATM.calculateAtmosphereComposition(); window.ATM.updateAtmosphereHeightFromCurrentT();
        window.H2O._lastH2OParamsCache = null; window.H2O.calculateH2OParameters(); window.ALBEDO.calculateAlbedo(); pin();
        await window.calculateFluxForT0(null, k === 4);
    }
    window.__PROG__ = 'état';
    const col = RAD.colonneNuageuse(), cz = MER.colonnesZones(col), n = 200;
    const r1 = (x) => +x.toFixed(1), r3 = (x) => +x.toFixed(3);
    const wl = (e) => C.RHO_WATER * e.tauRLiq * 1e-6 / 1.5 * 1e3;            // [g/m²] eau liquide
    const pops = {};
    for (const pop of col.populations) {
        let b = { w: 0, tau: 0, tl: 0, tr: 0 }, m = { w: 0, tau: 0 };
        for (const u of S.profondeurs(pop, n)) {
            const e = S.etatNuage(pop.tranches, u), em = S.etatMoyen(e, col.fLiqMoyen);
            b.w += wl(e) / n; b.tau += e.tauSW / n; b.tl += e.tauLiq / n; b.tr += e.tauRLiq / n;
            m.w += wl(em) / n; m.tau += em.tauSW / n;
        }
        pops[pop.nom] = { poids: r3(pop.poids), bas_W_l_g_m2: r1(b.w), bas_tau: r1(b.tau), bas_r_eff_um: r1(b.tr / b.tl),
            moyens_W_l_g_m2: r1(m.w), moyens_tau: r1(m.tau) };
    }
    const mer = col.populations.find((p) => p.marin).nom;
    const zones = {};
    for (const z of Z) {
        const c = cz[z.cle];
        zones[z.cle] = { fBas: r3(c.fBas), fMoyen: r3(c.fMoyen), tout_ciel_ocean_g_m2: r1(c.fBas * pops[mer].bas_W_l_g_m2 + c.fMoyen * pops[mer].moyens_W_l_g_m2),
            dont_bas: r1(c.fBas * pops[mer].bas_W_l_g_m2) };
    }
    window.__R__ = { T_C: tC, LWP_MER_g_m2: D['🎚️'].CLOUD_SW.LWP_MER * 1e3, fLiqMoyen: r3(col.fLiqMoyen), populations: pops, zones: zones,
        amsre_2010_tout_ciel_ocean_g_m2: { trop: 82.7, mid_N: 88.7, mid_S: 85.5, N_pol: 77.0, S_pol: 70.4 } };
    window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e.stack); window.__PROG__ = 'error'; } })();
