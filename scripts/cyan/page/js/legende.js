// File: CO2/scripts/cyan/page/js/legende.js
// Desc: Légende : les sources qui votent, rangées par groupe de dépendance (une voix par groupe), puis les repères. Pour
//       chacune : crédence, statut, rôle, provenance, ancrage, bande, partage. Clic sur le nom : la vue va sur la série.
// Version 2.0.1
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.CYAN.legende = function () {
    const C = window.CYAN, E = C.ETAT, el = document.getElementById('legende');
    const ROLES = { modele: 'modèle de climat (repère)', derivee: 'dérivée d\'autres séries (repère)', locale: 'pas une moyenne globale (repère)', composante: 'contenue dans une autre série (repère)', controle: 'contrôle de pente, autre grandeur (repère)', evenement: 'événement plus court que le pas de grille (repère)' };
    const ligne = (s) => {
        const lab = document.createElement('label'), cb = document.createElement('input');
        cb.type = 'checkbox'; cb.checked = E.visibles[s.id];
        cb.onchange = () => { E.visibles[s.id] = cb.checked; C.dessiner(); };
        const a = s.ancrage, t0 = s.rows[0][0], t1 = s.rows[s.rows.length - 1][0];
        lab.title = Object.entries(s).filter(([k]) => !['rows', 'pleins', 'cr', 'couleur'].includes(k)).map(([k, v]) => k + ' : ' + (typeof v === 'object' ? JSON.stringify(v) : v)).join('\n');
        lab.innerHTML = '<span class="pastille" style="background:' + s.couleur + '"></span><span><b class="nom">' + s.id + '</b> — <span class="cr">'
            + s.cr.credence + ' %</span> — ' + s.statut + (s.cr.role === 'vote' ? '' : ' — <i>' + ROLES[s.cr.role] + '</i>')
            + '<br><span class="meta">' + s.titre + '<br>' + C.dateLisible(t0) + ' → ' + C.dateLisible(t1) + ' ; ' + s.resolution
            + '<br>crédence : ' + s.cr.pourquoi + '<br>niveau : ' + (a.dT === 0 ? a.pourquoi : 'anomalie + ' + a.dT + ' °C (' + a.pourquoi + ')')
            + '<br>bande : ' + s.bande + '<br>partage : ' + s.partage + '</span></span>';
        lab.prepend(cb);
        lab.querySelector('.nom').onclick = (ev) => { ev.preventDefault(); const m = (t0 - t1) * 0.08 + 1; E.t0 = t0 + m; E.t1 = Math.max(0, t1 - m); E.yAuto = true; C.borner(); C.dessiner(); };
        return lab;
    };
    el.innerHTML = '';
    const groupes = {};
    for (const s of C.SERIES) if (s.cr.role === 'vote') {
        const g = typeof s.cr.groupe === 'string' ? s.cr.groupe : s.cr.groupe.map((x) => x[1]).join(' / ');
        (groupes[g] = groupes[g] || []).push(s);
    }
    const tete = (txt) => { const h = document.createElement('h3'); h.textContent = txt; el.appendChild(h); };
    tete('Votent — ' + Object.keys(groupes).length + ' groupes (une voix chacun)');
    for (const [g, L] of Object.entries(groupes)) { tete('voix « ' + g + ' »'); L.forEach((s) => el.appendChild(ligne(s))); }
    tete('Repères (ne votent pas)');
    C.SERIES.filter((s) => s.cr.role !== 'vote').forEach((s) => el.appendChild(ligne(s)));
};
