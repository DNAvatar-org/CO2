// File: CO2/scripts/bench_headless/sondes/direct_zones.js
// Desc: Sonde (lecture seule) : test DIRECT des nuages par zone à 📱, à état figé (T̄, T₂, glace, Rg du clic convergé) — albédo au
//       sommet de chaque zone pour la colonne unique, le ciel clair et les nuages de chaque zone tirés d'ISCCP-H 2010 (quantité, τ ;
//       facteurs de window.__CFG__.zones), donc ASR par zone et effet SW des nuages global, sans aucune rétroaction. Moteur non modifié.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, Z=window.__CFG__.zones;
 window.CLICS.frise('📱'); window.__PROG__='📱'; await api.run({ epochId:'📱', animEnabled:false, precisionK:0 });
 const md=window._hystDiag.meridien, eps=D['📜']['⚾'], S=D['☀️']['🧲☀️🎱'], ZONES=window.EARTH.ZONES;
 const colonne=window.RADIATIVE.colonneNuageuse(), s=window.SOLAIRE.facteurRayleigh(), u=window.SOLAIRE.colonneOzone();
 const Rg={}; for (const z of ZONES) Rg[z.cle]= (z.cle in md.Rg) ? md.Rg[z.cle] : (md.Rg['N_'+z.cle]+md.Rg['S_'+z.cle])/2;
 const bilan=(M,col)=>{ const Q=M.quadratureMu(eps), w=M.poidsInsolation(eps), t=M.tableColonne(col,Q,s,u), o={}; let g=0;
   for (const z of ZONES) { const a=t[z.cle].A(Rg[z.cle]); o[z.cle]={A:+a.toFixed(4), ASR:+(S*w[z.cle]*(1-a)/z.f).toFixed(1)}; g+=S*w[z.cle]*(1-a); }
   o.ASRglobal=+g.toFixed(2); return o; };
 const clair=Object.assign({},colonne,{fBas:0,fMoyen:0,fHaut:0});
 const base=bilan(window.MERIDIEN,colonne), clr=bilan(window.MERIDIEN,clair);
 // nuages par zone : copies du transfert solaire et du bilan méridien, modifiées dans la page seulement
 const colz=new WeakMap();
 window.__COLZ__=(c,z)=>{ if(!Z[z]) return c; let m=colz.get(c); if(!m){ m={}; colz.set(c,m); } if(!m[z]){ const f=Z[z]; m[z]=Object.assign({},c,{fBas:Math.min(1,c.fBas*f.rB),fMoyen:Math.min(1,c.fMoyen*f.rM),fHaut:Math.min(1,c.fHaut*f.rH),__kB:f.kB,__kM:f.kM,__kH:f.kH}); } return m[z]; };
 const src=async(f)=>(await (await fetch(window.__API__+f+'?z='+Date.now())).text());
 let so=await src('radiative/solaire.js'), me=await src('physics/meridien.js');
 const r1="const e = etatNuage(pop.tranches, u);", r2="const o = optiqueNuage(h.tau, 0, 0);\n            return nuageDeColonne(h.poids, null, (q) => [h.tau,", r3="window.SOLAIRE.albedoMu(q.mu, r, colonne, s, u)";
 if(!so.includes(r1)||!so.includes(r2)||!me.includes(r3)) throw new Error('patch zones : motif absent');
 so=so.replace(r1,"const e0 = etatNuage(pop.tranches, u), kk = fLiq === null ? (colonne.__kB || 1) : (colonne.__kM || 1), e = Object.assign({}, e0, { tauSW: e0.tauSW * kk, tauIR: e0.tauIR * kk, tauLiq: e0.tauLiq * kk, tauRLiq: e0.tauRLiq * kk });")
   .replace(r2,"const ht = h.tau * (colonne.__kH || 1), o = optiqueNuage(ht, 0, 0);\n            return nuageDeColonne(h.poids, null, (q) => [ht,");
 me=me.replace(r3,"window.SOLAIRE.albedoMu(q.mu, r, window.__COLZ__(colonne, z.cle), s, u)");
 (0,eval)(so); (0,eval)(me);
 const zon=bilan(window.MERIDIEN,colonne);
 const cre=(o)=>+(o.ASRglobal-clr.ASRglobal).toFixed(2);
 window.__R6__.push({T:+(D['🧮']['🧮🌡️']-273.15).toFixed(2), Rg, fractions:{fBas:colonne.fBas,fMoyen:colonne.fMoyen,fHaut:colonne.fHaut}, base, clair:clr, zones:zon, CRE_SW:{base:cre(base), zones:cre(zon)}});
 window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
