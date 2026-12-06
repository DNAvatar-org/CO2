// File: CO2/scripts/cyan/page/js/legende.js
// Desc: Légende : une case par série (couleur, statut, niveau et ancrage, partage) ; cocher/décocher redessine.
// Version 1.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.CYAN.legende = function () {
    const C = window.CYAN, el = document.getElementById('legende');
    el.innerHTML = '<b>' + C.SERIES.length + ' séries</b> (survol d\'un nom : tout l\'en-tête)';
    for (const s of C.SERIES) {
        const lab = document.createElement('label'), cb = document.createElement('input');
        cb.type = 'checkbox'; cb.checked = C.ETAT.visibles[s.id];
        cb.onchange = () => { C.ETAT.visibles[s.id] = cb.checked; C.toutDessiner(); };
        const a = s.ancrage;
        const niveau = a.dT === 0 ? a.pourquoi : 'anomalie, + ' + a.dT + ' °C (' + a.pourquoi + ')';
        lab.title = Object.entries(s).filter(([k]) => k !== 'rows').map(([k, v]) => k + ' : ' + v).join('\n');
        lab.innerHTML = '<span class="pastille" style="background:' + s.couleur + '"></span><span><b>' + s.id + '</b> — ' + s.statut + (s.globale ? '' : ' — <span class="erreur">pas une moyenne globale (tracée pâle)</span>')
            + '<br><span class="meta">' + s.titre + '<br>' + niveau + '<br>bande : ' + s.bande + '<br>partage : ' + s.partage + '</span></span>';
        lab.prepend(cb); el.appendChild(lab);
    }
};
