// File: CO2/scripts/cyan/page/js/etat.js
// Desc: État de la page window.CYAN.ETAT (vue, calques, séries cochées), styles par statut, palette, sauts de vue.
// Version 2.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.CYAN = window.CYAN || {};
window.CYAN.STYLES = {
    mesure: { tirets: [], epais: 1.8 }, traceur: { tirets: [6, 3], epais: 1.4 }, assimilation: { tirets: [12, 4], epais: 1.4 },
    modele: { tirets: [2, 3], epais: 1.4 }, contrainte: { tirets: [], epais: 1.2, losange: true }
};
window.CYAN.PALETTE = ['#1f77b4', '#d62728', '#2ca02c', '#ff7f0e', '#9467bd', '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#393b79',
    '#ad494a', '#637939', '#8c6d31', '#7b4173', '#3182bd', '#e6550d', '#31a354', '#756bb1', '#636363', '#843c39', '#5254a3', '#b5cf6b'];
window.CYAN.COULEUR_NOUVELLE = '#00a8c8';
// Sauts de vue : [libellé, t vieux, t jeune] (années avant 2025).
window.CYAN.SAUTS = [['tout', 4.6e9, 0], ['Précambrien', 4.6e9, 520e6], ['Phanérozoïque', 545e6, 0], ['Cénozoïque', 67e6, 0],
    ['5 Ma', 5.1e6, 0], ['800 ka', 820e3, 0], ['30 ka', 30e3, 0], ['1850 →', 180, 0]];
window.CYAN.ETAT = { t0: 4.6e9, t1: 0, y0: -80, y1: 100, yAuto: true, visibles: {},
    calques: { sources: true, reperes: true, nouvelle: true, ancienne: true, voix: false } };
