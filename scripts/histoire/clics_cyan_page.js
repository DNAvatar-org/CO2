// File: CO2/scripts/histoire/clics_cyan_page.js
// Desc: Partie PAGE de clics_cyan.py (banc headless) : les clics des époques à clics de la courbe cyan, chacun avec ce qui change
//       en lui — sa durée 🔺⏳, et les écarts de CO₂ et de CH₄ (🔺⚖️🏭, 🔺⚖️🐄) entre la date où il part et celle où il arrive.
//       Tout ce qui en est lu vient du moteur chargé (TIMELINE, CONST, HISTOIRE.litterature) ; clics_cyan.py injecte les mesures
//       (window.__DONNEES__ : PhanDA, carottes) et relit window.__R6__.
//       DATES (la règle) : les ▶ de toutes les époques (les points violets), les extrema de la cyan (médiane) dont la courbe s'éloigne
//       ensuite d'au moins SEUIL_K, et, entre deux tels extrema, le milieu en temps de chaque petit contre-mouvement d'au moins
//       N_MIN_K (et de moins de SEUIL_K) — la petite remontée d'une descente, la petite descente d'une montée.
//       MASSES (mesures à la date d'arrivée) : CO₂ des carottes antarctiques (Bereiter et al. 2015, moyenne à ± 1 ka, interpolation
//       linéaire sans mesure) jusqu'à la plus vieille mesure, au-delà CO2_50 de PhanDA (Judd et al. 2024) interpolé en ln entre les
//       âges moyens des étages, comme la courbe cyan, tenu au plus proche hors du domaine ; CH₄ : carottes (Loulergue et al. 2008)
//       sur 🦣, la règle de l'encadré « CH₄ DES ÉPOQUES » (Beerling et al. 2011) de 🍄 à 🏔, la fraction de 🚂 sur 🪼 (racine
//       comprise : une FRACTION de l'air sec, que l'O₂ porté ne dilue pas), sinon celui de la racine (inchangé).
//       Masses = fraction molaire d'air sec × moles d'air sec (N₂ et O₂ de l'époque, plus l'O₂ porté par les clics déjà arrivés
//       — window.__DONNEES__.o2 —, plus le CO₂ et le CH₄) × masse molaire : le ppm mesuré est celui de l'air d'après le clic —
//       sauf le CO₂ de PhanDA, une PRESSION PARTIELLE (pCO₂ en µatm écrite « ppm » à 1 atm : phytane, bore, alcénones par la loi
//       de Henry, réservoir de COPSE en PAL ; Judd et al. 2024, Witkowski et al. 2018, Bergman et al. 2004) : sa masse est celle
//       qui donne p_CO₂ = x_PhanDA × P_1atm à la pression de l'air sec de l'époque, P_1atm étant celle de l'air sec de 📱 (moteur).
//       Aussi la racine de chaque époque à CO₂ PhanDA (window.CLICS_CYAN_RACINES, lue par configTimeline.js), et le CH₄ [kg] des
//       racines à CH₄ de 🚂 (window.CLICS_CYAN_RACINES_CH4).
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__ = 'start'; window.__R6__ = null; window.__ERR__ = null;
(function () { try {
    const DON = window.__DONNEES__, L = window.HISTOIRE.litterature, TL = window.TIMELINE, C = window.CONST, AN = window.AN_PRESENT;
    const SEUIL_K = 2.0;          // [K] extremum : la courbe s'en éloigne ensuite d'au moins ce seuil
    const N_MIN_K = 1.0;          // [K] petit contre-mouvement retenu entre deux extrema
    const FENETRE_AN = 1e3;       // [an] moyenne des carottes à ± FENETRE_AN
    const DMG_AN = 21e3;          // [an] le dernier maximum glaciaire, arrivée du chemin 🦘
    const AN_CAROTTES = 1950;     // [an] « avant 1950 », l'origine des âges des carottes
    const EPOQUES = ['🪼', '🍄', '🦕', '🦤', '🐊', '🏔', '🦣'];
    const CH4_EOCENE = ['🍄', '🦕', '🦤', '🐊', '🏔'];   // la règle de Beerling et al. 2011 (géographie de l'Éocène)
    const BEERLING = [[560, 2580], [1120, 3614]];        // [ppm CO₂, ppb CH₄] Beerling et al. 2011, tableau 1, Éocène 2 × et 4 ×
    const CH4_TRAIN = ['🪼'];                             // CH₄ = la fraction de 🚂 (Law Dome 1750) : époques sans CH₄ mesuré ni simulé

    // ── Dates ────────────────────────────────────────────────────────────────────────────────────────────────────────────
    const S = [];
    for (const r of L.serie) { if (S.length && S[S.length - 1][0] === r[0]) S[S.length - 1] = r; else S.push(r); }
    const t = S.map((r) => r[0]), T = S.map((r) => r[2]);
    const zigzag = (a, b, d) => {
        const ext = [];
        let dir = 0, iE = a;
        for (let i = a + 1; i <= b; i++) {
            if (dir === 0) { if (Math.abs(T[i] - T[a]) >= d) { dir = T[i] > T[a] ? 1 : -1; iE = i; } continue; }
            if (dir === 1) { if (T[i] > T[iE]) iE = i; else if (T[iE] - T[i] >= d) { ext.push(iE); dir = -1; iE = i; } }
            else { if (T[i] < T[iE]) iE = i; else if (T[i] - T[iE] >= d) { ext.push(iE); dir = 1; iE = i; } }
        }
        return ext.filter((i) => i !== a && i !== b);
    };
    const grands = [0].concat(zigzag(0, T.length - 1, SEUIL_K), [T.length - 1]);
    const dates = grands.map((i) => t[i]);
    for (let k = 1; k < grands.length; k++) {
        const a = grands[k - 1], b = grands[k], sens = Math.sign(T[b] - T[a]), pts = [a].concat(zigzag(a, b, N_MIN_K), [b]);
        for (let m = 1; m < pts.length; m++) {
            const i = pts[m - 1], j = pts[m];
            if (Math.sign(T[j] - T[i]) === -sens && Math.abs(T[j] - T[i]) < SEUIL_K) dates.push((t[i] + t[j]) / 2);
        }
    }
    const age = (E, an) => (E['▶'] > E['◀'] ? an : AN - an);
    for (const E of TL) dates.push(age(E, E['▶']));
    const epoque = (id) => TL.find((E) => E['📅'] === id);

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
    const PH = DON.phanda.slice().sort((p, q) => p[0] - q[0]);           // [âge moyen (an, comme la cyan), CO₂ ppm]
    const phanda = (a) => {
        if (a <= PH[0][0]) return PH[0][1];
        if (a >= PH[PH.length - 1][0]) return PH[PH.length - 1][1];
        let i = 0;
        while (PH[i + 1][0] < a) i++;
        const f = (a - PH[i][0]) / (PH[i + 1][0] - PH[i][0]);
        return Math.exp(Math.log(PH[i][1]) + f * Math.log(PH[i + 1][1] / PH[i][1]));
    };
    const co2 = (a) => (a <= plusVieille(DON.co2) ? { ppm: carotte(DON.co2, a).val, src: 'carottes' + (carotte(DON.co2, a).n ? '' : ' (interpolé)') } : { ppm: phanda(a), src: 'PhanDA' });
    const beerling = (ppm) => {
        const [[c0, m0], [c1, m1]] = BEERLING, f = Math.min(1, Math.max(0, Math.log(ppm / c0) / Math.log(c1 / c0)));
        return m0 + f * (m1 - m0);
    };
    /** CH₄ [ppb] à l'âge a pour l'époque id, ou null : celui de la racine, inchangé. */
    const ch4 = (id, a, ppmCO2) => {
        if (id === '🦣') return a <= plusVieille(DON.ch4) ? carotte(DON.ch4, a).val : null;
        if (CH4_TRAIN.includes(id)) return ch4Train;
        return CH4_EOCENE.includes(id) ? beerling(ppmCO2) : null;
    };
    /** O₂ [kg] porté par les clics de l'époque id arrivés à l'âge a ou avant. */
    const o2Porte = (id, a) => DON.o2.filter((d) => d[0] === id && d[1] * 1e6 >= a - tol(a)).reduce((s, d) => s + d[2], 0);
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

    // ── Séquences ────────────────────────────────────────────────────────────────────────────────────────────────────────
    const tol = (x) => Math.max(1, Math.abs(x) * 1e-6);
    const sequence = (id, cle, arrivees) => {
        const E = epoque(id), W = E['🕰'], debut = age(E, E['▶']), fin = age(E, E['◀']);
        const x2r = CH4_TRAIN.includes(id) ? ch4Train * 1e-9 : null;   // CH₄ de la racine : fraction de 🚂, ou sa masse
        const racine = massesPression(E, co2(debut).ppm * 1e-6, x2r, 0), r0 = ppm(E, racine, 0);
        const ds = arrivees.concat([fin]);
        let prec = racine, depart = debut;
        const out = ds.map((a, k) => {
            const mO2 = o2Porte(id, a), c = co2(a), m = ch4(id, a, c.ppm), x2 = m === null ? null : m * 1e-9;
            const mm = c.src === 'PhanDA' ? massesPression(E, c.ppm * 1e-6, x2, mO2) : masses(E, c.ppm * 1e-6, x2, mO2);
            const derniere = k === ds.length - 1;
            const e = { '🕰': derniere && '🎇' in W && '⏩' in W['🎇'] ? '🎇' : cle, '🔺⏳': Number(((depart - a) / 1e6).toFixed(6)),
                '🔺⚖️🏭': Number((mm.co2 - prec.co2).toPrecision(5)), '🔺⚖️🐄': Number((mm.ch4 - prec.ch4).toPrecision(5)),
                note: { age: a, co2: c.ppm, src: c.src, ch4: ppm(E, mm, mO2).ch4, air: air(E, mm, mO2) } };
            prec = { co2: prec.co2 + e['🔺⚖️🏭'], ch4: prec.ch4 + e['🔺⚖️🐄'] };
            depart = a;
            return e;
        });
        const somme = out.reduce((s, e) => s + e['🔺⏳'], 0), duree = Math.abs(E['▶'] - E['◀']) / 1e6;
        if (Math.abs(somme - duree) > 1e-9) throw new Error('[clics_cyan] ' + id + ' ' + cle + ' : Σ🔺⏳ = ' + somme + ' Ma ≠ durée ' + duree);
        return { racine: { co2: r0.co2, ch4: r0.ch4, regle: co2(debut).ppm, kg: racine.co2, kgCH4: x2r === null ? null : racine.ch4, air: air(E, racine, 0) }, clics: out };
    };
    const res = {};
    for (const id of EPOQUES) {
        const E = epoque(id), debut = age(E, E['▶']), fin = age(E, E['◀']);
        const arrivees = dates.filter((a) => a < debut - tol(debut) && a > fin + tol(fin)).sort((p, q) => q - p)
            .filter((a, k, v) => k === 0 || v[k - 1] - a > tol(a));
        if (id === '🦣') res[id] = { '🐾': sequence(id, '🐾', arrivees), '🦘': sequence(id, '🦘', [DMG_AN]) };
        else res[id] = sequence(id, '💫', arrivees);
    }
    // Racines à CO₂ PhanDA sans clics : 💀 (CO₂ de la règle à ▶).
    for (const id of ['💀']) {
        const E = epoque(id), a = age(E, E['▶']), r = massesPression(E, co2(a).ppm * 1e-6, null, 0);
        res[id] = { racine: { co2: ppm(E, r, 0).co2, ch4: ppm(E, r, 0).ch4, regle: co2(a).ppm, kg: r.co2, kgCH4: null, air: air(E, r, 0) } };
    }
    res.P_1ATM = P_1ATM;
    window.__R6__ = res; window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e.stack); window.__PROG__ = 'error'; } })();
