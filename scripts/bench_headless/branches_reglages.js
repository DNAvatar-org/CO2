// File: CO2/scripts/bench_headless/branches_reglages.js
// Desc: Sonde de branches_reglages.py : les cinq branches des scénarios après 2025, à un réglage de jauges donné (📡 CERES ou
//       📐 pente minimale). Jauges posées (__JAUGES__, null = défaut), clic frise 📱, ⛽ (2000 → 2025, mesuré), puis chaque
//       bouton repris de cet état de 2025 jusqu'à la borne de la frise (2300), comme courbe_modele.js (mode clics).
// Version 1.3.0 — __JUSQUA__ : s'arrêter à cette année et rendre l'état ; __REPRISE__ : repartir d'un état ainsi sauvé.
// Version 1.2.0 — __BOUTONS__ (null = tous) ; un bouton s'arrête quand sa tranche n'est plus offerte (⚗ seul jusqu'en 2325).
// Version 1.1.0 — __DEPART__ : partir de la fin de l'orange du réglage (arrivée dans 📱 rejouée depuis son 🎢) au lieu du clic frise.
// Version 1.0.0
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__BRANCHES__=null; window.__ERR__=null;
(async () => { try {
  const api = window.getBilanRadiatifAPI(function(){}), D = window.DATA, J = __JAUGES__, G = __DEPART__;
  if (G === null) {
    if (J !== null) window.TUNING.applyTuningPayload({ baryByGroup: J });
    window.CLICS.frise('📱');
    window.__PROG__ = 'frise 📱'; await api.run({ epochId: '📱', animEnabled: false, precisionK: 0 });
  } else {
    // Fin de l'orange du réglage (fin_chaine.js) : l'état d'avant l'arrivée dans 📱, puis le clic d'arrivée (1975 → 2000).
    window.CLICS.frise(G.etat.DATA['📜']['🗿']);
    for (const k of Object.keys(G.etat.DATA)) D[k] = G.etat.DATA[k];
    window.OCEAN_SINK.poserBoxesKg(G.etat.puits.ocean); window.LAND_SINK.poser(G.etat.puits.terre);
    window.TUNING.applyTuningPayload({ baryByGroup: J });
    const r = window.CLICS.jouer(G.key);
    window.CLICS.passer(r.passage);
    window.__PROG__ = 'arrivée 📱'; await api.run({ epochId: D['📜']['🗿'], animEnabled: true, precisionK: 0 });
  }
  const enc=(v)=>JSON.stringify(v,(k,x)=>ArrayBuffer.isView(x)?{__ta:x.constructor.name,v:Array.from(x)}:(typeof x==='number'&&!Number.isFinite(x)?{__n:String(x)}:x));
  const dec=(s)=>JSON.parse(s,(k,x)=>x&&typeof x==='object'&&x.__ta?new window[x.__ta](x.v):(x&&typeof x==='object'&&'__n' in x?Number(x.__n):x));
  let depart = null, etat;
  if (__REPRISE__ === null) {
    const t0 = D['📜']['⏳'];
    window.CLICS.jouer('⛽');
    window.__PROG__ = '⛽ 2000 → 2025'; await api.run({ epochId: '📱', animEnabled: true, precisionK: 0 });
    depart = window.HISTOIRE.pointModele('📱 ⛽ (' + (+D['📜']['⏳'].toFixed(4)) + ' Ma écoulés)', '⛽', D['📜']['⏳'] - t0, 'clic');
    etat = enc({ DATA: D, puits: { ocean: window.OCEAN_SINK.boxesKg(), terre: window.LAND_SINK.etat() } });
  } else etat = __REPRISE__;   // état sauvé par un run précédent (__JUSQUA__) : on en repart
  const scenarios = {};
  for (const bouton of (__BOUTONS__ === null ? Object.keys(window.SCENARIOS_FUTUR.BOUTONS) : __BOUTONS__)) {
    const E = dec(etat);
    window.CLICS.frise(E.DATA['📜']['🗿']);
    for (const k of Object.keys(E.DATA)) D[k] = E.DATA[k];
    window.OCEAN_SINK.poserBoxesKg(E.puits.ocean); window.LAND_SINK.poser(E.puits.terre);
    const pts = [];
    while (window.CLICS.trancheActive() !== null && bouton in window.CLICS.trancheActive() && (__JUSQUA__ === null || window.CLICS.date() < __JUSQUA__)) {   // ⚗ seul après 2300
      const a = D['📜']['⏳']; window.CLICS.jouer(bouton);
      const dt = D['📜']['⏳'] - a;
      window.__PROG__ = 'scénario ' + bouton + ' ' + Math.round(D['📜']['⏳'] * 1e6 + 2000);
      await api.run({ epochId: D['📜']['🗿'], animEnabled: true, precisionK: 0 });
      const p = window.HISTOIRE.pointModele('📱 ' + bouton + ' (' + (+D['📜']['⏳'].toFixed(4)) + ' Ma écoulés)', bouton, dt, 'clic');
      p.scenario = bouton;
      pts.push(p);
    }
    scenarios[bouton] = pts;
  }
  window.__BRANCHES__ = { bary: JSON.parse(JSON.stringify(D['🎚️'].baryByGroup)), depart: depart, scenarios: scenarios,
    etat: __JUSQUA__ === null ? null : enc({ DATA: D, puits: { ocean: window.OCEAN_SINK.boxesKg(), terre: window.LAND_SINK.etat() } }) };
  window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e && e.stack || e); window.__PROG__ = 'error'; } })(); 'x'
