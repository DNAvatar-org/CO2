// File: CO2/static/courbes/rangs_melange.js
// Desc: TRACÉ du spectre, affichage seul. La bande 1150–1450 cm⁻¹ (6,9–8,7 µm : CH₄, N₂O, H₂O) est calculée en k-distribution
//       (API_BILAN/data/k_melange.js) : 12 rangs d'opacité par intervalle de 10 cm⁻¹, posés à la MÊME longueur d'onde (à 10⁻⁹
//       près), du plus transparent au plus opaque. Reliés comme des longueurs d'onde, ils dessinent un peigne. Ici les points de
//       même longueur d'onde sont regroupés en un seul : flux et largeurs additionnés — la densité tracée (flux / largeur) est
//       la moyenne de l'intervalle. Le calcul n'est pas touché.
// Version 1.0.0
// Date: [December 11, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.RANGS_MELANGE = (function () {
    'use strict';
    const MEME = 1e-6;   // écart relatif sous lequel deux points sont à la même longueur d'onde (rangs : 10⁻⁹ ; grille : > 10⁻⁴)

    /** Indice du premier point de chaque groupe de points de même longueur d'onde. */
    function debuts(lambda) {
        const d = [];
        for (let j = 0; j < lambda.length; j++) if (j === 0 || lambda[j] - lambda[d[d.length - 1]] > MEME * lambda[j]) d.push(j);
        return d;
    }
    /** Somme de v sur chaque groupe. */
    function sommes(v, d) {
        return d.map((j0, k) => {
            const j1 = k + 1 < d.length ? d[k + 1] : v.length;
            let s = 0;
            for (let j = j0; j < j1; j++) s += v[j];
            return s;
        });
    }
    /** Un spectre { lambda_range, lambda_weights, et s'il les porte upward_flux (couches × λ) et earth_flux (λ) } aux rangs
     *  regroupés ; ses autres champs sont gardés. Sans rang à regrouper : le spectre lui-même. */
    function spectre(s) {
        const d = debuts(s.lambda_range);
        if (d.length === s.lambda_range.length) return s;
        const r = Object.assign({}, s, { lambda_range: d.map((j) => s.lambda_range[j]), lambda_weights: sommes(s.lambda_weights, d) });
        if (Array.isArray(s.upward_flux)) r.upward_flux = s.upward_flux.map((couche) => sommes(couche, d));
        if (Array.isArray(s.earth_flux)) r.earth_flux = sommes(s.earth_flux, d);
        return r;
    }
    return { spectre: spectre };
})();
