// File: CO2/scripts/bench_headless/sondes/a4_mesures.js
// Desc: Préfixe de mesure de la ligne A4 (lecture seule), à placer avant fragilite.js : temps de chaque api.run, itérations et dr du
//       point fixe, temps et nombre des lectures du profil, T₁ h x_m par bande (le mode P₁ des boîtes, recalculé hors moteur) et
//       température moyenne de chaque bande. Une ligne « a4 » est poussée dans window.__R6__ après chaque api.run.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(() => {
  const M = window.MERIDIEN, S = window.SAISONS, lect = {};
  for (const n of ['ecart', 'ecarts', 'ecartsBandes'].filter((n) => n in M)) {
    const f0 = M[n]; lect[n] = { n: 0, ms: 0 };
    M[n] = function () { const t = performance.now(), r = f0.apply(this, arguments); lect[n].ms += performance.now() - t; lect[n].n++; return r; };
  }
  let dern = null, nRes = 0, msRes = 0;
  const c0 = S.cycles;
  S.cycles = function (coA) {
    const D = window.DATA, F = S.forcage(S.date(window.INTERIEUR.ageCourant())), sol = S.soleil(), SB = M.surfacesBandes(), Dt = M.diffusiviteT();
    const aB = {}, aZ = { pol: 0, mid: 0, trop: 0 };
    for (const b of window.CALOTTES.BANDES) { const s = SB[b.cle], c = coA[b.cle]; aB[b.cle] = s.calotte * c.calotte + s.terre * c.terre + s.mer * c.mer; aZ[b.zone] += aB[b.cle] / 2; }
    let f1 = 0;
    for (const b of window.CALOTTES.BANDES) f1 += 1.5 * b.h * (aB[b.cle] - aZ[b.zone]) * sol * F[b.cle].S0 * (b.x1 * b.x1 - b.x0 * b.x0) / 2;
    const T1 = f1 / (M.NORTH1981.B + 2 * Dt), t1 = {};
    for (const b of window.CALOTTES.BANDES) t1[b.cle] = +(T1 * b.h * (b.x0 + b.x1) / 2).toFixed(3);
    dern = t1;
    return c0.apply(this, arguments);
  };
  const r0 = M.resoudre;
  M.resoudre = function () { const t = performance.now(), r = r0.apply(this, arguments); msRes += performance.now() - t; nRes++; return r; };
  const g0 = window.getBilanRadiatifAPI;
  window.getBilanRadiatifAPI = function () {
    const api = g0.apply(this, arguments), run0 = api.run;
    api.run = async function () {
      for (const k in lect) { lect[k].n = 0; lect[k].ms = 0; }
      nRes = 0; msRes = 0;
      const t = performance.now(), r = await run0.apply(this, arguments), D = window.DATA, md = window._hystDiag.meridien;
      const Tb = {};
      for (const b of window.CALOTTES.BANDES) Tb[b.cle] = +(D['🧮']['🧮🌡️'] - window.CONST.T0_WATER - ('ecartsBandes' in M ? M.ecartsBandes()[b.cle] : M.ecarts()[b.zone] - dern[b.cle])).toFixed(2);
      window.__R6__.push({ lab: 'a4', ms: Math.round(performance.now() - t), resoudre: { n: nRes, ms: Math.round(msRes) }, iterations: md.iterations, dr: md.dr,
        lectures: Object.fromEntries(Object.entries(lect).map(([k, v]) => [k, { n: v.n, ms: Math.round(v.ms) }])), T1hxm: dern, Tbande: Tb });
      return r;
    };
    return api;
  };
})();
