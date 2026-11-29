// File: CO2/scripts/bench_headless/sondes/mer_latitudes.js
// Desc: Sonde (lecture seule) : 📱 au clic frise, puis la mer de CHAQUE latitude des boîtes saisonnières — température annuelle,
//       amplitude, part gelée de l'année, épaisseur de Stefan, poids de mer — et la terre (part sous la neige) ; à comparer à la SST
//       zonale et à la banquise observées.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, K=window.CONST.T0_WATER;
 window.CLICS.frise('📱'); await api.run({ epochId:'📱', animEnabled:false, precisionK:0 });
 const S=window._hystDiag.meridien.saisons;
 for (const b of window.CALOTTES.BANDES) {
   const m=S[b.cle].mer.arcs, t=S[b.cle].terre.arcs;
   m.forEach((a,i)=>{ const T=Array.from(a.T), moy=T.reduce((x,v)=>x+v,0)/T.length;
     window.__R6__.push({b:b.cle, lat:a.lat, Tmer:+(moy-K).toFixed(2), ampl:+((Math.max(...T)-Math.min(...T))/2).toFixed(2), t:+a.t.toFixed(3), h:+a.h.toFixed(2), wM:+a.poids.toFixed(2), tTerre:+t[i].t.toFixed(3), fL:+t[i].poids.toFixed(2)}); });
 }
 window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
