// File: CO2/scripts/bench_headless/frise_reglage.js
// Desc: Sonde de frise_reglage.py : le clic frise (point magenta) de quelques époques sous les jauges d'un réglage
//       (window.__JAUGES__), comme courbe_modele.js en mode frise. window.__GRAINES__ : { époque: entrée d'ETATS_CHAINE } remplace l'état
//       initial de l'époque (graine 🌡️🧮 et 🚩) par l'arrivée de la chaîne de ce réglage ; {} : ceux du fichier.
//       Écrit window.__FRISE__ : un point d'Histoire par époque.
// Version 1.1.0 — l'arrivée entière (graine et 🚩), plus seulement la graine
// Version 1.0.0
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__FRISE__=null; window.__ERR__=null;
(async () => { try {
  const api = window.getBilanRadiatifAPI(function(){}), G = window.__GRAINES__, pts = [];
  for (const ep of window.__EPOQUES__) {
    if (ep in G) window.ETATS_CHAINE[ep] = G[ep];
    window.CLICS.frise(ep);
    window.TUNING.applyTuningPayload({ baryByGroup: window.__JAUGES__ });
    window.__PROG__ = 'frise ' + ep;
    await api.run({ epochId: ep, animEnabled: false, precisionK: 0 });
    pts.push(window.HISTOIRE.pointModele('frise ' + ep, null, null, 'frise'));
  }
  window.__FRISE__ = { bary: JSON.parse(JSON.stringify(window.DATA['🎚️'].baryByGroup)), points: pts };
  window.__PROG__ = 'done';
} catch (e) { window.__ERR__ = String(e && e.stack || e); window.__PROG__ = 'error'; } })(); 'x'
