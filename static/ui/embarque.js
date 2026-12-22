// File: CO2/static/ui/embarque.js
// Desc: La page embarquée par-dessus la Terre d'une autre (?hote=<nom>, ex. ?hote=tamagoshi : DNA Tamagoshi, sa Terre aux
//       créatures) : l'onglet ISS SANS sa page ISS — la Terre est celle de l'hôte, qui relaie ses messages iss:terre en
//       coordonnées de cette page (onglets_graphe.js poserTerreISS) et reçoit les cartes de l'époque (message co2:cartes, au
//       lieu de iss:cartes) pour les poser sur sa Terre. Restent la frise et l'organigramme, Energies et Atmosphère dépliés ;
//       ni onglets, ni fenêtres, ni pied de page, ni fond : transparente, la souris ne la prend que sur ses boutons
//       (index-shell.css, html.embarque). Prête (ISS ouverte au premier calcul, loader_panels.js), elle le dit à l'hôte
//       (co2:pret). ?miroir : l'organigramme en symétrie d'axe vertical, à DROITE de la Terre (configOrganigramme.js
//       TERRE_ECRAN.miroir, html.miroir). Chargé dans <head>, avant tout le reste : la config de l'organigramme le lit à sa
//       construction.
// Version 1.41.0 — ETAT_VERSION 86 : 🧯 dans DATA (🫧🍰🫧🧯, 🫧🍰🫧💥, 🫧🍰🧯💥, 📛🍰📛🧯 / 🧲📛🧯), 📜🔺⚖️🏭🕰 (science de ⚗).
// Version 1.40.0 — ETAT_VERSION 84 : 📐 min∂ par défaut, six jauges neutres pour 2000 à 14,2 °C. fiche : API_BILAN/doc/WIP/r213_tropopause_zones.md § Étape 34.
// Version 1.39.0 — ETAT_VERSION 83 : jauges par défaut 📐 retouché (six jauges neutres).
// Version 1.38.0 — ETAT_VERSION 82 : six gaz de l'EESC dans l'écart des gaz halogénés (ozone stratosphérique après 2025).
// Version 1.37.0 — ETAT_VERSION 81 : jauges par défaut 📐, composantes 100/0/52/53/77/0.
// Version 1.36.0 — ETAT_VERSION 80 : jauges par défaut 100/55/38,5/38,5/53,5/59,5.
// Version 1.35.0 — ETAT_VERSION 79 : jauges par défaut 100/55/35/35/50/58.
// Version 1.34.0 — ETAT_VERSION 78 : clic mesuré de 2000 en ⛽, SSP3-7.0 en 🧱.
// Version 1.33.0 — ETAT_VERSION 77 : jauges par défaut 100/55/40/40/55/60.
// Version 1.32.0 — ETAT_VERSION 76 : défaut = sortie exacte de 🧮 compenser (⚖️ 100 %).
// Version 1.31.0 — ETAT_VERSION 75 : jauges par défaut de 🧮 compensation.
// Version 1.30.0 — ETAT_VERSION 74 : progression gardée à l'arrivée du calcul.
// Version 1.29.0 — ETAT_VERSION 73 : bouton SSP2-4.5 remis en 🌈.
// Version 1.28.0 — ETAT_VERSION 72 : boutons de 📱 renommés, états d'époque refaits.
// Version 1.27.0 — ETAT_VERSION 71 : jauges par défaut relevées à l'écran (⚖️ 90 %).
// Version 1.26.0 — ETAT_VERSION 70 : jauges par défaut du réglage par composantes (⚖️ 93 %).
// Version 1.25.0 — ETAT_VERSION 69 : jauges de 📡 calage CERES.
// Version 1.24.0 — ETAT_VERSION 68 : jauges par défaut du réglage par composantes.
// Version 1.23.0 — ETAT_VERSION 67 : humidité de surface 100 %.
// Version 1.22.0 — ETAT_VERSION 66 : jauges du profil.
// Version 1.21.0 — ETAT_VERSION 65 : jauges humidité 0 %, enclumes 0 %, neige 100 %.
// Version 1.20.0 — ETAT_VERSION 64 : une jauge par paramètre (16 clés dans 🎚️.baryByGroup).
// Version 1.19.0 — ETAT_VERSION 63 : l'intérieur vient de la graine d'époque (plus de courbe magma 🧲🌕〰️ dans l'état).
// Version 1.18.0 — ETAT_VERSION 62 : gaz halogénés dans le transfert et sur les boutons de 📱 (📜🔺🍰🧯) ; états d'époque de ce moteur.
// Version 1.17.0 — ETAT_VERSION 61 : boutons de 📱 en scénarios d'émissions (📜 sans 🔺⚖️🏭⏮) ; états d'époque du lot r197a (clics 1950 et 1975).
// Version 1.16.0 — ETAT_VERSION 60 : jauges 30 / 55 / 80, états d'époque de la chaîne du moteur en vigueur.
// Date: [December 16, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const p = new URLSearchParams(location.search);
    /** L'état de l'organigramme gardé d'un chargement à l'autre (garderEtat) ; sa version : à monter si le moteur change */
    const ETAT_CLE = 'co2_embarque_etat', ETAT_VERSION = 86;   // 86 : gaz halogénés dans DATA (🫧🍰🫧🧯, 🍰🫧💥, 🍰🧯💥 ; 📛🍰📛🧯), CO₂ du dernier clic (📜🔺⚖️🏭🕰) ; 84 : 📐 min∂, six jauges neutres pour 2000 à 14,2 °C depuis 🚂 ; 83 : défaut = 📐 retouché (λ humide, σ interface, forêt neige 60 ; nuages pôles 100 ; catabatique, vent Summit 85) ; 82 : gaz de l'EESC (CH₃CCl₃, halons, CH₃Br, CH₃Cl) dans 📜🔺🍰🧯 ; 81 : défaut = 📐, composantes 100/0/52/53/77/0 ; 80 : défaut = composantes 100/55/38,5/38,5/53,5/59,5 ; 79 : défaut = composantes 100/55/35/35/50/58 ; 78 : clic mesuré de 2000 ⛽, SSP3-7.0 🧱 ; 77 : défaut = composantes 100/55/40/40/55/60 (14,2 °C en 2000) ; 76 : défaut = sortie exacte de 🧮 compenser (⚖️ 100 %) ; 75 : jauges par défaut de 🧮 compensation ; 74 : la progression garde l'état d'arrivée (remis au F5 sans recalcul) ; 73 : bouton SSP2-4.5 remis en 🌈 ; 72 : boutons de 📱 renommés (🌐 🌈 ⛽ 🛢), états d'époque refaits ; 71 : jauges par défaut relevées à l'écran (⚖️ 90 %) ; 70 : jauges par défaut du réglage par composantes (⚖️ 93 %) ; 69 : jauges par défaut de 📡 calage CERES à 14,26 °C ; 68 : jauges par défaut du réglage par composantes (une clé par paramètre) ; 67 : humidité de surface 100 % ; 66 : famille PROFIL (λ, σ_I, latitude barocline, résidu σ₀ dans 🎚️.baryByGroup) ; 65 : humidité de surface 0 %, T des enclumes 0 %, neige 100 % (l'état gardé portait les anciennes jauges) ; 64 : une jauge par paramètre (🎚️.baryByGroup, 16 clés, 9 valeurs dans EARTH) ; 63 : intérieur dans la graine (🌕 sans 🧲🌕〰️) ; 62 : gaz halogénés (📜🔺🍰🧯) ; 61 : boutons de 📱 en scénarios d'émissions (📜 sans 🔺⚖️🏭⏮) ; 60 : jauges 30 / 55 / 80, états d'époque de la chaîne du moteur en vigueur ; 59 : ozone de la date (🔺🛡🫧, 🔺🛡🫧🛩), sulfate de 2025 porté par les tranches (📜.🔺⚖️✈), couche de mélange en montée ; 58 : océan profond en rampe exacte (🧮.🌡️⏮), gaz mesurés de 🛖/🚂 (N₂O porté), troposphère barocline, CO₂ du PETM ; 57 : moteur étapes 1–3 (Rayleigh entre nuages, GOCCP, stabilité humide), jauges 30 / 45 / 80 ; 56 : moteur de Fable remis (stratosphère globale, jauges 23 / 45 / 60) ; 52 : 📜 porte l'écart de N₂O des clics (🔺🍰🧪🍳) ; 51 : clic frise depuis l'état où la chaîne de clics arrive à l'époque (calottes portées, océan profond de 2000) ; 50 : jauges FROID 23 / CHAUD 45 / SUBTIL 60 ; 49 : banquise continue par cellule, lois du socle marin des calottes ; 48 : clics sur les extrema de la nouvelle cyan (dates changées, O₂ de 🪼 en montée) ; 47 : O₂ de 🪼 de Mills 2023, CH₄ de 🪼 en fraction ; 46 : CO₂ de PhanDA en pression partielle (racines et clics) ; 45 : encadrement méridien vérifié, air des calottes hors point fixe ; 44 : 2 000 bins dans toutes les phases, glace de mer en mélange λ ; 43 : bins par phase du solveur (CONFIG_COMPUTE signe 🧲🌕〰️ : tout changement de CONFIG_COMPUTE périme l'état gardé) ; 42 : courbe magma de 🔥 dans DATA (🌕.🧲🌕〰️) ; 41 : colonne d'ozone dans DATA (🫧.🛡) ; 40 : parts d'EDS de l'O₃ et du N₂O (📛🛡, 📛🍳) ; 39 : calottes par bilan d'énergie de surface saisonnier et vent de pente ; 38 : nuages par zone CALIPSO-GOCCP, gradient polaire barocline, bary 10/55/70 ; 37 : stratosphère de l'Hadéen convergée, pluie au-dessus des nuages bas ; 36 : cycle des terres à l'insolation locale, marcheStrates à pas local ; 35 : bary 13/40/70 par défaut, exposant ozone en jauge 🔀 ; 34 : 🪩🍰🟫 (sol nu humide) ; 33 : 📜🔺⚖️🫁 (O₂ porté par les clics) ; 32 : profil méridien des deux hémisphères
    /** EMBARQUE.hote : le nom de la page hôte, ou null (page seule) ; EMBARQUE.miroir : organigramme à droite de la Terre */
    window.EMBARQUE = {
        hote: p.get('hote'),
        miroir: p.has('miroir'),
        /** Émissions de l'hôte [kg CO₂] (?emis) : le scénario aujourd'hui → 2300 (scenario_hote.js) ; null : pas de scénario */
        emissions: p.has('emis') ? Number(p.get('emis')) : null,
        /** Energies (watts) et Atmosphère (détails) de l'organigramme, dépliés au départ (?energies=0, ?atmosphere=0 : repliés) */
        energies: p.get('energies') !== '0',
        atmosphere: p.get('atmosphere') !== '0',
        /** La version de tout état gardé (DATA) : celui de l'hôte (garderEtat) et la progression de la page seule
         *  (progression.js) ; un état d'une autre version est recalculé */
        etatVersion: ETAT_VERSION,
        /** L'état gardé de l'organigramme pour ces émissions { kg, v, DATA } (garderEtat), ou null : à recalculer */
        etatGarde: null,
        /** Garde l'état de l'organigramme (DATA, fin du scénario) pour les émissions kg : le prochain chargement le remet
         *  (IndexedDB : etats_gardes.js) */
        garderEtat: function (kg, DATA) {
            window.ETATS_GARDES.put(ETAT_CLE, JSON.stringify({ kg: kg, v: ETAT_VERSION, DATA: DATA }));
        },
        /** L'état gardé, s'il est celui de mes émissions (pas de voyage depuis) et de ce moteur → etatGarde ; une fois la
         *  base lue (loader_panels.js, ETATS_GARDES.lire avec ses fetch), avant le premier calcul */
        relireEtat: function () {
            // sans émissions (page seule, ou hôte sans scénario) : pas d'état de l'hôte (la page seule : progression.js)
            const s = window.EMBARQUE.emissions === null ? null : window.ETATS_GARDES.get(ETAT_CLE), e = s === null ? null : JSON.parse(s);
            if (e !== null && e.kg === window.EMBARQUE.emissions && e.v === ETAT_VERSION) window.EMBARQUE.etatGarde = e;
        },
        /** La page est prête (onglet ISS ouvert, scénario fait s'il y en a un) : l'hôte peut la montrer */
        pret: function () { window.parent.postMessage({ type: 'co2:pret' }, '*'); },
        /** Une respiration du calcul (sync_panels.js) : l'hôte reçoit co2:calcul { n, cycle, phase, etape, T_C } — de quoi tenir
         *  un compteur pendant qu'il attend co2:bilan. Page seule : rien. */
        calcul: function (p) {
            if (window.EMBARQUE.hote !== null) window.parent.postMessage({ type: 'co2:calcul', n: p.n, cycle: p.cycle, phase: p.phase, etape: p.etape, T_C: p.T_C }, '*');
        }
    };
    document.documentElement.classList.toggle('embarque', window.EMBARQUE.hote !== null);
    document.documentElement.classList.toggle('miroir', window.EMBARQUE.miroir);

    /** co2:hote { haut [px], disposition: { id: { angle [° à l'écran, y vers le bas], rayonPct } } } : l'éventail CO₂ / H₂O / CH₄
     *  se règle par methane (son pied) puis co2 (son ouverture), dans cet ordre (configOrganigramme.js). Reçu après co2:pret :
     *  l'organigramme existe. */
    function appliquerHote(m) {
        const T = window.TERRE_ECRAN, N = window.configOrganigramme.nodes;
        document.documentElement.style.setProperty('--hote-haut', m.haut + 'px');
        Object.keys(m.disposition).forEach(function (id) {
            const n = N.find(function (x) { return x.id === id; }), d = m.disposition[id];
            n.theta = T.depuisEcran(d.angle * Math.PI / 180);
            n.rayonPct = d.rayonPct;
        });
        window.ONGLETS_GRAPHE.placer();
        window.ZOOM_TERRE.redessiner();
        window.dispatchEvent(new Event('resize'));   // la disposition validée : tout ce qui suit le cadre se remet en page
        // le redessin se fait à la trame suivante (zoom_terre.js changer) : posée une trame après, l'hôte peut la montrer
        requestAnimationFrame(function () {
            requestAnimationFrame(function () { window.parent.postMessage({ type: 'co2:pose' }, '*'); });
        });
    }
    /** co2:affichage { energies, atmosphere } : Energies (watts) et Atmosphère (détails) dépliés ou repliés (main.js), puis
     *  l'organigramme remis en page */
    function affichage(m) {
        window.afficherWattsOrganigramme(m.energies);
        window.afficherDetailsOrganigramme(m.atmosphere);
        window.dispatchEvent(new Event('resize'));
    }
    // la Terre de l'hôte (iss:terre relayé) : son abscisse pour Energies / Atmosphère, posés dessous (--terre-cx, index-shell.css)
    window.addEventListener('message', function (e) {
        if (e.source === window.parent && e.data.type === 'co2:hote') appliquerHote(e.data);
        if (e.source === window.parent && e.data.type === 'co2:affichage') affichage(e.data);
        if (e.source === window.parent && e.data.type === 'co2:emissions') window.SCENARIO_HOTE.emettre(e.data.kg);
        if (e.source === window.parent && e.data.type === 'iss:terre') document.documentElement.style.setProperty('--terre-cx', e.data.cx + 'px');
    });
})();
