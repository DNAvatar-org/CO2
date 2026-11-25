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
// Version 1.8.8
// - 1.8.8 (2026-11-25): ETAT_VERSION 25 — mer pesée par sa part de mer, terre d'avant 540 Ma hors des pôles (C50) ; 24 : calottes (C49).
// - 1.8.7 (2026-11-24): ETAT_VERSION 23 — CO₂ et CH₄ interpolés en log (C47).
// - 1.8.6 (2026-11-18): ETAT_VERSION 22 — effet direct des aérosols, nuages moyens WBF, FROID 60 (C44–C46).
// - 1.8.5 (2026-11-18): ETAT_VERSION 21 — nuages bas selon T (C43).
// - 1.8.4 (2026-11-17): ETAT_VERSION 20 — phase mesurée (Hu 2010, C40).
// - 1.8.3 (2026-11-17): ETAT_VERSION 19 — nuages moyens à leur phase (C40).
// - 1.8.2 (2026-11-17): ETAT_VERSION 18 — moteur changé (sulfate industriel en panache, C39).
// - 1.8.1 (2026-11-16): ETAT_VERSION 17 — moteur changé (océan profond 🧮.🌡️🌊, C34–C37) : les états gardés sont recalculés.
// - 1.8.0 (2026-11-16): co2:calcul à chaque respiration du calcul (compteur de cycles chez l'hôte).
// - 1.7.3 (2026-11-15): ETAT_VERSION 16 — moteur changé (concentration de la banquise, seuil de la stratosphère à l'Init).
// - 1.7.2 (2026-11-07): ETAT_VERSION 15 — moteur changé (nuages hauts et bas mesurés, stratosphère, Init du solveur).
// - 1.7.1 (2026-11-06): ETAT_VERSION 14 — moteur changé (stratosphère, O₃, N₂O, MT_CKD) : les états gardés sont recalculés.
// - 1.7.0 (2026-11-05): l'état gardé dans IndexedDB (etats_gardes.js), plus localStorage — partagé par tout le site, plein, il
//   lançait QuotaExceededError ; relu par relireEtat (loader_panels.js, la base lue avec ses fetch).
// - 1.6.3 (2026-11-04): ETAT_VERSION 13 — 📜🔺⚖️🏭⏮, l'émission de la tranche précédente de 📱 (clics.js 1.5.0).
// - 1.6.2 (2026-11-04): ETAT_VERSION 12 — la progression garde l'état au départ du dernier calcul (progression.js 1.3.0).
// Date: 2026-11-16
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const p = new URLSearchParams(location.search);
    /** L'état de l'organigramme gardé d'un chargement à l'autre (garderEtat) ; sa version : à monter si le moteur change */
    const ETAT_CLE = 'co2_embarque_etat', ETAT_VERSION = 25;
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
