// File: CO2/scripts/bench_headless/sondes/nuages_prp.js
// Desc: Sonde (lecture seule) : perturbation radiative partielle des nuages sur 📱. État de contrôle C0 et état à Soleil réduit C1 ;
//       albédo planétaire A = Σ_z w_z A_z(Rg_z) (MERIDIEN.tableColonne) de C1, puis de C1 avec une composante des nuages remise à C0 :
//       l'écart est la contribution de cette composante à la rétroaction des nuages.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__R6__=[]; window.__ERR__=null;
(async()=>{ try { const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA, K=window.CONST.T0_WATER, M=window.MERIDIEN, S=window.SOLAIRE;
 const fs0=window.ORBITE.facteurSoleil; let sF=1; window.ORBITE.facteurSoleil=(a)=>fs0(a)*sF;
 const cl=(o)=>JSON.parse(JSON.stringify(o));
 const etat=async(s)=>{ sF=s; window.CLICS.frise('📱'); window.DATA['🧮']['🌡️🌊']=null; await api.run({ epochId:'📱', animEnabled:false, precisionK:0 });
   const n=window.RADIATIVE.colonneNuageuse(); return { T:D['🧮']['🧮🌡️']-K, col:n, Rg:cl(window._hystDiag.meridien.Rg) }; };
 const C0=await etat(1), C1=await etat(window.__S__||0.99);
 const eps=D['📜']['⚾'], Q=M.quadratureMu(eps), w=M.poidsInsolation(eps), s=S.facteurRayleigh(), u=S.colonneOzone();
 const A=(col)=>{ const t=M.tableColonne(col,Q,s,u); let a=0; for (const z of ['trop','mid','pol']) a+=w[z]*t[z].A(C1.Rg[z]); return a; };
 const pops=(src,i)=>{ const p=C1.col.populations.slice(); p[i]=src.populations[i]; return p; };
 const base=A(C1.col), r={T0:+C0.T.toFixed(2), T1:+C1.T.toFixed(2), A1:+base.toFixed(5)};
 const essais={ fBas:{fBas:C0.col.fBas}, marin:{populations:pops(C0.col,0)}, continent:{populations:pops(C0.col,1)},
   moyens:{fMoyen:C0.col.fMoyen, fLiqMoyen:C0.col.fLiqMoyen}, hauts:{fHaut:C0.col.fHaut, tHaut:C0.col.tHaut},
   tout:Object.assign({}, C0.col) };
 for (const k in essais) { const c=Object.assign({}, C1.col, essais[k]); r['dA_'+k]=+(base-A(c)).toFixed(5); }
 r.marin0=C0.col.populations[0].marin; r.poids=C1.col.populations.map(p=>p.poids);
 window.__R6__.push(r);
 window.__PROG__='done'; } catch(e){ window.__ERR__=String(e.stack); window.__PROG__='error'; } })();
