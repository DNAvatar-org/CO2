// File: _sondes/r197a_clics/generateur/clics_cyan_page.js (copie de travail de CO2/scripts/histoire/clics_cyan_page.js)
// Desc: Partie PAGE de clics_cyan.py (banc headless) : les clics des époques à clics de la courbe cyan, chacun avec ce qui change
//       en lui — sa durée 🔺⏳, et les écarts de CO₂ et de CH₄ (🔺⚖️🏭, 🔺⚖️🐄) entre la date où il part et celle où il arrive.
//       Tout ce qui en est lu vient du moteur chargé (TIMELINE, CONST) ; clics_cyan.py injecte la courbe cyan et les mesures
//       (window.__DONNEES__ : cyan, PhanDA, carottes, montées d'O₂) et relit window.__R6__.
//       DATES (la règle), époque par époque, de ▶ à ◀ : les ▶ de toutes les époques (les points violets) ; les extrema de la cyan
//       dont la courbe s'éloigne ENSUITE d'au moins SEUIL_K (ce qui suit ◀ compte, sans borne : un extremum de la fin d'une
//       époque est validé par la suite de la courbe ; le premier extremum d'une époque est abandonné si, de ▶ à lui, la courbe
//       ne s'est jamais écartée d'au moins N_MIN_K de son niveau au premier point de grille de l'époque : ▶ est déjà un clic au
//       même niveau) ; entre deux tels extrema, le milieu en temps de chaque petit contre-mouvement d'au moins
//       N_MIN_K et de moins de SEUIL_K — la petite remontée d'une descente, la petite descente d'une montée ; dans un segment
//       sans sens (écart net entre ses bouts inférieur à N_MIN_K), ses pivots eux-mêmes. La courbe lue est le centre de la
//       nouvelle cyan (CO2/scripts/cyan) à COMPOSITION FIGÉE (clics_cyan_courbe.js : l'entrée ou la sortie d'une source ne fait
//       pas un extremum), lissée avant 🦣 par une moyenne glissante de LISSAGE_AN : les clics d'avant le Quaternaire restent à
//       l'échelle géologique. Le lissage agit surtout de 66 à 2,58 Ma (pas de la cyan : 50 ka puis 1 ka) ; avant 66 Ma la grille
//       de la cyan (0,5 Ma) est plus grossière que la fenêtre : poids 0,1 / 0,8 / 0,1 sur trois dates, 0,3 K au plus. Sur 🦣
//       chaque cycle glaciaire est suivi, sans lissage ; son chemin 🦘 n'est pas une date de la règle (DMG_AN, 21 ka). ⚠️ La cible est
//       lissée, pas le modèle : le moteur calcule l'orbite (La2004, jusqu'à 51 Ma) de la date d'arrivée de chaque clic.
//       MASSES à la date d'arrivée : CO₂ des carottes antarctiques (Bereiter et al. 2015, moyenne à ± 1 ka, interpolation
//       linéaire sans mesure) jusqu'à la plus vieille mesure (805,7 ka) ; au-delà CO2_50 de PhanDA (Judd et al. 2024) interpolé
//       en ln entre les âges moyens des étages, comme la courbe cyan — sa fenêtre PETM (55,7–56 Ma) en palier, hors de
//       l'interpolation des étages, au CO₂ mesuré de l'événement (Tierney et al. 2022, bore apparié : 2 020 ppm) —, tenu au plus proche hors du domaine : une moyenne d'ÉTAGE, pas une mesure à la
//       date (sur 🦣 avant 805,7 ka, glaciaires et interglaciaires portent presque le même CO₂). CH₄ : carottes (Loulergue et
//       al. 2008) sur 🦣 tant que le CO₂ vient des carottes, tenu au-delà de sa plus vieille mesure (799,5 ka) à la moyenne
//       des mesures à ± 1 ka de celle-ci ; la règle de l'encadré « CH₄ DES ÉPOQUES » (Beerling et al. 2011) de 🍄 à 🏔 ; la fraction de 🚂 sur 🪼
//       (racine comprise : une FRACTION de l'air sec, que l'O₂ porté ne dilue pas) ; sinon celui de la racine (inchangé).
//       Masses = fraction molaire d'air sec × moles d'air sec (N₂ et O₂ de l'époque, plus l'O₂ porté par les clics déjà arrivés
//       — window.__DONNEES__.o2 —, plus le CO₂ et le CH₄) × masse molaire : le ppm mesuré est celui de l'air d'après le clic —
//       sauf le CO₂ de PhanDA, une PRESSION PARTIELLE (pCO₂ en µatm écrite « ppm » à 1 atm : phytane, bore, alcénones par la loi
//       de Henry, réservoir de COPSE en PAL ; Judd et al. 2024, Witkowski et al. 2018, Bergman et al. 2004) : sa masse est celle
//       qui donne p_CO₂ = x_PhanDA × P_1atm à la pression de l'air sec de l'époque, P_1atm étant celle de l'air sec de 📱 (moteur).
//       N₂O [mol/mol d'air sec] : carottes (EPICA Dome C, Schilt et al. 2010, et Talos Dome, Schilt et al. 2010b ; ± 1 ka) sur 🦣 tant
//       que le CO₂ vient des carottes, comme le CH₄ ; sinon celui de la racine. 🛖 et 🚂 : les gaz MESURÉS à la date, de la racine
//       comprise — les splines annuelles de Law Dome (MacFarling Meure et al. 2006, échelle NOAA04 pour le CH₄) de l'an 1 à 2004,
//       les carottes à ± 1 ka avant ; dates d'arrivée fixes (les clics de 3,9 ka de 🛖 ; 1875, 1950 et 1975 pour 🚂 : la surface du
//       moteur est linéaire en temps sur un clic, les clics de 🚂 suivent les changements de pente du forçage), pas la règle de la cyan.
//       SULFATE [kg de SO₄] des clics de 🚂 arrivant en 1875, 1950 et 1975 (🔺⚖️✈) : la charge de la racine (le « préindustriel » de
//       Tsigaridis et al. 2006, émissions de 1860) plus l'excès industriel de 2000 (📱 ⚖️✈ − racine de 🚂) × le rapport des
//       émissions mondiales de SO₂ au-dessus de 1860, (E(an) − E(1860)) / (E(2000) − E(1860)) — la règle de SULFATE_2025_KG
//       (config/configTimeline.js), émissions CEDS v_2024_07_08 (Hoesly et al. 2024) de l'année d'arrivée (window.__DONNEES__.so2).
//       ⚠️ DÉCLARÉ : charge proportionnelle aux émissions (en 1875 : + 3,8 % de l'excès, 3,5 ± 1,7 % dans la glace du Colle Gnifetti).
//       Aussi la racine de chaque époque à CO₂ PhanDA ou mesuré (window.CLICS_CYAN_RACINES, lue par configTimeline.js), le CH₄ [kg]
//       des racines à CH₄ de 🚂 ou mesuré (window.CLICS_CYAN_RACINES_CH4), le N₂O des racines mesurées (CLICS_CYAN_RACINES_N2O).
// Version 1.5.0 — 🚂 : clics de 1950 et 1975, sulfate de la date (CEDS) sur 1875, 1950 et 1975
// Date: [December 15, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__ = 'start'; window.__R6__ = null; window.__ERR__ = null;
(function () { try {
    const DON = window.__DONNEES__, TL = window.TIMELINE, C = window.CONST, AN = window.AN_PRESENT;
    const SEUIL_K = 2.0;          // [K] extremum : la courbe s'en éloigne ensuite d'au moins ce seuil
    const N_MIN_K = 1.0;          // [K] petit contre-mouvement retenu entre deux extrema
    const LISSAGE_AN = 0.4e6;     // [an] moyenne glissante de la cyan avant 🦣 : la plus longue période orbitale (excentricité, 405 ka)
    const SANS_LISSAGE = ['🦣'];  // époques dont chaque cycle est suivi
    const FENETRE_AN = 1e3;       // [an] moyenne des carottes à ± FENETRE_AN
    const DMG_AN = 21e3;          // [an] le dernier maximum glaciaire, arrivée du chemin 🦘
    const AN_CAROTTES = 1950;     // [an] « avant 1950 », l'origine des âges des carottes
    const EPOQUES = ['🪼', '🍄', '🦕', '🦤', '🐊', '🏔', '🦣', '🛖', '🚂'];
    const MESUREES = ['🛖', '🚂'];                         // racine et clics aux gaz mesurés à la date (carottes, Law Dome)
    const CAROTTES = ['🦣'].concat(MESUREES);               // CH₄ et N₂O des carottes tant que le CO₂ en vient
    const ARRIVEES_FIXES = { '🛖': [7825, 3925], '🚂': [150, 75, 50] };   // [an avant AN_PRESENT] : −5800, −1900 (pas de 3,9 ka) ; 1875, 1950, 1975
    const SULFATE_AN = { '🚂': [1875, 1950, 1975] };       // [an] arrivées dont le clic pose le sulfate de la date (🔺⚖️✈)
    const AN_FOND_SO2 = 1860;                              // [an] émissions du « préindustriel » de Tsigaridis et al. 2006 : la charge de la racine de 🚂
    const CH4_EOCENE = ['🍄', '🦕', '🦤', '🐊', '🏔'];   // la règle de Beerling et al. 2011 (géographie de l'Éocène)
    const BEERLING = [[560, 2580], [1120, 3614]];        // [ppm CO₂, ppb CH₄] Beerling et al. 2011, tableau 1, Éocène 2 × et 4 ×
    const CH4_TRAIN = ['🪼'];                             // CH₄ = la fraction de 🚂 (Law Dome 1750) : époques sans CH₄ mesuré ni simulé

    // ── Dates ────────────────────────────────────────────────────────────────────────────────────────────────────────────
    const tC = DON.cyan.map((r) => r[0]), TC = DON.cyan.map((r) => r[1]);   // du plus vieux au plus jeune
    TC.forEach((v, i) => { if (!Number.isFinite(v)) throw new Error('[clics_cyan] cyan non finie à t = ' + tC[i]); });
    /** La cyan à l'âge u (interpolation linéaire entre deux dates de sa grille). */
    const cyan = (u) => {
        let lo = 0, hi = tC.length - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tC[m] >= u) lo = m; else hi = m; }
        return TC[lo] + (tC[lo] - u) / (tC[lo] - tC[hi]) * (TC[hi] - TC[lo]);
    };
    /** Moyenne de la cyan sur [x − LISSAGE_AN/2, x + LISSAGE_AN/2], bornée à son domaine (trapèzes sur ses propres dates). */
    const lisse = (x) => {
        const a = Math.min(tC[0], x + LISSAGE_AN / 2), b = Math.max(tC[tC.length - 1], x - LISSAGE_AN / 2);
        const u = [a].concat(tC.filter((v) => v < a && v > b), [b]);
        let s = 0;
        for (let i = 1; i < u.length; i++) s += (cyan(u[i - 1]) + cyan(u[i])) / 2 * (u[i - 1] - u[i]);
        return s / (a - b);
    };
    /** Extrema de T d'indice entre a et b : les points dont la courbe s'éloigne ENSUITE d'au moins d — la suite est lue jusqu'à
     *  l'indice fin (au-delà de b : un extremum de la fin d'une époque est validé par ce qui la suit). Avant le premier, le
     *  maximum et le minimum courants depuis a sont suivis tous les deux ; ce premier extremum est abandonné si, de a à lui, la
     *  courbe ne s'est jamais écartée de T[a] d'au moins N_MIN_K (a est déjà un clic, au même niveau) — si abandon est vrai.
     *  Rend aussi a ou b s'ils sont des extrema : à l'appelant de dire qu'ils sont déjà des clics. */
    const zigzag = (T, a, b, d, fin, abandon) => {
        const ext = [];
        let dir = 0, iE = a, iMax = a, iMin = a;
        for (let i = a + 1; i <= fin && iE <= b; i++) {
            if (dir === 0) {
                if (T[i] > T[iMax]) iMax = i;
                if (T[i] < T[iMin]) iMin = i;
                const haut = T[iMax] - T[i] >= d, bas = T[i] - T[iMin] >= d;
                if (!haut && !bas) continue;
                const p = haut ? iMax : iMin;
                if (p <= b && (!abandon || T.slice(a, p + 1).some((v) => Math.abs(v - T[a]) >= N_MIN_K))) ext.push(p);
                dir = haut ? -1 : 1; iE = i;
            } else if (dir * (T[i] - T[iE]) > 0) iE = i;
            else if (dir * (T[iE] - T[i]) >= d) { ext.push(iE); dir = -dir; iE = i; }
        }
        return ext;
    };
    const age = (E, an) => (E['▶'] > E['◀'] ? an : AN - an);
    const epoque = (id) => TL.find((E) => E['📅'] === id);
    const LISSE = {};   // la cyan lissée aux dates de sa grille, calculée à la demande
    const lisseA = (i) => { if (!(i in LISSE)) LISSE[i] = lisse(tC[i]); return LISSE[i]; };
    /** Dates de la règle sur l'époque E : extrema et milieux de la cyan entre ▶ et ◀, plus les ▶ de toutes les époques. */
    const datesRegle = (E) => {
        const debut = age(E, E['▶']), fin = age(E, E['◀']), brut = SANS_LISSAGE.includes(E['📅']);
        const a0 = tC.findIndex((v) => v <= debut), b0 = tC.length - 1 - tC.slice().reverse().findIndex((v) => v >= fin);
        const T = tC.map((v, i) => (i < a0 ? NaN : brut ? TC[i] : lisseA(i)));
        const E2 = zigzag(T, a0, b0, SEUIL_K, T.length - 1, true);
        // un extremum sur le dernier point de grille de l'époque, s'il n'est pas ◀ lui-même, serait perdu : la règle ne le prévoit pas
        if (E2.includes(b0) && tC[b0] !== fin) throw new Error('[clics_cyan] ' + E['📅'] + ' : extremum sur le dernier point de grille avant ◀ (' + tC[b0] + ')');
        const grands = [a0].concat(E2.filter((i) => i !== a0 && i !== b0), [b0]);
        const dates = grands.slice(1, -1).map((i) => tC[i]);
        for (let k = 1; k < grands.length; k++) {
            const a = grands[k - 1], b = grands[k], net = T[b] - T[a], pts = [a].concat(zigzag(T, a, b, N_MIN_K, b, false).filter((i) => i !== a && i !== b), [b]);
            if (Math.abs(net) < N_MIN_K) { pts.slice(1, -1).forEach((i) => dates.push(tC[i])); continue; }   // segment sans sens : ses pivots
            for (let m = 1; m < pts.length; m++) {
                const i = pts[m - 1], j = pts[m], d = T[j] - T[i];
                if (Math.sign(d) === -Math.sign(net) && Math.abs(d) >= N_MIN_K && Math.abs(d) < SEUIL_K) dates.push((tC[i] + tC[j]) / 2);
            }
        }
        return dates.concat(TL.map((X) => age(X, X['▶'])));
    };

    // ── Mesures ──────────────────────────────────────────────────────────────────────────────────────────────────────────
    const decal = AN - AN_CAROTTES;
    const carotte = (serie, a) => {
        const x = a - decal, v = serie.filter((p) => Math.abs(p[0] - x) <= FENETRE_AN);
        if (v.length) return { val: v.reduce((s, p) => s + p[1], 0) / v.length, n: v.length };
        const s = serie.slice().sort((p, q) => p[0] - q[0]);
        let i = 0;
        while (s[i + 1][0] < x) i++;
        return { val: s[i][1] + (s[i + 1][1] - s[i][1]) * (x - s[i][0]) / (s[i + 1][0] - s[i][0]), n: 0 };
    };
    const plusVieille = (serie) => Math.max(...serie.map((p) => p[0])) + decal;
    const PH = DON.phanda.slice().sort((p, q) => p[0] - q[0]);           // étages : [âge moyen (an, comme la cyan), CO₂ ppm]
    const phanda = (a) => {
        if (a <= DON.phandaPetm[0] && a >= DON.phandaPetm[1]) return DON.phandaPetm[2];   // tranche PETM : palier sur sa fenêtre
        if (a <= PH[0][0]) return PH[0][1];
        if (a >= PH[PH.length - 1][0]) return PH[PH.length - 1][1];
        let i = 0;
        while (PH[i + 1][0] < a) i++;
        const f = (a - PH[i][0]) / (PH[i + 1][0] - PH[i][0]);
        return Math.exp(Math.log(PH[i][1]) + f * Math.log(PH[i + 1][1] / PH[i][1]));
    };
    /** Splines annuelles de Law Dome [an CE, CO₂ ppm, CH₄ ppb, N₂O ppb] à l'âge a, interpolées entre deux années ; null hors de leur
     *  domaine (an 1 à 2004). */
    const LAW = DON.law.slice().sort((p, q) => p[0] - q[0]);
    const law = (a) => {
        const x = AN - a;
        if (x < LAW[0][0] || x > LAW[LAW.length - 1][0]) return null;
        let i = 0;
        while (i < LAW.length - 2 && LAW[i + 1][0] < x) i++;
        const f = (x - LAW[i][0]) / (LAW[i + 1][0] - LAW[i][0]);
        return [1, 2, 3].map((k) => LAW[i][k] + f * (LAW[i + 1][k] - LAW[i][k]));
    };
    const co2 = (a) => (law(a) !== null ? { ppm: law(a)[0], src: 'Law Dome' }
        : a <= plusVieille(DON.co2) ? { ppm: carotte(DON.co2, a).val, src: 'carottes' + (carotte(DON.co2, a).n ? '' : ' (interpolé)') } : { ppm: phanda(a), src: 'PhanDA' });
    const beerling = (ppm) => {
        const [[c0, m0], [c1, m1]] = BEERLING, f = Math.min(1, Math.max(0, Math.log(ppm / c0) / Math.log(c1 / c0)));
        return m0 + f * (m1 - m0);
    };
    /** CH₄ [ppb] à l'âge a pour l'époque id, ou null : celui de la racine, inchangé. */
    const ch4 = (id, a, ppmCO2) => {
        if (CAROTTES.includes(id)) return law(a) !== null ? law(a)[1] : a <= plusVieille(DON.co2) ? carotte(DON.ch4, Math.min(a, plusVieille(DON.ch4))).val : null;
        if (CH4_TRAIN.includes(id)) return ch4Train;
        return CH4_EOCENE.includes(id) ? beerling(ppmCO2) : null;
    };
    /** N₂O [ppb] à l'âge a pour l'époque id, ou null : celui de la racine, inchangé. */
    const n2o = (id, a) => (!CAROTTES.includes(id) ? null : law(a) !== null ? law(a)[2]
        : a <= plusVieille(DON.co2) ? carotte(DON.n2o, Math.min(a, plusVieille(DON.n2o))).val : null);
    /** O₂ [kg] porté par l'époque id à l'âge a : chaque montée [époque, début (Ma), fin (Ma), kg] est linéaire en temps entre
     *  ses deux dates lues (rien avant, tout après). */
    const o2Porte = (id, a) => DON.o2.filter((d) => d[0] === id)
        .reduce((s, d) => s + d[3] * Math.min(1, Math.max(0, (d[1] * 1e6 - a) / ((d[1] - d[2]) * 1e6))), 0);
    /** Masses [kg] de CO₂ et de CH₄ de l'époque E à x₁ (CO₂) et x₂ (CH₄, null : la masse de la racine), O₂ porté mO2 [kg]. */
    const masses = (E, x1, x2, mO2) => {
        const nFixe = E['⚖️💨'] / C.M_N2 + (E['⚖️🫁'] + mO2) / C.M_O2;
        if (x2 === null) {
            const nCH4 = E['⚖️🐄'] / C.M_CH4, n = (nFixe + nCH4) / (1 - x1);
            return { co2: x1 * n * C.M_CO2, ch4: E['⚖️🐄'] };
        }
        const n = nFixe / (1 - x1 - x2);
        return { co2: x1 * n * C.M_CO2, ch4: x2 * n * C.M_CH4 };
    };
    // ── CO₂ de PhanDA : pression partielle ──────────────────────────────────────────────────────────────────────────────
    const aire = (E) => 4 * Math.PI * Math.pow(E['📐'] * 1000, 2);
    const P = epoque('📱'), P_1ATM = (P['⚖️🏭'] + P['⚖️🐄'] + P['⚖️🫁'] + P['⚖️💨']) * P['🍎'] / aire(P);   // [Pa] air sec de 📱 : le « 1 atm » des proxys
    /** Masses [kg] de CO₂ et de CH₄ de l'époque E dont l'air sec porte p_CO₂ = xp × P_1ATM [Pa] ; CH₄ : fraction x2 de l'air sec, ou
     *  la masse de la racine (x2 null). p_CO₂ = (n_CO₂/n_sec) · m_sec · g/aire dépend de m_CO₂ : point fixe, contractant de rapport
     *  ≈ x·M_CO₂/M̄ (< 0,01 sous 3 000 ppm). */
    const massesPression = (E, xp, x2, mO2) => {
        const mFixe = E['⚖️💨'] + E['⚖️🫁'] + mO2, nFixe = E['⚖️💨'] / C.M_N2 + (E['⚖️🫁'] + mO2) / C.M_O2, pCO2 = xp * P_1ATM;
        let nCO2 = xp * nFixe, k = 0, d = 1;
        for (; d > 1e-13; k++) {
            if (k === 100) throw new Error('[clics_cyan] ' + E['📅'] + ' : p_CO₂ sans point fixe après 100 itérations (écart ' + d + ')');
            const nCH4 = x2 === null ? E['⚖️🐄'] / C.M_CH4 : x2 * (nFixe + nCO2) / (1 - x2);
            const nSec = nFixe + nCO2 + nCH4, mSec = mFixe + nCO2 * C.M_CO2 + nCH4 * C.M_CH4;
            const n = pCO2 * aire(E) / (E['🍎'] * mSec / nSec);
            d = Math.abs(n - nCO2) / n; nCO2 = n;
        }
        const nCH4 = x2 === null ? E['⚖️🐄'] / C.M_CH4 : x2 * (nFixe + nCO2) / (1 - x2);
        return { co2: nCO2 * C.M_CO2, ch4: x2 === null ? E['⚖️🐄'] : nCH4 * C.M_CH4 };
    };
    /** Air sec de E aux masses m (O₂ porté mO2) : fraction molaire de CO₂ [ppm], pression [Pa], p_CO₂ [Pa]. */
    const air = (E, m, mO2) => {
        const n = E['⚖️💨'] / C.M_N2 + (E['⚖️🫁'] + mO2) / C.M_O2 + m.co2 / C.M_CO2 + m.ch4 / C.M_CH4;
        const Ps = (E['⚖️💨'] + E['⚖️🫁'] + mO2 + m.co2 + m.ch4) * E['🍎'] / aire(E);
        return { x: m.co2 / C.M_CO2 / n * 1e6, P: Ps, p: m.co2 / C.M_CO2 / n * Ps };
    };
    const ppm = (E, m, mO2) => {
        const n = E['⚖️💨'] / C.M_N2 + (E['⚖️🫁'] + mO2) / C.M_O2 + m.co2 / C.M_CO2 + m.ch4 / C.M_CH4;
        return { co2: m.co2 / C.M_CO2 / n * 1e6, ch4: m.ch4 / C.M_CH4 / n * 1e9 };
    };
    const TRAIN = epoque('🚂'), ch4Train = ppm(TRAIN, { co2: TRAIN['⚖️🏭'], ch4: TRAIN['⚖️🐄'] }, 0).ch4;   // [ppb] CH₄ de 🚂
    // ── Sulfate de la date ───────────────────────────────────────────────────────────────────────────────────────────────
    const SO2 = new Map(DON.so2);   // an → émissions mondiales de SO₂ [kt/an] (CEDS)
    const so2 = (an) => { if (!SO2.has(an)) throw new Error('[clics_cyan] CEDS sans l\'année ' + an); return SO2.get(an); };
    /** Sulfate [kg de SO₄] de l'année an : charge de la racine de 🚂 + excès industriel de 2000 × rapport des émissions de SO₂
     *  au-dessus de AN_FOND_SO2 (la règle de SULFATE_2025_KG, config/configTimeline.js). */
    const sulfate = (an) => TRAIN['⚖️✈'] + (P['⚖️✈'] - TRAIN['⚖️✈']) * (so2(an) - so2(AN_FOND_SO2)) / (so2(P['▶']) - so2(AN_FOND_SO2));

    // ── Séquences ────────────────────────────────────────────────────────────────────────────────────────────────────────
    const tol = (x) => Math.max(1, Math.abs(x) * 1e-6);
    const sequence = (id, cle, arrivees) => {
        const E = epoque(id), W = E['🕰'], debut = age(E, E['▶']), fin = age(E, E['◀']);
        const mesuree = MESUREES.includes(id), c0 = co2(debut);
        // CH₄ de la racine : fraction de 🚂, mesurée à la date, ou sa masse (null)
        const x2r = CH4_TRAIN.includes(id) ? ch4Train * 1e-9 : mesuree ? ch4(id, debut, c0.ppm) * 1e-9 : null;
        const racine = c0.src === 'PhanDA' ? massesPression(E, c0.ppm * 1e-6, x2r, 0) : masses(E, c0.ppm * 1e-6, x2r, 0), r0 = ppm(E, racine, 0);
        // N₂O de la racine [mol/mol] : mesuré à la date (écrit à 5 chiffres, comme le lit le moteur), ou celui de l'époque
        const n2oRacine = mesuree ? Number((n2o(id, debut) * 1e-9).toPrecision(5)) : E['🍰🧪🍳'];
        const ds = arrivees.concat([fin]);
        // masses déjà portées : la racine comme le moteur la lit (5 chiffres, clics_cyan.py) puis les clics arrivés, arrondis reportés
        let prec = { co2: Number(racine.co2.toPrecision(5)), ch4: x2r === null ? racine.ch4 : Number(racine.ch4.toPrecision(5)) }, depart = debut, precO2 = 0, precN2O = n2oRacine, precSO4 = E['⚖️✈'];
        const out = ds.map((a, k) => {
            const mO2 = o2Porte(id, a), dO2 = mO2 - precO2, c = co2(a), m = ch4(id, a, c.ppm), x2 = m === null ? null : m * 1e-9;
            const mm = c.src === 'PhanDA' ? massesPression(E, c.ppm * 1e-6, x2, mO2) : masses(E, c.ppm * 1e-6, x2, mO2);
            const derniere = k === ds.length - 1;
            const e = { '🕰': derniere && '🎇' in W && '⏩' in W['🎇'] ? '🎇' : cle, '🔺⏳': Number(((depart - a) / 1e6).toFixed(6)),
                '🔺⚖️🏭': Number((mm.co2 - prec.co2).toPrecision(5)), '🔺⚖️🐄': Number((mm.ch4 - prec.ch4).toPrecision(5)),
                note: { age: a, co2: c.ppm, src: c.src, ch4: ppm(E, mm, mO2).ch4, air: air(E, mm, mO2), o2: mO2 } };
            if (dO2 !== 0) { e['🔺⚖️🫁'] = Number(dO2.toPrecision(5)); precO2 += e['🔺⚖️🫁']; }
            const xN = n2o(id, a);
            if (xN !== null && xN * 1e-9 !== precN2O) { e['🔺🍰🧪🍳'] = Number((xN * 1e-9 - precN2O).toPrecision(5)); precN2O += e['🔺🍰🧪🍳']; }
            e.note.n2o = precN2O * 1e9;
            if (id in SULFATE_AN && SULFATE_AN[id].includes(AN - a)) {
                e['🔺⚖️✈'] = Number((sulfate(AN - a) - precSO4).toPrecision(5)); precSO4 += e['🔺⚖️✈'];
                e.note.so4 = { kg: precSO4, so2: so2(AN - a) };
            }
            prec = { co2: prec.co2 + e['🔺⚖️🏭'], ch4: prec.ch4 + e['🔺⚖️🐄'] };
            depart = a;
            return e;
        });
        const somme = out.reduce((s, e) => s + e['🔺⏳'], 0), duree = Math.abs(E['▶'] - E['◀']) / 1e6;
        if (Math.abs(somme - duree) > 1e-9) throw new Error('[clics_cyan] ' + id + ' ' + cle + ' : Σ🔺⏳ = ' + somme + ' Ma ≠ durée ' + duree);
        return { racine: { co2: r0.co2, ch4: r0.ch4, regle: c0.ppm, src: c0.src, kg: racine.co2, kgCH4: x2r === null ? null : racine.ch4, air: air(E, racine, 0),
            n2o: mesuree ? n2oRacine : null }, clics: out };
    };
    const res = {};
    for (const id of EPOQUES) {
        const E = epoque(id), debut = age(E, E['▶']), fin = age(E, E['◀']);
        const arrivees = id in ARRIVEES_FIXES ? ARRIVEES_FIXES[id]
            : datesRegle(E).filter((a) => a < debut - tol(debut) && a > fin + tol(fin)).sort((p, q) => q - p)
                .filter((a, k, v) => k === 0 || v[k - 1] - a > tol(a));
        if (id === '🦣') res[id] = { '🐾': sequence(id, '🐾', arrivees), '🦘': sequence(id, '🦘', [DMG_AN]) };
        else res[id] = sequence(id, '💫', arrivees);
    }
    // Racines à CO₂ PhanDA sans clics : 💀 (CO₂ de la règle à ▶).
    for (const id of ['💀']) {
        const E = epoque(id), a = age(E, E['▶']), r = massesPression(E, co2(a).ppm * 1e-6, null, 0);
        res[id] = { racine: { co2: ppm(E, r, 0).co2, ch4: ppm(E, r, 0).ch4, regle: co2(a).ppm, src: 'PhanDA', kg: r.co2, kgCH4: null, air: air(E, r, 0), n2o: null } };
    }
    res.P_1ATM = P_1ATM;
    res.REGLE = { seuil: SEUIL_K, nMin: N_MIN_K, lissage: LISSAGE_AN, co2Vieille: plusVieille(DON.co2), ch4Vieille: plusVieille(DON.ch4), n2oVieille: plusVieille(DON.n2o) };
    window.__R6__ = res; window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e.stack); window.__PROG__ = 'error'; } })();
