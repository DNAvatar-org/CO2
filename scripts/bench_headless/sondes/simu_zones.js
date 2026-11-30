// File: CO2/scripts/bench_headless/sondes/simu_zones.js
// Desc: Sonde (lecture seule) : à 📱 convergé, ce que le simulateur ISCCP du moteur (NUAGES_ISCCP.vusDenHaut) voit de la colonne
//       unique et des colonnes de chaque zone (facteurs window.__CFG__.zones : fractions rB/rM/rH, τ kB/kM/kH) — à comparer à
//       ISCCP-H 2010 par zone (data/isccp_h_2010_zonal.js). Contrôle de la conversion « vu d'en haut → colonne ». Moteur non modifié.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, Z=window.__CFG__.zones;
 window.CLICS.frise('📱'); window.__PROG__='📱'; await api.run({ epochId:'📱', animEnabled:false, precisionK:0 });
 let src=await (await fetch(window.__API__+'radiative/nuages_isccp.js?z='+Date.now())).text();
 const P=[["const tirer = (n, fLiq) =>","const tirer = (n, fLiq, k) =>"],["tauSW * fLiq, w:","tauSW * fLiq * k, w:"],["tirer(10, 1)","tirer(10, 1, colonne.__kB || 1)"],["tirer(N_MOYENS, colonne.fLiqMoyen)","tirer(N_MOYENS, colonne.fLiqMoyen, colonne.__kM || 1)"],["({ tau: h.tau, w: h.poids })","({ tau: h.tau * (colonne.__kH || 1), w: h.poids })"]];
 for (const [a,b] of P) { if(!src.includes(a)) throw new Error('motif absent : '+a); src=src.replace(a,b); }
 (0,eval)(src); if(!window.ISCCP_H_2010_ZONAL) (0,eval)(await (await fetch(window.__API__+'data/isccp_h_2010_zonal.js?z='+Date.now())).text());
 const c=window.RADIATIVE.colonneNuageuse(), r=(v)=>({L:[+v.niveaux.L.a.toFixed(3),+v.niveaux.L.tau.toFixed(2)],M:[+v.niveaux.M.a.toFixed(3),+v.niveaux.M.tau.toFixed(2)],H:[+v.niveaux.H.a.toFixed(3),+v.niveaux.H.tau.toFixed(2)],tot:[+v.total.a.toFixed(3),+v.total.tau.toFixed(2)]});
 const out={T:+(D['🧮']['🧮🌡️']-273.15).toFixed(2), col:{fBas:c.fBas,fMoyen:c.fMoyen,fHaut:c.fHaut}, base:r(window.NUAGES_ISCCP.vusDenHaut(c)), isccp:window.ISCCP_H_2010_ZONAL.zones_moteur ? Object.fromEntries(Object.entries(window.ISCCP_H_2010_ZONAL.zones_moteur).map(([k,v])=>[k,{L:[v.niveaux.L.a,v.niveaux.L.tau],M:[v.niveaux.M.a,v.niveaux.M.tau],H:[v.niveaux.H.a,v.niveaux.H.tau],tot:[v.total.a,v.total.tau]}])) : null};
 for (const z in Z) { const f=Z[z]; const cz=Object.assign({},c,{fBas:Math.min(1,c.fBas*f.rB),fMoyen:Math.min(1,c.fMoyen*f.rM),fHaut:Math.min(1,c.fHaut*f.rH),__kB:f.kB,__kM:f.kM,__kH:f.kH}); out[z]=r(window.NUAGES_ISCCP.vusDenHaut(cz)); out[z+'_col']={fBas:+cz.fBas.toFixed(3),fMoyen:+cz.fMoyen.toFixed(3),fHaut:+cz.fHaut.toFixed(3)}; }
 window.__R6__.push(out); window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
