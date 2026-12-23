// File: CO2/static/histoire/rendu.js
// Desc: Dessin : grille, glaciations datées (bandes), littérature (la cyan figée, rendu_cyan.js : bande d'incertitude,
//       centre en pointillés par-dessus),
//       courbes du MODÈLE en segments de point à point — chaîne de clics (orange, pleine), frise de chaque époque
//       (violette, tirets) —, insolation d'été à 65° N en retrait sur son axe à droite, logos d'époque en bandeau au début
//       de leur époque. H.survol() donne la source de ce qui est sous le curseur.
// Version 1.34.0 — légende et étiquettes : logos dans la police emoji du système comme les boutons, ⚗ seul en Noto Color Emoji.
// Version 1.33.0 — étiquettes de la verte et des branches au survol d'un de leurs points seulement (la cyan garde les siennes).
// Version 1.32.0 — étiquettes : ⚗ suivi du bouton qu'il recopie à ce clic (⚗⛽ … ⚗🌐) ; logos en Noto Color Emoji.
// Version 1.31.0 — légende : plus de fond derrière les traits des scénarios (fond null, pris pour une couleur) ; logos en Noto Color Emoji.
// Version 1.30.0 — légende des scénarios lue dans SCENARIOS_FUTUR.BOUTONS (⚗ SSP0 compris) ; une branche pas encore calculée n'est pas tracée.
// Version 1.29.0 — orange du réglage le plus proche des jauges ; ✋ devant son logo quand elles sont modifiées à la main.
// Version 1.28.0 — légende « en continu » suivie du seul logo du réglage montré (📐 ou 📡).
// Version 1.26.0 — orange et magenta du réglage en cours (courbes_reglages.js) : fin de chaîne et clics frise refaits à ses jauges.
// Version 1.25.0 — branches des scénarios du réglage en cours (📡 CERES ou 📐 pente minimale), depuis son état de 2025.
// Version 1.24.0 — bulles du CO₂ émis par clic sur les branches des scénarios après 2025.
// Version 1.23.0 — légende : l'insolation sur la première ligne, les cinq scénarios sur la leur.
// Version 1.22.0 — cinquième scénario, SSP4-6.0 (🏡).
// Version 1.21.0 — nom de chaque scénario (SSP1-2.6…) sous le bout de sa branche en 2300, à sa couleur.
// Version 1.20.0 — suite de l'orange après 2025 par les quatre boutons (🌐 vert, 🌈 orange, ⛽ rouge, 🛢 violet) ; mesures de la session en cyan.
// Version 1.19.0
// Date: [December 10, 2026]
// logs :
//   - v1.19.0: bulle d'un point calculé = les grandeurs de l'organigramme, une par ligne.
//   - v1.18.0: variantes de la chaîne et chemin 🦘 retirés ; insolation en retrait (trait fin, peu opaque).
//   - v1.17.2: survols de la violette et de la verte : le clic frise part de l'état d'arrivée de la chaîne.
// Copyright 2026 DNAvatar.org - Arnaud Maignan
(function () {
    'use strict';
    const H = window.HISTOIRE;
    const B = window.SCENARIOS_FUTUR.BOUTONS;   // les cinq boutons de 📱 après 2025 : NOM, MODELE, COULEUR (API_BILAN/config/scenarios_futur.js)
    const COUL = { lit: '#66fcf1', litBande: 'rgba(102, 252, 241, 0.15)', litBandeTexte: 'rgba(102, 252, 241, 0.55)', mod: B['🌈'].COULEUR, frise: '#d980fa', scen: '#66fcf1', glace: 'rgba(160, 200, 255, 0.45)',
                   grille: 'rgba(69, 162, 158, 0.15)', texte: 'rgba(69, 162, 158, 0.6)',
                   insol: 'rgba(241, 196, 15, 0.3)', insolAxe: 'rgba(241, 196, 15, 0.5)' };   // insolation : en retrait derrière les courbes
    const px = t => (H.vue.xOffset - t) * H.vue.xScale;
    const py = T => H.vue.height / 2 - (T - H.vue.yOffset) * H.vue.yScale;
    let zones = [];   // zones survolables : { x0, x1, y0, y1, texte }
    let pointsCourbes = [];   // points des courbes à étiquettes (verte, branches) : { id, x, y } — leur survol montre leurs étiquettes
    H.courbeSurvolee = null;  // 'scen', une clé de bouton, ou null : la courbe dont les étiquettes sont montrées
    const A = window.astronomie;   // insolation d'été à 65° N (table INSOL, courbe insolation65N)
    let cibles = [];  // logos cliquables : { x0, x1, y0, y1, id } — l'époque à lancer, comme la frise
    // [couleur, symbole, texte, fond] : fond = la bande d'incertitude sous le symbole, comme sous le centre de la cyan
    const LEGENDE = [[COUL.lit, '···', 'Littérature', COUL.litBande], [COUL.litBandeTexte, '      ', 'incertitude', COUL.litBande],
        [COUL.mod, '—', 'en continu'], ['#ff5252', '◯', 'hors de la bande du critère'], [COUL.frise, '- -', 'par époque'],
        [COUL.scen, '—', 'mesures de la session'], [COUL.insolAxe, '- -', 'insolation d\'été 65° N (W/m², à droite)'],
        ...Object.keys(B).map((b, i) => [B[b].COULEUR, '—', b, undefined, i === 0])].map(
        ([couleur, symbole, texte, fond, saut]) => ({ couleur, symbole, texte: symbole + ' ' + texte, fond, saut: saut === true }));   // saut : commence une ligne (les scénarios, sur la leur)
    // « en continu » suivi du logo du réglage dont l'orange est montrée (📐 min∂ ou 📡 CERES), sans texte.
    const LEG_ECART = 24;   // px entre deux entrées de la légende
    // Logos des scénarios en couleur, dans la police de la page des logos (pages/utf8/_utf8-display.html) : ⚗, absent de Tahoma,
    // sortait en glyphe de texte. Noto Color Emoji : static/css/emoji-fonts.css (histoire.html), attendue par main.js.
    // Les logos comme sur les boutons de 📱 (static/timeline/events.js) : la police emoji du système, et ⚗ seul en Noto Color Emoji
    // (organigramme.css, pages/utf8/_utf8-display.html) — en Noto, 🛢 est un baril bleu, rouge sur les boutons.
    const fonte = (px) => px + "px Tahoma, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji'";
    const fonteAlambic = (px) => px + "px 'Noto Color Emoji'";
    const MORCEAUX = /(⚗)/;
    /** Largeur [px] d'un texte écrit par ecrireTexte. */
    function largeurTexte(ctx, texte, px) {
        return texte.split(MORCEAUX).reduce((a, m) => { ctx.font = m === '⚗' ? fonteAlambic(px) : fonte(px); return a + ctx.measureText(m).width; }, 0);
    }
    /** Écrit un texte aligné à gauche, ⚗ dans sa police à lui ; la police de texte reste posée. */
    function ecrireTexte(ctx, texte, x, y, px) {
        texte.split(MORCEAUX).forEach((m) => {
            ctx.font = m === '⚗' ? fonteAlambic(px) : fonte(px);
            ctx.fillText(m, x, y);
            x += ctx.measureText(m).width;
        });
        ctx.font = fonte(px);
    }
    // Formats du survol de l'insolation, créés une fois : toLocaleString avec options en recrée un à chaque appel
    // (≈ 40 µs la paire, ≈ 20 ms par image pour les ≈ 500 zones d'une vue large ; ≈ 1 µs ainsi).
    const FMT_W = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const FMT_AN = new Intl.NumberFormat('fr-FR', { useGrouping: 'min2' });   // « an 1901 », « an −2 548 189 »

    // Insolation d'été à 65° N (A.insolation65N, solution La2004) sur les 2 derniers Ma seulement : la borne vient de
    // litterature.js, c'est le début de la série de Snyder 2016 (L.snyder, cycles glaciaires au pas de 1 ka). Une passe aux
    // nœuds de 1 ka (≈ 2 000 évaluations) en fait la table : sa moyenne est posée sur la courbe orange, son étendue règle
    // l'échelle de l'axe de droite, et la courbe la lit par interpolation de Lagrange cubique. La passe se fait au PREMIER
    // tracé lisible (insolation65N), pas au chargement de l'iframe Histoire, qui se charge avec l'index. Elle s'arrête à la
    // base de l'Holocène (▶ de 🛖, configTimeline.js) : passé les cycles glaciaires, elle n'éclaire plus rien.
    const INSOL_DEBUT = H.litterature.AN - H.litterature.snyder[0][0];
    const INSOL_FIN = window.TIMELINE.find((e) => e['📅'] === window.CHARS.HOLOCENE)['▶'];
    const INSOL_PX_MIN = 40;   // [px] largeur du domaine sous laquelle il n'est qu'un trait : ni courbe, ni axe, ni bouton
    let INSOL = null;          // la table, construite au premier tracé lisible
    let boutonInsol = null;    // { x0, x1, y0, y1 } du bouton afficher / masquer au dernier rendu ; null quand il n'est pas dessiné
    H.insolVisible = true;
    function tableInsol() {
        const n = Math.ceil((INSOL_FIN - INSOL_DEBUT) / 1000), pas = (INSOL_FIN - INSOL_DEBUT) / n, W = [];
        for (let k = 0; k <= n; k++) W.push(A.insolation65N(INSOL_DEBUT + pas * k));
        return { debut: INSOL_DEBUT, fin: INSOL_FIN, pas, W, min: Math.min(...W), max: Math.max(...W),
            moyenne: W.reduce((a, w) => a + w, 0) / W.length };
    }

    /** Insolation d'été à 65° N (W/m²) en année calendaire de [INSOL.debut ; INSOL.fin] : polynôme de Lagrange sur les
     *  4 nœuds de la table qui entourent l'année (décalés aux deux bouts). */
    function insolationTable(an) {
        const u = (an - INSOL.debut) / INSOL.pas, k0 = Math.min(Math.max(Math.floor(u) - 1, 0), INSOL.W.length - 4);
        let w = 0;
        for (let i = 0; i < 4; i++) {
            let l = INSOL.W[k0 + i];
            for (let j = 0; j < 4; j++) if (j !== i) l *= (u - k0 - j) / (i - j);
            w += l;
        }
        return w;
    }

    function drawGrid(ctx) {
        const v = H.vue;
        const span = v.width / v.xScale, raw = span / 6;
        let xStep = Math.pow(10, Math.floor(Math.log10(raw)));
        if (raw / xStep > 5) xStep *= 5; else if (raw / xStep > 2) xStep *= 2;
        ctx.strokeStyle = COUL.grille; ctx.fillStyle = COUL.texte; ctx.font = '11px monospace'; ctx.textAlign = 'left';
        for (let t = Math.ceil((v.xOffset - span) / xStep) * xStep; t <= v.xOffset; t += xStep) {
            const x = px(t);
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, v.height); ctx.stroke();
            let label;
            if (t >= 1e9) label = '−' + (t / 1e9).toFixed(t % 1e9 === 0 ? 0 : 2) + ' Ga';
            else if (t >= 1e6) label = '−' + (t / 1e6).toFixed(t % 1e6 === 0 ? 0 : 1) + ' Ma';
            else if (t >= 10000) label = '−' + (t / 1000).toFixed(1) + ' ka';
            else label = String(Math.round(H.AN_PRESENT - t));
            ctx.fillText(label, x + 5, v.height - 20);
        }
        const tspan = v.height / v.yScale, rawY = tspan / 8;
        let yStep = Math.pow(10, Math.max(Math.floor(Math.log10(rawY)), 0));
        if (rawY / yStep > 5) yStep *= 5; else if (rawY / yStep > 2) yStep *= 2;
        for (let T = Math.ceil((v.yOffset - tspan / 2) / yStep) * yStep; T <= v.yOffset + tspan / 2; T += yStep) {
            const y = py(T);
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(v.width, y); ctx.stroke();
            ctx.fillText(T + '°C', 5, y - 5);
        }
        const y0 = py(0);
        if (y0 > 0 && y0 < v.height) {
            ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.setLineDash([5, 5]);
            ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(v.width, y0); ctx.stroke(); ctx.setLineDash([]);
        }
    }

    /** Date d'un point calculé (t : années avant AN_PRESENT) : âge en Ma ou en ka, année du calendrier après l'an 0. */
    const dateTexte = (t) => (t >= 1e6 ? '−' + (t / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: 3 }) + ' Ma'
        : t >= H.AN_PRESENT ? '−' + (t / 1e3).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' ka' : 'an ' + Math.round(H.AN_PRESENT - t));
    /** Bulle d'un point calculé, les grandeurs de l'organigramme, une par ligne (point_modele.js) : date et température,
     *  albédo planétaire, effet de serre (part du rayonnement de la surface retenue) ; puis nuages et glace (part couverte ×
     *  albédo) et les gaz. */
    const virgule = (x, n) => x.toFixed(n).replace('.', ',').replace('-', '−');
    const concentration = (ppm) => (ppm >= 10000 ? virgule(ppm / 1e4, 1) + ' %' : ppm >= 10 ? Math.round(ppm).toLocaleString('fr-FR') + ' ppm' : virgule(ppm, 2) + ' ppm');
    const bullePoint = (p) => dateTexte(p.t) + ' · ' + virgule(p.T, 1) + ' °C' + (p.st === 'converged' ? '' : ' (⚠️ non convergé : ' + p.st + ')')
        + '\nalbédo ' + virgule(p.albedo * 100, 1) + ' %'
        + '\neffet de serre ' + virgule(p.eds * 100, 1) + ' %'
        + '\n—'
        + '\nnuages ' + virgule(p.nuages[0] * 100, 0) + ' % × ' + virgule(p.nuages[1], 2)
        + '\nglace ' + virgule(p.glace[0] * 100, 1) + ' % × ' + virgule(p.glace[1], 2)
        + '\nCO₂ ' + concentration(p.ppm) + '\nH₂O ' + concentration(p.h2o) + '\nCH₄ ' + concentration(p.ch4)
        + '\nN₂O ' + Math.round(p.n2o) + ' ppb' + '\nO₃ ' + p.o3 + ' DU';

    /**
     * Un modèle : un segment de biais d'un point calculé au suivant (deux points à la même date = saut vertical).
     * `tirets` : motif de ctx.setLineDash ([] = trait plein).
     */
    function courbe(ctx, M, couleur, tirets) {
        const v = H.vue, rayon = 3;
        const pts = M.points.slice().sort((a, b) => b.t - a.t);
        ctx.strokeStyle = couleur; ctx.lineWidth = 2; ctx.setLineDash(tirets); ctx.beginPath();
        pts.forEach((p, i) => { const x = px(p.t), y = py(p.T); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = couleur;
        for (const p of pts) {
            const x = px(p.t), y = py(p.T);
            if (x < -5 || x > v.width + 5) continue;
            ctx.beginPath(); ctx.arc(x, y, rayon, 0, 2 * Math.PI); ctx.fill();
            zones.push({ x0: x - 5, x1: x + 5, y0: y - 5, y1: y + 5, texte: bullePoint(p) });
        }
    }

    /**
     * Étiquettes de la courbe verte sur l'époque d'aujourd'hui (📱, dès 2000) : une bulle verticale au-dessus du point, sa
     * pointe sur lui, une ligne par grandeur, son logo en tête — le bouton joué et l'année, 🏭 le CO₂ qu'il a émis (écart
     * du cumul 📜🔺⚖️🏭 au point précédent, de la même époque), 🫧 les ppm de CO₂ de l'air sec, 🌡️ la T° obtenue. La frise et l'arrivée dans l'époque n'ont
     * pas de CO₂ émis : le logo de l'époque, l'année, les ppm et la T°. De gauche à droite, une bulle ne se pose que si elle ne
     * chevauche pas la précédente : vue large, les points de 2000 à 2300 tiennent en quelques pixels. Au survol : le cumul
     * émis depuis 2000. Les branches des scénarios après 2025 ont les leurs, à leur couleur, sans celle de 2025 (`sansDepart` :
     * la courbe verte l'a) ; `posees` : les bulles déjà posées par les autres courbes, qu'une bulle ne chevauche pas.
     */
    const FMT_GT = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0, signDisplay: 'exceptZero' });   // +150 / −150 : le signe est celui de l'émission
    const FMT_DEG = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const FMT_PPM = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
    const BULLE = { ligne: 13, marge: 4, pointe: 6, ecart: 4 };   // px : hauteur d'une ligne, marge intérieure, pointe, écart entre bulles
    /** Logo d'un clic dans son étiquette : sa clé ; pour un bouton à CHEMIN (⚗ SSP0, config/scenarios_futur.js), suivie du bouton
     *  qu'il recopie pendant ce clic (⚗⛽, ⚗🏡…), seule à son dernier pas (la science en boucle). Pas = le dernier commencé au début du clic. */
    function logoClic(p) {
        if (!(p.cle in B) || !('CHEMIN' in B[p.cle])) return p.cle;
        const debut = H.litterature.AN - p.t - p.dt * 1e6, C = B[p.cle].CHEMIN;
        let i = 0;
        while (i + 1 < C.length && C[i + 1][0] <= debut + 0.5) i++;
        return C[i][1] === p.cle ? p.cle : p.cle + C[i][1];
    }
    function etiquettes(ctx, M, couleur, posees, sansDepart, id) {
        const v = H.vue, AN = H.litterature.AN, MODERNE = window.CHARS.MODERN, B = BULLE;
        const pts = M.points.slice().sort((a, b) => b.t - a.t);
        pts.forEach((p) => pointsCourbes.push({ id: id, x: px(p.t), y: py(p.T) }));   // survolables, étiquettes montrées ou non
        if (id !== H.courbeSurvolee) return;   // une courbe montre ses étiquettes au survol d'un de ses points (la cyan, les siennes toujours)
        ctx.font = fonte(10); ctx.textAlign = 'left'; ctx.lineWidth = 1;
        let xLibre = -Infinity;   // bord droit de la dernière bulle posée
        pts.forEach((p, i) => {
            if (p.ep !== MODERNE || (sansDepart && i === 0)) return;
            const clic = p.cle !== null && p.cle !== '';   // null : frise ; '' : arrivée dans l'époque (passage)
            const gt = clic ? (p.emis - pts[i - 1].emis) / 1e12 : null;
            const lignes = [(clic ? logoClic(p) : p.ep) + ' ' + (AN - p.t)];
            if (clic) lignes.push('🏭 ' + FMT_GT.format(gt) + ' Gt CO₂');
            lignes.push('🫧 ' + FMT_PPM.format(p.ppm) + ' ppm CO₂');
            lignes.push('🌡️ ' + FMT_DEG.format(p.T) + ' °C');
            const l = Math.max(...lignes.map((t) => largeurTexte(ctx, t, 10))) + 2 * B.marge;
            const h = lignes.length * B.ligne + B.marge;
            const x = px(p.t), yPointe = py(p.T) - 5, y0 = yPointe - B.pointe - h, x0 = x - l / 2;
            if (x0 < xLibre + B.ecart || x0 + l < 0 || x0 > v.width) return;
            if (posees.some((r) => x0 < r.x1 + B.ecart && r.x0 < x0 + l + B.ecart && y0 < r.y1 && r.y0 < yPointe)) return;
            xLibre = x0 + l;
            posees.push({ x0, x1: x0 + l, y0, y1: yPointe });
            ctx.fillStyle = 'rgba(11, 12, 16, 0.85)'; ctx.strokeStyle = couleur;
            ctx.beginPath(); ctx.roundRect(x0, y0, l, h, 4); ctx.fill(); ctx.stroke();
            // la pointe : son fond recouvre le bord du bas sous elle, puis ses deux côtés seuls
            ctx.beginPath(); ctx.moveTo(x - B.pointe / 2, y0 + h - 1); ctx.lineTo(x, yPointe); ctx.lineTo(x + B.pointe / 2, y0 + h - 1); ctx.fill();
            ctx.beginPath(); ctx.moveTo(x - B.pointe / 2, y0 + h); ctx.lineTo(x, yPointe); ctx.lineTo(x + B.pointe / 2, y0 + h); ctx.stroke();
            ctx.fillStyle = couleur;
            lignes.forEach((t, k) => ecrireTexte(ctx, t, x0 + B.marge, y0 + B.marge / 2 + (k + 1) * B.ligne - 3, 10));
            zones.push({ x0, x1: x0 + l, y0, y1: yPointe,
                texte: (AN - p.t) + ' — ' + (clic ? logoClic(p) + ' : ' + FMT_GT.format(gt) + ' Gt de CO₂ émis par ce clic, ' : p.etape + ' : ')
                    + FMT_GT.format(p.emis / 1e12) + ' Gt émis depuis 2000, ' + FMT_PPM.format(p.ppm) + ' ppm de CO₂ dans l\'air sec, T calculée '
                    + FMT_DEG.format(p.T) + ' °C' });
        });
    }

    /** Valeur à t (années avant L.AN) d'une courbe du modèle, en segments de point à point comme courbe() ; sur un saut
     *  vertical (deux points à la même date), la valeur d'après. */
    /** Réglage dont Histoire montre les courbes : 📐 s'il est en cours de Tuning, sinon 📡 CERES. */
    const reglageMontre = () => H.reglageProche;   // le réglage le plus proche des jauges (✋ : celui d'où elles viennent)
    /** L'orange du réglage : la chaîne d'origine jusqu'à l'arrivée dans l'époque d'où sa fin a été refaite, puis cette fin. */
    function orangeDuReglage() {
        if (!(reglageMontre() in H.courbesReglages)) return H.modele;   // réglage dont la fin n'est pas encore refaite : l'orange d'origine
        const R = H.courbesReglages[reglageMontre()], t0 = R.orange[0].t;
        return { mode: 'clics', points: H.modele.points.filter((p) => p.t > t0).concat(R.orange) };
    }
    /** La magenta du réglage : les clics frise d'origine, sauf ceux des époques refaites à ses jauges. */
    function magentaDuReglage() {
        if (!(reglageMontre() in H.courbesReglages)) return H.modeleFrise;
        const R = H.courbesReglages[reglageMontre()], refaites = R.frise.map((p) => p.ep);
        return { mode: 'frise', points: H.modeleFrise.points.filter((p) => !refaites.includes(p.ep)).concat(R.frise) };
    }

    function valeurModele(M, t) {
        const pts = M.points;   // ordre chronologique : t décroissant
        let i = 0;
        while (i + 2 < pts.length && pts[i + 1].t >= t) i++;
        const a = pts[i], b = pts[i + 1];
        if (!(a.t >= t && t >= b.t)) throw new Error('[rendu] t = ' + t + ' ans hors de la courbe ' + M.mode);
        return a.t === b.t ? b.T : a.T + (b.T - a.T) * (a.t - t) / (a.t - b.t);
    }

    /** Insolation d'été à 65° N (W/m² ; insolation journalière moyenne au solstice d'été boréal, Berger 1978) : l'obliquité
     *  et la précession ne changent pas l'énergie annuelle du globe, elles la répartissent, et c'est l'été des hautes
     *  latitudes qui fait fondre les calottes. Tirets or fins et peu opaques (repère, derrière les courbes), un point tous les 2 px et au moins un par nœud de la table, sur SA
     *  PROPRE ÉCHELLE, que le zoom en °C ne touche pas : l'étendue de la table occupe la hauteur [haut ; bas] (px), sa moyenne
     *  est posée sur la courbe orange (sa moyenne sur la partie visible du domaine) ; axe à droite, et dessous le bouton qui
     *  affiche ou masque la courbe (H.insolVisible). */
    function insolation65N(ctx, haut, bas) {
        const v = H.vue, AN = H.litterature.AN;
        boutonInsol = null;
        if ((INSOL_FIN - INSOL_DEBUT) * v.xScale < INSOL_PX_MIN) return;   // vue large : les 2 Ma tiennent en un trait
        const debut = Math.max(AN - v.xOffset, INSOL_DEBUT), fin = Math.min(AN - (v.xOffset - v.width / v.xScale), INSOL_FIN);
        if (debut >= fin) return;
        if (INSOL === null) INSOL = tableInsol();
        let somme = 0;
        for (let k = 0; k <= 32; k++) somme += valeurModele(orangeDuReglage(), AN - (debut + (fin - debut) * k / 32));   // centrée sur l'orange
        // Échelle propre (sans rapport avec les °C) : l'écart min–max de l'insolation occupe au plus le tiers de la hauteur.
        const yc = py(somme / 33), k = Math.min(bas - haut, v.height / 3) / (INSOL.max - INSOL.min);
        const y = (w) => yc - (w - INSOL.moyenne) * k;
        const xAxe = v.width - 10;
        // Bouton afficher / masquer, sous la graduation la plus basse (gardé au-dessus de la légende).
        const yb = Math.min(y(INSOL.min) + 10, bas);
        boutonInsol = { x0: xAxe - 52, x1: xAxe, y0: yb, y1: yb + 16 };
        ctx.strokeStyle = COUL.insolAxe; ctx.fillStyle = COUL.insolAxe; ctx.font = '11px monospace'; ctx.lineWidth = 1;
        ctx.strokeRect(boutonInsol.x0, boutonInsol.y0, boutonInsol.x1 - boutonInsol.x0, boutonInsol.y1 - boutonInsol.y0);
        ctx.textAlign = 'center';
        ctx.fillText('65° N ' + (H.insolVisible ? '◉' : '○'), (boutonInsol.x0 + boutonInsol.x1) / 2, yb + 12);
        ctx.textAlign = 'left';
        zones.push({ x0: boutonInsol.x0, x1: boutonInsol.x1, y0: boutonInsol.y0, y1: boutonInsol.y1,
            texte: (H.insolVisible ? 'Masquer' : 'Afficher') + ' l\'insolation d\'été à 65° N' });
        if (!H.insolVisible) return;
        // Un point tous les 2 px, et jamais moins d'un par nœud de la table (1 ka) : l'insolation suit la précession
        // (19–23 ka). Vue large, un point tous les 2 px en prendrait moins de deux par cycle et dessinerait un cycle qui
        // n'existe pas ; la table entière, elle, remplit l'enveloppe de la série.
        const n = Math.max(2, Math.ceil((px(AN - fin) - px(AN - debut)) / 2), Math.ceil((fin - debut) / INSOL.pas));
        ctx.strokeStyle = COUL.insol; ctx.lineWidth = 1; ctx.setLineDash([5, 3]); ctx.beginPath();
        let xZone = -Infinity;   // une zone de survol tous les 4 px au plus
        for (let i = 0; i <= n; i++) {
            const an = debut + (fin - debut) * i / n, w = insolationTable(an), x = px(AN - an), yw = y(w);
            if (i === 0) ctx.moveTo(x, yw); else ctx.lineTo(x, yw);
            if (x - xZone < 4) continue;
            xZone = x;
            zones.push({ x0: x - 6, x1: x + 6, y0: yw - 6, y1: yw + 6,
                texte: 'Insolation d\'été à 65° N : ' + FMT_W.format(w)
                    + ' W/m² — an ' + FMT_AN.format(Math.round(an)).replace('-', '−') + ' (' + A.SOLUTION_NOM + ')' });
        }
        ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1;
        // Axe de droite : graduations rondes, tous les 10 W/m² si elles restent à 24 px l'une de l'autre, sinon tous les 20.
        const pas = k * 10 >= 24 ? 10 : 20;
        ctx.strokeStyle = COUL.insolAxe; ctx.fillStyle = COUL.insolAxe; ctx.font = '11px monospace'; ctx.textAlign = 'right';
        ctx.beginPath(); ctx.moveTo(xAxe, y(INSOL.max)); ctx.lineTo(xAxe, y(INSOL.min));
        for (let w = Math.ceil(INSOL.min / pas) * pas; w <= INSOL.max; w += pas) {
            ctx.moveTo(xAxe - 5, y(w)); ctx.lineTo(xAxe, y(w));
            ctx.fillText(String(w), xAxe - 8, y(w) + 4);
        }
        ctx.stroke();
        ctx.fillText('W/m² 65° N', xAxe, y(INSOL.max) - 8);
        ctx.textAlign = 'left';
    }

    /** Le point (x, y) est-il sur le bouton qui affiche ou masque l'insolation ? (interaction.js : clic et curseur) */
    H.surBoutonInsolation = (x, y) => boutonInsol !== null && x >= boutonInsol.x0 && x <= boutonInsol.x1 && y >= boutonInsol.y0 && y <= boutonInsol.y1;

    /** Légende rangée en autant de lignes qu'il faut pour tenir dans la largeur : { lignes: [[indices de LEGENDE]], largeurs }. */
    function rangerLegende(ctx) {
        const largeurs = LEGENDE.map((l) => largeurTexte(ctx, l.texte, 12)), place = H.vue.width - 2 * LEG_ECART;
        const lignes = [[]];
        LEGENDE.forEach((l, i) => {
            const ligne = lignes[lignes.length - 1];
            const largeur = ligne.reduce((a, k) => a + largeurs[k] + LEG_ECART, 0) + largeurs[i];
            if (ligne.length > 0 && (l.saut || largeur > place)) lignes.push([i]); else ligne.push(i);
        });
        return { lignes, largeurs };
    }

    /** Ligne de base de la ligne r de la légende, sur nb lignes : la dernière à v.height − 40, juste au-dessus des dates. */
    const yLegende = (r, nb) => H.vue.height - 40 - 16 * (nb - 1 - r);

    H.render = function (ctx) {
        const v = H.vue, L = H.litterature;
        LEGENDE[2].texte = '— en continu ' + (H.reglage === null ? H.LOGO_PERSO + ' ' : '') + reglageMontre();
        zones = [];
        cibles = [];
        ctx.clearRect(0, 0, v.width, v.height);
        drawGrid(ctx);

        // Glaciations globales datées (L.glaciations) : une fine bande sous les noms d'époque du bandeau (y 110 / 124), dates
        // seulement. Leur température est dans la cyan (sa voix des boules de neige du Cryogénien) ; une bande de pleine
        // hauteur se lirait comme une incertitude infinie.
        const hBande = 13, yBande = 130, zonesGlace = [];
        for (const g of L.glaciations) {
            const x0 = px(g.t0), x1 = px(g.t1);
            if (x1 < 0 || x0 > v.width) continue;
            ctx.fillStyle = COUL.glace; ctx.fillRect(x0, yBande, Math.max(x1 - x0, 2), hBande);
            ctx.fillStyle = 'rgba(220,235,255,0.95)'; ctx.font = '10px Tahoma'; ctx.textAlign = 'left';
            ctx.fillText('❄ ' + g.label, x0 + 3, yBande + 10);
            zonesGlace.push({ x0, x1: Math.max(x1, x0 + 2), y0: yBande, y1: yBande + hBande, texte: '❄ ' + g.label + ' — ' + g.src });
        }

        // Littérature : la cyan figée (cyan_figee.js, tracée par rendu_cyan.js) — bande et survol ici, centre par-dessus les modèles.
        H.dessinerCyanBande(ctx, px, py, zones, COUL.litBande);
        zones.push(...zonesGlace);   // la fine bande datée passe devant la bande large de la cyan au survol
        // Insolation d'été à 65° N, derrière les modèles : sa hauteur utile va de sous la bande des glaciations (18 px pour
        // le titre de l'axe) au-dessus de la légende (12 px de texte, 8 px d'écart).
        const leg = rangerLegende(ctx);
        insolation65N(ctx, yBande + hBande + 18, yLegende(0, leg.lignes.length) - 20);
        // Modèles : chaîne de clics (courbe_modele.py, orange plein) puis frise à chaque époque (courbe_modele.py frise,
        // violette en tirets : l'orange se voit entre les tirets). Le centre de la cyan, en pointillés, passe
        // par-dessus les deux.
        H.dessinerCritere(ctx, px, py, zones);   // clics hors de la bande du critère (rendu_critere.js), sous l'orange : son survol reste au centre
        courbe(ctx, orangeDuReglage(), COUL.mod, []);   // chaîne de clics : chaque calcul part de l'état du précédent
        // Les cinq boutons de 📱 après 2025 : branches du réglage en cours de Tuning (📐 pente minimale, sinon 📡 CERES : les
        // jauges par défaut), chacune partie de l'état de 2025 de ce réglage (scenarios_reglages.js, branches_reglages.py).
        const R = H.scenariosReglages[reglageMontre()], branches = R.scenarios, depart = R.depart;
        // Un bouton dont la branche n'est pas encore calculée (scénario ajouté, branches_reglages.py à relancer) : pas de courbe,
        // le reste se dessine (demande de l'utilisateur : Histoire ne s'arrête pas pour une branche manquante).
        const calcules = Object.keys(B).filter((b) => b in branches);
        calcules.forEach((b) => courbe(ctx, { points: [depart].concat(branches[b]) }, B[b].COULEUR, []));
        // Nom du scénario sous le bout de sa branche (2300), à sa couleur, aligné à droite sur ce bout.
        ctx.font = '11px Tahoma'; ctx.textAlign = 'right';
        calcules.forEach((b) => {
            const fin = branches[b][branches[b].length - 1];
            ctx.fillStyle = B[b].COULEUR;
            ctx.fillText(B[b].NOM, px(fin.t), py(fin.T) + 14);
        });
        courbe(ctx, magentaDuReglage(), COUL.frise, [8, 6]);   // clic frise de chaque époque, depuis l'état où la chaîne y arrive
        courbe(ctx, H.scenario, COUL.scen, []);   // mesures de la session
        H.dessinerCyanCentre(ctx, px, py, COUL.lit);
        H.dessinerCauses(ctx, px, py, zones);   // causes du CO₂ et des écarts de température (rendu_causes.js), par-dessus les courbes
        // Le dernier calcul de l'interface (main.js, histoire:calcul) : gros point vert cerclé, par-dessus tout.
        if (H.dernier !== null) {
            const p = H.dernier, x = px(p.t), y = py(p.T);
            ctx.fillStyle = COUL.scen; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(x, y, 6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.lineWidth = 1;
            zones.push({ x0: x - 8, x1: x + 8, y0: y - 8, y1: y + 8,
                texte: 'Dernier calcul\n' + bullePoint(p) });
        }
        // dès 2000 : événement, CO₂ émis, T° — par-dessus le gros point ; puis les branches des scénarios, là où il reste de la place
        const posees = [];
        pointsCourbes = [];
        etiquettes(ctx, H.scenario, COUL.scen, posees, false, 'scen');
        calcules.forEach((b) => etiquettes(ctx, { points: [depart].concat(branches[b]) }, B[b].COULEUR, posees, true, b));

        // Logos : bandeau en haut, au DÉBUT de leur époque (▶ du TIMELINE).
        ctx.textAlign = 'center';
        H.listeEpoques.forEach((e, i) => {
            const x = px(e.t);
            if (x < -20 || x > v.width + 20) return;
            ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.setLineDash([2, 4]);
            ctx.beginPath(); ctx.moveTo(x, 70); ctx.lineTo(x, v.height - 50); ctx.stroke(); ctx.setLineDash([]);
            ctx.font = '22px sans-serif'; ctx.fillText(e.logo, x, 95);
            if (e.clic !== null) cibles.push({ x0: x - 14, x1: x + 14, y0: 70, y1: 100, id: e.clic });
            ctx.font = '10px Tahoma'; ctx.fillStyle = '#c5c6c7';
            ctx.fillText(e.nom, x, i % 2 ? 124 : 110);   // noms alternés : les époques proches ne se chevauchent pas
        });

        // Légende (rangerLegende) : centrée en X, en bas (au-dessus des dates de l'axe, à v.height − 20), la dernière ligne
        // juste au-dessus des dates, les autres au-dessus d'elle.
        ctx.textAlign = 'left'; ctx.font = fonte(12);
        leg.lignes.forEach((ligne, r) => {
            let xLeg = (v.width - ligne.reduce((a, k) => a + leg.largeurs[k], 0) - LEG_ECART * (ligne.length - 1)) / 2;
            const yLeg = yLegende(r, leg.lignes.length);
            ligne.forEach((k) => {
                const l = LEGENDE[k];
                if (l.fond !== undefined) { ctx.fillStyle = l.fond; ctx.fillRect(xLeg - 2, yLeg - 11, largeurTexte(ctx, l.symbole, 12) + 4, 15); }
                ctx.fillStyle = l.couleur; ecrireTexte(ctx, l.texte, xLeg, yLeg, 12);
                xLeg += leg.largeurs[k] + LEG_ECART;
            });
        });
    };

    /** Époque dont le logo est sous (x, y), ou null. */
    H.cible = function (x, y) {
        const c = cibles.find((z) => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1);
        return c === undefined ? null : c.id;
    };

    /** Courbe à étiquettes dont un point est à moins de 8 px de (x, y) — la plus proche —, ou null. */
    H.courbeSous = function (x, y) {
        let id = null, d2 = 64;
        pointsCourbes.forEach((p) => { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d <= d2) { d2 = d; id = p.id; } });
        return id;
    };

    /** Texte de la zone sous (x, y), ou null. */
    H.survol = function (x, y) {
        for (let i = zones.length - 1; i >= 0; i--) {
            const z = zones[i];
            if (x >= z.x0 && x <= z.x1 && y >= Math.min(z.y0, z.y1) && y <= Math.max(z.y0, z.y1)) return z.texte;
        }
        return null;
    };
})();
