// File: CO2/scripts/bench_headless/etats_chaine.js
// Desc: Sonde de etats_chaine.py : joue la chaîne de clics ⚫ → 2025 (chemin 🐾) et relève l'état où elle ARRIVE dans chaque
//       époque (après le calcul du clic de passage, à ▶) : T̄, l'état porté des calottes (parts, socle, sommets, masse, climat de
//       leur date), l'état de l'intérieur (🌡️🌕, 📅🌕, 📅🧊🌕 : ce que la chaîne a intégré depuis 🔥), et l'océan profond quand le clic d'arrivée a duré moins de 10 constantes de temps de l'océan profond (C₀/γ) —
//       au-delà son retard est négligé (0,1 K au plus : le clic frise y reste un équilibre). Écrit window.__ETATS__ = { jauges, arrivees, points } (points : T̄ de chaque clic).
// Version 1.1.0 — l'intérieur 🌕 relevé
// Date: [December 16, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__ETATS__=null; window.__ERR__=null;
(async () => { try {
  const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, O=window.EARTH.OCEAN_PROFOND;
  const CALOTTES=['🍰🗻🧊','🔺📏🗻🧊','📿🗻🧊','⚖️🗻🧊','🌡️🗻🧊'];
  const arrivees=[], points=[];
  window.CLICS.frise('⚫'); window.__PROG__='frise ⚫';
  await api.run({ epochId:'⚫', animEnabled:false, precisionK:0 });
  while (!(D['📜']['🗿'] === '📱' && D['📜']['📿💫'] === 1)) {
    const depuis = D['📜']['🗿'], key = window.CLICS.prochaineAction(), r = window.CLICS.jouer(key);
    if (r.passage !== null) window.CLICS.passer(r.passage);
    window.__PROG__ = 'clic '+depuis+' '+key+(r.passage !== null ? ' → '+r.passage : ' '+D['📜']['📿🕰']);
    await api.run({ epochId: D['📜']['🗿'], animEnabled:true, precisionK: 0 });
    points.push({ ep:D['📜']['🗿'], T:D['🧮']['🧮🌡️'] });
    if (r.passage !== null) {
      const A={ ep:r.passage, T:D['🧮']['🧮🌡️'], duree_a:D['📜']['🔺⏳']*1e6, ocean:D['🧮']['🌡️🌊'], calottes:{},
        interieur:{ '🌡️🌕':D['🌕']['🌡️🌕'], '📅🌕':D['🌕']['📅🌕'], '📅🧊🌕':D['🌕']['📅🧊🌕'] } };
      A.oceanPorte = window.H2O.mondeOcean() && A.duree_a < 10 * O.C0_W_AN / O.GAMMA;
      for (const k of CALOTTES) A.calottes[k]=structuredClone(D['🗻'][k]);
      arrivees.push(A);
    }
  }
  window.__ETATS__ = { jauges: structuredClone(D['🎚️'].baryByGroup), arrivees, points };
  window.__PROG__='done';
} catch(e){ window.__ERR__=String(e&&e.stack||e); window.__PROG__='error'; } })(); 'x'
