// File: CO2/scripts/cyan/page/js/survol.js
// Desc: Survol d'un panneau : à la date pointée, la valeur (bas / centre / haut, absolus) de chaque série tracée, interpolée.
// Version 1.0.0
// Date: [December 06, 2026]
// Copyright 2026 DNAvatar.org - Arnaud Maignan
window.CYAN.valeurA = function (rows, t) {
    for (let i = 0; i + 1 < rows.length; i++) {
        const a = rows[i], b = rows[i + 1];
        if (t <= a[0] && t >= b[0]) { const w = a[0] === b[0] ? 0 : (a[0] - t) / (a[0] - b[0]); return [1, 2, 3].map((k) => a[k] + w * (b[k] - a[k])); }
    }
    return null;
};
window.CYAN.survol = function (P) {
    const C = window.CYAN, bulle = document.getElementById('bulle');
    P.canvas.onmouseleave = () => { bulle.style.display = 'none'; };
    P.canvas.onmousemove = (ev) => {
        const t = P.E.t(ev.offsetX), lignes = [C.etiquetteT(P, t)];
        for (const v of P.vues) {
            const x = C.valeurA(v.pleins, t);
            if (x !== null) lignes.push(v.s.id.padEnd(24) + (x[1] + v.d).toFixed(2) + '  [' + (x[0] + v.d).toFixed(2) + ' ; ' + (x[2] + v.d).toFixed(2) + ']');
        }
        bulle.textContent = lignes.join('\n'); bulle.style.display = 'block';
        bulle.style.left = (ev.clientX + 14) + 'px'; bulle.style.top = (ev.clientY + 10) + 'px';
    };
};
