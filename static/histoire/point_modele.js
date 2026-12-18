// File: CO2/static/histoire/point_modele.js
// Desc: UN point des courbes du modèle d'Histoire (orange = chaîne de clics, violette = frise de chaque époque), lu dans
//       window.DATA à la fin d'un calcul. Seule fabrique : le banc headless (scripts/bench_headless/courbe_modele.js, qui
//       écrit courbe_modele*.js) et le banc de l'index (static/ui/bench_pilote.js, qui trace en direct dans l'onglet
//       Histoire). Chargé avec le moteur (API_BILAN/loader/engine_manifest.js).
// Version 1.3.0
// - 1.3.0 : grandeurs de l'organigramme (albédo, effet de serre, nuages, glace, gaz) à la place de la part de masse de glace.
// Date: 2026-12-10
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.HISTOIRE = window.HISTOIRE || {};

/**
 * @param {string} etape  clic joué, pour le survol (« frise 🦕 », « 🍄 💫 », « 🐊 →💫 hysteresis 2 »)
 * @param {?string} cle   action jouée (null pour une frise)
 * @param {?number} dt    durée du clic en Ma (null pour une frise)
 * @param {string} mode   'frise' | 'clic'
 */
window.HISTOIRE.pointModele = function (etape, cle, dt, mode) {
    const D = window.DATA, C = window.CONST, N = D['🌕'];
    const ep = D['📜']['🗿'];
    const E = window.TIMELINE.find((e) => e['📅'] === ep), an = window.CLICS.date();
    return {
        etape, cle, dt, mode, ep,
        T: +(D['🧮']['🧮🌡️'] - 273.15).toFixed(2),
        // Grandeurs de l'organigramme (bulle d'Histoire) : albédo planétaire ; effet de serre = part du rayonnement de la
        // surface (σT⁴) que l'atmosphère retient ; nuages et glace = [part couverte, albédo] (ciel couvert vu d'en haut ×
        // albédo du ciel de nuages bas ; calottes et glace saisonnière × albédo de la glace) ; gaz : H₂O = vapeur à la surface
        // [ppm molaires], CH₄ [ppm], N₂O [ppb], O₃ [DU].
        albedo: +(+D['🪩']['🍰🪩📿']).toFixed(4),
        eds: +(D['📛']['🧲📛'] / D['🧲']['🧲🌑🔼']).toFixed(4),
        nuages: [+(+D['🪩']['🍰🪩⛅']).toFixed(3), +(+D['🪩']['🪩🍰⛅']).toFixed(2)],
        glace: [+(+D['🪩']['🍰🪩🧊']).toFixed(3), +(+D['🪩🍰']['🪩🍰🧊']).toFixed(2)],
        h2o: +(D['💧']['🍰🫧💧'] * D['🫧']['🧪'] / C.M_H2O * 1e6).toPrecision(4),
        ch4: +(window.ATM.ch4KgToFraction(D['⚖️']['⚖️🐄'], D['⚖️']['⚖️🫧'], D['🫧']['🧪']) * 1e6).toPrecision(4),
        n2o: +(D['🫧']['🍰🧪🍳'] * 1e9).toFixed(1),
        o3: Math.round(D['🫧']['🛡'] * 1000),
        // ppm d'air SEC (comme le banc, epoch_bench_format.js)
        ppm: +(D['🫧']['🍰🫧🏭'] / C.M_CO2 / (1 / D['🫧']['🧪'] - D['💧']['🍰🫧💧'] / C.M_H2O) * 1e6).toFixed(1),
        // CO₂ injecté par les événements de l'époque, cumulé (📜🔺⚖️🏭, kg ; boutons de 📱) : d'un point au suivant, ce qu'a émis le clic
        emis: D['📜']['🔺⚖️🏭'],
        // Intérieur (geology/interieur.js) : T potentielle °C (null avant l'intérieur, ⚫), flux W/m², puissance TW
        Tint: N['🌡️🌕'] > 0 ? +(N['🌡️🌕'] - 273.15).toFixed(1) : null,
        geo: +(+N['🧲🌕']).toPrecision(4),
        // Flux reçu de l'océan profond, W/m² (🧲🌊🔽 : négatif quand il prend la chaleur de la surface, moyenne sur le clic) :
        // −ocean = la chaleur que l'océan prend, comparée aux inventaires par la porte 4 du critère (scripts/cyan/critere) ;
        // geo n'y est ni ajouté ni retranché : la chaleur de la géothermie est déjà dans ce que l'océan stocke.
        ocean: +(+D['🧲']['🧲🌊🔽']).toPrecision(4),
        TW: +(N['🔋🌕'] / 1e12).toFixed(2),
        solidif: N['📅🧊🌕'] > 0 ? Math.round(N['📅🧊🌕']) : null,
        t: Math.round(E['▶'] > E['◀'] ? an : window.HISTOIRE.litterature.AN - an),   // années avant L.AN
        st: D['🧮']['🧮🛑']
    };
};
