// File: CO2/scripts/bench_headless/reprendre_tpl.js
// Desc: Gabarit de reprendre.py : remet un état sauvé (DATA + puits), exécute __AVANT__ (sonde éventuelle), joue __N__ clics et
//       relève après chacun T̄, albédo, T₂, glace et aires des calottes par hémisphère (window.__R6__).
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async () => { try {
  const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, K=window.CONST.T0_WATER;
  const dec=(s)=>JSON.parse(s,(k,x)=>x&&typeof x==='object'&&x.__ta?new window[x.__ta](x.v):(x&&typeof x==='object'&&'__n' in x?Number(x.__n):x));
  const E=dec(window.__SNAP__);
  window.CLICS.frise(E.DATA['📜']['🗿']);
  for (const k of Object.keys(E.DATA)) D[k]=E.DATA[k];
  window.OCEAN_SINK.poserBoxesKg(E.puits.ocean); window.LAND_SINK.poser(E.puits.terre);
  __AVANT__;
  const rec=(lab,t0)=>{ let nord=0, sud=0; const m=window._hystDiag.meridien;
    if (m) for (const b of window.CALOTTES.BANDES) { const a=m.calottes[b.cle].a*window.CALOTTES.aireBande(b)/1e12; if (b.h>0) nord+=a; else sud+=a; }
    window.__R6__.push({lab, T:+(D['🧮']['🧮🌡️']-K).toFixed(3), A:+D['🪩']['🍰🪩📿'].toFixed(5), T2:+D['🧮']['🌡️🎱'].toFixed(2),
      glace:+D['💧']['🍰💧🧊'].toFixed(4), nordMkm2:+nord.toFixed(2), sudMkm2:+sud.toFixed(2), stop:D['🧮']['🧮🛑'], s:+((performance.now()-t0)/1000).toFixed(1)}); };
  for (let i=1;i<=__N__;i++) { const t0=performance.now(), dep=D['📜']['🗿'], key=window.CLICS.prochaineAction(), r=window.CLICS.jouer(key);
    if (r.passage!==null) window.CLICS.passer(r.passage);
    window.__PROG__='clic '+i; await api.run({ epochId:D['📜']['🗿'], animEnabled:true, precisionK:0 });
    rec(i+' '+dep+' '+key+(r.passage!==null?' → '+r.passage:'')+' @'+(+D['📜']['⏳'].toFixed(4)), t0); }
  window.__PROG__='done';
} catch(err){ window.__ERR__=String(err&&err.stack||err); window.__PROG__='error'; } })();
'launched'
