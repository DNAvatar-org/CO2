// File: CO2/scripts/bench_headless/sondes/lebedev.js
// Desc: Sonde (lecture seule) de la ligne D : 📱 au clic frise ; épaisseur de fin d'hiver de la glace de mer de chaque latitude gelée
//       contre la loi empirique de Lebedev 1938, h [cm] = 1,33 FDD^0,58 (degrés-jours de gel de l'arc, °C·j).
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { const api=window.getBilanRadiatifAPI(function(){}), S=window.SAISONS;
 window.CLICS.frise('📱'); await api.run({ epochId:'📱', animEnabled:false, precisionK:0 });
 const sa=window._hystDiag.meridien.saisons, out=[];
 for (const cle of ['N_pol','S_pol','N_mid','S_mid']) for (const pt of sa[cle].mer.arcs) {
   if (pt.fdd <= 0) continue;
   const b=window.CALOTTES.BANDES.find(x=>x.cle===cle), h=S.epaisseurGlaceMer(b, pt.x, pt.t, pt.fdd), hL=0.0133*Math.pow(pt.fdd,0.58);
   out.push([cle, +pt.lat.toFixed(1), +pt.fdd.toFixed(0), +h.toFixed(2), +hL.toFixed(2), +(h/hL).toFixed(2)]); }
 window.__R6__.push({cle_lat_fdd_h_hLebedev_rapport: out});
 window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
