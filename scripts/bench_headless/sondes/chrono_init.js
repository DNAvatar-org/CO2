// File: CO2/scripts/bench_headless/sondes/chrono_init.js
// Desc: Chronomètre des respirations du moteur (étape, cycle, bins spectraux) sur deux calculs d'une époque dans la même page :
//       le premier paie les tables à froid, le second montre le coût courant. Préfixer par window.__CFG__ = {ep} (défaut 📱).
// Date: [December 03, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { const D=window.DATA, ep=(window.__CFG__||{}).ep||'📱';
 let t0=0, tPrev=0, run=0;
 const api=window.getBilanRadiatifAPI(function(ev,p){
   if (ev!=='respiration') return;
   const t=performance.now();
   window.__R6__.push({run, ms:Math.round(t-tPrev), t:Math.round(t-t0), phase:p.phase, cycle:p.cycle, etape:p.etape, bins:D['🧮']['🔬🌈']});
   tPrev=t; });
 for (run=1; run<=2; run++) {
   window.CLICS.frise(ep);
   window.__PROG__='run'+run; t0=tPrev=performance.now();
   await api.run({ epochId:ep, animEnabled:false, precisionK:0 });
   window.__R6__.push({run, fin:Math.round(performance.now()-t0), T:+(D['🧮']['🧮🌡️']-window.CONST.T0_WATER).toFixed(2)});
 }
 window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
