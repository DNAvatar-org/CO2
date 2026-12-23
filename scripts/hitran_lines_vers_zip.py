# File: CO2/scripts/hitran_lines_vers_zip.py
# Desc: Sort les raies HITRAN de data/hitran_lines_<gaz>.js (JSON, 39,6 Mo pour les cinq gaz) dans data/hitran_lines_<gaz>.zip,
#       lus par data/hitran_lines.js (fetch + DecompressionStream, attendu par loader.js). Sans perte : chaque nombre est son
#       écriture décimale la plus courte (celle du JSON) en entiers — ν, E″, γ_air, γ_self, n_air, δ_air à décimales fixes
#       (DECIMALES ; ν en différences successives), S en mantisse et exposant décimal (relu par parseFloat, exact) — rangés
#       colonne par colonne et octet par octet (octets de poids 0 de toute la colonne, puis 1…), le tout en gzip.
#       21 octets par raie (COLONNES) ; le nombre de raies est la taille décompressée / 21.
#       Extension .zip : deploy.php n'accepte pas .bin ; le contenu est un flux gzip (comme data/k_melange.zip).
#       Les .js de raies viennent de hitran_fetch_lines.py / hitran_complete_lines.py ; ce script les remplace par les .zip.
#       Usage : python3 -I hitran_lines_vers_zip.py <dossier data/ du moteur>
# Version 1.0.0
# Date: 2026-12-23
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import gzip
import json
import os
import sys
from decimal import Decimal

import numpy as np

GAZ = ['CO2', 'H2O', 'CH4', 'O3', 'N2O']
CHAMPS = ['nu', 'sw', 'elower', 'gamma_air', 'gamma_self', 'n_air', 'delta_air']   # ordre des clés du JSON, gardé au chargement
DECIMALES = {'nu': 6, 'elower': 4, 'gamma_air': 4, 'gamma_self': 3, 'n_air': 2, 'delta_air': 6}
# (colonne, type) dans l'ordre du fichier ; data/hitran_lines.js lit le même ordre
COLONNES = [('nu', '<i4'), ('sw_m', '<i2'), ('sw_e', '<i1'), ('elower', '<i4'), ('gamma_air', '<i2'), ('gamma_self', '<i2'),
            ('n_air', '<i2'), ('delta_air', '<i4')]


def plans(x, dt):
    """Octets de la colonne rangés par poids : tous les octets 0, puis tous les octets 1…"""
    v = np.asarray(x)
    c = v.astype(dt)
    assert np.array_equal(c.astype(np.int64), v.astype(np.int64)), dt   # aucune valeur hors du type
    return np.ascontiguousarray(c).view(np.uint8).reshape(len(c), -1).T.tobytes()


dossier = sys.argv[1]
for gaz in GAZ:
    chemin = os.path.join(dossier, 'hitran_lines_' + gaz + '.js')
    texte = open(chemin, encoding='utf-8').read()
    raies = json.loads(texte[texte.index('=') + 1:].rstrip().rstrip(';'))
    assert all(list(r.keys()) == CHAMPS for r in raies)
    col = {}
    for k, d in DECIMALES.items():
        v = np.array([r[k] for r in raies])
        i = np.round(v * 10 ** d).astype(np.int64)
        assert np.array_equal(i / 10.0 ** d, v), k   # la division du chargeur rend le même double
        col[k] = np.diff(i, prepend=0) if k == 'nu' else i
    sw = [Decimal(repr(r['sw'])).as_tuple() for r in raies]
    col['sw_m'] = [int(''.join(map(str, q.digits))) * (-1 if q.sign else 1) for q in sw]
    col['sw_e'] = [q.exponent for q in sw]
    assert all(float(str(m) + 'e' + str(e)) == r['sw'] for m, e, r in zip(col['sw_m'], col['sw_e'], raies))
    bloc = b''.join(plans(col[k], dt) for k, dt in COLONNES)
    assert len(bloc) == 21 * len(raies)
    sortie = os.path.join(dossier, 'hitran_lines_' + gaz + '.zip')
    open(sortie, 'wb').write(gzip.compress(bloc, 9, mtime=0))
    print('✅', os.path.basename(sortie), os.path.getsize(sortie), 'octets,', len(raies), 'raies (' + str(len(texte)), 'octets de .js)')
