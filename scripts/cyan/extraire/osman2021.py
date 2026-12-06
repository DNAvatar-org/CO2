# File: extraire/osman2021.py
# Desc: Osman et al. 2021 (Nature 599:239) — LGMR, GMST moyenne d'ensemble ± écart-type, lue dans LGMR_GMST_climo.nc
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Le .nc est un netCDF-4 (HDF5). Lecteur HDF5 minimal en stdlib : superbloc v0 ou v2/v3, en-têtes d'objet v2 (OHDR/OCHK),
# messages de lien (0x06), espace (0x01), type (0x03), filtres (0x0B, refusé), disposition (0x08) contiguë ou en
# morceaux indexés par B-arbre v1 à une seule feuille. Tout écart à ces hypothèses fait planter le script (crash-first).
# Usage : python3 -I extraire/osman2021.py

import os
import struct

ICI = os.path.dirname(os.path.abspath(__file__))
CYAN = os.path.dirname(ICI)
BRUT = os.path.join(CYAN, '..', '..', '..', '_donnees_brutes', 'osman2021', 'LGMR_GMST_climo.nc')
SORTIE = os.path.join(CYAN, 'series', 'osman2021.csv')


def messages(b, adr):
    assert b[adr:adr + 4] == b'OHDR', adr
    drapeaux = b[adr + 5]
    p = adr + 6
    if drapeaux & 0x20:
        p += 16
    if drapeaux & 0x10:
        p += 4
    tl = 1 << (drapeaux & 3)
    taille = int.from_bytes(b[p:p + tl], 'little')
    p += tl
    blocs = [(p, p + taille)]
    res = []
    while blocs:
        debut, fin = blocs.pop(0)
        q = debut
        entete = 6 if drapeaux & 0x04 else 4
        while fin - q >= entete:
            typ = b[q]
            ln = struct.unpack_from('<H', b, q + 1)[0]
            q += 4
            if drapeaux & 0x04:
                q += 2
            corps = b[q:q + ln]
            q += ln
            if typ == 0x10:
                cadr, clen = struct.unpack_from('<QQ', corps, 0)
                assert b[cadr:cadr + 4] == b'OCHK'
                blocs.append((cadr + 4, cadr + clen - 4))
            else:
                res.append((typ, corps))
    return res


def liens(b, adr):
    out = {}
    for typ, c in messages(b, adr):
        if typ != 0x06:
            continue
        assert c[0] == 1
        fl = c[1]
        p = 2
        lt = 0
        if fl & 0x08:
            lt = c[p]
            p += 1
        if fl & 0x04:
            p += 8
        if fl & 0x10:
            p += 1
        nl = 1 << (fl & 3)
        ln = int.from_bytes(c[p:p + nl], 'little')
        p += nl
        nom = c[p:p + ln].decode('utf-8')
        p += ln
        assert lt == 0, nom
        out[nom] = struct.unpack_from('<Q', c, p)[0]
    return out


def lire_float32(b, adr):
    msgs = dict()
    for typ, c in messages(b, adr):
        msgs.setdefault(typ, c)
    assert 0x0B not in msgs, 'filtre présent : non géré'
    t = msgs[0x03]
    assert t[0] & 0x0F == 1 and struct.unpack_from('<I', t, 4)[0] == 4, 'type attendu : float32'
    assert not (t[1] & 1), 'float32 petit-boutiste attendu'
    e = msgs[0x01]
    if e[0] == 1:
        rang = e[1]
        n = 1
        for i in range(rang):
            n *= struct.unpack_from('<Q', e, 8 + 8 * i)[0]
    else:
        rang = e[1]
        n = 1
        for i in range(rang):
            n *= struct.unpack_from('<Q', e, 4 + 8 * i)[0]
    lay = msgs[0x08]
    assert lay[0] == 3
    if lay[1] == 1:
        dadr, dlen = struct.unpack_from('<QQ', lay, 2)
        return struct.unpack_from('<%df' % n, b, dadr)
    assert lay[1] == 2, 'disposition non gérée'
    arbre = struct.unpack_from('<Q', lay, 3)[0]
    assert b[arbre:arbre + 4] == b'TREE' and b[arbre + 4] == 1 and b[arbre + 5] == 0
    entrees = struct.unpack_from('<H', b, arbre + 6)[0]
    assert entrees == 1, 'un seul morceau attendu'
    p = arbre + 24
    taille, masque = struct.unpack_from('<II', b, p)
    assert masque == 0 and taille == 4 * n, (taille, n)
    p += 8 + 8 * (rang + 1)
    dadr = struct.unpack_from('<Q', b, p)[0]
    return struct.unpack_from('<%df' % n, b, dadr)


def main():
    b = open(BRUT, 'rb').read()
    assert b[:8] == b'\x89HDF\r\n\x1a\n'
    if b[8] == 0:
        # superbloc v0 : tailles d'adresse/longueur aux octets 13/14, entrée de symbole de la racine à 56
        assert b[13] == 8 and b[14] == 8
        racine = struct.unpack_from('<Q', b, 56 + 8)[0]
    else:
        assert b[8] in (2, 3) and b[9] == 8
        racine = struct.unpack_from('<Q', b, 12 + 3 * 8)[0]
    objets = liens(b, racine)
    age = lire_float32(b, objets['age'])
    gmst = lire_float32(b, objets['gmst'])
    sd = lire_float32(b, objets['gmst_std'])
    assert len(age) == len(gmst) == len(sd) == 120
    lignes = sorted(zip(age, gmst, sd), key=lambda x: -x[0])
    entete = [
        '# id: osman2021',
        '# titre: Osman et al. 2021, Nature 599:239 — LGMR (Last Glacial Maximum Reanalysis), GMST 24 ka → 0',
        '# statut: assimilation',
        '# niveau: absolu (climatologie du modèle iCESM1.2/1.3 corrigée par l\'assimilation ; le niveau absolu est celui du modèle)',
        '# bande: moyenne d\'ensemble ± 1 écart-type d\'ensemble publiés (n = 500), variables gmst et gmst_std de LGMR_GMST_climo.nc',
        '# grandeur: GMST au sens du fichier : température de l\'air à hauteur de référence (2 m), moyenne globale annuelle',
        '# resolution: 200 ans (moyennes par tranche, âges aux milieux : 100, 300 … 23 900 BP)',
        '# traceurs: SST seules assimilées (δ18O de foraminifères, Mg/Ca, TEX86, UK\'37, modèles bayésiens BAYFOX/BAYMAG/BAYSPAR/BAYSPLINE) dans des tranches iCESM à 0, 3, 6, 9, 12, 14, 16, 18, 21 ka',
        '# partage: tierney2020 : mêmes auteurs (Tierney, Zhu, King, Hakim, Poulsen), même modèle iCESM, même filtre DASH, mêmes modèles bayésiens et base de SST LGM/LH très largement commune → à moyenner/compter une fois avec tierney2020 ; annan2022 : utilise la compilation SST de Tierney 2020 (TEA20) ; shakun2012, kaufman2020 : une partie des carottes marines de SST en commun (alkénones, Mg/Ca)',
        '# notes: valeurs lues telles quelles dans le fichier (float32). Pas de terre ni de glace assimilées : les températures continentales viennent du modèle. Le papier présente surtout des anomalies ; ici le niveau natif du fichier est gardé. Moyennes du fichier : 19–23 ka = 6,55 °C, 0–4 ka = 13,35 °C, soit ΔT(LGM − LH) = −6,8 °C, plus froid que les −6,1 de tierney2020 (autre jeu de priors iCESM, tranches transitoires) et que les −4,5 de annan2022. Réchauffement continu de ≈ +0,5 °C depuis 9 ka (pas d’optimum holocène), à l’inverse de kaufman2020 : désaccord connu (« conundrum holocène »), voir Bova 2021. t = âge BP + 75.',
        't,bas,med,haut',
    ]
    with open(SORTIE, 'w', encoding='utf-8') as f:
        f.write('\n'.join(entete) + '\n')
        for a, m, s in lignes:
            f.write('%d,%.4f,%.4f,%.4f\n' % (round(a) + 75, m - s, m, m + s))
    print(SORTIE, len(lignes), 'lignes')


main()
