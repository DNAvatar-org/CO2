// File: CO2/static/mesures/controle_anomalies.js
// Desc: Terre en fond — « Mesures », sous Atmosphère : dépliée, la carte des anomalies HadCRUT5 de
//       l'année de la frise remplace celle de l'époque (onglets_graphe.js cartesEpoque, message iss:cartes) ; repliée, la carte
//       de l'époque revient. Visible seulement quand l'année de la frise a des mesures (1850–2025) : la date est celle de
//       l'application, on ne la choisit pas ici. Jauge verticale : opacité de la couche des mesures sur la Terre. Version
//       interpolée, moyenne de l'année, légende des classes ; ⓘ ouvre la popup « comment se mesure cette carte » (index.html).
// Version 1.1.0
// Date: [December 03, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const H = window.HADCRUT5, C = window.CARTE_ANOMALIES;
    const boite = document.getElementById('anomalies-mesures');
    const tete = document.getElementById('anomalies-bascule');
    const annee = document.getElementById('anomalies-annee');
    const bilan = document.getElementById('anomalies-bilan');
    const popup = document.getElementById('anomalies-popup');
    const jauge = document.getElementById('anomalies-opacite');
    const jaugeValeur = document.getElementById('anomalies-opacite-valeur');

    /** Année de la frise, arrondie à la plus proche : celle des mesures montrées. */
    const anneeMesures = () => Math.round(window.ONGLETS_GRAPHE.anneeFrise());
    const dansMesures = () => anneeMesures() >= H.an0 && anneeMesures() <= H.an1;
    const VERSION = 'analyse';   // l'interpolée (carte_anomalies.js)
    const opacite = () => Number(jauge.value) / 100;   // la jauge est en %

    // Lu par onglets_graphe.js (cartesEpoque, notIRISS) : sur la Terre si dépliée et si l'année de la frise a des mesures ;
    // la texture (data: URI) de cette année, calculée à l'envoi.
    window.ANOMALIES_MESUREES = {
        allumee: false,
        montree: () => window.ANOMALIES_MESUREES.allumee && dansMesures(),
        url: () => C.texture(C.champ(VERSION, anneeMesures()), opacite())
    };
    const A = window.ANOMALIES_MESUREES;

    // Textes de la popup tirés des données : version, période de référence, mois minimum d'une année.
    const TEXTES = { version: H.version, reference: H.reference.join('–'), moisMin: String(H.moisMin) };
    document.querySelectorAll('[data-hadcrut]').forEach((e) => { e.textContent = TEXTES[e.dataset.hadcrut]; });
    /** Nombre à la française, signé : +1,19 / −0,42. */
    const signe = (x, decimales) => (x < 0 ? '−' : '+') + Math.abs(x).toFixed(decimales).replace('.', ',');

    // Légende : une case par classe, les bornes aux jointures, la case grise « sans donnée » ; la période de référence lue
    // dans les données.
    const n = C.COULEURS.length;
    document.getElementById('anomalies-legende').innerHTML =
        '<div class="anomalies-classes">' + C.COULEURS.map((c) => '<span style="background:' + c + '"></span>').join('') + '</div>'
        + '<div class="anomalies-bornes">' + C.BORNES.map((b, i) => '<span style="left:' + (100 * (i + 1) / n) + '%">'
            + String(b).replace('.', ',').replace('-', '−') + '</span>').join('') + '</div>'
        + '<div class="anomalies-unite"><span class="anomalies-vide"></span> sans donnée · °C, écart à ' + H.reference.join('–') + '</div>';

    /** L'année montrée et ce que sa carte couvre. */
    function ecrireBilan() {
        const c = C.champ(VERSION, anneeMesures());
        annee.textContent = String(anneeMesures());
        bilan.textContent = 'moyenne ' + signe(c.moyenne, 2) + ' °C';
    }
    /** Visible ou non selon l'année de la frise ; sur la Terre, son bilan. */
    function majBoite() {
        boite.classList.toggle('dans-mesures', dansMesures());
        if (A.montree()) ecrireBilan();
    }

    tete.addEventListener('click', () => {
        A.allumee = !A.allumee;
        tete.classList.toggle('deplie', A.allumee);
        boite.classList.toggle('allumee', A.allumee);
        popup.hidden = true;
        majBoite();
        window.ONGLETS_GRAPHE.chargerISS();   // dépliée : la carte des mesures ; repliée : celle de l'époque
    });
    jaugeValeur.textContent = jauge.value + ' %';
    jauge.addEventListener('input', () => {
        jaugeValeur.textContent = jauge.value + ' %';
        window.ONGLETS_GRAPHE.chargerISS();
    });
    // Chaque calcul (clic sur la frise) : l'année a pu changer ; la carte suit par chargerISS (onglets_graphe.js).
    window.IO_LISTENER.on('compute:done', majBoite, 'controle_anomalies');
    // Sous Energies / Atmosphère, au pas de leur pile (gap de .titre-affichages, index-shell.css) : elle bouge quand l'un se
    // déplie ou que le panneau change de taille.
    const pile = document.getElementById('titre-affichages');
    const placerBoite = () => {
        const p = pile.getBoundingClientRect();
        boite.style.left = p.left + 'px';
        boite.style.top = (p.bottom + parseFloat(getComputedStyle(pile).rowGap)) + 'px';
    };
    new ResizeObserver(placerBoite).observe(pile);
    window.addEventListener('resize', placerBoite);
    document.getElementById('anomalies-info').addEventListener('click', () => { popup.hidden = !popup.hidden; });
    document.getElementById('anomalies-popup-fermer').addEventListener('click', () => { popup.hidden = true; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') popup.hidden = true; });
})();
