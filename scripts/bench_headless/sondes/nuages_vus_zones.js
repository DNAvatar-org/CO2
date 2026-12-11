// File: CO2/scripts/bench_headless/sondes/nuages_vus_zones.js
// Desc: SONDE « nuages vus d'en haut, zone par zone » (lecture seule) : à 📱, surface à la température mesurée (milieu de la bande
//       cyan à ▶), la colonne nuageuse de CHAQUE zone telle que le bilan méridien la passe au solaire (MERIDIEN.colonnesZones :
//       fractions CALIPSO-GOCCP de la zone, populations du moteur) vue par le simulateur ISCCP du moteur (NUAGES_ISCCP.vusDenHaut),
//       en face d'ISCCP-H 2010 projeté sur les zones (data/isccp_h_2010_zonal.js, zones_moteur) : quantité vue a et τ moyen par
//       étage (bas, moyens, hauts). Avec, par zone, le solaire réfléchi des nuages (effet solaire des nuages) du moteur.
//       Pour séparer les causes : τ PROPRE de chaque étage (la zone avec ce seul étage, les autres à zéro : ce qu'il hérite des
//       couches du dessous en sort), les trois classes de τ d'ISCCP par étage, a·R̄ (quantité × réflectance moyenne, ce que
//       pèse le solaire), et les hauts revus avec la classe DARDAR 0,01–0,03 retirée et les autres renormalisées (GOCCP ne
//       détecte pas sous τ ≈ 0,03 : Chepfer et al. 2010 § 3c, seuil calculé pour une couche d'eau homogène de 250–500 m,
//       généralisé par l'article aux nuages semi-transparents ; la fraction des hauts est celle de GOCCP). Ne juger ni τ des
//       bas tropicaux d'ISCCP (biaisé bas, ECHECS) ni les τ polaires (biaisés haut sur la glace).
//       Usage : python3 -I scripts/bench_headless/run.py scripts/bench_headless/sondes/nuages_vus_zones.js --var __R__
// Version 1.1.0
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
    const R = (tau) => window.SOLAIRE.nuageVisible(tau, window.EARTH.NUAGES.G_ASYMETRIE).R;
    const aR = (n) => r3(n.classes.reduce((s, c) => s + c.a * R(c.tau), 0));
    const cls = (n) => n.classes.map((c) => [r3(c.a), r2(c.tau)]);
    const SEUL = { L: { fMoyen: 0, fHaut: 0 }, M: { fBas: 0, fHaut: 0 }, H: { fBas: 0, fMoyen: 0 } };
    const vus = (col) => window.NUAGES_ISCCP.vusDenHaut(col);
    const juger = (cle) => {
        const v = vus(cz[cle]), out = { fractions: { bas: r3(cz[cle].fBas), moyens: r3(cz[cle].fMoyen), hauts: r3(cz[cle].fHaut) } };
        for (const n of ['L', 'M', 'H']) {
            const p = vus(Object.assign({}, cz[cle], SEUL[n])).niveaux[n], Im = I[cle].niveaux[n];
            out[n] = { a: r3(v.niveaux[n].a), tau: r2(v.niveaux[n].tau), aR: aR(v.niveaux[n]), classes: cls(v.niveaux[n]),
                tau_propre: r2(p.tau), a_propre: r3(p.a),
                a_isccp: Im.a, tau_isccp: Im.tau, aR_isccp: r3(Im.classes.reduce((s, c) => s + c.a * R(c.tau), 0)), classes_isccp: Im.classes.map((c) => [r3(c.a), r2(c.tau)]) };
        }
        out.total = { a: r3(v.total.a), a_isccp: I[cle].total.a };
        return out;
    };
    const zones = {};
    for (const z of Z) zones[z.cle] = juger(z.cle);
    // Hauts au seuil de GOCCP : la classe 0,01–0,03 retirée, les autres renormalisées (diagnostic : la population du moteur
    // n'est pas modifiée hors de cette sonde, et le bilan est déjà calculé).
    const S = window.SOLAIRE, popH = S.populationHauts;
    S.populationHauts = () => { const p = popH().filter((h) => h.tau >= 0.03), w = p.reduce((a, h) => a + h.poids, 0); return p.map((h) => ({ tau: h.tau, poids: h.poids / w })); };
    const goccp = {};
    for (const z of Z) { const v = vus(cz[z.cle]).niveaux.H; goccp[z.cle] = { a: r3(v.a), tau: r2(v.tau), aR: aR(v) }; }
    S.populationHauts = popH;
    window.__R__ = { T_C: tC, zones: zones, hauts_seuil_goccp: goccp };
    window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e.stack); window.__PROG__ = 'error'; } })();
