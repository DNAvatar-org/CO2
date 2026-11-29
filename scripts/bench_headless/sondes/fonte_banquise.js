// File: CO2/scripts/bench_headless/sondes/fonte_banquise.js
// Desc: Sonde (lecture seule) : 📱 au clic frise ; bilan de fonte de la banquise de la bande N_pol, nœud par nœud de l'année, au point
//       de 75° N : insolation, part absorbée au sol (neige sèche / mouillée / glace nue), c0 et c1 du bilan sous la couverture polaire,
//       surface de la dalle, probabilité de fonte p (CALOTTES.fonteJour) — pour comparer à la fonte observée (SHEBA).
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, T0=window.CONST.T0_WATER, S=window.SAISONS;
 window.CLICS.frise('📱'); await api.run({ epochId:'📱', animEnabled:false, precisionK:0 });
 const md=window._hystDiag.meridien, sa=md.saisons, ab=md.absorbe, c=window.CALOTTES.contexte(sa, ab);
 const b=window.CALOTTES.BANDES.find(x=>x.cle==='N_pol'), arcs=sa[b.cle].mer.arcs, pt=arcs.reduce((a,q)=>Math.abs(q.lat-75)<Math.abs(a.lat-75)?q:a);
 const abM=ab.mer.pol, p0=D['🫧']['🎈']*window.CONV.STANDARD_ATMOSPHERE_PA, seb=c.bilanSous(abM.couverture)(p0);
 const n=window.CALOTTES.K.NOEUDS, o=S.date(window.INTERIEUR.ageCourant()), Sn=S.noeuds(o, pt.lat, n).map(v=>S.soleil()*v);
 const noeuds=[];
 for (let k=0;k<n;k++){ const T=Math.min(pt.Tglace[k]-T0,0), r=window.CALOTTES.fonteJour(T, Sn[k], abM, seb);
   noeuds.push({k, S:+Sn[k].toFixed(0), Tair:+(pt.T[k]-T0).toFixed(1), Tglace:+(pt.Tglace[k]-T0).toFixed(1), f:+pt.f[k].toFixed(2), p:+r.p.toFixed(3), neige:+r.neige.toFixed(2), glace:+r.glace.toFixed(2)}); }
 window.__R6__.push({lat:pt.lat, couverture:abM.couverture, absSec:+abM.sec.toFixed(3), absNeige:+abM.neige.toFixed(3), absGlace:+abM.glace.toFixed(3), c0:+seb.c0.toFixed(1), c1:+seb.c1.toFixed(2), noeuds});
 window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
