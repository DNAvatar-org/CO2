// File: CO2/scripts/bench_headless/courbe_modele.js
// Desc: Courbe de température DU MODÈLE pour CO2/histoire.html : frise sur ⚫, puis la chaîne de CLICS
//       complète ⚫ → 🔥 → 🦠 → … → 2025 (mêmes tictimes que l'interface, T° conservée d'une époque à
//       l'autre, aucune remise à zéro entre époques). Chaque convergence donne un point (années avant 2025,
//       T °C, glace, époque, clic joué, durée 🔺⏳ du clic). La page relie les points par des segments.
//       Deux modes (window.__MODE__, posé par courbe_modele.py) :
//         · 'clics' : UNE frise (⚫), puis que des clics — l'état arrive d'une époque à l'autre (graine t° continue) ;
//         · 'frise' : le clic sur la frise de CHAQUE époque du TIMELINE, et rien d'autre (état initial de l'époque : l'arrivée de la chaîne, API_BILAN/config/etats_chaine.js).
//       Écrit window.__COURBE__ (points dans l'ordre chronologique). Lancé par courbe_modele.py.
// Version 2.4.0 — mode clics : après 2025, les quatre boutons de 📱 (quatre branches reprises de l'état de 2025, data.scenarios ; ⛽ = suite de l'orange).
// Version 2.3.0
// - v2.3.0 (2026-11-02): mode saut : chemin 🦘 au premier clic de 🦣, points depuis l'entrée dans 🦣.
// - v2.2.1 (2026-10-30): l'avancement porte le numéro du clic dans l'époque (📿🕰) : les 159 clics 🐾 de 🦣 s'y distinguent.
// - v2.2.0 (2026-10-15): points fabriqués par CO2/static/histoire/point_modele.js (partagé avec le banc de l'index).
// - v2.1.0 (2026-10-14): mode frise = la graine de chaque époque seulement (plus ses tictimes).
// Date: [October 30, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__='start'; window.__COURBE__=null; window.__ERR__=null;
(async () => { try {
  const MODE = window.__MODE__ || 'clics';
  if (MODE !== 'clics' && MODE !== 'frise' && MODE !== 'saut') throw new Error('__MODE__ inconnu : ' + MODE);
  const api=window.getBilanRadiatifAPI(function(){}), D=window.DATA;
  window.__PASSAGES__ = [];
  // Un point : CO2/static/histoire/point_modele.js (la même fabrique que le banc de l'index).
  const note = (etape, cle, dt, mode) => window.__PASSAGES__.push(window.HISTOIRE.pointModele(etape, cle, dt, mode || 'clic'));
  // Clic sur la frise : état initial de l'époque, compteurs à zéro (CLICS.frise, comme setEpoch).
  const frise = async (id) => {
    window.CLICS.frise(id);
    window.__PROG__='frise '+id; await api.run({ epochId:id, animEnabled:false, precisionK: 0 });
    note('frise '+id, null, null, 'frise');
  };
  if (MODE === 'frise') {
    for (const E of window.TIMELINE) await frise(E['📅']);
  } else {
    await frise('⚫');
    if (MODE === 'saut') window.__PASSAGES__.length = 0;   // saut : la courbe commence à l'entrée dans 🦣, pas à ⚫
    // Que des clics (mécanique : CLICS, API_BILAN/convergence/clics.js) jusqu'au 🛢 2000 → 2025 de 📱.
    while (!(D['📜']['🗿'] === '📱' && D['📜']['📿💫'] === 1)) {
      const depuis = D['📜']['🗿'];
      // Mode saut : chemin 🦘 au premier clic de 🦣 (le chemin se choisit à ce clic, CLICS : 🕰.🛤).
      const key = MODE === 'saut' && depuis === '🦣' && D['📜']['📿🕰'] === 0 ? '🦘' : window.CLICS.prochaineAction();
      const t0 = D['📜']['⏳'];
      const r = window.CLICS.jouer(key);
      const dt = D['📜']['⏳'] - t0;   // durée du clic (Ma)
      if (r.passage !== null) window.CLICS.passer(r.passage);
      window.__PROG__ = 'clic '+depuis+' '+key+(r.passage !== null ? ' → '+r.passage : ' '+D['📜']['📿🕰']);
      await api.run({ epochId: D['📜']['🗿'], animEnabled:true, precisionK: 0 });
      // Mode saut : seulement depuis l'entrée dans 🦣 (avant, la chaîne est celle de l'orange).
      if (MODE !== 'saut' || ['🦣', '🛖', '🚂', '📱'].includes(D['📜']['🗿']))
        note(r.passage !== null ? depuis+' →'+key+' '+r.passage : depuis+' '+key+' ('+(+D['📜']['⏳'].toFixed(4))+' Ma écoulés)', key, dt);
    }
  }
  // Suite de 📱 après 2025 (mode clics) : les quatre boutons de scénario, onze tranches de 25 ans jusqu'à 2300, chacun repris
  // de l'état de 2025 (⛽ = la suite de l'orange) (DATA + puits, comme sauver_etats.js / reprendre_tpl.js).
  const scenarios = {};
  if (MODE === 'clics') {
    const enc=(v)=>JSON.stringify(v,(k,x)=>ArrayBuffer.isView(x)?{__ta:x.constructor.name,v:Array.from(x)}:(typeof x==='number'&&!Number.isFinite(x)?{__n:String(x)}:x));
    const dec=(s)=>JSON.parse(s,(k,x)=>x&&typeof x==='object'&&x.__ta?new window[x.__ta](x.v):(x&&typeof x==='object'&&'__n' in x?Number(x.__n):x));
    const depart = enc({ DATA: D, puits: { ocean: window.OCEAN_SINK.boxesKg(), terre: window.LAND_SINK.etat() } });
    for (const bouton of Object.keys(window.SCENARIOS_FUTUR.BOUTONS)) {
      const E = dec(depart);
      window.CLICS.frise(E.DATA['📜']['🗿']);
      for (const k of Object.keys(E.DATA)) D[k] = E.DATA[k];
      window.OCEAN_SINK.poserBoxesKg(E.puits.ocean); window.LAND_SINK.poser(E.puits.terre);
      const pts = [];
      while (window.CLICS.prochaineAction() !== null) {
        const t0 = D['📜']['⏳'], r = window.CLICS.jouer(bouton);
        const dt = D['📜']['⏳'] - t0;
        window.__PROG__ = 'scénario ' + bouton + ' ' + Math.round(D['📜']['⏳'] * 1e6 + 2000);
        await api.run({ epochId: D['📜']['🗿'], animEnabled:true, precisionK: 0 });
        const p = window.HISTOIRE.pointModele('📱 ' + bouton + ' ('+(+D['📜']['⏳'].toFixed(4))+' Ma écoulés)', bouton, dt, 'clic');
        p.scenario = bouton;
        pts.push(p);
      }
      scenarios[bouton] = pts;
    }
  }
  window.__COURBE__ = { mode: MODE, scenarios, bary: JSON.parse(JSON.stringify(D['🎚️'].baryByGroup)), points: window.__PASSAGES__ };
  window.__PROG__='done';
} catch(e){ window.__ERR__=String(e&&e.stack||e); window.__PROG__='error'; } })(); 'x'
