// File: CO2/scripts/bench_headless/sondes/palier_banquise.js
// Desc: Sonde (lecture seule) de la ligne D4 : 📱 au clic frise ; à 70/75/80° N et 70° S, par nœud : S, part gelée f, surface de la
//       dalle Tglace, bilan Q(T₀) d'une glace nue ; (a) plafond d'un palier = Σ f S sur les nœuds où Tglace < T₀ et Q(T₀) > 0, rapporté
//       à Σ f S des nœuds où Q(T₀) > 0 ; (b) nœuds « eau libre » (f < 0,5) quand la dalle est sous −0,1 °C ; (c) réflexion / énergie du point.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, T0=window.CONST.T0_WATER, S=window.SAISONS;
 window.CLICS.frise('📱'); await api.run({ epochId:'📱', animEnabled:false, precisionK:0 });
 const md=window._hystDiag.meridien, sa=md.saisons, ab=md.absorbe, c=window.CALOTTES.contexte(sa, ab);
 const p0=D['🫧']['🎈']*window.CONV.STANDARD_ATMOSPHERE_PA, n=window.CALOTTES.K.NOEUDS, o=S.date(window.INTERIEUR.ageCourant());
 for (const [cle, lat] of [['N_pol',70],['N_pol',75],['N_pol',80],['S_pol',70]]) {
   const b=window.CALOTTES.BANDES.find(x=>x.cle===cle), arcs=sa[cle].mer.arcs;
   const j=arcs.reduce((a,q,i)=>Math.abs(q.lat-lat)<Math.abs(arcs[a].lat-lat)?i:a,0), pt=arcs[j];
   const abM=ab.mer[b.zone], seb=c.bilanSous(abM.couverture, window.EARTH.HR_BANQUISE)(p0);
   const Sn=S.noeuds(o, pt.lat, n).map(v=>S.soleil()*v);
   let plafond=0, ete=0, incoh=0, joursZero=0; const noeuds=[];
   for (let k=0;k<n;k++){ const Q=abM.glace*Sn[k]+seb.c0, Tg=pt.Tglace[k]-T0;
     if (Q>0) { ete+=pt.f[k]*Sn[k]; if (Tg<0) plafond+=pt.f[k]*Sn[k]; }
     if (pt.f[k]<0.5 && Tg<-0.1) incoh++;
     if (Tg>=-0.1) joursZero+=window.CONST.AN_TROPIQUE_JOURS/n;
     noeuds.push([k, +Sn[k].toFixed(0), +pt.f[k].toFixed(2), +Tg.toFixed(1), +(pt.T[k]-T0).toFixed(1), +Q.toFixed(0)]); }
   const eP=D['🪩']['🍰☀️🧊〰️'][cle].mer[j], rP=D['🪩']['🍰☀️🪩🧊〰️'][cle].mer[j];
   window.__R6__.push({cle, lat:+pt.lat.toFixed(1), c0:+seb.c0.toFixed(1), c1:+seb.c1.toFixed(2), h:+pt.h.toFixed(2), t:+pt.t.toFixed(3),
     a_plafond:+(plafond/ete).toFixed(3), b_incoherents:incoh, joursDalleA0:+joursZero.toFixed(0), c_reflet:+(rP/eP).toFixed(3), noeuds_k_S_f_Tglace_Tarc_Q:noeuds});
 }
 window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
