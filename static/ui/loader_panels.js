// File: static/ui/loader_panels.js - Charge html/visu_radiatif.html et html/scie_radiatif.html dans les panels
// Desc: Fetch + injection avant chargement des scripts ; loader graphique listing modules (vert = chargé)
// Version 1.17.0 — scripts et panneaux lus sous ?v=VERSION_FICHIERS (index.html) ; 1.16.0 — DEMARRAGE.onglets() après l'enregistrement des onglets (le démarrage partait avant, en ligne) ; 1.15.0 — influence_jauges.js ; 1.14.0 — etats_orange/reglages.js et ui/etats_reglage.js (🎢 et clic frise par réglage) ; 1.13.0 — le bandeau de calcul reste pendant un passage d'époque en cours de calcul ; 1.12.0 : etats_orange (🎢).
// Version 1.11.0 — etat_2025.js : l'état de 2025 montré à la première visite.
// Version 1.10.0 — sans calage_ceres.js (📡 CERES remet les jauges par défaut).
// Version 1.9.0 — fenêtre Calculs.
// Version 1.8.0 — matrice de sensibilité et calage CERES (fenêtre Tuning).
// Version 1.7.0 — onglet et fenêtre Tuning (jauges du moteur).
// Version 1.6.2
// - v1.6.2: ui/journal_calcul.js (popup « Calculs ») ; SYNC_STATE.hotePret posé par le premier clic sur ⚫ (main.js) : la
//   demande de calcul de la scie, arrivée avant ce clic, lançait un calcul sur un état sans calottes (erreur au démarrage).
// - v1.6.1: ui/precision.js.
// - v1.6.0: page seule, l'ISS et sa fenêtre Spectrale ouvertes avant le premier calcul (demarrage.js) ; embarquée inchangée ;
//   Science chargée ne lance plus de calcul ⚫ (il doublait celui du démarrage et partait avant la Terre de l'ISS).
// - v1.5.0: COMPUTE_LOADER.respiration — anneau et compteur de cycles à chaque respiration du moteur, anneau toujours visible.
// - v1.4.9: les états gardés lus dans IndexedDB (ETATS_GARDES.lire, etats_gardes.js) avec les fetch des panneaux ; l'état de
//   l'hôte relu ensuite (EMBARQUE.relireEtat), avant les scripts et le premier calcul.
// - v1.4.8: static/ui/progression.js — la progression calculée gardée d'un chargement à l'autre (F5).
// - v1.4.7: onglet ISS, températures mesurées (static/mesures/ : données HadCRUT5, carte, boîte de commande).
// - v1.4.6: l'état gardé remis APRÈS le premier calcul (⚫, main.js le clique au démarrage : il était déjà parti, et
//   tournait ensuite sur l'état remis — calottes de 2300 à la date de ⚫ : erreur CALOTTES), dans SCENARIO_HOTE.demarrer.
// - v1.4.5: page embarquée, état gardé pour mes émissions (embarque.js etatGarde) : pas de premier calcul — l'état remis
//   (scenario_hote.js restaurer).
// - v1.4.4: page embarquée : Atmosphère et Energies selon ?atmosphere / ?energies (embarque.js), dépliées par défaut.
// - v1.4.3: page embarquée avec émissions (?emis) : scenario_hote.js, lancé au premier calcul.
// - v1.4.2: page embarquée (static/ui/embarque.js) : au premier calcul, l'ISS sans fenêtre, Atmosphère dépliée, l'hôte prévenu.
// - v1.4.1: au premier calcul, l'ISS s'ouvre avec sa fenêtre Spectrale dépliée.
// - v1.4.0: onglet ISS en fond, les autres onglets en fenêtres (fenetres.js) ; synchroniserScie.
// Logs: v1.3.4: onglet ISS ouvert par défaut, au premier calcul (il lit l'atmosphère calculée) ; onglet Histoire :
//   titre et organigramme cachés (entrée / sortie, onglets_graphe.js).
// Logs: v1.3.3: organigramme/zoom_terre.js chargé après organigramme.js (molette = rayon de la Terre) ; onglet ISS en pleine
//   page (entrée / sortie, onglets_graphe.js).
// Logs: v1.3.2: onglets Science / ISS : imposent à true les détails ⚗ / les watts 🛰 de l'organigramme.
// Logs: v1.3.1: spectreAffiche() remplace isVisuPanelActive (spectre caché = pas de plot).
// Logs: v1.3.1: bench_pilote.js chargé (onglet Bench piloté par l'index). SYNC_STATE.hotePret posé avant le 1er calcul (sync_panels n'accepte un run de la scie qu'après).
// Logs: v1.3.0: Spectrale (ex-Visuel) toujours visible ; les autres onglets dans la zone du graphe (onglets_graphe.js),
//   plus de body.scie-panel-active / bench-panel-active.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
// Date: 2026-10-12
// Logs: v1.2.0: scripts chargés par le loader commun (API_BILAN/loader/loader.js, BILAN_LOADER.load) : le moteur
//        vient de sa liste unique (engine_manifest.js, avec convergence/clics.js qui manquait ici), l'application
//        ne liste plus que ses scripts avant/après. Fin de loadScriptsSequentially et du chemin du worker en double.
// Logs: v1.1.38: onglet ISS — à l'ouverture, l'iframe reçoit les cartes de l'époque (ONGLETS_GRAPHE.chargerISS).
// Logs: v1.1.37: onglet ISS (dnavatar.org/pages/ISS, vue pôle) dans la zone du graphe.
// Logs: v1.1.36: onglet Histoire (histoire.html) après Milankovitch — littérature sourcée vs courbe du modèle.
// Logs: v1.1.35: alphabet_render.js / dico_render.js lus depuis API_BILAN/demo/ — dessiner l'alphabet et le
//        dictionnaire de l'API fait partie de ce qui illustre l'API ; l'application s'y sert.
// Logs: v1.1.33: alphabet.js / dico.js → API_BILAN/data/ (définitions) + static/compute/*_render.js (rendu).
//        Leur en-tête les plaçait dans API_BILAN depuis toujours ; le moteur en lit KEYS pour construire DATA.
// Ordre: index.html charge plotly + three.min.js ; puis ce loader injecte HTML et charge SCRIPTS ci-dessous.
// Fin Three.js (texture + sphère) : window.IO_LISTENER.on('three:ready', fn) (payload: { hasTexture, canvas }).

(function () {
    'use strict';

    // Moteur : la liste unique (API_BILAN/loader/engine_manifest.js) chargée par BILAN_LOADER, qui pose aussi le
    // chemin du worker spectral. Ici, seulement ce que l'application ajoute avant et après lui.
    const LOAD = {
        apiBase: '../API_BILAN/',
        before: [
            'static/ui/api_onglets.js',
            'static/ui/onglets_graphe.js',
            'static/ui/fenetres.js',       // fenêtres de l'onglet ISS (Spectrale, Histoire, Tuning, Bench, Science, Milankovitch)
            'static/ui/tuning_fenetre.js', // fenêtre Tuning : les jauges du moteur
            'static/ui/calculs_fenetre.js', // fenêtre Calculs : compensation, réglages gardés, résultats 🧮 / 📡
            'static/ui/bench_pilote.js',   // window.BENCH : lu sans test par sync_panels (runComputeInParent)
            'static/debug.js'
        ],
        after: [
            // Rendu des définitions de l'API (alphabet, dico) : l'API définit, l'application dessine.
            '../API_BILAN/demo/js/alphabet_render.js',
            '../API_BILAN/demo/js/dico_render.js',
            '../API_BILAN/config/matrice_sensibilite.js',   // matrice de sensibilité des jauges (engendrée, scripts/reglage)
            '../API_BILAN/demo/js/acp_jauges.js',   // ACP 🧮 des essais de jauges
            '../API_BILAN/demo/js/calculs_vue.js',  // vue des calculs (fenêtre Calculs)
            '../API_BILAN/demo/js/influence_jauges.js',   // effet de chaque jauge sur 📡 CERES et 📐 min∂ (logos avant 🔺)
            '../API_BILAN/demo/js/jauges_vue.js',   // vue des jauges (fenêtre Tuning)
            'organigramme/configOrganigramme.js',
            'static/event_bus.js',
            'static/compute/visu_/flux_manager.js',
            '/_interfaces/tooltips.js',
            'static/ui/modal.js',
            'static/ui/cpu_threads_notice.js',
            'static/courbes/patterns.js',
            'static/compute/visu_/log_display.js',
            'static/texts/epochs_alt2sec.js',
            'organigramme/organigramme.js',
            'organigramme/zoom_terre.js',
            'organigramme/pictos_gaz.js',   // bouton provisoire : gaz en molécules ou en images (après organigramme.js)   // molette sur la Terre : TERRE_ECRAN (après la construction de l'organigramme)
            'static/mesures/anomalies_hadcrut5.js',   // onglet ISS : anomalies de température mesurées (window.HADCRUT5)
            'static/mesures/carte_anomalies.js',      // leur texture de globe (après configOrganigramme.js : fonds/)
            'static/mesures/controle_anomalies.js',   // boîte « Températures mesurées » (index.html), lue par onglets_graphe.js
            'static/ui/journal_calcul.js',            // popup « Calculs » : les étapes de chaque calcul (window.JOURNAL du moteur)
            'static/compute/visu_/visu_dichotomie.js',
            '../API_BILAN/demo/js/scie_convergence.js',
            'static/sync_panels.js',
            'static/shell.js',
            'static/FPS/FPS.js',
            'static/courbes/plot_debug.js',
            'static/courbes/rangs_melange.js',   // rangs de la k-distribution regroupés pour le tracé (avant plot.js)
            'static/courbes/plot.js',
            'static/ui/layout.js',
            'static/timeline/integrateEds.js',
            'static/timeline/events.js',
            'organigramme/timeline.js',
            'static/ui/precision.js',      // le réglage « Précision » du bandeau du bas (DATA 🔘🔬, lu par sync_panels)
            'static/ui/demarrage.js',      // l'ordre du démarrage (page seule) : ISS, Spectrale, dernier affichage, Terre, puis calcul
            'static/ui/main.js',
            'static/ui/etat_2025.js',      // l'état de 2025 où arrive la chaîne : montré à la première visite, sans calcul
            'static/ui/progression.js',    // la progression gardée au F5 (IndexedDB : etats_gardes.js), et l'état remis sans calcul
            'static/etats_orange/index.js', // les points orange d'avant chaque arrivée de la chaîne (fichiers chargés au clic)
            'static/etats_orange/reglages.js', // ceux des fins de chaîne de 📐 et 📡 (🛖, 🚂, 📱), et leurs arrivées (graines)
            'static/ui/etats_reglage.js',  // le réglage proche des jauges : graines du clic frise et départ du 🎢
            'static/ui/orange_rejouer.js', // le 🎢 de la frise : rejoue l'arrivée de l'orange dans l'époque
            'static/ui/scenario_hote.js'   // page embarquée avec émissions (?emis) : aujourd'hui → 2300, sans frise
        ],
        cacheBust: '?v=' + window.VERSION_FICHIERS,   // index.html : relu à chaque version, malgré les 4 h de cache du serveur
        onLoaded: function (src, i) { setLoaded(i + 1); }   // 0 = phase HTML
    };
    const SCRIPTS = window.BILAN_LOADER.list(LOAD);

    var loaderListEl = document.getElementById('app-loader-list');
    var loaderOverlay = document.getElementById('app-loader');
    var loaderItems = [];

    function labelFromPath(path) {
        var i = path.lastIndexOf('/');
        return i >= 0 ? path.slice(i + 1) : path;
    }

    function initLoaderUI() {
        if (!loaderListEl) return;
        var li = document.createElement('li');
        li.setAttribute('data-phase', 'html');
        li.textContent = 'HTML visu + scie + bench';
        loaderListEl.appendChild(li);
        loaderItems.push({ el: li, phase: 'html' });
        SCRIPTS.forEach(function (src) {
            li = document.createElement('li');
            li.setAttribute('data-src', src);
            li.textContent = labelFromPath(src);
            loaderListEl.appendChild(li);
            loaderItems.push({ el: li, src: src });
        });
    }

    function setLoaded(index) {
        if (loaderItems[index] && loaderItems[index].el) loaderItems[index].el.classList.add('loaded');
    }

    function hideLoader() {
        if (loaderOverlay) loaderOverlay.classList.add('hidden');
    }

    initLoaderUI();

    var loaderDone = false;
    var LOADER_TIMEOUT_MS = 30000;
    var timeoutId = setTimeout(function () {
        if (loaderDone) return;
        loaderDone = true;
        if (loaderOverlay && !loaderOverlay.classList.contains('hidden')) {
            loaderOverlay.classList.add('hidden');
            var v = document.getElementById('visu-panel');
            if (v) v.innerHTML = '<p style="color:#f00;padding:20px;">Délai dépassé (vérifier réseau ou console).</p>';
        }
    }, LOADER_TIMEOUT_MS);

    Promise.all([
        fetch('html/visu_radiatif.html?v=' + window.VERSION_FICHIERS).then(function (r) { return r.text(); }),
        fetch('html/scie_radiatif.html?v=' + window.VERSION_FICHIERS).then(function (r) { return r.text(); }),
        fetch('html/bench_panel.html?v=' + window.VERSION_FICHIERS).then(function (r) { return r.text(); }),
        window.ETATS_GARDES.lire()   // les états gardés (IndexedDB : asynchrone), lus avec les panneaux
    ]).then(function (results) {
        setLoaded(0);
        window.EMBARQUE.relireEtat();   // l'état gardé de l'hôte, la base lue
        var visuPanel = document.getElementById('visu-panel');
        var sciePanel = document.getElementById('scie-panel');
        var benchPanel = document.getElementById('bench-panel');
        if (visuPanel) visuPanel.innerHTML = results[0];
        if (sciePanel) sciePanel.innerHTML = results[1];
        if (benchPanel) benchPanel.innerHTML = results[2];
        return window.BILAN_LOADER.load(LOAD);
    }).then(function () {
        loaderDone = true;
        clearTimeout(timeoutId);
        hideLoader();
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initAfterLoad);
        } else {
            initAfterLoad();
        }
    }).catch(function (err) {
        loaderDone = true;
        clearTimeout(timeoutId);
        console.error('[loader_panels]', err);
        if (loaderOverlay) loaderOverlay.classList.add('hidden');
        var v = document.getElementById('visu-panel');
        if (v) v.innerHTML = '<p style="color:#f00;padding:20px;">Erreur chargement</p>';
    });

    // togglePlotAnim : définition dans organigramme/timeline.js (source unique ; pages sans ce loader, ex. scie_compute.html).

    // Clic sur un bouton époque = sans animation (via shell) ; ticTime remis à 0
    window.setEpochFromEpochButton = function (epochId) {
        if (window.DATA && window.DATA['🔘']) window.DATA['🔘']['🔘🎞'] = false;
        if (window.shell && window.shell.setState) {
            window.shell.setState({ animEnabled: false, epochId: epochId, ticTime: 0 });
        } else {
            window.syncToScie({ animEnabled: false, ticTime: 0 });
            if (typeof window.setEpoch === 'function') window.setEpoch(epochId);
        }
    };

    /** Redimensionne l'iframe scie à la hauteur de son contenu pour une seule barre de scroll (body index). */
    window.resizeScieIframe = function () {
        var iframe = document.getElementById('scie-iframe');
        if (!iframe || !iframe.contentDocument) return;
        try {
            var doc = iframe.contentDocument;
            var h = Math.max(doc.documentElement.scrollHeight, doc.body.scrollHeight, doc.body.offsetHeight || 0);
            iframe.style.height = (h + 8) + 'px';
        } catch (e) {}
    };

    // switchTab = proxy vers API_ONGLETS (v1.1.15). Mécanique (classList, body, shell, postMessage) externalisée en onShow/onHide des tabs (enregistrées plus bas, dans initAfterLoad).
    // Une fois l'ISS ouverte (premier calcul), elle reste le fond avec l'organigramme : les autres onglets déplient leur fenêtre,
    // ISS les replie toutes (fenetres.js).
    window.switchTab = function (name) {
        if (window.API_ONGLETS.getCurrentTab() === 'iss') { window.FENETRES.montrer(name === 'iss' ? null : name); return; }
        window.API_ONGLETS.showTab(name);
    };

    // onShow spécifiques aux tabs (factorisation de l'ancien switchTab). Appelés par API_ONGLETS après .active + shell.setCurrentPanel.
    function onShowVisu() {
        window.ONGLETS_GRAPHE.spectreVisible(true);
        if (window.shell && window.shell.setCurrentPanel) window.shell.setCurrentPanel('visu');
        if (typeof window.dispatchEvent === 'function') window.dispatchEvent(new Event('resize'));
        if (window.DATA['📊'] !== undefined) window.projectToVisu(window.DATA);   // un spectre calculé ou remis (demarrage.js)
    }
    function onShowScie() {
        window.ONGLETS_GRAPHE.spectreVisible(false);
        window.afficherDetailsOrganigramme(true);   // onglet Science = ⚗ DETAILS (main.js)
        if (window.shell && window.shell.setCurrentPanel) window.shell.setCurrentPanel('scie');
        window.synchroniserScie();
    }
    /** Page Science (iframe) : état de la frise et dernier calcul, convergence, hauteur (onglet Science, fenêtre Science). */
    window.synchroniserScie = function () {
        var iframe = document.getElementById('scie-iframe');
        if (iframe && iframe.contentWindow) {
            var epochId = (window.DATA && window.DATA['📜'] && window.DATA['📜']['🗿']) || (window.SYNC_STATE && window.SYNC_STATE.epochId) || '⚫';
            var animEnabled = (window.SYNC_STATE && window.SYNC_STATE.animEnabled !== undefined) ? window.SYNC_STATE.animEnabled : false;
            var ticTime = (window.SYNC_STATE && window.SYNC_STATE.ticTime !== undefined) ? window.SYNC_STATE.ticTime : 0;
            try {
                iframe.contentWindow.postMessage({ type: 'sync:state', payload: { epochId: epochId, animEnabled: animEnabled, ticTime: ticTime } }, '*');
            } catch (e) {}
            var dataToSend = (window.DATA && window.DATA['🧮']) ? window.DATA : (window._lastComputePayloadForScie && window._lastComputePayloadForScie.DATA) ? window._lastComputePayloadForScie.DATA : null;
            if (dataToSend) {
                try { iframe.contentWindow.postMessage({ type: 'compute:done', DATA: dataToSend }, '*'); } catch (e) {}
            }
            if (window.shell && window.shell.restoreConvergenceToScie) window.shell.restoreConvergenceToScie();
            // Synchrone: éviter setTimeout (debug/trace plus lisible, pas d'effet de bord timing).
            window.resizeScieIframe();
        }
    };
    // Milankovitch, Histoire, Bench : iframes autonomes dans la zone du graphe ; rien à synchroniser.
    function onShowMilankovitch() { window.ONGLETS_GRAPHE.spectreVisible(false); }
    function onShowBench() { window.ONGLETS_GRAPHE.spectreVisible(false); }
    function onShowHistoire() {
        window.ONGLETS_GRAPHE.spectreVisible(false);
        window.ONGLETS_GRAPHE.entrerHistoire();   // titre et organigramme cachés (onglets_graphe.js)
    }
    function onHideHistoire() { window.ONGLETS_GRAPHE.sortirHistoire(); }
    function onShowISS() {
        window.ONGLETS_GRAPHE.spectreVisible(false);
        window.afficherWattsOrganigramme(true);   // onglet ISS = 🛰 OBSERVATIONS (main.js)
        window.ONGLETS_GRAPHE.entrerPleinePageISS();
        window.ONGLETS_GRAPHE.chargerISS();
    }
    function onHideISS() { window.ONGLETS_GRAPHE.sortirPleinePageISS(); }
    /** Le spectre est-il à l'écran ? Non sous un autre onglet (spectre-cache, onglets_graphe.js) : alors aucun appel
     *  au plot (courbes, canvas, dégradé, légende) — onShowVisu redessine au retour. */
    window.spectreAffiche = function () {
        return !document.querySelector('#visu-panel .plot-container-wrapper').classList.contains('spectre-cache');
    };

    function initAfterLoad() {
        if (typeof window.initCharsForDisplay === 'function') window.initCharsForDisplay();
        // Crash-first: le traceur DOIT exister si debug.js est chargé.
        window.installFunctionTraces();
        // Enregistrement des onglets (v1.1.15). registerTab est idempotent ; showTab s'appuie dessus.
        // Crash-first : API_ONGLETS doit exister (chargé en tête de SCRIPTS).
        // Zone du graphe spectral : les panneaux des autres onglets s'y posent (visu est injecté à ce stade).
        window.ONGLETS_GRAPHE.brancher();
        window.API_ONGLETS.registerTab({ id: 'visu', buttonId: 'tab-visu', panelId: 'visu-panel', onShow: onShowVisu });
        window.API_ONGLETS.registerTab({ id: 'scie', buttonId: 'tab-scie', panelId: 'scie-panel', onShow: onShowScie });
        window.API_ONGLETS.registerTab({ id: 'tuning', buttonId: 'tab-tuning', panelId: 'tuning-panel', onShow: onShowBench });
        window.CALCULS_FENETRE.monter();
        window.TUNING_FENETRE.monter();
        window.API_ONGLETS.registerTab({ id: 'bench', buttonId: 'tab-bench', panelId: 'bench-panel', onShow: onShowBench });
        window.API_ONGLETS.registerTab({ id: 'milankovitch', buttonId: 'tab-milankovitch', panelId: 'milankovitch-panel', onShow: onShowMilankovitch });
        // v1.1.36 : onglet Histoire (histoire.html, iframe standalone comme Milankovitch)
        window.API_ONGLETS.registerTab({ id: 'histoire', buttonId: 'tab-histoire', panelId: 'histoire-panel', onShow: onShowHistoire, onHide: onHideHistoire });
        // Onglet ISS : dnavatar.org/pages/ISS en iframe, même zone et même effet (spectre caché) que Milankovitch.
        window.API_ONGLETS.registerTab({ id: 'iss', buttonId: 'tab-iss', panelId: 'iss-panel', onShow: onShowISS, onHide: onHideISS });
        window.DEMARRAGE.onglets();   // le démarrage (page seule) attendait les onglets
        // Onglet ISS par défaut. Page seule : ouvert AVANT le premier calcul, avec sa fenêtre Spectrale (demarrage.js).
        // Embarquée (static/ui/embarque.js) : au premier calcul — pas de fenêtre, Atmosphère dépliée (Energies : onShowISS),
        // l'hôte prévenu.
        if (window.EMBARQUE.hote !== null) {
            var ouvrirISSAuDepart = function () {
                window.IO_LISTENER.off('compute:done', ouvrirISSAuDepart);
                window.switchTab('iss');
                window.afficherDetailsOrganigramme(window.EMBARQUE.atmosphere);   // ?atmosphere=0 : repliée
                window.afficherWattsOrganigramme(window.EMBARQUE.energies);       // ?energies=0 : repliés (onShowISS les dépliait)
                if (window.EMBARQUE.emissions === null) window.EMBARQUE.pret();
                else window.SCENARIO_HOTE.demarrer();   // aujourd'hui → 2300, ses émissions (prête au bout)
            };
            window.IO_LISTENER.on('compute:done', ouvrirISSAuDepart, 'loader_panels:issParDefaut');
        }
        if (typeof window.configOrganigramme !== 'undefined' && typeof window.TIMELINE !== 'undefined') {
            if (window.DEBUG_TIMELINE_HIDDEN) {
                try {
                    var dbg = window.TIMELINE
                        .filter(function (it) { return it && it['📅']; })
                        .map(function (it) { return it['📅'] + ':' + (it.hidden ? 'hidden' : 'show'); })
                        .join(', ');
                    if (typeof window.pdTrace === 'function') window.pdTrace('initAfterLoad', 'loader_panels.js', 'TIMELINE epochs=' + dbg);
                } catch (e) {}
            }
            // L'index des époques est construit par l'API (configTimeline.js v1.4.89, window.epochIndex).
            // Il était fabriqué ici, ce qui obligeait API_BILAN/geology à lire configOrganigramme.timeline.
            // On garde la propriété : le rendu (main.js, events.js) la lit encore.
            window.configOrganigramme.timeline = window.epochIndex();
        }
        var lastComputePayload = null;
        var COMPUTE_TIC_SEGMENTS = 12;
        var _computeTicIndex = 0;
        window.COMPUTE_LOADER = {
            avanceTic: function () {
                var ring = document.querySelector('#compute-tic-loader .compute-tic-loader__ring');
                if (!ring) return;
                _computeTicIndex = (_computeTicIndex + 1) % COMPUTE_TIC_SEGMENTS;
                var filledDeg = _computeTicIndex * (360 / COMPUTE_TIC_SEGMENTS);
                ring.style.background = 'conic-gradient(#22c55e 0deg, #22c55e ' + filledDeg + 'deg, #888 ' + filledDeg + 'deg, #888 360deg)';
                ring.offsetHeight;
            },
            /** Une respiration du moteur ('respiration' { n, cycle, phase, etape }) : l'anneau avance d'une case, le compteur dit le
             *  cycle (« Init » avant le premier pas radiatif). */
            respiration: function (p) {
                window.COMPUTE_LOADER.avanceTic();
                const texte = (p.phase === 'Init' ? 'Init' : 'cycle ' + p.cycle) + ' · ' + p.etape;
                document.querySelectorAll('.compute-compteur').forEach(function (el) { el.textContent = texte; });
            },
            show: function () {
                _computeTicIndex = 0;
                document.querySelectorAll('.compute-compteur').forEach(function (el) { el.textContent = ''; });
                var overlay = document.getElementById('calculation-overlay');
                var orgOverlay = document.getElementById('organigram-calculation-overlay');
                var fluxDiagram = document.getElementById('flux-diagram');
                var loaderEl = document.getElementById('compute-tic-loader');
                var ring = document.querySelector('#compute-tic-loader .compute-tic-loader__ring');
                if (overlay) overlay.style.display = 'flex';
                /* Dernier enfant de #flux-diagram : au-dessus des cellules (z-index inline) et des labels .flux-label */
                if (orgOverlay && fluxDiagram && orgOverlay.parentNode !== fluxDiagram) {
                    fluxDiagram.appendChild(orgOverlay);
                }
                if (orgOverlay) {
                    orgOverlay.style.display = 'flex';
                    orgOverlay.setAttribute('aria-hidden', 'false');
                }
                document.body.classList.add('compute-loading');
                document.documentElement.classList.add('compute-loading');
                loaderEl.style.display = 'flex';
                if (ring) ring.style.background = 'conic-gradient(#888 0deg, #888 360deg)';
            },
            hide: function () {
                var overlay = document.getElementById('calculation-overlay');
                var orgOverlay = document.getElementById('organigram-calculation-overlay');
                var wrap = document.querySelector('.flux-diagram-wrapper');
                if (overlay) overlay.style.display = 'none';
                if (orgOverlay) {
                    orgOverlay.style.display = 'none';
                    orgOverlay.setAttribute('aria-hidden', 'true');
                    if (wrap && orgOverlay.parentNode === document.getElementById('flux-diagram')) {
                        wrap.appendChild(orgOverlay);
                    }
                }
                document.body.classList.remove('compute-loading');
                document.documentElement.classList.remove('compute-loading');
            }
        };
        const IO_LISTENER = window.IO_LISTENER;
        IO_LISTENER.on('cycleCalcul', function () {
                var D = window.DATA;
                var albedoIn = (D && D['🪩']) ? D['🪩']['🍰🪩📿'] : null;
                try { window.ORG.updateFluxLabels('cycleCalcul'); } catch (e) { console.error('[cycleCalcul] updateFluxLabels', e); }
                var el = document.querySelector('[data-id="albedo_percent"]');
            }, 'loader_panels');
        IO_LISTENER.on('compute:progress', function (payload) {
                /*
                 * ============================================================
                 * BRIDGE UI du flux spectral
                 * ============================================================
                 * Ce listener est le maillon UI du bridge anim+visu_.
                 *
                 * Entrée :
                 * - compute:progress émis par calculations_flux.js avec
                 *   un payload contenant result + CO2_fraction + iteration
                 *
                 * Rôle :
                 * - en visu_ + anim : dessiner IMMÉDIATEMENT ce cycle via
                 *   displayDichotomyStep(...)
                 * - ne PAS remplacer par un simple emit('cycleCalcul')
                 * - ne PAS retirer payload.result du contrat
                 *
                 * Sortie :
                 * - displayDichotomyStep() finira par émettre plot:drawn
                 * - c'est cet ack qui débloque la reprise du calcul côté API
                 *
                 * Hors visu_ + anim :
                 * - on garde le chemin léger emit('cycleCalcul')
                 * ============================================================
                 */
                if (window.spectreAffiche()) {
                    window.VISU_DICHO.displayDichotomyStep(payload.CO2_fraction, payload.T0, payload.result, payload.iteration, payload.isInitial);
                    return;
                }
                IO_LISTENER.emit('cycleCalcul');
            }, 'loader_panels');
        IO_LISTENER.on('compute:done', function (payload) {
                var albedoIn = (payload && payload.DATA && payload.DATA['🪩']) ? payload.DATA['🪩']['🍰🪩📿'] : null;
                if (payload && payload.DATA) {
                    lastComputePayload = payload;
                    window._lastComputePayloadForScie = payload;
                    // Mettre à jour le DOM visu (comme setEpoch après getMasses) pour que les labels reflètent DATA après une action (météorite, tic, etc.)
                    window.ORG.updateFluxLabels('ProcessFinished');
                }
                // Envoi vers panel actif via shell.dataInput (sync_panels/runComputeInParent) ; plus de postMessage ici
            }, 'loader_panels');
        IO_LISTENER.on('flux:lastDrawn', function () {
                window.COMPUTE_LOADER.hide();
            }, 'loader_panels');
        // Terre redessinée : le bandeau tombe, sauf pendant un calcul (un passage d'époque au milieu du calcul, le 🎢 de la
        // frise) : flux:lastDrawn le cache à sa fin.
        IO_LISTENER.on('three:runStart', function () {
                if (!window.SYNC_STATE.calculationInProgress) window.COMPUTE_LOADER.hide();
            }, 'loader_panels');
        // Mettre à jour les actions 🕰 (météorite, impact, etc.) après injection du contenu visu
        if (typeof window.updateEpochActions === 'function') {
            window.updateEpochActions();
        }
        var scieIframe = document.getElementById('scie-iframe');
        window.addEventListener('message', function (event) {
            var iframe = document.getElementById('scie-iframe');
            var fromScieIframe = iframe && event.source === iframe.contentWindow;
            if (fromScieIframe && event.data && event.data.type === 'scie:contentUpdated') {
                window.resizeScieIframe();
                return;
            }
            if (event.data && event.data.type === 'cycleCalcul') {
                var fromOurIframe = fromScieIframe;
                if (fromOurIframe && event.data.DATA && window.DATA) {
                    // Crash-first: si l'iframe scie_ tente d'injecter DATA pendant un calcul parent,
                    // on veut le voir immédiatement (sinon divergence silencieuse search vs index).
                    if (window.SYNC_STATE && window.SYNC_STATE.calculationInProgress) {
                        throw new Error('❌ [loader_panels.js] cycleCalcul reçu depuis scie_ pendant calculationInProgress=true (écrasement DATA probable)');
                    }
                    var src = event.data.DATA;
                    ['🧮', '🪩', '🫧', '💧', '📛', '📜', '📊'].forEach(function (k) {
                        if (src[k]) {
                            if (!window.DATA[k]) window.DATA[k] = {};
                            Object.keys(src[k]).forEach(function (k2) { window.DATA[k][k2] = src[k][k2]; });
                        }
                    });
                    if (event.data.h2oVaporPercent != null) window.RUNTIME_STATE.h2oVaporPercent = event.data.h2oVaporPercent;
                    window.UI_STATE.waterVaporEnabled = window.RUNTIME_STATE.h2oVaporPercent > 0;
                    window.syncEpochFromTimelinePointer();
                    const fpsOk = (window.RUNTIME_STATE.fps >= window.UI_STATE.FPSalert);
                    if (fpsOk) {
                        try { window.ORG.updateFluxLabels('cycleCalcul'); } catch (e) { console.error('[cycleCalcul] updateFluxLabels', e); }
                    }
                }
            }
        });
        // Science chargée : le dernier calcul, s'il y en a un. Le premier calcul n'est pas lancé d'ici : c'est le clic ⚫ du
        // démarrage (demarrage.js), qui attend l'ISS et sa Terre.
        function sendComputeToScie() {
            if (lastComputePayload && lastComputePayload.DATA && scieIframe.contentWindow) {
                try { scieIframe.contentWindow.postMessage({ type: 'compute:done', DATA: lastComputePayload.DATA }, '*'); } catch (e) {}
            }
        }
        var initialComputeScheduled = false;
        function scheduleInitialCompute() {
            if (initialComputeScheduled) return;
            initialComputeScheduled = true;
            window.syncToScie({ epochId: '⚫', animEnabled: false, ticTime: 0 });
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    setTimeout(function () { sendComputeToScie(); }, 250);
                });
            });
        }
        scieIframe.addEventListener('load', scheduleInitialCompute);
        window.syncToScie({ epochId: '⚫', animEnabled: false, ticTime: 0 });
        if (scieIframe.contentDocument && scieIframe.contentDocument.readyState === 'complete') {
            scheduleInitialCompute();
        }
        // Garantir [4] après [3] : déclencher le 1er calcul même si l'iframe n'a pas encore émis load (évite de le rater).
        // SYNC_STATE.hotePret se pose au premier clic sur ⚫ (main.js), qui pose l'état que ce calcul lit.
        scheduleInitialCompute();
        initTipeeeRollover();
        // Forcer resize au chargement : layout, plot et flux se calibrent correctement
        // (switchTab ne dispatch resize que lors d'un changement d'onglet manuel)
        window.dispatchEvent(new Event('resize'));
    }

    function initTipeeeRollover() {
        var tipeeeButtons = document.querySelectorAll('.tipeee-btn');
        tipeeeButtons.forEach(function (button) {
            var hoverTimeout = null;
            var isHovered = false;
            button.addEventListener('mouseenter', function () {
                isHovered = true;
                // UX : 500ms avant affichage hover (éviter flash au survol rapide)
                hoverTimeout = setTimeout(function () {
                    if (isHovered) button.classList.add('hover-active');
                }, 500);
            });
            button.addEventListener('mouseleave', function () {
                isHovered = false;
                if (hoverTimeout) { clearTimeout(hoverTimeout); hoverTimeout = null; }
                button.classList.remove('hover-active');
            });
        });
    }
})();
