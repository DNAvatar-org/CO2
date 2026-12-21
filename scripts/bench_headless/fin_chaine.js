// File: CO2/scripts/bench_headless/fin_chaine.js
// Desc: Fin de la chaîne de l'orange sous d'autres jauges, sans rejouer son début : l'état 🎢 d'avant l'arrivée dans une
//       époque (static/etats_orange/NN.js, préfixé par fin_chaine.py) est remis, les jauges posées (window.__JAUGES__, null =
//       le défaut de initDATA.js), puis le clic d'arrivée et tous les clics suivants jusqu'au ⛽ 2000 → 2025 de 📱.
//       Écrit window.__FIN__ : un point d'Histoire par clic, et pour chaque époque atteinte l'état entier du point d'avant son
//       clic d'arrivée (le 🎢 du réglage) et la température où la chaîne y arrive (graine du clic frise du réglage).
// Version 1.2.0 — arrivées complètes comme etats_chaine.js (océan profond, calottes, intérieur) : graines du clic frise du réglage
// Version 1.1.0 — points d'Histoire complets, départs du 🎢 et arrivées
// Version 1.0.0
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__FIN__=null; window.__ERR__=null;
(async () => { try {
  const api = window.getBilanRadiatifAPI(function(){}), D = window.DATA, K = window.CONST.T0_WATER, O = window.EARTH.OCEAN_PROFOND;
  const CALOTTES = ['🍰🗻🧊','🔺📏🗻🧊','📿🗻🧊','⚖️🗻🧊','🌡️🗻🧊'];
  const G = window.ETATS_ORANGE.etats[window.__EP__], E = G.arrivee;
  window.CLICS.frise(E.DATA['📜']['🗿']);
  for (const k of Object.keys(E.DATA)) D[k] = E.DATA[k];
  window.OCEAN_SINK.poserBoxesKg(E.puits.ocean); window.LAND_SINK.poser(E.puits.terre);
  window.TUNING.applyTuningPayload({ baryByGroup: window.__JAUGES__ === null ? window.DEFAULT.TUNING.baryByGroup : window.__JAUGES__ });
  const pts = [], departs = [], arrivees = [];
  const etatEntier = () => JSON.stringify({ DATA: D, puits: { ocean: window.OCEAN_SINK.boxesKg(), terre: window.LAND_SINK.etat() } });
  let key = G.cle, point = G.calculs[0].point;
  while (true) {
    const depuis = D['📜']['🗿'], avant = etatEntier(), pointAvant = point, r = window.CLICS.jouer(key);
    if (r.passage !== null) window.CLICS.passer(r.passage);
    window.__PROG__ = 'clic ' + depuis + ' ' + key + (r.passage !== null ? ' → ' + r.passage : ' ' + D['📜']['📿🕰']);
    await api.run({ epochId: D['📜']['🗿'], animEnabled: true, precisionK: 0 });
    const H = D['📜'];
    point = window.HISTOIRE.pointModele(H['🗿'] + ' ' + H['🔘🕰'], H['🔘🕰'], H['🔺⏳'], 'clic');
    pts.push(point);
    if (r.passage !== null) {
      const A = { ep: r.passage, T: D['🧮']['🧮🌡️'], duree_a: D['📜']['🔺⏳'] * 1e6, ocean: D['🧮']['🌡️🌊'], calottes: {},
        interieur: { '🌡️🌕': D['🌕']['🌡️🌕'], '📅🌕': D['🌕']['📅🌕'], '📅🧊🌕': D['🌕']['📅🧊🌕'] } };
      A.oceanPorte = window.H2O.mondeOcean() && A.duree_a < 10 * O.C0_W_AN / O.GAMMA;
      for (const k of CALOTTES) A.calottes[k] = structuredClone(D['🗻'][k]);
      arrivees.push(A);
      departs.push({ ep: r.passage, depuis, key, T: D['🧮']['🧮🌡️'], etat: JSON.parse(avant), point: pointAvant });
    }
    if (D['📜']['🗿'] === '📱' && D['📜']['📿💫'] === 1) break;
    key = window.CLICS.prochaineAction();
  }
  window.__FIN__ = { depuis: window.__EP__, bary: JSON.parse(JSON.stringify(D['🎚️'].baryByGroup)), points: pts, arrivees, departs };
  window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e && e.stack || e); window.__PROG__ = 'error'; } })(); 'x'
