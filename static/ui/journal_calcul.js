// File: CO2/static/ui/journal_calcul.js
// Desc: Étapes des calculs, en tête de la fenêtre Calculs (static/ui/calculs_fenetre.js) : les étapes de chaque calcul du moteur
//       (window.JOURNAL, API_BILAN/convergence/journal.js), en arbre — le calcul, ses phases, leurs étapes, chacune avec son
//       résultat en cellules et sa durée. La fenêtre s'ouvre au début d'un calcul et se referme à sa fin (réglage « à chaque
//       calcul », gardé au F5) ; ouverte à la main par son titre (à gauche de Spectrale), elle reste. Les derniers calculs sont
//       gardés, repliés, le plus récent en bas. DOM : index.html (#calculs-panel) ; style : css/journal_calcul.css.
// Version 1.1.0 — dans la fenêtre Calculs (la popup et « Calculs » sous Energies / Atmosphère retirés).
// Version 1.0.0
// Date: [December 16, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.JOURNAL_CALCUL = (function () {
    'use strict';
    const GARDES = 20;            // calculs gardés dans la liste
    const DELAI_FERMETURE = 2500; // ms après la fin d'un calcul (un clic enchaîné la garde ouverte)
    const CLE = 'co2_journal';    // réglage gardé (ETATS_GARDES) : { auto }
    const MARQUES = { 'en cours': '▸', 'fait': '✓', 'echec': '✗', 'interrompu': '■' };
    const CLASSES = { 'en cours': 'en-cours', 'fait': 'fait', 'echec': 'echec', 'interrompu': 'interrompu' };

    const boite = document.getElementById('calculs-panel');
    const liste = document.getElementById('journal-calcul-liste');
    const auto = document.getElementById('journal-calcul-auto');
    const bascule = document.querySelector('.fenetre-tete[data-calculs]');
    const ouverte = function () { return window.CALCULS_FENETRE.ouverte(); };
    const noeuds = new Map();     // étape du moteur → { racine, marque, resume, duree, enfants }
    let pile = [];                // étapes ouvertes, comme dans le moteur
    let tenue = false;            // ouverte à la main : la fin d'un calcul ne la referme pas
    let minuterie = 0;

    function el(balise, classe, texte) {
        const e = document.createElement(balise);
        e.className = classe;
        e.textContent = texte;
        return e;
    }
    function duree(ms) {
        return ms >= 1000 ? (ms / 1000).toFixed(1).replace('.', ',') + ' s' : ms >= 1 ? Math.round(ms) + ' ms' : '';
    }
    /** La liste suit sa dernière ligne tant qu'on ne l'a pas remontée. */
    function suivre(f) {
        const enBas = liste.scrollHeight - liste.scrollTop - liste.clientHeight < 40;
        f();
        if (enBas) liste.scrollTop = liste.scrollHeight;
    }
    function montrer(oui) {
        clearTimeout(minuterie);
        window.CALCULS_FENETRE.montrer(oui);
        if (oui) liste.scrollTop = liste.scrollHeight;
    }

    /** Le nœud d'une étape : sa ligne (marque, titre, durée, résultat) puis ses sous-étapes. */
    function creer(etape, parent) {
        const racine = el('div', 'jc-etape niveau-' + etape.niveau + ' en-cours', '');
        const ligne = el('div', 'jc-ligne', '');
        const n = {
            racine: racine,
            marque: el('span', 'jc-marque', MARQUES['en cours']),
            duree: el('span', 'jc-duree', ''),
            resume: el('div', 'jc-resume', ''),
            enfants: el('div', 'jc-enfants', '')
        };
        ligne.append(n.marque, el('span', 'jc-titre', etape.titre), n.duree, n.resume);
        ligne.addEventListener('click', function () { racine.classList.toggle('replie'); });
        racine.append(ligne, n.enfants);
        parent.append(racine);
        noeuds.set(etape, n);
    }
    function clore(etape) {
        const n = noeuds.get(etape);
        n.racine.classList.replace('en-cours', CLASSES[etape.etat]);
        n.marque.textContent = MARQUES[etape.etat];
        n.duree.textContent = duree(etape.ms);
        n.resume.replaceChildren(...etape.resume.split(' · ').filter(function (s) { return s !== ''; })
            .map(function (s) { return el('span', 'jc-cellule', s); }));
        // une étape qui en contient d'autres se replie d'un clic ; finie, une étape de détail (une évaluation) se replie seule
        n.racine.classList.toggle('repliable', etape.enfants.length > 0);
        n.racine.classList.toggle('replie', etape.enfants.length > 0 && etape.niveau >= 2 && etape.etat === 'fait');
        if (etape.niveau > 0) noeuds.delete(etape);
    }

    const evenements = {
        debut: function (etape) {
            clearTimeout(minuterie);
            liste.querySelectorAll('.journal-calcul-vide').forEach(function (v) { v.remove(); });
            liste.querySelectorAll('.jc-etape.niveau-0').forEach(function (c) { c.classList.add('replie'); });
            while (liste.children.length >= GARDES) liste.firstElementChild.remove();
            creer(etape, liste);
            pile = [etape];
            if (auto.checked && !ouverte()) { tenue = false; montrer(true); }
            liste.scrollTop = liste.scrollHeight;
        },
        ouvre: function (etape) {
            creer(etape, noeuds.get(pile[pile.length - 1]).enfants);
            pile.push(etape);
        },
        ferme: function (etape) {
            pile.pop();
            clore(etape);
            if (etape.niveau === 0) {
                noeuds.delete(etape);
                if (!tenue) minuterie = setTimeout(function () { montrer(false); }, DELAI_FERMETURE);
            }
        }
    };
    window.JOURNAL.ecouter(function (evenement, etape) { suivre(function () { evenements[evenement](etape); }); });

    // le titre « Calculs » : ouverte à la main, elle reste jusqu'à ce qu'on la ferme
    bascule.addEventListener('click', function () { tenue = !ouverte(); montrer(!ouverte()); });
    // un geste dans la fenêtre (lire, replier, faire défiler) la retient ouverte
    boite.addEventListener('pointerdown', function () { tenue = true; clearTimeout(minuterie); });
    liste.addEventListener('wheel', function () { tenue = true; clearTimeout(minuterie); }, { passive: true });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ouverte()) { tenue = false; montrer(false); } });

    // le réglage « à chaque calcul », gardé au F5
    const garde = window.ETATS_GARDES.get(CLE);
    auto.checked = garde === null ? true : JSON.parse(garde).auto;
    auto.addEventListener('change', function () { window.ETATS_GARDES.put(CLE, JSON.stringify({ auto: auto.checked })); });

    /** Ouverte par un résultat (🧮 / 📡 de Tuning) : elle reste, comme ouverte à la main. */
    function tenir() { tenue = true; montrer(true); }

    return { montrer: montrer, tenir: tenir };
})();
