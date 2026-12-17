// File: CO2/scripts/reglage/chaine_jauges.js
// Desc: Chaîne de clics ⚫ → 2025 (comme bench_headless/courbe_modele.js, mode clics) avec les 9 jauges de flou réglées UNE PAR UNE
//       (window.__JAUGES__ = { clé de FINE_TUNING_BOUNDS : % }, posé par reglage.py). Chaque point porte aussi les masses de gaz
//       et, pour les époques qui déclarent des bornes 🔒, les gaz hors fourchette. Du Quaternaire à aujourd'hui, l'état des glaces par bande. Arrêt au premier clic gelé là où la porte 2
//       du critère l'interdit (window.__GEL__ = { seuil, interdit : dates }, posé par reglage.py). Écrit window.__COURBE__.
// Version 1.4.0 — chaque cible écrit dans son objet (target.objet() : DATA['🎚️'] ou EARTH).
// Version 1.3.1 — plus de courbe magma à remettre à zéro (l'intérieur vient de la graine d'époque).
// Date: [December 16, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.__PROG__ = 'start'; window.__COURBE__ = null; window.__ERR__ = null;
(async () => { try {
  const api = window.getBilanRadiatifAPI(function () {}), D = window.DATA, J = window.__JAUGES__, GEL = window.__GEL__;
  // Les 9 jauges, chacune sur sa plage mesurée (0 % → min, 100 % → max), comme tuning.js mais clé par clé. MÊME écriture
  // que tuning.js (interpolate : × (p / 100)) : un bit d'écart sur une jauge déplace la chaîne (REGLAGE § 2.1). Les chaînes du
  // réglage du 8 décembre (_cache_formule_1.1/) ont été jouées avec « × p / 100 ».
  for (const t of window.FINE_TUNING_BOUNDS.targets) {
    const p = J[t.key];
    if (!(p >= 0 && p <= 100)) throw new Error('jauge ' + t.key + ' : ' + p);
    t.objet()[t.key] = t.min + (t.max - t.min) * (p / 100);
  }
  const GAZ = ['⚖️🏭', '⚖️🐄', '⚖️💨', '⚖️✈', '⚖️🫁', '⚖️💧'];
  window.__PASSAGES__ = [];
  const note = (etape, cle, dt, mode) => {
    const p = window.HISTOIRE.pointModele(etape, cle, dt, mode);
    const E = window.TIMELINE.find((e) => e['📅'] === p.ep);
    // Bornes 🔒 : seules les époques qui en déclarent (🦠, ⛄, 📱) sont jugées ; ailleurs « bornes » est faux et « hors » vide.
    p.masses = {}; p.bornes = '🔒' in E;
    for (const g of GAZ) p.masses[g] = D['⚖️'][g];
    p.hors = p.bornes ? GAZ.filter((g) => D['⚖️'][g] < E['🔒'][g].min || D['⚖️'][g] > E['🔒'][g].max) : [];
    // État des glaces au clic, du Quaternaire à aujourd'hui : par bande, banquise saisonnière [fraction, épaisseur m] et calotte
    // [fraction de la bande, épaisseur m] — ce qui dit quelle glace saute quand deux chaînes s'écartent.
    if (p.t < 3e6) {
      const md = window._hystDiag.meridien; p.banquise = {}; p.calottes = {};
      for (const k in md.saisons) p.banquise[k] = [+md.saisons[k].glace.toPrecision(4), +md.saisons[k].h_glace.toPrecision(4)];
      for (const k in md.saisons) if (k in md.calottes) p.calottes[k] = [+md.calottes[k].a.toPrecision(4), +md.calottes[k].H.toPrecision(4)];   // md.calottes porte aussi masse et niveau
      p.niveauMer = md.calottes.niveau;
    }
    window.__PASSAGES__.push(p);
    // Gel à un clic où la porte 2 du critère l'interdit : la chaîne est rejetée, inutile de jouer la suite.
    if (mode === 'clic' && GEL.interdit.includes(p.t) && p.T < GEL.seuil) throw new Error('gel hors glaciation datée : ' + p.T + ' °C, ' + p.t + ' ans avant 2025');
  };
  window.CLICS.frise('⚫');
  window.__PROG__ = 'frise ⚫'; await api.run({ epochId: '⚫', animEnabled: false, precisionK: 0 });
  note('frise ⚫', null, null, 'frise');
  while (!(D['📜']['🗿'] === '📱' && D['📜']['📿💫'] === 1)) {
    const depuis = D['📜']['🗿'], key = window.CLICS.prochaineAction(), t0 = D['📜']['⏳'];
    const r = window.CLICS.jouer(key);
    const dt = D['📜']['⏳'] - t0;
    if (r.passage !== null) window.CLICS.passer(r.passage);
    window.__PROG__ = 'clic ' + depuis + ' ' + key + (r.passage !== null ? ' → ' + r.passage : ' ' + D['📜']['📿🕰']);
    await api.run({ epochId: D['📜']['🗿'], animEnabled: true, precisionK: 0 });
    note(r.passage !== null ? depuis + ' →' + key + ' ' + r.passage : depuis + ' ' + key + ' (' + (+D['📜']['⏳'].toFixed(4)) + ' Ma écoulés)', key, dt, 'clic');
  }
  window.__COURBE__ = { mode: 'clics', jauges: J, points: window.__PASSAGES__ };
  window.__PROG__ = 'done';
} catch (e) {
  // Un clic qui plante ou qui gèle hors glaciation : la chaîne s'arrête là ; les points déjà calculés sont rendus avec l'erreur (reglage.py la note).
  window.__COURBE__ = { mode: 'clics', jauges: window.__JAUGES__, points: window.__PASSAGES__, plante: String(e && e.message || e), au: window.__PROG__ };
  window.__PROG__ = 'done';
} })(); 'x'
