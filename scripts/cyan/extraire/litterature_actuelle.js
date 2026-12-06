// File: CO2/scripts/cyan/extraire/litterature_actuelle.js
// Desc: Sort les séries déjà dans CO2/static/histoire/litterature.js (la cyan actuelle) au format commun (FORMAT.md).
// Version 1.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const RACINE = path.resolve(__dirname, '../../../..');
const w = {}; w.window = w; vm.createContext(w);
for (const f of ['API_BILAN/config/clics_cyan.js', 'API_BILAN/config/configTimeline.js', 'API_BILAN/data/alphabet.js', 'CO2/static/histoire/litterature.js'])
    vm.runInContext(fs.readFileSync(path.join(RACINE, f), 'utf8'), w, { filename: f });
const L = w.HISTOIRE.litterature;
const ecrire = (id, meta, rows) => {
    const tete = Object.entries(meta).map(([k, v]) => '# ' + k + ': ' + v).join('\n');
    const corps = rows.map((r) => [r[0], r[1], r[2], r[3]].map((x) => +(+x).toPrecision(7)).join(',')).join('\n');
    fs.writeFileSync(path.join(__dirname, '../series', id + '.csv'), '# id: ' + id + '\n' + tete + '\nt,bas,med,haut\n' + corps + '\n');
};
ecrire('phanda_judd2024', { titre: 'Judd et al. 2024, Science 385:eadk3705 — PhanDA, GMST par étage', statut: 'assimilation',
    niveau: 'absolu', bande: '5/95 % publiés → 1σ (z = 1,645, chaque côté), SANS l\'élargissement Inglis 2020 de la cyan actuelle',
    grandeur: 'GMST', resolution: 'un étage géologique, à son âge moyen', traceurs: 'δ18O, Mg/Ca, TEX86, alkénones, Δ47 (SST) assimilés dans HadCM3L',
    partage: 'Scotese 2021 et les courbes δ18O : mêmes compilations de traceurs', notes: 'âges PhanDA en Ma avant 1950 ≈ avant 2025 à cette échelle' },
    L.unSigma(L.phanda, 1.645));
ecrire('snyder2016', { titre: 'Snyder 2016, Nature 538:226 — GAST des 2 derniers Ma', statut: 'traceur',
    niveau: 'absolu (anomalie native 0-5 ka + 14,0 °C = médiane PhanDA de l\'Holocène, ancrage de litterature.js)',
    bande: '2,5/97,5 % publiés → 1σ (z = 1,96)', grandeur: 'GAST (température de surface moyenne globale, mise à l\'échelle depuis les SST)',
    resolution: '1 ka', traceurs: 'compilation de SST (alkénones, Mg/Ca, TEX86…), facteur d\'échelle SST → globale tiré de modèles',
    partage: 'Friedrich 2016, Clark 2024 : en partie les mêmes carottes de SST', notes: 'âge t de litterature.js (avant 2025)' },
    L.unSigma(L.snyder, 1.96));
ecrire('kt2018', { titre: 'Krissansen-Totton, Arney & Catling 2018, PNAS 115:4105 — T de surface 4,0 Ga → 0', statut: 'modele',
    niveau: 'absolu', bande: '16/84 % de 10 000 tirages (code des auteurs, kt2018_temperature.py)', grandeur: 'T moyenne de surface',
    resolution: '≈ 40 Ma', traceurs: 'modèle du cycle du carbone contraint par pCO2 et pH (paléosols, …)', partage: 'aucune autre de la liste',
    notes: 'ignore les glaciations globales' }, L.kt2018);
ecrire('hadeen_ancres', { titre: 'Ancres de l\'Hadéen (corps noir ⚫, Zahnle 2010, Sleep 2001, Wilde 2001)', statut: 'contrainte',
    niveau: 'absolu', bande: 'fourchettes telles que publiées ou calculées (pas de loi)', grandeur: 'T de surface',
    resolution: 'ancres', traceurs: 'équations + zircons de Jack Hills', partage: 'aucune', notes: 'voir litterature.js' }, L.hadeen);
const FEN = L.precambrien.filter((r) => !r[4].startsWith('Krissansen'));
const metaFen = (titre) => ({ titre: titre, statut: 'contrainte', niveau: 'absolu', bande: 'fourchettes de modèles publiés (pas de loi)',
    grandeur: 'T moyenne de surface', resolution: 'ancres', traceurs: 'dates U-Pb ; températures = modèles', partage: 'aucune',
    notes: 'les bords sont KT2018 interpolé (raccord), comme dans litterature.js' });
ecrire('paleoproterozoique_fenetre', metaFen('Glaciation globale du Paléoprotérozoïque 2,46–2,426 Ga (Gumsley 2017, Hoffman 2017 ; bas = snowball Pierrehumbert 2005)'),
    FEN.filter((r) => r[0] > 1e9));
ecrire('cryogenien_fenetre', metaFen('Snowballs du Cryogénien et leurs sorties (Pierrehumbert 2005, Hoffman 2017, Yang 2017, Le Hir 2009)'),
    FEN.filter((r) => r[0] < 1e9));
ecrire('instrumental_copernicus', { titre: 'Copernicus C3S : 1850–1900 = 13,5 °C, ERA5 1991–2020 = 14,38 °C, pente satellite 0,021 ± 0,0075 °C/an',
    statut: 'mesure', niveau: 'absolu', bande: '±0,5 °C absolu (Jones 1999) ⊕ pente, en quadrature', grandeur: 'GMST',
    resolution: 'ancres', traceurs: 'stations + réanalyse + satellites', partage: 'HadCRUT5, GISTEMP, NOAA, Berkeley : mêmes stations', notes: '' },
    L.lignesInstrumentales());
console.log(fs.readdirSync(path.join(__dirname, '../series')).join(' '));
