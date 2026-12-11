// File: CO2/scripts/bench_headless/sondes/nuages_vus_zones.js
// Desc: SONDE « nuages vus d'en haut, zone par zone » (lecture seule) : à 📱, surface à la température mesurée (milieu de la bande
//       cyan à ▶), la colonne nuageuse de CHAQUE zone telle que le bilan méridien la passe au solaire (MERIDIEN.colonnesZones :
//       fractions CALIPSO-GOCCP de la zone, populations du moteur) vue par le simulateur ISCCP du moteur (NUAGES_ISCCP.vusDenHaut),
//       en face d'ISCCP-H 2010 projeté sur les zones (data/isccp_h_2010_zonal.js, zones_moteur) : quantité vue a et τ moyen par
//       étage (bas, moyens, hauts). Avec, par zone, le solaire réfléchi des nuages (effet solaire des nuages) du moteur.
//       Usage : python3 -I scripts/bench_headless/run.py scripts/bench_headless/sondes/nuages_vus_zones.js --var __R__
// Version 1.0.0
// Date: [December 11, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__ = 'start'; window.__R__ = null; window.__ERR__ = null;
(async () => { try {
    const api = window.getBilanRadiatifAPI(function () {}), D = window.DATA;
    const MER = window.MERIDIEN, RAD = window.RADIATIVE, Z = window.EARTH.ZONES;
    (0, eval)(await (await fetch(window.__API__ + 'data/isccp_h_2010_zonal.js?z=' + Date.now())).text());
    window.CLICS.frise('📱'); window.__PROG__ = '📱';
    await api.run({ epochId: '📱', animEnabled: false, precisionK: 0 });
    const tc = window.BENCH_LIT_BY_EPOCH_ID['📱'].tC, tC = (tc[0] + tc[1]) / 2;   // milieu de la bande cyan à ▶ (banc)
    const T_mes = tC + window.CONST.T0_WATER;
    const pin = () => { D['🧮']['🧮🌡️'] = T_mes; D['🧮']['🧮🌡️⏮'] = T_mes; D['🧮']['🧮🌡️🚩'] = T_mes; };
    for (let k = 0; k < 5; k++) {
        pin(); window.ATM.calculateAtmosphereComposition(); window.ATM.updateAtmosphereHeightFromCurrentT();
        window.H2O._lastH2OParamsCache = null; window.H2O.calculateH2OParameters(); window.ALBEDO.calculateAlbedo(); pin();
        await window.calculateFluxForT0(null, k === 4);
    }
    window.__PROG__ = 'état';
    const cz = MER.colonnesZones(RAD.colonneNuageuse()), I = window.ISCCP_H_2010_ZONAL.zones_moteur;
    const r3 = (x) => +x.toFixed(3), r2 = (x) => +x.toFixed(2);
    const zones = {};
    for (const z of Z) {
        const v = window.NUAGES_ISCCP.vusDenHaut(cz[z.cle]);
        zones[z.cle] = { fractions: { bas: r3(cz[z.cle].fBas), moyens: r3(cz[z.cle].fMoyen), hauts: r3(cz[z.cle].fHaut) } };
        for (const n of ['L', 'M', 'H']) zones[z.cle][n] = { a: r3(v.niveaux[n].a), tau: r2(v.niveaux[n].tau), a_isccp: I[z.cle].niveaux[n].a, tau_isccp: I[z.cle].niveaux[n].tau };
        zones[z.cle].total = { a: r3(v.total.a), a_isccp: I[z.cle].total.a };
    }
    window.__R__ = { T_C: tC, zones: zones };
    window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e.stack); window.__PROG__ = 'error'; } })();
