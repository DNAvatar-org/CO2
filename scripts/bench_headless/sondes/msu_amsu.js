// File: CO2/scripts/bench_headless/sondes/msu_amsu.js
// Desc: SONDE « troposphère vue par satellite » : les températures de brillance micro-ondes MSU/AMSU que donnerait le profil du
//       moteur, par zone (tropiques, latitudes moyennes, pôles) et pour le globe, en face des valeurs absolues UAH v6.1 et RSS
//       v4.0 (API_BILAN/data/msu_amsu.js, engendré par scripts/mesures/msu_amsu_reference.py) : produits dérivés de radiances
//       inter-étalonnées, absolu sans exactitude publiée. T_b = poids de la surface × T_s + Σ poids de couche × T(p), poids RSS
//       rapportés à la pression ; LT = combinaison UAH de MT, TP, LS, donc redondante avec eux
//       (pas un quatrième écart indépendant).
//       Profil de chaque zone : sa troposphère (RADIATIVE.temperatureEnvironnement, Te.zones) jusqu'à SA tropopause, puis la pile
//       de stratosphère de la zone (RADIATIVE.stratoZone), pression hydrostatique de la zone.
//       📱 à la température mesurée (milieu de la bande cyan à ▶), stratosphère à son équilibre.
//       Biais de la méthode (mêmes poids appliqués à CIRA-86, CIRA − UAH, tropiques et 30–60° seulement, aucun contrôle au pôle) :
//       de signe constant sur MT (+0,9 à +1,5 K) et TP (+2,3 à +3,5 K) ; LT −0,5 / +1,1, LS +1,1 / −0,6. CIRA-86 précède le
//       refroidissement de LS par l'ozone : le contrôle LS en est biaisé.
//       Usage : python3 scripts/bench_headless/run.py scripts/bench_headless/sondes/msu_amsu.js --var __R__ --timeout 900
// Version 1.1.0 — stratosphère : la pile de chaque zone (RADIATIVE.stratoZone).
// Date: [December 11, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__ = 'start'; window.__R__ = null; window.__ERR__ = null;
(async () => { try {
    const api = window.getBilanRadiatifAPI(function () {}), D = window.DATA, C = window.CONST, R = window.RADIATIVE;
    (0, eval)(await (await fetch(window.__API__ + 'data/msu_amsu.js?z=' + Date.now())).text());
    const M = window.MSU_AMSU, R_GAZ = C.BOLTZMANN_KB * 6.02214076e23;
    window.CLICS.frise('📱'); await api.run({ epochId: '📱', animEnabled: false, precisionK: 0 });
    const tC = window.BENCH_LIT_BY_EPOCH_ID['📱'].tC, T_mes = (tC[0] + tC[1]) / 2 + C.T0_WATER;
    const pin = () => { D['🧮']['🧮🌡️'] = T_mes; D['🧮']['🧮🌡️⏮'] = T_mes; D['🧮']['🧮🌡️🚩'] = T_mes; };
    const evaluer = async (figer) => {
        pin(); window.ATM.calculateAtmosphereComposition(); window.ATM.updateAtmosphereHeightFromCurrentT();
        window.H2O._lastH2OParamsCache = null; window.H2O.calculateH2OParameters(); window.ALBEDO.calculateAlbedo(); pin();
        await window.calculateFluxForT0(null, figer);
    };
    for (let k = 0; k < 4; k++) await evaluer(false);
    await evaluer(true);

    // Colonne du transfert et profils de zone
    const z = D['📊'].z_range, pr = R.profilAtmosphere(z), LOI = R.loiAdiabatique();
    const Tcol = pr.couches.map((c) => c.T), Pcol = pr.couches.map((c) => c.n_air * C.BOLTZMANN_KB * c.T);
    const TtZones = Object.fromEntries(window.EARTH.ZONES.map((zn) => [zn.cle, R.stratoZone(zn.cle, 0)]));
    const Te = R.temperatureEnvironnement(T_mes, R.fractionVapeurSurface(LOI), Pcol[0], TtZones, z[z.length - 1]);
    const Mair = D['🫧']['🧪'];
    const colonne = (zn) => {                                       // { p, T } de la zone aux niveaux z
        // au-dessus de SA tropopause : la pile de stratosphère de LA ZONE, couche par couche (parts de la tranche, indices iz·K + k)
        const K = R.N_STRATES, iz = window.EARTH.ZONES.findIndex((x) => x.cle === zn.cle);
        const strat = (c) => {
            let s = 0, w = 0;
            c.strates.forEach((ks, m) => { if (Math.floor(ks / K) === iz) { s += c.parts[m] * R.stratoZone(zn.cle, ks % K); w += c.parts[m]; } });
            return s / w;
        };
        const T = z.map((zi, i) => (zi < zn.zStrato ? zn.T(zi) : strat(pr.couches[i]))), p = [Pcol[0]];
        for (let i = 1; i < z.length; i++) p.push(p[i - 1] * Math.exp(-LOI.g * Mair * (z[i] - z[i - 1]) / (R_GAZ * 0.5 * (T[i] + T[i - 1]))));
        return { p: p, T: T };
    };
    // T(p) interpolée en ln p (p décroît avec l'indice) ; sous le pied : T du pied ; au-dessus du sommet : T du sommet
    const aPression = (col, p) => {
        if (p >= col.p[0]) return col.T[0];
        const n = col.p.length;
        if (p <= col.p[n - 1]) return col.T[n - 1];
        let a = 0, b = n - 1;
        while (b - a > 1) { const m = (a + b) >> 1; if (col.p[m] >= p) a = m; else b = m; }
        const u = Math.log(col.p[a] / p) / Math.log(col.p[a] / col.p[b]);
        return col.T[a] + u * (col.T[b] - col.T[a]);
    };
    const brillance = (canal, surface, col, Ts) => {
        const W = M.poids[canal], w = W[surface];
        let somme = w.surface * Ts, total = w.surface;
        W.pPa.forEach((p, i) => { somme += w.couches[i] * aPression(col, p); total += w.couches[i]; });
        return somme + (1 - total) * 2.7;                           // le fond cosmique pèse ce qu'il manque
    };
    const canaux = (col, Ts) => {
        const t = {};
        // part de mer 0,71 (poids de mer à 8 m/s) appliquée à TOUTES les zones, pôle compris (banquise, neige, plateau à 2,5–3 km) :
        // au pôle, MT et LT ne sont pas jugés par cet opérateur (aucun contrôle CIRA-86 non plus).
        for (const c of ['MT', 'TP', 'LS']) t[c] = M.fractionMer * brillance(c, 'mer', col, Ts) + (1 - M.fractionMer) * brillance(c, 'terre', col, Ts);
        t.LT = M.combinaisonLT.MT * t.MT + M.combinaisonLT.TP * t.TP + M.combinaisonLT.LS * t.LS;
        return t;
    };
    const r2 = (x) => +x.toFixed(2);
    const zones = {}, globe = { LT: 0, MT: 0, TP: 0, LS: 0 };
    let Tmoy0 = 0;
    for (const zn of Te.zones) {
        const col = colonne(zn), t = canaux(col, zn.Ts);
        zones[zn.cle] = { f: zn.f, Ts_C: r2(zn.Ts - C.T0_WATER), tropopause_km: r2(zn.zStrato / 1000), T: t,
            profil: [1000, 850, 700, 500, 300, 200, 100, 50, 10].map((h) => [h, r2(aPression(col, h * 100))]) };
        for (const c in globe) globe[c] += zn.f * t[c];
        Tmoy0 += zn.f * zn.Ts;
    }
    const lignes = [];
    for (const [cle, mod] of Object.entries(zones).map(([k, v]) => [k, v.T]).concat([['globe', globe]])) {
        for (const c of ['LT', 'MT', 'TP', 'LS']) {
            const l = { zone: cle, canal: c, modele: r2(mod[c]), uah: M.uah[c][cle], ecart: r2(mod[c] - M.uah[c][cle]) };
            if (c === 'MT') { l.rssTMT = M.rssTMT[cle]; l.ecartRSS = r2(mod[c] - M.rssTMT[cle]); }
            lignes.push(l);
        }
    }
    window.__R__ = { T_surface_C: r2(T_mes - C.T0_WATER), moyenneDesZones_C: r2(Tmoy0 - C.T0_WATER), tropopauseColonne_km: r2(Te.zStrato / 1000),
        stratosphere_K: D['🫧']['🌡️🫧🛩'].map((x) => r2(x)),
        stratoZones: window._hystDiag.stratoZones.map((sz) => ({ cle: sz.cle, T: sz.T.map(r2), m: sz.m.map((x) => +x.toExponential(2)), H_Kj: sz.H_Kj.map((x) => +x.toFixed(3)) })), zones: zones, lignes: lignes, controleCira86: M.controleCira86 };
    window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e && e.stack || e); window.__PROG__ = 'error'; } })(); 'x'
