// File: CO2/scripts/bench_headless/sondes/fragilite.js
// Desc: Sonde de fragilité de la branche chaude (lecture seule) : seuil de bascule au Soleil ou au CO₂ depuis une frise, ou le clic
//       de 440,83 Ma ; rétroactions figées (frz : mer, terre, nu, vap, cal, oht). Préfixer par window.__CFG__ = {…} (voir fragilite_lancer.sh).
//       Le mode 🪼 s'arrête si le 3ᵉ clic de 🪼 (order[2]) n'arrive pas à 440,83 Ma : il est écrit pour cette séquence.
//       Transports en x = sin φ signé (positif vers le nord) : vers le pôle, N = f(x), S = −f(−x).
//       Gels (PRP, Soden et al. 2008, J. Climate 21:3504, doi 10.1175/2007JCLI2110.1) : frz.mer/terre figent aussi la glace par latitude
//       (〰️, lue par le co-albédo de MERIDIEN.resoudre) ; frz.oht ré-évalue physics/meridien.js (D_o et C de Held sont mis en cache au 1er appel).
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { if (window.__CFG__.bary) window.TUNING.applyTuningPayload({ baryByGroup: window.__CFG__.bary });
 if (window.__CFG__.zones) {   // DIAGNOSTIC (sonde seule) : nuages de chaque zone tirés d'ISCCP-H 2010 (quantité, τ) ; moteur non modifié
   const Z=window.__CFG__.zones, colz=new WeakMap();
   window.__COLZ__=(c,z)=>{ if(!Z[z]) return c; let m=colz.get(c); if(!m){ m={}; colz.set(c,m); } if(!m[z]){ const f=Z[z]; m[z]=Object.assign({},c,{fBas:Math.min(1,c.fBas*f.rB),fMoyen:Math.min(1,c.fMoyen*f.rM),fHaut:Math.min(1,c.fHaut*f.rH),__kB:f.kB,__kM:f.kM,__kH:f.kH}); } return m[z]; };
   const src=async(f)=>(await (await fetch(window.__API__+f+'?z='+Date.now())).text());
   let so=await src('radiative/solaire.js'), me=await src('physics/meridien.js');
   const r1="const e = etatNuage(pop.tranches, u);", r2="const o = optiqueNuage(h.tau, 0, 0);\n            return nuageDeColonne(h.poids, null, (q) => [h.tau,", r3="window.SOLAIRE.albedoMu(q.mu, r, colonne, s, u)";
   if(!so.includes(r1)||!so.includes(r2)||!me.includes(r3)) throw new Error('patch zones : motif absent');
   so=so.replace(r1,"const e0 = etatNuage(pop.tranches, u), kk = fLiq === null ? (colonne.__kB || 1) : (colonne.__kM || 1), e = Object.assign({}, e0, { tauSW: e0.tauSW * kk, tauIR: e0.tauIR * kk, tauLiq: e0.tauLiq * kk, tauRLiq: e0.tauRLiq * kk });")
     .replace(r2,"const ht = h.tau * (colonne.__kH || 1), o = optiqueNuage(ht, 0, 0);\n            return nuageDeColonne(h.poids, null, (q) => [ht,");
   me=me.replace(r3,"window.SOLAIRE.albedoMu(q.mu, r, window.__COLZ__(colonne, z.cle), s, u)");
   (0,eval)(so); (0,eval)(me); window.__MERI_SRC__=me;
 }
 const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, C=window.CONST, K=C.T0_WATER, H=D['📜'];
 const G=window.__CFG__, KEYS=['🍰📅🧊','🍰☀️🧊','🍰☀️🪩🧊'], KP=['🍰☀️🧊〰️','🍰☀️🪩🧊〰️'], cl=(o)=>JSON.parse(JSON.stringify(o));
 const fs0=window.ORBITE.facteurSoleil; let sF=1; window.ORBITE.facteurSoleil=(a)=>fs0(a)*sF;
 const L0=cl(window.TRENBERTH_CARON_OHT.lignes);
 const rec=(lab)=>{ const m=D['⚖️'], nn=m['⚖️💨']/C.M_N2+m['⚖️🫁']/C.M_O2+m['⚖️🏭']/C.M_CO2+m['⚖️🐄']/C.M_CH4, md=window._hystDiag.meridien, g=D['🪩']['🍰📅🧊'];
   const r={lab, stop:D['🧮']['🧮🛑'], arret:md.arret, saut:+md.saut.toFixed(3), iter:md.iterations, ppm:+(m['⚖️🏭']/C.M_CO2/nn*1e6).toFixed(0), S:+D['☀️']['🧲☀️🎱'].toFixed(2), T:+(D['🧮']['🧮🌡️']-K).toFixed(2), A:+D['🪩']['🍰🪩📿'].toFixed(4), T2:+D['🧮']['🌡️🎱'].toFixed(2),
    OLR:+D['📊'].total_flux.toFixed(2), coA:Object.fromEntries(Object.entries(md.coAlbedo).map(([k,v])=>[k,+v.toFixed(3)])),
    mer:Object.fromEntries(Object.entries(g).map(([k,v])=>[k,+v.mer.toFixed(2)])), terre:Object.fromEntries(Object.entries(g).map(([k,v])=>[k,+v.terre.toFixed(2)])),
    cal:Object.fromEntries(Object.entries(D['🗻']['🧮🍰🗻🧊']).filter(([k,v])=>v>0).map(([k,v])=>[k,+v.toFixed(3)])), etendue:+window.MERIDIEN.etendueGlace().toFixed(3), oht:(()=>{ const k=2*Math.PI*(D['📜']['📐']*1000)**2/1e15, f=(x)=>window.MERIDIEN.oceanique(x)*k; return {N:[0,15,30,45,60].map(l=>+f(Math.sin(l*Math.PI/180)).toFixed(3)), S:[0,15,30,45,60].map(l=>+(-f(-Math.sin(l*Math.PI/180))).toFixed(3))}; })(), Rg:Object.fromEntries(Object.entries(md.Rg).map(([k,v])=>[k,+v.toFixed(3)])), fBas:+window.RADIATIVE.colonneNuageuse().fBas.toFixed(3), nu:(()=>{ const n=window.RADIATIVE.colonneNuageuse(); return {W:+n.W.toFixed(4), tauSW:+n.tauSW.toFixed(2), tauIR:+n.tauIR.toFixed(2), sommet:+n.sommet.toFixed(0), base:+n.base.toFixed(0), fMoyen:+n.fMoyen.toFixed(3), fLiqMoyen:+n.fLiqMoyen.toFixed(3), fHaut:+n.fHaut.toFixed(3), tHaut:+(+n.tHaut).toFixed(2), pops:(n.populations||[]).map(p=>Object.fromEntries(Object.entries(p).filter(([k,v])=>typeof v==='number').map(([k,v])=>[k,+v.toPrecision(4)])))}; })(), oc:+window.ALBEDO.fractionMaritime().toFixed(3), aht:(()=>{ const M=window.MERIDIEN, R=D['📜']['📐']*1000, k=2*Math.PI*R*R/1e15, o={N:{},S:{}};
     for (const l of [0,15,30,45,60]) { const x=Math.sin(l*Math.PI/180); o.N[l]=+(M.transport(x)*k).toFixed(3); o.S[l]=+(-M.transport(-x)*k).toFixed(3); } return o; })(),
   ahtSec:(()=>{ const M=window.MERIDIEN, R=D['📜']['📐']*1000, k=2*Math.PI*R*R/1e15, ps=D['🫧']['🎈']*window.CONV.STANDARD_ATMOSPHERE_PA, g=D['📅']['🍎'];
     const Dd=ps/g*window.CONST.CP_AIR*0.96e6/(R*R), o={N:{},S:{}}; for (const l of [30,45,60]) { const x=Math.sin(l*Math.PI/180); o.N[l]=+(-Dd*(1-x*x)*M.pente(x)*k).toFixed(3); o.S[l]=+(Dd*(1-x*x)*M.pente(-x)*k).toFixed(3); } return o; })(),
   gradient45:{N:+(window.MERIDIEN.pente(Math.sin(Math.PI/4))).toFixed(2), S:+(-window.MERIDIEN.pente(-Math.sin(Math.PI/4))).toFixed(2)}, banquise:(()=>{ const SB=window.MERIDIEN.surfacesBandes(), R=D['📜']['📐']*1000, o={N:0,S:0}; for (const b of window.CALOTTES.BANDES) o[b.h>0?'N':'S']+=SB[b.cle].mer*g[b.cle].mer*2*Math.PI*R*R*(b.x1-b.x0)/1e12; return {N:+o.N.toFixed(2),S:+o.S.toFixed(2)}; })(), neigeN:(()=>{ const SB=window.MERIDIEN.surfacesBandes(), R=D['📜']['📐']*1000; let o=0; for (const b of window.CALOTTES.BANDES) if (b.h>0) o+=SB[b.cle].terre*g[b.cle].terre*2*Math.PI*R*R*(b.x1-b.x0)/1e12; return +o.toFixed(2); })(), q:+D['💧']['🍰🫧💧'].toExponential(3)};
   window.__R6__.push(r); return r; };
 // captures
 let cap=null, lastCal=null; const calc0=window.CALOTTES.calculer; window.CALOTTES.calculer=function(){ const r=calc0.apply(this,arguments); lastCal=r; return r; };
 const capture=()=>{ cap={ice:KEYS.map(k=>cl(D['🪩'][k])), iceP:KP.map(k=>cl(D['🪩'][k])), iceY:cl(D['🪩']['🍰📅🧊〰️']), nu:window.RADIATIVE.colonneNuageuse(), q:D['💧']['🍰🫧💧'], cal:lastCal}; };
 const gs0=window.EARTH.glaceSaisonniere, cn0=window.RADIATIVE.colonneNuageuse, h0=window.H2O.calculateH2OParameters;
 const installer=async(fz)=>{
   // bandes ET latitudes (〰️) : le co-albédo du profil méridien lit 〰️ ; 🍰📅🧊〰️ (mer seule) coupe l'OHT sous la banquise
   if (fz.mer||fz.terre) window.EARTH.glaceSaisonniere=function(){ gs0.apply(this,arguments); KEYS.forEach((k,i)=>{ for (const b in D['🪩'][k]) { if(fz.mer) D['🪩'][k][b].mer=cap.ice[i][b].mer; if(fz.terre) D['🪩'][k][b].terre=cap.ice[i][b].terre; } });
     KP.forEach((k,i)=>{ for (const b in D['🪩'][k]) { if(fz.mer) D['🪩'][k][b].mer=cap.iceP[i][b].mer.slice(); if(fz.terre) D['🪩'][k][b].terre=cap.iceP[i][b].terre.slice(); } });
     if (fz.mer) for (const b in D['🪩']['🍰📅🧊〰️']) D['🪩']['🍰📅🧊〰️'][b]=cap.iceY[b].slice(); };
   if (fz.nu) window.RADIATIVE.colonneNuageuse=function(){ return cap.nu; };
   if (fz.nuCles) window.RADIATIVE.colonneNuageuse=function(){ const c=Object.assign({}, cn0.apply(this,arguments)); for (const k of fz.nuCles) {
       if (k==='pop0'||k==='pop1') { c.populations=c.populations.slice(); c.populations[+k[3]]=cap.nu.populations[+k[3]]; } else c[k]=cap.nu[k]; } return c; };
   if (fz.vap) window.H2O.calculateH2OParameters=function(){ const r=h0.apply(this,arguments); D['💧']['🍰🫧💧']=cap.q; return r; };
   if (fz.cal) window.CALOTTES.calculer=function(){ calc0.apply(this,arguments); return cap.cal; };
   if (fz.oht!==undefined) { window.TRENBERTH_CARON_OHT.lignes=L0.map(l=>[l[0], l[1]*fz.oht].concat(l.slice(2)));
     // _Do/_Ch (meridien.js) sont calculés une fois : ré-évaluer le module (le même source que la page, patché 'zones' compris) les remet à null
     (0,eval)(G.zones ? window.__MERI_SRC__ : await (await fetch(window.__API__+'physics/meridien.js?z='+Date.now())).text()); }
 };
 const fz=G.frz||{};
 if (G.mode==='rampe') {   // une frise, puis chaque pas de Soleil repart de l'état précédent (graine et glace portées)
   const ep=G.ep; window.CLICS.frise(ep); window.DATA['🧮']['🌡️🌊']=null; H['🔺⚖️🏭']=0; window.__PROG__='controle'; await api.run({ epochId:ep, animEnabled:false, precisionK:0 }); rec('controle');
   for (const p of G.pert) { sF=p.s; window.__PROG__='s'+p.s; await api.run({ epochId:ep, animEnabled:false, precisionK:0 }); const r=rec('rampe s'+p.s); if (G.stop && r.T<-20) break; }
 } else if (G.mode==='frise') {
   const ep=G.ep;
   window.CLICS.frise(ep); window.DATA['🧮']['🌡️🌊']=null; H['🔺⚖️🏭']=0; window.__PROG__='controle'; await api.run({ epochId:ep, animEnabled:false, precisionK:0 }); capture(); rec('controle');
   await installer(fz);
   for (const p of G.pert) { sF=p.s; window.CLICS.frise(ep); window.DATA['🧮']['🌡️🌊']=null; H['🔺⚖️🏭']=(p.f-1)*D["📅"]['⚖️🏭']; window.__PROG__='f'+p.f+' s'+p.s;
     await api.run({ epochId:ep, animEnabled:false, precisionK:0 }); const r=rec('f'+p.f+' s'+p.s); if (G.stop && r.T<-20) break; }
 } else {   // 🪼 : frise + 2 clics (481,965 Ma, 3261 ppm), puis le clic de 440,83 Ma au CO₂ G.ppm et au Soleil G.s
   const arrivee = 538.8 - window.TIMELINE.find((E) => E['📅'] === '🪼')['🕰'].order.slice(0, 3).reduce((a, c) => a + c['🔺⏳'], 0);
   if (Math.abs(arrivee - 440.83) > 0.01) throw new Error('[fragilite] le 3ᵉ clic de 🪼 arrive à ' + arrivee.toFixed(3) + ' Ma, pas à 440,83 : la séquence a changé, sonde à réécrire');
   window.CLICS.frise('🪼'); await api.run({ epochId:'🪼', animEnabled:false, precisionK:0 });
   for (let k=0;k<2;k++){ window.CLICS.jouer('💫'); window.__PROG__='clic '+k; await api.run({ epochId:'🪼', animEnabled:true, precisionK:0 }); }
   capture(); rec('481,965 Ma');
   await installer(fz);
   const e=D["📅"]['🕰'].order[2], x=G.ppm*1e-6;
   const n=(D["📅"]['⚖️💨']/C.M_N2+D["📅"]['⚖️🫁']/C.M_O2+(D["📅"]['⚖️🐄']+H['🔺⚖️🐄'])/C.M_CH4)/(1-x);
   e['🔺⚖️🏭'] = x*n*C.M_CO2 - (D["📅"]['⚖️🏭']+H['🔺⚖️🏭']); sF=G.s;
   if (G.cap) window.CONFIG_COMPUTE.maxSearchStepK=G.cap;
   if (G.trace) { const r0=window.MERIDIEN.resoudre; let n=0; window.MERIDIEN.resoudre=function(){ const m=r0.apply(this,arguments); n++;
     window.__R6__.push({lab:'tr', n, T0:+(D['🧮']['🧮🌡️']-K).toFixed(2), T2:+D['🧮']['🌡️🎱'].toFixed(2), A:+m.A.toFixed(4), ext:+window.MERIDIEN.etendueGlace().toFixed(3), arret:m.arret, it:m.iterations, t:D['📅']['📅']}); return m; }; }
   window.CLICS.jouer('💫'); window.__PROG__='clic 441'; await api.run({ epochId:'🪼', animEnabled:true, precisionK:0 }); rec('440,83 Ma');
 }
 window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
