// File: CO2/static/histoire/panneau_critere.js
// Desc: Panneau dépliable « accord à la cyan » de la page Histoire : les quatre portes, le score par période et les contrôles
//       de 📱 contre CERES, lus dans static/histoire/critere_modele.js (rien n'est calculé ici). Replié : une ligne.
// Version 1.0.2
// Date: [December 09, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const K = window.HISTOIRE.critere, racine = document.getElementById('critere');
    const f = (x, n) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(n).replace('.', ','), sg = (x, n) => (x < 0 ? '' : '+') + f(x, n);   // « − » typographique
    const SIGNE = (ok) => (ok === null ? '⬜' : ok ? '✅' : '❌'), ETAT = (ok) => (ok === null ? 'non tranchée' : ok ? 'passe' : 'fermée');
    const el = (balise, classe, texte) => { const e = document.createElement(balise); e.className = classe; e.textContent = texte; return e; };
    const ligne = (classe, cases) => { const tr = el('tr', classe, ''); cases.forEach(([c, t]) => tr.appendChild(el('td', c, t))); return tr; };

    // Les quatre portes, par leur nom dans le critère : [titre, ce que dit la chaîne].
    const PORTES = {
        'points au-delà de 2σ': (g) => ['Points très loin de la bande', g.n + ' au-delà de 2σ, pour ' + g.tolere + ' tolérés'],
        'boules de neige datées': (g) => ['Boules de neige datées', g.glaciations.map((x) => x.nom + (x.clics === 0 ? ' : aucun clic' : ' : ' + x.geles + '/' + x.clics + ' gelés')).join(' ; ')
            + ' ; gel ailleurs : ' + g.faux.length],
        'réchauffement industriel': (g) => ['Réchauffement de 1875 à 2015', 'modèle ' + f(g.modele, 2) + ' °C, pour ' + f(g.cyan, 2) + ' ± ' + f(2 * g.sigma, 2) + ' °C mesurés'],
        'chaleur stockée': (g) => ['Chaleur stockée de 2000 à 2025', 'modèle ' + f(g.modele, 3) + ' W/m², pour ' + f(g.reference[0], 2) + ' à ' + f(g.reference[1], 2) + ' mesurés'
            + (g.ok === null ? ' (au bord, à ±' + f(g.incertitude, 2) + ' près)' : '')]
    };
    const CONTROLES = {
        'effet nuages SW': 'Effet solaire des nuages', 'SW réfléchi': 'Lumière réfléchie', 'OLR tous ciels': 'Infrarouge sortant',
        'OLR ciel clair (modèle)': 'Infrarouge sortant, ciel clair', 'effet nuages LW': 'Effet infrarouge des nuages', 'eau précipitable kg/m²': 'Eau précipitable (kg/m²)'
    };

    racine.appendChild(el('summary', '', 'Accord à la cyan : score ' + f(K.score, 2) + ' · niveau ' + sg(K.delta, 2) + ' °C · portes ' + K.portes.map((g) => SIGNE(g.ok)).join(' ')));
    const corps = el('div', 'corps', '');
    racine.appendChild(corps);

    corps.appendChild(el('h2', '', 'Portes'));
    const portes = el('table', '', '');
    K.portes.forEach((g) => { const [titre, detail] = PORTES[g.nom](g); portes.appendChild(ligne('', [['signe', SIGNE(g.ok)], ['titre', titre], ['etat', ETAT(g.ok)], ['detail', detail]])); });
    corps.appendChild(portes);

    // Score : une barre par période (poids × pénalité), puis la part due au décalage de niveau ; leur somme est le score.
    corps.appendChild(el('h2', '', 'Score ' + f(K.score, 2) + ' — plus bas, meilleur accord (' + f(K.scoreSansDecalage, 2) + ' sans décalage de niveau)'));
    const parts = K.segments.map((s) => ({ nom: s.nom, valeur: s.poids * s.penalite, note: s.n + ' clics' + (s.poids === 1 ? '' : ', poids ' + s.poids) }))
        .concat([{ nom: 'niveau', valeur: K.niveau, note: 'modèle décalé de ' + sg(K.delta, 2) + ' °C' }]);
    const maxi = Math.max(...parts.map((p) => p.valeur));
    const score = el('table', '', '');
    parts.forEach((p) => {
        const tr = ligne('', [['titre', p.nom], ['barre', ''], ['nombre', f(p.valeur, 2)], ['detail', p.note]]);
        const barre = el('span', '', ''); barre.style.width = (100 * p.valeur / maxi) + '%';
        tr.children[1].appendChild(barre);
        score.appendChild(tr);
    });
    corps.appendChild(score);
    corps.appendChild(el('p', '', K.horsBande.length + ' clics sur ' + K.juges + ' sortent de la bande : cerclés de rouge sur la courbe orange, avec la bande à leur date.'));

    corps.appendChild(el('h2', '', 'Aujourd\'hui, surface à la température mesurée (' + f(K.controles.T_C, 2) + ' °C), face aux satellites CERES — W/m²'));
    const controles = el('table', '', '');
    controles.appendChild(ligne('entete', [['titre', ''], ['nombre', 'modèle'], ['nombre', 'mesure'], ['nombre', 'écart']]));
    K.controles.lignes.forEach((c) => controles.appendChild(ligne('', [['titre', CONTROLES[c.q]], ['nombre', f(c.modele, 2)], ['nombre', f(c.mesure, 2)], ['nombre', sg(c.ecart, 2)]])));
    corps.appendChild(controles);

    corps.appendChild(el('p', 'note', 'Chaîne enregistrée le ' + K.genere + ', ' + K.n + ' points, jauges ' + Object.entries(K.bary).map(([g, p]) => g + ' ' + p + ' %').join(' · ')
        + '. La bande du critère est celle des sources de la cyan à la date du clic, séries ancrées décalées du niveau commun ; le trait cyan relie ses dates de grille et peut s\'en écarter entre deux dates (raccords, limites de période) ; les boules de neige datées sont tracées à leurs dates publiées.'));
})();
