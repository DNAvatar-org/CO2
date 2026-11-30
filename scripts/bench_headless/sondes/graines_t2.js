// File: CO2/scripts/bench_headless/sondes/graines_t2.js
// Desc: Sonde de la ligne B2 : pour chaque époque de __CFG__.eps (frise, calcul complet), arrêt du point fixe méridien (convergé ou
//       saut), puis le même albédo résolu depuis deux graines T₂ ± 8 K à T̄ figée : même branche ?
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA;
 for (const ep of window.__CFG__.eps) {
   window.CLICS.frise(ep); await api.run({ epochId:ep, animEnabled:false, precisionK:0 });
   const m0=window._hystDiag.meridien, T2=D['🧮']['🌡️🎱'], out={ep, T:+(D['🧮']['🧮🌡️']-273.15).toFixed(2), T2:+T2.toFixed(3), arret:m0.arret, saut:+m0.saut.toExponential(2), it:m0.iterations, graines:[]};
   for (const dg of [-8, 8]) { D['🧮']['🌡️🎱']=T2+dg; window.ALBEDO.calculateAlbedo(); const m=window._hystDiag.meridien;
     out.graines.push({dg, T2:+D['🧮']['🌡️🎱'].toFixed(3), A:+m.A.toFixed(4), arret:m.arret, saut:+m.saut.toExponential(2), it:m.iterations}); }
   window.__R6__.push(out); }
 window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
