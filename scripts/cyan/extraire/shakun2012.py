# File: extraire/shakun2012.py
# Desc: Shakun et al. 2012 (Nature 484:49) — stack global de température de la déglaciation, lu dans le .xls (BIFF8) du supplément
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
#
# Lecture stdlib seule : conteneur OLE2 (Compound File) → flux « Workbook » → enregistrements BIFF8.
# Usage : python3 -I extraire/shakun2012.py            (écrit series/shakun2012.csv)
#         python3 -I extraire/shakun2012.py --lister   (liste feuilles et premières lignes)

import os
import struct
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
CYAN = os.path.dirname(ICI)
BRUT = os.path.join(CYAN, '..', '..', '..', '_donnees_brutes', 'shakun2012', 'shakun2012_SI_data_MOESM60.xls')
SORTIE = os.path.join(CYAN, 'series', 'shakun2012.csv')


def ole_flux(donnees, nom):
    secteur = 1 << struct.unpack_from('<H', donnees, 30)[0]
    mini_secteur = 1 << struct.unpack_from('<H', donnees, 32)[0]
    n_fat, dir_debut = struct.unpack_from('<II', donnees, 44)
    mini_coupure, minifat_debut, n_minifat, difat_debut, n_difat = struct.unpack_from('<IIIII', donnees, 56)
    def sect(i):
        return donnees[(i + 1) * secteur:(i + 2) * secteur]
    difat = list(struct.unpack_from('<109I', donnees, 76))
    d = difat_debut
    for _ in range(n_difat):
        bloc = struct.unpack('<%dI' % (secteur // 4), sect(d))
        difat.extend(bloc[:-1])
        d = bloc[-1]
    fat = []
    for s in difat[:n_fat]:
        fat.extend(struct.unpack('<%dI' % (secteur // 4), sect(s)))
    def chaine(debut):
        out = []
        s = debut
        while s < 0xFFFFFFFA:
            out.append(sect(s))
            s = fat[s]
        return b''.join(out)
    rep = chaine(dir_debut)
    entrees = []
    for i in range(len(rep) // 128):
        e = rep[i * 128:(i + 1) * 128]
        ln = struct.unpack_from('<H', e, 64)[0]
        n = e[:max(ln - 2, 0)].decode('utf-16-le')
        typ = e[66]
        debut, taille = struct.unpack_from('<II', e, 116)
        entrees.append((n, typ, debut, taille))
    racine = entrees[0]
    for n, typ, debut, taille in entrees:
        if n == nom:
            if taille >= mini_coupure:
                return chaine(debut)[:taille]
            mini = chaine(racine[2])
            minifat = struct.unpack('<%dI' % (len(chaine(minifat_debut)) // 4), chaine(minifat_debut))
            out = []
            s = debut
            while s < 0xFFFFFFFA:
                out.append(mini[s * mini_secteur:(s + 1) * mini_secteur])
                s = minifat[s]
            return b''.join(out)[:taille]
    raise KeyError(nom)


def rk(v):
    x100 = v & 1
    if v & 2:
        n = v >> 2
        if n & (1 << 29):
            n -= 1 << 30
        r = float(n)
    else:
        r = struct.unpack('<d', struct.pack('<Q', (v & 0xFFFFFFFC) << 32))[0]
    return r / 100 if x100 else r


def chaine_unicode(buf, pos, nb, fragments=None):
    # lit nb caractères d'une XLUnicodeRichExtendedString (SST), en gérant les CONTINUE
    drapeau = buf[pos]
    pos += 1
    riche = ext = 0
    if drapeau & 0x08:
        riche = struct.unpack_from('<H', buf, pos)[0]
        pos += 2
    if drapeau & 0x04:
        ext = struct.unpack_from('<I', buf, pos)[0]
        pos += 4
    large = drapeau & 1
    taille = nb * (2 if large else 1)
    brut = buf[pos:pos + taille]
    pos += taille
    texte = brut.decode('utf-16-le' if large else 'latin-1')
    pos += 4 * riche + ext
    return texte, pos


def lire_sst(donnees_sst):
    # donnees_sst : liste des morceaux (SST puis CONTINUE). Les chaînes peuvent être coupées à la frontière.
    premier = donnees_sst[0]
    total, uniques = struct.unpack_from('<II', premier, 0)
    morceaux = [premier[8:]] + donnees_sst[1:]
    res = []
    mi, pos = 0, 0
    while len(res) < uniques:
        buf = morceaux[mi]
        if pos >= len(buf):
            mi += 1
            pos = 0
            continue
        nb = struct.unpack_from('<H', buf, pos)[0]
        pos += 2
        drapeau = buf[pos]
        pos += 1
        riche = ext = 0
        if drapeau & 0x08:
            riche = struct.unpack_from('<H', buf, pos)[0]
            pos += 2
        if drapeau & 0x04:
            ext = struct.unpack_from('<I', buf, pos)[0]
            pos += 4
        large = drapeau & 1
        texte = ''
        reste = nb
        while reste > 0:
            dispo = (len(buf) - pos) // (2 if large else 1)
            k = min(reste, dispo)
            brut = buf[pos:pos + k * (2 if large else 1)]
            texte += brut.decode('utf-16-le' if large else 'latin-1')
            pos += len(brut)
            reste -= k
            if reste > 0:
                mi += 1
                buf = morceaux[mi]
                large = buf[0] & 1
                pos = 1
        saut = 4 * riche + ext
        while saut > 0:
            k = min(saut, len(buf) - pos)
            pos += k
            saut -= k
            if saut > 0:
                mi += 1
                buf = morceaux[mi]
                pos = 0
        res.append(texte)
    return res


def classeur(chemin):
    wb = ole_flux(open(chemin, 'rb').read(), 'Workbook')
    recs = []
    p = 0
    while p + 4 <= len(wb):
        typ, ln = struct.unpack_from('<HH', wb, p)
        recs.append((p, typ, wb[p + 4:p + 4 + ln]))
        p += 4 + ln
    feuilles = []
    sst_morceaux = None
    for i, (p, typ, d) in enumerate(recs):
        if typ == 0x85:
            pos = struct.unpack_from('<I', d, 0)[0]
            nb = d[6]
            large = d[7] & 1
            nom = d[8:8 + nb * (2 if large else 1)].decode('utf-16-le' if large else 'latin-1')
            feuilles.append((nom, pos))
        elif typ == 0xFC:
            sst_morceaux = [d]
            j = i + 1
            while recs[j][1] == 0x3C:
                sst_morceaux.append(recs[j][2])
                j += 1
    sst = lire_sst(sst_morceaux)
    index = {p: k for k, (p, _, _) in enumerate(recs)}
    res = {}
    for nom, pos in feuilles:
        cellules = {}
        k = index[pos] + 1
        while recs[k][1] != 0x0A:
            _, typ, d = recs[k]
            if typ == 0x203:
                r, c = struct.unpack_from('<HH', d, 0)
                cellules[(r, c)] = struct.unpack_from('<d', d, 6)[0]
            elif typ == 0x27E:
                r, c = struct.unpack_from('<HH', d, 0)
                cellules[(r, c)] = rk(struct.unpack_from('<I', d, 6)[0])
            elif typ == 0xBD:
                r, c0 = struct.unpack_from('<HH', d, 0)
                n = (len(d) - 6) // 6
                for j in range(n):
                    cellules[(r, c0 + j)] = rk(struct.unpack_from('<I', d, 4 + 6 * j + 2)[0])
            elif typ == 0xFD:
                r, c = struct.unpack_from('<HH', d, 0)
                cellules[(r, c)] = sst[struct.unpack_from('<I', d, 6)[0]]
            elif typ == 0x06:
                r, c = struct.unpack_from('<HH', d, 0)
                if d[12:14] != b'\xff\xff':
                    cellules[(r, c)] = struct.unpack_from('<d', d, 6)[0]
            elif typ == 0x204:
                r, c = struct.unpack_from('<HH', d, 0)
                nb = struct.unpack_from('<H', d, 6)[0]
                large = d[8] & 1
                cellules[(r, c)] = d[9:9 + nb * (2 if large else 1)].decode('utf-16-le' if large else 'latin-1')
            k += 1
        res[nom] = cellules
    return res


def grille(cellules, r):
    return [cellules.get((r, c)) for c in range(max(cc for _, cc in cellules) + 1)]


if __name__ == '__main__':
    cl = classeur(BRUT)
    if '--lister' in sys.argv:
        for nom, cel in cl.items():
            if not cel:
                print('==', nom, '(vide)')
                continue
            nr = max(r for r, _ in cel) + 1
            print('==', nom, 'lignes', nr)
            for r in range(min(nr, int(sys.argv[-1]) if sys.argv[-1].isdigit() else 6)):
                print(r, grille(cel, r)[:14])
        sys.exit(0)
    st = cl['TEMPERATURE STACKS']
    assert grille(st, 0)[:3] == ['Age (ka)', 'Global (°C)', '1σ uncertainty (°C)']
    lignes = []
    r = 1
    while isinstance(st.get((r, 0)), float):
        age_ka, g, s = st[(r, 0)], st[(r, 1)], st[(r, 2)]
        lignes.append((round(age_ka * 1000) + 75, g - s, g, g + s))
        r += 1
    lignes.sort(key=lambda x: -x[0])
    entete = [
        '# id: shakun2012',
        '# titre: Shakun et al. 2012, Nature 484:49 — stack global de température de la déglaciation (80 séries), 22 → 6,5 ka',
        '# statut: traceur',
        '# niveau: anomalie 11,5-6,5 ka BP (moyenne de l\'Holocène inférieur, telle que publiée dans la feuille TEMPERATURE STACKS)',
        '# bande: ±1σ publié (colonne « 1σ uncertainty », Monte-Carlo âges + calibration) ; med = valeur du stack',
        '# grandeur: autre — moyenne pondérée par l\'aire de 80 séries locales (67 marines = SST, 13 de glace et de continents, compte de la feuille METADATA), NON remise à l\'échelle d\'une GMST : l\'amplitude glaciaire (−3,55 °C à 22 ka dans le fichier) est plus faible que celle d\'une GMST (cf. osman2021, tierney2020, annan2022)',
        '# resolution: 100 ans (pas du stack)',
        '# traceurs: UK\'37 32, Mg/Ca 26, faunes de foraminifères 5, TEX86 4, glace δ18O/δD 6, pollens 4, MBT/CBT 2, chironomides 1 (feuille METADATA)',
        '# partage: kaufman2020 : une partie des mêmes séries (via Marcott 2013 repris dans Temp12k) ; osman2021 / tierney2020 : une partie des mêmes carottes marines SST ; Marcott 2013 (écarté ici) prolonge ce stack sur l\'Holocène avec en partie les mêmes séries',
        '# notes: ages en ka BP 1950 (feuille README), t = âge BP + 75. Les auteurs préviennent que les modèles d\'âge visent 22-6,5 ka. Fichier lu : supplément Nature MOESM60 (.xls BIFF8, lecteur stdlib maison).',
        't,bas,med,haut',
    ]
    with open(SORTIE, 'w', encoding='utf-8') as f:
        f.write('\n'.join(entete) + '\n')
        for t, b, m, h in lignes:
            f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, m, h))
    print(SORTIE, len(lignes), 'lignes')
