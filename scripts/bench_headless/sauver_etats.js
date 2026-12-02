// File: CO2/scripts/bench_headless/sauver_etats.js
// Desc: Sonde : frise de l'époque window.__CFG__.ep puis __CFG__.n clics ; garde l'état COMPLET (DATA + réservoirs des puits,
//       tableaux typés et ±Infinity encodés) après la frise et après chaque clic, dans window.__R6__ — pour reprendre un clic
//       sans rejouer la chaîne (reprendre.py). Préfixe écrit par sauver_etats.py.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async () => { try {
  const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, K=window.CONST.T0_WATER, G=window.__CFG__;
  const enc=(v)=>JSON.stringify(v,(k,x)=>ArrayBuffer.isView(x)?{__ta:x.constructor.name,v:Array.from(x)}:(typeof x==='number'&&!Number.isFinite(x)?{__n:String(x)}:x));
  const garder=(lab)=>window.__R6__.push({lab, T:+(D['🧮']['🧮🌡️']-K).toFixed(3), epoque:D['📜']['🗿'], age:+D['📜']['⏳'].toFixed(4),
    etat:enc({DATA:D, puits:{ocean:window.OCEAN_SINK.boxesKg(), terre:window.LAND_SINK.etat()}})});
  window.CLICS.frise(G.ep); window.__PROG__='frise '+G.ep;
  await api.run({ epochId:G.ep, animEnabled:false, precisionK:0 }); garder('0 frise '+G.ep);
  for (let n=1; n<=G.n; n++) {
    const dep=D['📜']['🗿'], key=window.CLICS.prochaineAction(), r=window.CLICS.jouer(key);
    if (r.passage!==null) window.CLICS.passer(r.passage);
    window.__PROG__='clic '+n+' '+dep+' '+key;
    await api.run({ epochId:D['📜']['🗿'], animEnabled:true, precisionK:0 });
    garder(n+' '+dep+' '+key+(r.passage!==null?' → '+r.passage:'')+' @'+(+D['📜']['⏳'].toFixed(4)));
  }
  window.__PROG__='done';
} catch(e){ window.__ERR__=String(e&&e.stack||e); window.__PROG__='error'; } })();
'launched'
