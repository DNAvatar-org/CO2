// File: CO2/scripts/bench_headless/sondes/albedo_glace.js
// Desc: Sonde (lecture seule) : 📱 au clic frise ; albédo EFFECTIF de la glace saisonnière (lumière réfléchie / énergie reçue) par
//       bande, sur la mer et sur la terre (🪩.🍰☀️🪩🧊 / 🍰☀️🧊), et l'albédo global 🧮🪩🍰🧊 — à comparer à SHEBA / satellites.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, K=window.CONST.T0_WATER;
 window.CLICS.frise('📱'); await api.run({ epochId:'📱', animEnabled:false, precisionK:0 });
 const e=D['🪩']['🍰☀️🧊'], r=D['🪩']['🍰☀️🪩🧊'], o={T:+(D['🧮']['🧮🌡️']-K).toFixed(2), global:D['🪩']['🧮🪩🍰🧊']};
 for (const b in e) o[b]={mer: e[b].mer>0 ? +(r[b].mer/e[b].mer).toFixed(3) : null, terre: e[b].terre>0 ? +(r[b].terre/e[b].terre).toFixed(3) : null, eMer:+e[b].mer.toFixed(3)};
 o.M={sec:D['🪩🍰']['🪩🍰❄️'], neigeMouillee:D['🪩🍰']['🪩🍰🧊'], glaceNue:D['🪩🍰']['🪩🍰🏊']};
 window.__R6__.push(o); window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
