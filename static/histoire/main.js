// File: CO2/static/histoire/main.js
// Desc: Point d'entrée de CO2/histoire.html : canvas, époques du TIMELINE, redimensionnement, interactions.
// Version 1.7.0 — redessine quand la police des logos de la légende est chargée.
// Version 1.6.0 — histoire:reglage porte aussi le réglage proche (orange montrée) ; boutons 📡 📐 ✋ (reglage_boutons.js).
// Version 1.5.0 — histoire:reglage : réglage en cours (📡 / 📐 / null), dont les branches des scénarios sont montrées.
// Version 1.4.1
// - v1.4.1: départ au dézoom maximal (H.borner) : la marge vide à droite se voit, la molette y zoome sur 2025.
// - v1.4.0: histoire:calcul seul message hors run — courbe verte (départ à la frise, prolongée par les tictimes).
// - v1.3.0: histoire:vue — la période visible, pour la fenêtre Milankovitch.
// Date: 2026-11-03
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const H = window.HISTOIRE;
    const canvas = document.getElementById('graph');
    const ctx = canvas.getContext('2d');
    const v = H.vue;
    H.listeEpoques = H.epoques();
    H.scenario = { mode: 'clics', points: [] };   // tes calculs hors run (bench_pilote.js) : frise puis tictimes
    H.dernier = null;                              // le dernier calcul de l'interface (point vert), ou null avant le premier
    H.reglage = '📐';                              // réglage en cours de Tuning : '📡', '📐' ou null, ✋ (histoire:reglage) ; 📐 : défaut
    H.reglageProche = '📐';                        // le réglage le plus proche des jauges, dont l'orange est montrée (📐 : défaut)
    // Période visible (années calendaires) envoyée à la page hôte, qui la passe à la fenêtre Milankovitch
    // (onglets_graphe.js → milankovitch:periode) : au plus un envoi par quart de seconde, le dernier état d'un glisser.
    let vueEnvoyee = '', attente = null;
    function envoyerVue() {
        const L = H.litterature, debut = L.AN - v.xOffset, fin = L.AN - (v.xOffset - v.width / v.xScale);
        const cle = Math.round(debut) + ' ' + Math.round(fin);
        if (cle === vueEnvoyee) return;
        clearTimeout(attente);
        attente = setTimeout(() => {
            vueEnvoyee = cle;
            window.parent.postMessage({ type: 'histoire:vue', debut: debut, fin: fin }, '*');
        }, 250);
    }
    const redessiner = () => { H.render(ctx); envoyerVue(); };
    function resize() {
        // Iframe cachée (onglet inactif) : taille nulle. On ne dessine pas, et
        // surtout on n'empoisonne pas la vue : borner() ferait span = 0/0 = NaN,
        // d'où xOffset = NaN que Math.max ne rattraperait plus jamais.
        if (window.innerWidth === 0 || window.innerHeight === 0) return;
        v.width = canvas.width = window.innerWidth;
        v.height = canvas.height = window.innerHeight;
        if (v.yScale === 0) v.yScale = v.height / (H.DEPART_T[1] - H.DEPART_T[0]);   // départ (vue.js) : de −150 à 400 °C
        H.borner();   // au départ (xScale = 0), le dézoom maximal : toute la durée, et la marge vide à droite de 2300 en vue
        redessiner();
    }
    window.addEventListener('resize', resize);
    // Onglet Histoire : l'iframe est chargée en display:none (taille 0), puis
    // révélée au clic sur l'onglet — sans qu'aucun 'resize' window ne se déclenche
    // dans l'iframe. On observe donc la racine : dès que l'iframe reprend une
    // taille non nulle, on redimensionne le canvas et on redessine.
    if (window.ResizeObserver) {
        const ro = new ResizeObserver(() => {
            if (window.innerWidth > 0 &&
                (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight)) {
                resize();
            }
        });
        ro.observe(document.documentElement);
    }
    // Banc de l'index (static/ui/bench_pilote.js) : au lancement, la courbe du modèle qu'il refait repart de zéro
    // (H.modeleFrise pour ▶ Époques, H.modele pour ▶ Tictimes), puis reçoit un point par calcul. Iframe cachée (autre
    // onglet, taille nulle) : les points s'accumulent, le dessin attend que l'onglet s'affiche (resize).
    window.addEventListener('message', function (e) {
        if (e.data.type === 'histoire:courbe') H[e.data.courbe] = { mode: e.data.mode, bary: e.data.bary, points: [] };
        else if (e.data.type === 'histoire:point') H[e.data.courbe].points.push(e.data.point);
        // Un calcul de l'interface, hors run (bench_pilote.js) : il devient le point vert, et le point de sa date sur la
        // courbe verte de tes clics (H.scenario) — un clic sur la frise (depart) la fait repartir de lui ; un tictime la
        // prolonge et remplace les points de même date ou plus tardifs (t = années avant L.AN, il décroît vers le futur),
        // pour qu'un pas rejoué reparte de là. Les courbes des runs (orange, violette) n'en reçoivent rien.
        else if (e.data.type === 'histoire:reglage') { H.reglage = e.data.reglage; H.reglageProche = e.data.proche; H.LOGO_PERSO = e.data.logoPerso; H.afficherReglage(); }
        else if (e.data.type === 'histoire:calcul') {
            const p = e.data.point;
            H.dernier = p;
            H.scenario.points = e.data.depart ? [p] : H.scenario.points.filter((q) => q.t > p.t).concat([p]);
        }
        else return;
        if (v.width > 0) redessiner();
    });
    H.brancherInteractions(canvas, redessiner);
    resize();
    // La police des logos de la légende (rendu.js FONTE_LEGENDE) se charge à la demande : redessiner quand elle est là.
    document.fonts.load("12px 'Noto Color Emoji'", Object.keys(window.SCENARIOS_FUTUR.BOUTONS).join('')).then(() => { if (v.width > 0) redessiner(); });
    window.parent.postMessage({ type: 'histoire:pret' }, '*');   // l'index répond par le réglage en cours (tuning_fenetre.js)
})();
