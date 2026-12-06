# File: extraire/ersst_v5.py
# Desc: ERSSTv5 via NOAAGlobalTemp v6.0.0 (composante océan), GMSST annuelle 1850-2025 (anomalie 1971-2000) -> series/ersst_v5.csv ; pentes
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
BRUT = '../../../_donnees_brutes/ersst_v5/aravg.ann.ocean.90S.90N.v6.0.0.202512.asc'
TERRE_MER = {'hadcrut5': 'series/hadcrut5.csv', 'noaaglobaltemp_v6': 'series/noaaglobaltemp_v6.csv'}


def moy(d, a, b):
    v = [d[y] for y in range(a, b + 1)]
    assert len(v) == b - a + 1
    return sum(v) / len(v)


def tendance(d, a, b):  # moindres carrés, °C par décennie
    x = list(range(a, b + 1))
    y = [d[i] for i in x]
    mx, my = sum(x) / len(x), sum(y) / len(y)
    return 10 * sum((i - mx) * (j - my) for i, j in zip(x, y)) / sum((i - mx) ** 2 for i in x)


def serie(chemin):
    d = {}
    for l in open(chemin).read().splitlines():
        if l[0] == '#' or l[0] == 't':
            continue
        c = l.split(',')
        d[2025 - int(c[0])] = float(c[2])
    return d


mer = {}
for l in open(BRUT).read().splitlines():
    c = l.split()
    an, med, var = int(c[0]), float(c[1]), float(c[2])
    assert var == -999.0  # aucune variance d'erreur fournie en v6.0.0 : si elle apparaît, la prendre
    mer[an] = med
assert max(mer) == 2025
dm, rm, ref = moy(mer, 1991, 2020) - moy(mer, 1850, 1900), tendance(mer, 1979, 2020), moy(mer, 1971, 2000)
print('ERSSTv5  1850-1900 -> 1991-2020 : %+.3f  tendance 1979-2020 %+.4f °C/déc ; moyenne 1971-2000 %+.4f' % (dm, rm, ref))
comp = []
for nom in TERRE_MER:
    tm = serie(TERRE_MER[nom])
    dt, rt = moy(tm, 1991, 2020) - moy(tm, 1850, 1900), tendance(tm, 1979, 2020)
    print('  %-18s %+.3f (écart %+.3f)  tendance %+.4f (écart %+.4f)' % (nom, dt, dt - dm, rt, rt - rm))
    comp.append('%s %+.2f °C (écart %+.2f), %+.3f °C/décennie (écart %+.3f)' % (nom, dt, dt - dm, rt, rt - rm))
hs = serie('series/hadsst4.csv')
dh, rh = moy(hs, 1991, 2020) - moy(hs, 1850, 1900), tendance(hs, 1979, 2020)
print('  hadsst4 (mer)      %+.3f  tendance %+.4f' % (dh, rh))

NOTES = ("ERSSTv5 n'est publié par NCEI qu'en grilles : cette moyenne globale est la composante « ocean » de NOAAGlobalTemp "
         "v6.0.0 (qui prend ERSSTv5 selon NCEI ; la v6.1.0 courante est passée à ERSSTv6, non utilisée) ; ERSSTv5 est "
         "INTERPOLÉ (reconstruction par modes statistiques, filtrée), contrairement à HadSST4 ; corrections de biais des "
         "navires calées sur l'air de nuit au-dessus de la mer (HadNMAT2) et sur les bouées ; sous la banquise la SST est "
         "fixée près du point de congélation de l'eau de mer (ces deux points de méthode : Huang et al. 2017, de mémoire, article non relu ici) ; moyenne 1971–2000 de la série = %+.3f K (climatologie définie "
         "point par point) ; SST = eau de surface, pas l'air à 2 m. CONTRÔLE URBAIN : réchauffement 1850–1900 → 1991–2020 "
         "(écart des moyennes) mer ERSSTv5 %+.2f °C, tendance 1979–2020 (moindres carrés) %+.3f °C/décennie ; terre+mer : %s. "
         "La paire juste est noaaglobaltemp_v6 (même ERSSTv5 sur la mer) : l'écart vient alors des terres (air 2 m, "
         "GHCNm v4 + réseau de neurones), qui se réchauffent plus que la mer par contraste physique ; un écart positif ne "
         "prouve PAS un effet urbain, et l'air au-dessus de la mer ne se réchauffe pas forcément comme la SST. "
         "Les deux mers divergent : hadsst4 %+.2f °C et %+.3f °C/décennie contre %+.2f et %+.3f ici ; candidats non "
         "tranchés : couverture (ERSST compte les mailles sous banquise, à SST quasi fixe ; HadSST4 seulement les mailles "
         "observées) et corrections de biais différentes ; l'écart terre+mer − mer dépend donc autant du choix de la mer "
         "que des stations.") % (ref, dm, rm, ' ; '.join(comp), dh, rh, dm, rm)
ENTETE = """# id: ersst_v5
# titre: Huang et al. 2017, J. Climate 30:8179 (doi:10.1175/JCLI-D-16-0836.1) — ERSSTv5, moyenne océan 90S–90N de NOAAGlobalTemp v6.0.0 (doi:10.25921/rzxg-p717), GMSST annuelle 1850–2025
# statut: mesure
# niveau: anomalie 1971-2000
# bande: AUCUNE incertitude dans le fichier (colonnes de variance à −999) → bas = med = haut ; σ indicatif à prendre chez hadsst4 (mêmes observations ICOADS)
# grandeur: GMSST (mer seule : température de l'eau de surface, champ reconstruit 90S–90N, pas l'air à 2 m)
# resolution: 1 an
# traceurs: navires (seaux, prises d'eau moteur), bouées dérivantes et ancrées, Argo (ICOADS R3.0)
# partage: gistemp_v4 et noaaglobaltemp_v6 utilisent ERSSTv5 pour la mer (cette série est leur ~70 % océanique) ; hadcrut5 et berkeley_earth utilisent HadSST4 (hadsst4) : mêmes observations brutes ICOADS, corrections de biais et interpolation différentes
# notes: """ + NOTES + "\nt,bas,med,haut"
lignes = sorted(((2025 - a, mer[a], mer[a], mer[a]) for a in mer), reverse=True)
with open('series/ersst_v5.csv', 'w') as f:
    f.write(ENTETE + '\n')
    for t, b, m, h in lignes:
        f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, m, h))
print('ersst_v5', len(lignes))
