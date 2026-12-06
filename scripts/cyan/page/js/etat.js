// File: CO2/scripts/cyan/page/js/etat.js
// Desc: Panneaux (segments de temps), styles par statut, palette ; état d'affichage window.CYAN.ETAT.
// Version 1.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.CYAN = window.CYAN || {};
// t en années avant 2025 ; vieux à gauche. unite = division d'affichage de l'axe.
window.CYAN.PANNEAUX = [
    { id: 'instr', titre: 'Instrumental, 1850 → 2025', vieux: 175, jeune: 0, unite: 'CE' },
    { id: 'holo', titre: 'Holocène et déglaciation, 30 ka → 0', vieux: 30e3, jeune: 0, unite: 'ka' },
    { id: 'quat', titre: 'Quaternaire et Pliocène, 5 Ma → 0', vieux: 5e6, jeune: 0, unite: 'Ma' },
    { id: 'ceno', titre: 'Cénozoïque, 66 Ma → 0', vieux: 66e6, jeune: 0, unite: 'Ma' },
    { id: 'phan', titre: 'Phanérozoïque, 540 Ma → 0', vieux: 540e6, jeune: 0, unite: 'Ma' },
    { id: 'prec', titre: 'Précambrien et Hadéen, 4,6 Ga → 540 Ma (axe coupé à −80 / 100 °C)', vieux: 4.6e9, jeune: 540e6, unite: 'Ga', bornes: [-80, 100] }
];
window.CYAN.STYLES = {
    mesure: { tirets: [], epais: 2 }, traceur: { tirets: [6, 3], epais: 1.6 }, assimilation: { tirets: [12, 4], epais: 1.6 },
    modele: { tirets: [2, 3], epais: 1.6 }, contrainte: { tirets: [], epais: 1.2, losange: true }
};
window.CYAN.PALETTE = ['#1f77b4', '#d62728', '#2ca02c', '#ff7f0e', '#9467bd', '#8c564b', '#e377c2', '#17becf', '#bcbd22', '#7f7f7f',
    '#393b79', '#ad494a', '#637939', '#8c6d31', '#7b4173', '#3182bd', '#e6550d', '#31a354', '#756bb1', '#636363', '#843c39', '#5254a3'];
window.CYAN.ETAT = { visibles: {}, panneaux: [] };
