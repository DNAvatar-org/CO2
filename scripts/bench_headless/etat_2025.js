// File: CO2/scripts/bench_headless/etat_2025.js
// Desc: Sonde de etat_2025.py : l'état où la chaîne arrive en 2025 — clic frise de 📱 (l'état d'arrivée de la chaîne en 2000,
//       API_BILAN/config/etats_chaine.js), puis ⛽, les émissions mesurées de 2000 à 2025. Rend, comme la progression de
//       l'interface (static/ui/progression.js) : DATA et les puits à l'arrivée, et les deux messages histoire:calcul.
// Version 1.0.0
// Date: [December 17, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__ETAT__=null; window.__ERR__=null;
(async () => { try {
  const api = window.getBilanRadiatifAPI(function(){}), D = window.DATA, H = D['📜'];
  window.CLICS.frise('📱');
  window.__PROG__ = 'frise 📱'; await api.run({ epochId: '📱', animEnabled: false, precisionK: 0 });
  const calculs = [{ type: 'histoire:calcul', depart: true, point: window.HISTOIRE.pointModele('frise 📱', null, null, 'frise') }];
  window.CLICS.jouer('⛽');
  window.__PROG__ = '⛽ 2000 → 2025'; await api.run({ epochId: '📱', animEnabled: true, precisionK: 0 });
  calculs.push({ type: 'histoire:calcul', depart: false, point: window.HISTOIRE.pointModele(H['🗿'] + ' ' + H['🔘🕰'], H['🔘🕰'], H['🔺⏳'], 'clic') });
  window.__ETAT__ = { arrivee: { DATA: JSON.parse(JSON.stringify(D)), puits: { ocean: window.OCEAN_SINK.boxesKg(), terre: window.LAND_SINK.etat() } }, calculs: calculs };
  window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e && e.stack || e); window.__PROG__ = 'error'; } })(); 'x'
