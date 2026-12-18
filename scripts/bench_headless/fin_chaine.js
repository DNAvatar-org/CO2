// File: CO2/scripts/bench_headless/fin_chaine.js
// Desc: Fin de la chaîne de l'orange sous d'autres jauges, sans rejouer son début : l'état 🎢 d'avant l'arrivée dans une
//       époque (static/etats_orange/NN.js, préfixé par fin_chaine.py) est remis, les jauges posées (window.__JAUGES__, null =
//       le défaut de initDATA.js), puis le clic d'arrivée et tous les clics suivants jusqu'au ⛽ 2000 → 2025 de 📱.
//       Écrit window.__FIN__ : un point par clic (époque, années avant 2025, T °C).
// Version 1.0.0
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__FIN__=null; window.__ERR__=null;
(async () => { try {
  const api = window.getBilanRadiatifAPI(function(){}), D = window.DATA, K = window.CONST.T0_WATER;
  const G = window.ETATS_ORANGE.etats[window.__EP__], E = G.arrivee;
  window.CLICS.frise(E.DATA['📜']['🗿']);
  for (const k of Object.keys(E.DATA)) D[k] = E.DATA[k];
  window.OCEAN_SINK.poserBoxesKg(E.puits.ocean); window.LAND_SINK.poser(E.puits.terre);
  window.TUNING.applyTuningPayload({ baryByGroup: window.__JAUGES__ === null ? window.DEFAULT.TUNING.baryByGroup : window.__JAUGES__ });
  const pts = [];
  let key = G.cle;
  while (true) {
    const depuis = D['📜']['🗿'], r = window.CLICS.jouer(key);
    if (r.passage !== null) window.CLICS.passer(r.passage);
    window.__PROG__ = 'clic ' + depuis + ' ' + key + (r.passage !== null ? ' → ' + r.passage : ' ' + D['📜']['📿🕰']);
    await api.run({ epochId: D['📜']['🗿'], animEnabled: true, precisionK: 0 });
    pts.push({ ep: D['📜']['🗿'], t: window.HISTOIRE.pointModele('', key, 0, 'clic').t, T: +(D['🧮']['🧮🌡️'] - K).toFixed(3) });
    if (D['📜']['🗿'] === '📱' && D['📜']['📿💫'] === 1) break;
    key = window.CLICS.prochaineAction();
  }
  window.__FIN__ = { depuis: window.__EP__, bary: JSON.parse(JSON.stringify(D['🎚️'].baryByGroup)), points: pts };
  window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e && e.stack || e); window.__PROG__ = 'error'; } })(); 'x'
