// File: CO2/scripts/bench_headless/etats_chaine.js
// Desc: Sonde de etats_chaine.py : joue la chaîne de clics ⚫ → 2025 (chemin 🐾) et relève l'état où elle ARRIVE dans chaque
//       époque (après le calcul du clic de passage, à ▶) : T̄, l'état porté des calottes (parts, socle, sommets, masse, climat de
//       leur date), l'état de l'intérieur (🌡️🌕, 📅🌕, 📅🧊🌕 : ce que la chaîne a intégré depuis 🔥), et l'océan profond quand le clic d'arrivée a duré moins de 10 constantes de temps de l'océan profond (C₀/γ) —
//       au-delà son retard est négligé (0,1 K au plus : le clic frise y reste un équilibre). Écrit window.__ETATS__ = { jauges, arrivees, points, departs } (points : T̄ de chaque clic ; departs : pour chaque époque,
//       l'état ENTIER du point orange d'avant son clic d'arrivée — DATA, puits, son point d'Histoire — et ce clic : le 🎢 de la
//       frise le remet et rejoue ce clic, static/ui/orange_rejouer.js).
// Version 1.2.0 — departs : l'état du point orange d'avant chaque arrivée, et son clic
// Version 1.1.0 — l'intérieur 🌕 relevé
// Date: [December 16, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__ETATS__=null; window.__ERR__=null;
(async () => { try {
  const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, O=window.EARTH.OCEAN_PROFOND;
  const CALOTTES=['🍰🗻🧊','🔺📏🗻🧊','📿🗻🧊','⚖️🗻🧊','🌡️🗻🧊'];
  const arrivees=[], points=[], departs=[];
  const etatEntier = () => JSON.stringify({ DATA: D, puits: { ocean: window.OCEAN_SINK.boxesKg(), terre: window.LAND_SINK.etat() } });
  window.CLICS.frise('⚫'); window.__PROG__='frise ⚫';
  await api.run({ epochId:'⚫', animEnabled:false, precisionK:0 });
  let point = window.HISTOIRE.pointModele('frise ⚫', null, null, 'frise');
  while (!(D['📜']['🗿'] === '📱' && D['📜']['📿💫'] === 1)) {
    const depuis = D['📜']['🗿'], key = window.CLICS.prochaineAction(), avant = etatEntier(), pointAvant = point, r = window.CLICS.jouer(key);
    if (r.passage !== null) window.CLICS.passer(r.passage);
    window.__PROG__ = 'clic '+depuis+' '+key+(r.passage !== null ? ' → '+r.passage : ' '+D['📜']['📿🕰']);
    await api.run({ epochId: D['📜']['🗿'], animEnabled:true, precisionK: 0 });
    points.push({ ep:D['📜']['🗿'], T:D['🧮']['🧮🌡️'] });
    const H = D['📜'];
    point = window.HISTOIRE.pointModele(H['🗿'] + ' ' + H['🔘🕰'], H['🔘🕰'], H['🔺⏳'], 'clic');
    if (r.passage !== null) {
      const A={ ep:r.passage, T:D['🧮']['🧮🌡️'], duree_a:D['📜']['🔺⏳']*1e6, ocean:D['🧮']['🌡️🌊'], calottes:{},
        interieur:{ '🌡️🌕':D['🌕']['🌡️🌕'], '📅🌕':D['🌕']['📅🌕'], '📅🧊🌕':D['🌕']['📅🧊🌕'] } };
      A.oceanPorte = window.H2O.mondeOcean() && A.duree_a < 10 * O.C0_W_AN / O.GAMMA;
      for (const k of CALOTTES) A.calottes[k]=structuredClone(D['🗻'][k]);
      arrivees.push(A);
      departs.push({ ep:r.passage, depuis, key, T:A.T, etat:JSON.parse(avant), point:pointAvant });
    }
  }
  window.__ETATS__ = { jauges: structuredClone(D['🎚️'].baryByGroup), arrivees, points, departs };
  window.__PROG__='done';
} catch(e){ window.__ERR__=String(e&&e.stack||e); window.__PROG__='error'; } })(); 'x'
