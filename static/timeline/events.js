/* File: events.js - Gestion des événements de la timeline
 * Desc: Logique pour créer et gérer les boutons d'événements selon l'époque géologique
 * Version 1.8.0 — les images des boutons (☄️ 🎇, scénarios) suivent le bouton ⚛️/💈 : dessins = png, molécules = emoji.
 *   - v1.6.2: après 2025, titre « CHOIX POLITIQUE » au lieu de « EVENEMENT ».
 *   - v1.6.1: logo d'un scénario sans alt (il prenait la place de la bulle) ; la bulle courte le montre en grand.
 *   - v1.6.0: bouton de scénario de 📱 : son logo SSPn.png à la place de l'emoji.
 *   - v1.5.0: le bouton d'une tranche de 📱 annonce ce qu'il POSE (texts/epochs_alt2sec.js libelleTranche) : mesures de 2000 à
 *             2025, puis les émissions de son scénario.
 *   - v1.4.1: « FIN DE SIMULATION » sur deux lignes : sur une, le bord de #flux-diagram en coupait le F.
 *   - v1.4.0: époque à chemins (🦣) : un bouton par chemin au premier clic (🐾, 🦘), bulle = nom du chemin + durée.
 *   - v1.3.2: masse d'un ☄️ lue sur son entrée de séquence (CLICS.eauDuClic), elle change d'un clic à l'autre.
 * Date: 2026-12-15
 * Copyright 2026 DNAvatar.org - Arnaud Maignan
* logs :
 *   - v1.3.0: l'EFFET d'un clic vient de CLICS.jouer (API_BILAN/convergence/clics.js), la mécanique que joue aussi
 *     le banc : un seul gestionnaire jouerClic au lieu de 9 copies (☄️ ×4, 🎇 ×2, volcans ×2, tics ×5), qui ne
 *     s'accordaient pas (☄️ de 🔥 sans calcul et eau d'affichage ×10 « min 2,1 % », 🔺⚖️💧 jamais lu, voile
 *     posé par l'un et pas par l'autre). Passage d'époque = ce que rend CLICS.jouer : fin de
 *     tryEpochEndSkipAfterEvent, du clamp à « marge » TIMELINE_END_SLACK_MA (règle différente du moteur), du verrou
 *     et de checkDateEvents. 📱 : tranche = CLICS.trancheActive(). Ici ne reste que la présentation.
 *     Le bouton proposé = CLICS.prochaineAction (🕰.order de la config API) : fin de ACTION_BY_DATE (CO2).
 *   - v1.2.41: pas de clic affiché à 1 décimale (formatStepLabel partout, météorites comprises).
 * Copyright 2025 DNAvatar.org - Arnaud Maignan
 * Licensed under Apache License 2.0 with Commons Clause.
* See https://commonsclause.com/ for full terms.

 *   - Initial version: extraction de updateEpochActions depuis main.js
 *   - Corps noir météorite: masse via CLICS.eauDuClic (entrée de 🕰.order), id époque DATA['📜']['🗿'], getEpochDateConfig + runComputeInParent + 📿☄️
 *   - switch(epochId) ⚫/🔥/default; config unique ▶/◀/🔺🧲🌕💫; getEpochConfigById; applyHadeenFluxFromConfig; plus de corps-noir/hadeen
 *   - TicTime logo comme action pour toutes les époques; météorite de glace uniquement Corps noir (⚫) et Hadéen (🔥)
 *   - ⚫ sans TicTime (Météorite + Impact uniquement); default (Archéen+) TicTime affiché sans condition 🕰.💫
 */

// Core globals requis : addCustomTooltip, hideTooltip, togglePlotAnim (passage animé), updateTimeline,
// updateHadeenTexture, getLogoImageSrc, configOrganigramme, CLICS, IO_LISTENER, DATA, TIMELINE.

/** Titre de la cellule d'événements (#cell-timeline-scenario-logos) : « EVENEMENT », ou « FIN DE SIMULATION » sur
 *  deux lignes quand 📱 a atteint la borne de la frise (2300) et n'a plus rien à proposer — sur une, centrée sur la
 *  cellule, elle dépassait du bord gauche de #flux-diagram (overflow: clip), qui coupait le F. */
function setEventsHeading(text) {
    const h = document.querySelector('#cell-timeline-scenario-logos .flux-label.organigram-config-heading');
    if (h.innerHTML !== text) h.innerHTML = text;
}

/**
 * Tooltip d'un bouton d'événement, avec alt2sec VIVANT.
 * Le récit dépend de l'état courant (📿💫, masses, date) : il ne peut pas être figé à la création du bouton,
 * sinon une époque à plusieurs clics (🦣 : glaciaire → interglaciaire → glaciaire) raconte le premier clic
 * pour tous les suivants. buildEventAlt2sec est donc rejoué à chaque survol, avant que tooltips.js ne lise
 * data-alt2sec (il le lit dans son setTimeout, après le mouseenter).
 */
function addEventTooltip(el, eventKey, shortText) {
    el.setAttribute('data-event-key', eventKey);
    window.addCustomTooltip(el, shortText, window.buildEventAlt2sec(window.DATA['📜']['🗿'], eventKey));
    const refresh = function () {
        const txt = window.buildEventAlt2sec(window.DATA['📜']['🗿'], eventKey);
        if (txt) el.setAttribute('data-alt2sec', txt);
        else el.removeAttribute('data-alt2sec');
    };
    el.addEventListener('mouseenter', refresh);
    el.addEventListener('focus', refresh);
}

/** Pas d'un clic : +N ans sur l'échelle récente, sinon +X Ma (1 décimale). */
function formatStepLabel(stepMa) {
    if (stepMa < 0.001) return '+' + Math.round(stepMa * 1e6) + ' ans';
    if (stepMa < 1) return '+' + Math.round(stepMa * 1e3) + ' ka';
    return '+' + (Math.round(stepMa * 10) / 10) + ' Ma';
}

/** Masse en kg, notation scientifique : +6.8x10<sup>18</sup> kg. */
function formatMass(mass_kg) {
    const parts = mass_kg.toExponential(1).split('e');
    return '+' + parts[0] + 'x10<sup>' + parts[1].replace('+', '') + '</sup> kg';
}

// Masse en tonnes, avec un VRAI préfixe SI — les préfixes ne s'empilent pas : « kGt » n'existe pas
// (kilo × giga = téra, donc l'ancien « 320 kGT » se dit 320 Tt). 1 Gt = 10⁹ t = 10¹² kg.
//   Gt gigatonne 10¹² kg · Tt tératonne 10¹⁵ kg · Pt pétatonne 10¹⁸ kg · Et exatonne 10²¹ kg
function formatMassGT(mass_kg) {
    const paliers = [
        { seuil: 1e21, unite: 'Et' },
        { seuil: 1e18, unite: 'Pt' },
        { seuil: 1e15, unite: 'Tt' },
        { seuil: 1e12, unite: 'Gt' }
    ];
    for (const p of paliers) {
        if (mass_kg >= p.seuil) return '+' + (mass_kg / p.seuil).toFixed(1).replace(/\.?0+$/, '') + ' ' + p.unite;
    }
    return '+' + (mass_kg / 1e9).toFixed(1).replace(/\.?0+$/, '') + ' Mt';
}

/**
 * LE clic d'action de l'interface. L'effet sur l'état est celui de CLICS.jouer (le même que le banc) ;
 * ici seulement ce qui est propre à l'écran : bulle, axe Y, frise, texture, rendu des boutons, et le calcul
 * (config:applyThenCompute → runComputeInParent, en animation : T° présente conservée).
 * Fin d'époque atteinte (ou ⏩ de 🎇) : passage animé (togglePlotAnim → setEpoch → CLICS.passer → calcul).
 */
function jouerClic(key) {
    window.hideTooltip();
    window.FLUX.yAxisRecalcOnNextFinish = true;
    // Un clic d'événement est un tictime : la T présente est conservée (animation), comme au banc. Seul le clic sur
    // la frise repart de la graine (setEpochFromEpochButton remet 🔘🎞 à false).
    window.DATA['🔘']['🔘🎞'] = true;
    const r = window.CLICS.jouer(key);
    if (r.passage !== null) {
        // Plus de bouton pendant l'animation du curseur (~400 ms) : un second clic rejouerait sur l'époque quittée.
        document.getElementById('timeline-events-logos').innerHTML = '';
        window.togglePlotAnim();
        return;
    }
    window.IO_LISTENER.emit('config:applyThenCompute', { button: key });
    window.updateTimeline();
    window.updateHadeenTexture();
    window.updateEpochActions();
}

/** Un bouton d'action (rendu seul ; le clic va à jouerClic). ☄️ et 🎇 ont une image (charsImages), montrée en mode dessins
 *  (bouton ⚛️/💈, organigramme/pictos_gaz.js) ; en mode molécules, leur emoji. */
function boutonAction(key, cfg) {
    let court;
    let alt;
    if (key === '☄️') {
        const m = window.CLICS.eauDuClic();
        court = 'Météorite de glace<br>' + (m >= 1e12 ? formatMassGT(m) : formatMass(m)) + '<br>' + formatStepLabel(window.CLICS.pas(key)) + ' pour ce clic';
        alt = 'Météorite de glace ' + formatStepLabel(window.CLICS.pas(key));
    } else if (key === '🎇') {
        court = 'Impact majeur — crée la Lune';
        alt = '';
    } else if (window.CLICS.TICS.includes(key)) {
        alt = formatStepLabel(window.CLICS.pas(key));
        court = alt + ' pour ce clic';
        // Chemin d'une époque qui en offre (🐾, 🦘) : son nom d'abord (Alphabet), puis la durée de ce clic.
        const W = window.TIMELINE[window.DATA['📜']['👉']]['🕰'];
        if ('🛤' in W && key in W['🛤']) court = window.CHARS_DESC[key] + '<br>' + court;
    } else {
        // 🗻 / 🌋 : bulle = DESC du logo dans l'Alphabet (source unique), pas de texte par action.
        alt = window.CHARS_DESC[key];
        court = alt;
    }
    let el;
    if ((key === '☄️' || key === '🎇') && !window.pictosMolecules()) {
        el = document.createElement('img');
        el.src = window.getLogoImageSrc(key);
        el.className = 'btn-events organigram-logo organigram-action-logo';
    } else {
        el = document.createElement('button');
        el.type = 'button';
        el.className = 'icon-button btn-events organigram-logo organigram-action-logo';
        el.textContent = key;
    }
    el.alt = alt;
    addEventTooltip(el, key, court);
    el.addEventListener('click', function () { jouerClic(key); });
    return el;
}

/** Bouton d'une tranche de 📱 (⛽ mesuré de 2000 à 2025, puis 🌐 🌈 🏡 ⛽ 🛢) : ce que le clic pose, une ligne par grandeur
 *  (libelleTranche, texts/epochs_alt2sec.js). */
function boutonTranche(key, cfg) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'icon-button btn-events organigram-logo btn-year-indexed organigram-action-logo';
    el.textContent = key;
    // Scénario (après 2025) : son image s'il en a une (charsImages, alphabet_render.js), sinon son emoji ; son halo à la
    // couleur de sa courbe d'Histoire (organigramme.css, [data-scenario]).
    // Image en mode dessins seulement (bouton ⚛️/💈, organigramme/pictos_gaz.js) ; en mode molécules, l'emoji.
    const logo = window.pictosMolecules() ? null : window.getLogoImageSrc(key);
    if (window.CLICS.date() >= window.SCENARIOS_FUTUR.AN) {
        el.dataset.scenario = key;
        if (logo) {
            const img = document.createElement('img');
            img.src = logo;
            img.alt = '';   // un alt non vide prenait la place de la bulle du bouton
            img.className = 'logo-scenario';
            el.replaceChildren(img);
        }
        const c = window.SCENARIOS_FUTUR.BOUTONS[key].COULEUR;   // '#rrggbb' → « r, g, b »
        el.style.setProperty('--pulse-rgb', [1, 3, 5].map(function (i) { return parseInt(c.slice(i, i + 2), 16); }).join(', '));
    }
    el.alt = window.libelleTranche(key, cfg);
    // Bulle courte : la fiche du scénario, son logo (ou son emoji) en grand à gauche du libellé.
    const texte = key + ' ' + el.alt;
    const grand = logo ? '<img src="' + logo + '" alt="">' : '<span>' + key + '</span>';
    addEventTooltip(el, key, el.dataset.scenario
        ? '<div class="fiche-scenario">' + grand + '<div>' + texte + '</div></div>' : texte);
    el.addEventListener('click', function () { jouerClic(key); });
    return el;
}

/**
 * Les boutons d'action de l'époque courante — affichage seul, la séquence est la config de l'API :
 *  - 📱 : les actions de la tranche active (CLICS.trancheActive), « FIN DE SIMULATION » passé ◀ ;
 *  - sinon : l'action suivante de 🕰.order (CLICS.prochaineAction).
 */
window.updateEpochActions = function () {
    window.refreshTimelineEpochBounds();
    const eventsLogos = document.getElementById('timeline-events-logos');
    const W = window.TIMELINE[window.DATA['📜']['👉']]['🕰'];
    const parTranche = window.CLICS.parTranche();

    // 🎞 SKIP : masqué sur 📱 (pas d'époque suivante) et quand l'époque se traverse en un clic.
    document.getElementById('plot-anim-toggle').classList.toggle('plot-anim-toggle--scenario-hidden', parTranche || W.order.length <= 1);

    eventsLogos.innerHTML = '';
    eventsLogos.classList.toggle('year-indexed', parTranche);
    // Après 2025 (scénarios d'émissions) : les boutons sont des choix, pas des événements.
    setEventsHeading(parTranche && window.CLICS.date() >= window.SCENARIOS_FUTUR.AN ? 'CHOIX POLITIQUE' : 'EVENEMENT');

    if (parTranche) {
        const tranche = window.CLICS.trancheActive();
        if (tranche === null) {
            setEventsHeading('FIN DE<br>SIMULATION');
            return;
        }
        Object.keys(tranche).forEach(function (k) { eventsLogos.appendChild(boutonTranche(k, tranche[k])); });
        return;
    }
    // Époque à chemins (🕰.🛤, 🦣) : au premier clic, un bouton par chemin ; ensuite, la suite du chemin choisi.
    if ('🛤' in W && window.DATA['📜']['📿🕰'] === 0) {
        Object.keys(W['🛤']).forEach(function (k) { eventsLogos.appendChild(boutonAction(k, W[k])); });
        return;
    }
    const act = window.CLICS.prochaineAction();
    if (act !== undefined) eventsLogos.appendChild(boutonAction(act, W[act]));
};
