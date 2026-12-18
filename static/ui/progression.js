// File: CO2/static/ui/progression.js
// Desc: La progression calculée, gardée d'un chargement à l'autre (F5) : l'état à l'ARRIVÉE du dernier calcul de
//       l'interface hors run — DATA entier (📜 y porte l'époque, la date, le curseur des clics) et les puits de carbone,
//       hors DATA — puis la courbe verte d'Histoire, les messages histoire:calcul depuis le
//       dernier clic sur la frise (bench_pilote.js). Dans IndexedDB (etats_gardes.js) : DATA pèse ~235 Ko en JSON, loin des
//       4 Ko d'un cookie, et localStorage, partagé par tout le site, n'avait plus la place. Au chargement, le ⚫ que main.js clique est écarté avant son premier pas (ABORT_COMPUTE) ; à sa place, l'état
//       d'arrivée est remis SANS calcul et montré comme à la fin d'un calcul (afficherCalcul) : le spectre, l'organigramme,
//       la date et la courbe verte sont ceux du dernier calcul.
//       Le curseur de la frise suit 📜 (organigramme/timeline.js updateTimeline). Sans progression gardée (première visite),
//       c'est l'état de 2025 livré avec la page (etat_2025.js) qui est remis : on arrive en 2025, sans calcul. Page seule : embarquée, l'hôte a son état gardé (embarque.js garderEtat), remis
//       par poser (scenario_hote.js).
// Version 1.8.0 — reprendre : un état entier remis (le 🎢 de la frise).
// Version 1.7.0 — première visite : l'état de 2025 livré avec la page (etat_2025.js), plus le calcul de ⚫ ; la frise ⚫ est
//                 une progression comme une autre (gardée).
// Version 1.6.0 — au F5, l'état d'arrivée du dernier calcul remis sans recalcul (plus l'état de départ refait).
// Version 1.5.0 — un état remis réécrit ses jauges (TUNING.fillDataTuningFromBary : 9 valeurs vivent dans EARTH).
// Version 1.4.0
// - 1.4.0 : gardée dans IndexedDB (ETATS_GARDES, etats_gardes.js), plus localStorage — plein (tout le site s'y partage
//           ~5 millions de caractères), setItem lançait QuotaExceededError.
// - 1.3.0 : au chargement, le ⚫ écarté et le dernier calcul refait depuis son état de départ (plus l'état d'arrivée remis).
// - 1.2.0 : les puits de carbone gardés avec DATA (réservoirs, stocks) : le calcul refait absorbe le même CO₂.
// Date: 2026-11-05
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.PROGRESSION = (function () {
    'use strict';
    const CLE = 'co2_progression';
    /** Les messages histoire:calcul depuis le dernier départ (clic sur la frise), dans l'ordre : Histoire en refait la
     *  courbe verte et son dernier point (static/histoire/main.js). null avant le premier calcul de la page. */
    let calculs = null;
    /** La progression du chargement précédent, à remettre à la place du ⚫ écarté ; null : aucune, ou déjà remise */
    let aRemettre = null;

    /** La progression à remettre au chargement { v, arrivee: { DATA, puits }, calculs } : celle du chargement précédent, sinon
     *  (première visite, ou gardée par un autre moteur : EMBARQUE.etatVersion) l'état de 2025 livré avec la page
     *  (etat_2025.js, engendré par scripts/bench_headless/etat_2025.py). null seulement si ce fichier est d'un autre moteur :
     *  le ⚫ est alors calculé. */
    function gardee() {
        const s = window.ETATS_GARDES.get(CLE), g = s === null ? null : JSON.parse(s), v = window.EMBARQUE.etatVersion;
        if (g !== null && g.v === v) return g;
        if (window.ETAT_2025.v !== v) console.error('[progression] etat_2025.js est de la version ' + window.ETAT_2025.v + ', le moteur de la ' + v + ' : relancer scripts/bench_headless/etat_2025.py');
        return window.ETAT_2025.v === v ? window.ETAT_2025 : null;
    }

    /** L'état des puits de carbone, hors DATA (leur découpage en réservoirs et stocks, que DATA ne porte qu'en totaux :
     *  ocean/sinks_ocean.js, land/sinks_land.js) : sans lui, le clic suivant n'absorberait pas le même CO₂ */
    function puits() {
        return { ocean: window.OCEAN_SINK.boxesKg(), terre: window.LAND_SINK.etat() };
    }

    /** L'époque remise, en tête et sur la frise, comme setEpoch la pose à un clic sur la frise (main.js, qui lance aussi un
     *  calcul) : son bouton sélectionné, son nom, sa date de début (▶, comptée avant le présent). La date atteinte et le
     *  temps écoulé suivent 📜 (organigramme/timeline.js updateTimeline). */
    function montrerEpoque() {
        const DATA = window.DATA, GEOLOGY = window.GEOLOGY;
        const id = DATA['📜']['🗿'], E = GEOLOGY.getGeologicalPeriodByName(id);
        document.querySelectorAll('.epoch-btn, .epoch-text').forEach(function (b) { b.classList.toggle('selected', b.dataset.epoch === id); });
        document.getElementById('epoch-name').textContent = E.name;
        document.getElementById('epoch-start-time').textContent = window.formatYears(E.startYears > 0 ? -E.startYears : E.startYears);
    }

    /** Un état gardé remis dans DATA : ses groupes (comme BENCH.voir ; l'époque DATA['📅'] suit 📜👉), le nom de l'époque
     *  relu de la frise et montré, la glace que lit l'éclairage de la Terre (la copie que fait le moteur,
     *  h2o/calculations_h2o.js), l'organigramme redessiné. Seulement quand aucun calcul n'est en cours : un calcul qui
     *  tournerait après repartirait de son époque (api.js prepare) sur cet état. */
    function poserEtat(E) {
        const DATA = window.DATA, ORG = window.ORG, RUNTIME_STATE = window.RUNTIME_STATE;
        for (const k of Object.keys(E)) DATA[k] = E[k];
        window.TUNING.fillDataTuningFromBary();   // les jauges de l'état écrivent aussi leurs valeurs tenues par EARTH (tuning.js)
        window.syncEpochFromTimelinePointer();   // 🗿 et le nom de l'époque (RUNTIME_STATE.currentEpochName) depuis 👉
        montrerEpoque();
        RUNTIME_STATE.h2oIceFractionFromCalculation = DATA['💧']['🍰💧🧊'];
        ORG.recreateNoyauRadiation();
        ORG.recreateTerreRadiation();
        ORG.generateArrows();
    }

    /** La progression gardée remise à la place du ⚫ écarté, sans calcul : les puits et l'état à l'arrivée de son dernier
     *  calcul, la page Science sur son époque (sync:state sans calcul, comme setEpoch), la courbe verte entière, puis
     *  l'interface comme à la fin d'un calcul. */
    function remettre(G) {
        const DATA = window.DATA, IO_LISTENER = window.IO_LISTENER;
        calculs = G.calculs;
        window.OCEAN_SINK.poserBoxesKg(G.arrivee.puits.ocean);
        window.LAND_SINK.poser(G.arrivee.puits.terre);
        poserEtat(G.arrivee.DATA);
        IO_LISTENER.emit('sync:state', { epochId: DATA['📜']['🗿'], animEnabled: DATA['🔘']['🔘🎞'], ticTime: DATA['📜']['📿💫'] });
        const histoire = document.getElementById('histoire-iframe').contentWindow;
        calculs.forEach(function (m) { histoire.postMessage(m, '*'); });
        window.ABORT_COMPUTE = false;
        window.afficherCalcul(true);
    }

    return {
        /** Un état entier { arrivee: { DATA, puits }, calculs } remis sans calcul, sa courbe verte comprise : le point orange
         *  d'avant une arrivée de la chaîne, que le 🎢 de la frise rejoue (orange_rejouer.js) */
        reprendre: remettre,
        /** Un état gardé remis sans calcul, l'interface comme à la fin d'un calcul (afficherCalcul) : l'état de l'hôte
         *  (scenario_hote.js restaurer) */
        poser: function (E) {
            poserEtat(E);
            window.afficherCalcul(true);
        },
        /** Début d'un calcul (bench_pilote.js debutCalcul) : son état de départ, gardé à sa fin. Le premier de la page (le
         *  ⚫ que main.js clique) : avec une progression gardée, il est écarté — le moteur s'arrête avant son premier pas
         *  (ABORT_COMPUTE) — et interrompu() remet la progression à sa place. Rend true pour le calcul écarté. */
        debut: function () {
            if (window.EMBARQUE.hote !== null) return false;   // embarquée : l'hôte a son état gardé
            if (calculs === null) {
                calculs = [];
                aRemettre = gardee();
                if (aRemettre !== null) { window.ABORT_COMPUTE = true; return true; }
            }
            return false;
        },
        /** Un calcul interrompu (bench_pilote.js apresCalcul) : le ⚫ écarté au chargement → la progression remise, et
         *  true ; false pour un calcul abandonné au profit d'un plus récent (rien à refaire). */
        interrompu: function () {
            if (aRemettre === null) return false;
            const G = aRemettre;
            aRemettre = null;
            remettre(G);
            return true;
        },
        /** Un calcul de l'interface hors run, son message Histoire envoyé (bench_pilote.js apresCalcul) : la progression
         *  gardée — l'état à son arrivée (DATA, puits) et la courbe verte. */
        calcul: function (msg) {
            if (window.EMBARQUE.hote !== null) return;
            calculs = msg.depart ? [msg] : calculs.concat([msg]);
            window.ETATS_GARDES.put(CLE, JSON.stringify({ v: window.EMBARQUE.etatVersion, arrivee: { DATA: window.DATA, puits: puits() }, calculs: calculs }));
        }
    };
})();
