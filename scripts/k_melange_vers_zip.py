# File: CO2/scripts/k_melange_vers_zip.py
# Desc: Sort la table ln k de data/k_melange.js (Int16 en base64, 21,7 Mo de texte) dans data/k_melange.zip, chargé par
#       k_melange.js (fetch + DecompressionStream, attendu par loader.js). Sans perte : les mêmes Int16, codés par différences
#       successives (modulo 2¹⁶) puis octets hauts et octets bas en deux blocs, le tout en gzip (8,0 Mo pour 13,7 Mo de js
#       compressé). Le .js garde sa grille et ses ⟨σ⟩ (moy), plus le nombre de valeurs (lnk.n) pour le contrôle au chargement.
#       Usage : python3 -I k_melange_vers_zip.py <k_melange.js avec lnk.b64> <dossier data/ du moteur>
# Version 1.0.0
# Date: 2026-12-22
# Copyright 2026 DNAvatar.org - Arnaud Maignan
import base64
import gzip
import os
import re
import sys

import numpy as np

source, dossier = sys.argv[1], sys.argv[2]
texte = open(source, encoding='utf-8').read()
m = re.search(r"b64: '([^']*)'", texte)
q = np.frombuffer(base64.b64decode(m.group(1)), dtype='<i2')

d = np.diff(q.astype(np.int32), prepend=0).astype(np.int16).view(np.uint16)   # différences modulo 2¹⁶
blocs = np.concatenate([(d >> 8).astype(np.uint8), (d & 255).astype(np.uint8)]).tobytes()
open(os.path.join(dossier, 'k_melange.zip'), 'wb').write(gzip.compress(blocs, 9, mtime=0))

# Contrôle : la reconstruction du chargeur (k_melange.js) rend les mêmes Int16
lu = np.frombuffer(gzip.decompress(open(os.path.join(dossier, 'k_melange.zip'), 'rb').read()), dtype=np.uint8)
n = q.size
r = ((lu[:n].astype(np.uint16) << 8) | lu[n:].astype(np.uint16)).astype(np.uint16)
assert np.array_equal(np.cumsum(r, dtype=np.uint16).view(np.int16), q)

texte = texte.replace(m.group(0), 'n: ' + str(n))
open(os.path.join(dossier, 'k_melange.js'), 'w', encoding='utf-8').write(texte)
print('✅ k_melange.zip', os.path.getsize(os.path.join(dossier, 'k_melange.zip')), 'octets,', n, 'valeurs ; k_melange.js',
      os.path.getsize(os.path.join(dossier, 'k_melange.js')), 'octets')
