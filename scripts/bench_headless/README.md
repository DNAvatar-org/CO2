# Banc headless API_BILAN

Fait tourner le modèle sans interface, pour mesurer. C'est l'outil qui a servi à tous les
diagnostics de `API_BILAN/doc/` : bench 19 époques, sondes λ / ΔF, balayages de jauges,
reproduction du chemin de la visu pour la sortie du snowball.

```bash
python3 scripts/bench_headless/run.py bench19.js
```

Écrit un JSON sur la sortie standard. Aucune dépendance pip : `cdp.py` est un client
Chrome DevTools minimal (WebSocket brut).

**Le serveur local doit tourner** : `_outward/start_local.sh` (port 8001, racine `site/`) sert `host.html`
(lu sur `127.0.0.1:8001`) et `API_BILAN` (lu sur `localhost:8001`). `run.py` n'ouvre aucun serveur et
s'arrête net si le 8001 ne répond pas. Chaque run prend un profil Chrome neuf et un port de débogage
libre : deux bancs peuvent tourner en même temps (sessions parallèles).

## Écrire une mesure

Un script injecté doit :
- poser `window.__PROG__ = 'done'` (ou `'error'`) en fin ;
- déposer son résultat dans une variable `window.__XXX__`, nommée par `--var` ;
- en cas d'exception, poser `window.__ERR__`.

`bench19.js` sert de modèle.

## Deux pièges qui coûtent une heure

**Le cache de Chrome.** Sans le `?cacheBust` de `host.html`, Chrome sert les JS du cache et on
mesure le code d'AVANT sa modification. C'est déjà arrivé — un bench annoncé « rien n'a bougé »
qui tournait sur l'ancien fichier.

**Les workers spectraux.** `__SPECTRAL_WORKER_SCRIPT__` pointe volontairement sur une autre
origine (`localhost` contre `127.0.0.1`) pour que `new Worker()` lève une SecurityError : `worker_pool.js` bascule alors sur son
repli blob. Sans ça les workers se chargent en 404 silencieux et la convergence ne finit jamais.

## Le tictime (depuis le 2026-09-23)

Chaque époque est mesurée deux fois : à son clic frise (`T`, depuis l'état où la chaîne y arrive), puis après **un** tictime (`T_tic`),
joué exactement comme le clic de l'interface (`📿💫 += 1` → `getEpochDateConfig` → `getNoyau` →
calcul animé qui repart de l'état convergé). Pour 📱, c'est le bouton ⛽ de la tranche 2000
(émissions + puits `advanceCarbonSinks`), donc `T_tic` est l'an 2025. Les trois `hysteresis …`
n'en ont pas : leur unique action est l'événement de bascule lui-même.

Pourquoi : c'est le tictime qui applique l'état de cycle `🔁` (🦣 glaciaire/interglaciaire). Sans
lui, la bascule de 🦣 n'était jamais testée — seul le clic frise l'était.

Balayage du barycentre : poser `window.__BENCH_BARYS__ = [55, 56, …]` en tête du script injecté. Le clic frise y part de
l'état initial enregistré aux jauges posées (`config/etats_chaine.js`), océan profond retiré : un équilibre depuis la graine et
les calottes de la chaîne à 23 / 45 / 60, pas l'arrivée d'une chaîne aux jauges essayées (`scripts/reglage/chaine_jauges.js`).

## Les passages d'hystérésis (depuis le 2026-09-23, v1.2.0)

Une époque `hysteresis …` est une **config frontière** : les conditions où le climat bascule
facilement. Elle ne se juge **pas** sur son clic frise (la T° du clic frise de 1b ne veut rien dire),
mais sur le **passage** qu'elle provoque en venant de l'époque précédente, T° et glace conservées :

| passage | étapes | attendu |
|---|---|---|
| entrée Snowball | 🪸 → 1a → (🗻) ⛄ | 1a chaud, ⛄ gelé (T < −30, glace > 0,8) |
| sortie Snowball | ⛄ → (💫🌋) 1b → 🪼 | 1b sorti (T > 0, glace < 0,1), 🪼 reste chaud |
| glaciation EOT | 🐊 → 2 → (⛰) 🏔 | la glace augmente |

Les seuils se trouvent par dichotomie scriptée sur le CO₂, et la config se pose **sur** le seuil :
quasi pas de changement de ppm, une T° radicalement différente. Le 2026-09-24 (bary 62 %, vraies
dates, deux glaciations) : entrée Sturtien 1a = ⛄ 72,1 ppm ; sortie 1b 10 262,5 ppm ; entrée Marinoen
🏂 2 556,7 ppm (le voile de 🏂 bascule) ; sortie 1c 9 797,1 ppm. hysteresis 2 : aucune bascule (pas
de calotte continentale). ⚠️ Toujours mesurer sur la CHAÎNE DE CLICS complète : un chemin raccourci
avait donné 3 419 ppm pour 1a, faux au vrai clic.

**Chrome resté ouvert** : un script interrompu peut laisser un Chrome headless ; une mesure qui
s'y attachait tournait dans SON onglet, avec le TIMELINE qu'il avait modifié en mémoire. `run.py` ne
s'attache qu'à l'onglet portant son propre `?cb=`, sur le port que SON Chrome a choisi. Encadré complet : `API_BILAN/config/configTimeline.js`,
« ÉPOQUES D'HYSTÉRÉSIS ».

### La dichotomie : `seuils_hysteresis.js` (depuis le 2026-09-24)

```bash
python3 scripts/bench_headless/run.py seuils_hysteresis.js --var __SEUILS__ --timeout 3000
```

Mesure les quatre frontières (F1 entrée Sturtien = CO₂ de 1a et ⛄, F2 sortie 1b, F3 entrée Marinoen
🏂, F4 sortie 1c) sur la chaîne de clics depuis la frise 🪸, dans l'ordre, à 0,05 % près. Ne touche au
TIMELINE qu'en mémoire : on reporte ensuite les valeurs dans la config, avec la mesure en commentaire.
À relancer après TOUT changement de physique — le 2026-09-24, passer le flux intérieur des valeurs
posées à la main (~0,15 W/m²) au bilan d'énergie (~0,07 W/m², `API_BILAN/geology/interieur.js`) a suffi
à laisser la Terre en boule de neige jusqu'à aujourd'hui.

**2026-10-14** : F1 remesurée avec CO₂ ET CH₄ descendus ensemble dans leurs fourchettes, critère frise ☃ ET chaîne
chauds → 1 267,9 ppm / 30,48 ppm (la chaîne seule donnait 1 130,6 ppm, une tangente que le clic frise ne tenait pas).
F2 à F4 périmées. État et mises en garde : `API_BILAN/doc/HYSTERESIS_FRONTIERES.md`.

### v1.3.0 : on rejoue les clics, et frise = clic

Les passages rejouent **tous** les tictimes, comme l'interface : frise sur l'époque d'avant, puis chaque
💫 (🔀 fait glisser les masses vers l'époque suivante pendant ces clics), puis 🗻 / 🌋 / ⛰. Un chemin
raccourci (graine → époque suivante) donne un autre seuil : c'est ce qui a fait croire, le 2026-09-23,
que ⛄ tombait à −62 °C alors qu'au vrai clic il restait à 0 °C.

Critère final **frise = clic** : pour 1a, ⛄, 1b, 🏂, 1c et hysteresis 2, la T° du clic frise doit égaler la
T° d'arrivée par clic (écart < 0,5 °C). L'état initial de chaque époque — graine comprise — est l'ARRIVÉE de la chaîne de
clics (section « L'état initial des époques ») : un écart dit que cet état enregistré n'est plus celui du moteur, ou que la
config n'est pas à la frontière que le clic traverse.

## Les calottes le long d'une chaîne : `quaternaire_chaine.js`

```bash
(echo "window.__FRISES__=['🚂','📱']; window.__DEPARTS__=['🏔']; window.__FIN__='📱';"; cat scripts/bench_headless/quaternaire_chaine.js) > /tmp/q.js
python3 scripts/bench_headless/run.py /tmp/q.js --var __PROG__ --stream __Q__ --timeout 7200 > /tmp/q.out
```

**Reprise après un arrêt.** L'état au départ d'un clic (DATA entier et puits de carbone, comme la progression du F5) est écrit
dans le flux tous les 20 clics et au moment d'une erreur. `reprise.py` en refait une sonde qui repart de ce clic :

```bash
python3 scripts/bench_headless/reprise.py /tmp/q.out /tmp/q.js > /tmp/q2.js
python3 scripts/bench_headless/run.py /tmp/q2.js --var __PROG__ --stream __Q__ --timeout 7200 > /tmp/q2.out
```

Vérifié sur une panne simulée au 2ᵉ clic (🏔 → 🦣) : la reprise redonne le même point, calottes comprises.

Un point par clic : T, gaz, obliquité de l'orbite, aire de glace par hémisphère, et par bande la calotte portée avant le
clic, celle du calcul, son équilibre, son temps de réaction et sa marge. C'est ce qui montre si une calotte est bornée
(équilibre sous le continent de la bande), si elle suit les cycles du Quaternaire ou si le climat s'emballe.

Une chaîne qui traverse 🦣 suit son premier chemin, 🐾 : 159 clics (2,58 Ma → 800 ka, puis 5 ka par clic jusqu'à 15 ka,
puis la base de l'Holocène). Un clic de 5 ka coûte 18 à 27 s au harnais node (3 CPU, machine chargée), et à peu près la
moitié au banc navigateur. Le rapport vient de la même chaîne de 41 clics : 4,6 s par clic au navigateur, 8,4 s sous node.
Au navigateur, la traversée de 🦣 demande donc de 25 à 40 min, d'où les délais : 7 200 s ici, 10 800 s pour `courbe_modele.py`.

## L'état initial des époques : `etats_chaine.py`

Un clic sur la frise d'une époque part de l'état où la chaîne de clics ⚫ → 2025 y **arrive** : sa température (graine),
les calottes qu'elle porte (parts, socle, sommets, masse, climat de leur date) et, pour 📱, l'océan profond de l'an 2000.
Cet état est écrit dans `API_BILAN/config/etats_chaine.js`, engendré par :

```
./tunnel_m4.sh &                          # le tunnel vers le M4, à tuer à la fin (sans --hote : sur le M1, ~45 min)
python3 -I etats_chaine.py --hote m4      # joue la chaîne (~35 min), écrit le fichier ; relevé brut : bilan_radiatif/_sondes/etats_chaine.json
python3 -I courbe_modele.py frise         # puis la courbe par époque d'Histoire (21 clics frise, ~4 min)
```

Le clic frise de 📱 est donc **l'an 2000 de la chaîne** (14,31 °C, océan profond 0,3 K sous la surface) : ce n'est pas un équilibre.
Une sonde qui veut l'équilibre de la composition de 📱 retire l'océan profond après le clic :
`window.CLICS.frise('📱'); window.DATA['🧮']['🌡️🌊'] = null;` (14,55 °C aux jauges posées, avec les calottes que porte la chaîne) —
ce que font `scenarios.js`, `sondes/fragilite.js` et `sondes/nuages_prp.js`. Sans ce retrait, une composition modifiée sur 📱
donne la réponse rapide, ancrée sur l'océan profond de 2000 (CO₂ × 1,2 : +0,6 °C au lieu de +1,0). Sur les autres époques,
un calcul sans animation reste un équilibre. Les sondes « à T mesurée » prennent le milieu de la bande cyan (`tC` du banc),
et non la graine.

À refaire après tout changement du moteur, des configs ou des jauges, **avant** la courbe par époque : un état ne vaut que
pour eux. Mesuré le 10 décembre 2026 : le clic frise retombe sur la chaîne à moins de 0,1 °C sur 18 époques (📱 : 14,31
pour 14,31 °C) ; 🦠 et les deux sorties de boule de neige (1b, 1c) restent à 0,25–0,4 °C. La graine seule ne déplace rien
hors des états à deux branches ; ce sont les calottes portées qui faisaient l'écart (0,3 à 2,5 °C ; ⛄ : 19 °C avec la graine).

## Ce que le banc NE teste pas

La section « époques » relance chaque époque par son clic frise (`animEnabled:false`) : elle ne dit rien
des hystérésis — c'est le rôle de la section « passages » ci-dessus.
