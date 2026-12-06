# File: extraire/hadsst4.py
# Desc: HadSST.4.2.0.0, GMSST globale annuelle 1850-2025 (anomalie 1961-1990, ±1σ publié) -> series/hadsst4.csv ; pentes vs hadcrut5
# Version 1.0.0
# Date: [December 06, 2026]
# Copyright 2026 DNAvatar.org - Arnaud Maignan
BRUT = '../../../_donnees_brutes/hadsst4/HadSST.4.2.0.0_annual_GLOBE.csv'
TERRE_MER = 'series/hadcrut5.csv'


def moy(d, a, b):
    v = [d[y] for y in range(a, b + 1)]
    assert len(v) == b - a + 1
    return sum(v) / len(v)


def tendance(d, a, b):  # moindres carrés, °C par décennie
    x = list(range(a, b + 1))
    y = [d[i] for i in x]
    mx, my = sum(x) / len(x), sum(y) / len(y)
    return 10 * sum((i - mx) * (j - my) for i, j in zip(x, y)) / sum((i - mx) ** 2 for i in x)


mer, sig = {}, {}
for l in open(BRUT).read().splitlines()[1:]:
    c = l.split(',')
    an = int(c[0])
    if an > 2025:
        continue  # année en cours incomplète
    mer[an], sig[an] = float(c[1]), float(c[2])
tm = {}
for l in open(TERRE_MER).read().splitlines():
    if l[0] == '#' or l[0] == 't':
        continue
    c = l.split(',')
    tm[2025 - int(c[0])] = float(c[2])

dm = moy(mer, 1991, 2020) - moy(mer, 1850, 1900)
dt = moy(tm, 1991, 2020) - moy(tm, 1850, 1900)
rm, rt = tendance(mer, 1979, 2020), tendance(tm, 1979, 2020)
ref = moy(mer, 1961, 1990)
P = (dm, dt, dt - dm, rm, rt, rt - rm, ref)
print('HadSST4  1850-1900 -> 1991-2020 : %+.3f   hadcrut5 : %+.3f   écart %+.3f' % P[0:3])
print('tendance 1979-2020 (°C/déc) mer %+.4f  terre+mer %+.4f  écart %+.4f ; moyenne 1961-1990 = %+.4f' % P[3:7])

NOTES = ("version 4.2.0.0 (courante au 2026-12-06, correction de l'anomalie chaude 1939–1945) ; grille 5° NON interpolée : "
         "la moyenne « globale » ne couvre que les mailles observées (couverture faible avant 1950 et dans l'océan austral, "
         "l'incertitude de couverture est dans le σ) ; moyenne 1961–1990 de la série = %+.3f °C (référence vérifiée) ; "
         "SST = eau de surface (seau, prise d'eau moteur, bouée, à quelques mètres), pas l'air à 2 m. "
         "CONTRÔLE URBAIN : réchauffement 1850–1900 → 1991–2020 (écart des moyennes) : mer HadSST4 %+.2f °C, "
         "terre+mer HadCRUT5 %+.2f °C (écart %+.2f) ; tendance 1979–2020 (moindres carrés) : mer %+.3f, terre+mer %+.3f °C/décennie "
         "(écart %+.3f). Lecture bornée : HadCRUT5 contient cette même SST sur ~70 %% de la surface, l'écart vient donc des "
         "terres (air 2 m) ET des zones que l'analyse HadCRUT5 comble par l'air et que HadSST4 non interpolé laisse vides "
         "(Arctique, banquise, trous d'échantillonnage) ; les terres se réchauffent plus que la mer pour des raisons physiques (contraste terre/mer, moins "
         "d'évaporation, inertie) ; un écart positif ne prouve PAS un effet urbain, et l'air au-dessus de la mer (NMAT) ne se "
         "réchauffe pas forcément comme la SST. Ce que les chiffres disent : la mer seule, sans aucune station, donne %.0f %% "
         "du réchauffement terre+mer depuis 1850–1900 ; arithmétique seule (part de terre prise à 30 %%, poids réels de "
         "HadCRUT5 non lus) : terres implicites %+.2f °C, soit %.1f × la mer ; cet excès des terres mêle contraste physique "
         "terre/mer et un éventuel résidu urbain, que ces deux séries ne séparent pas.") % (
    ref, dm, dt, dt - dm, rm, rt, rt - rm, 100 * dm / dt, (dt - 0.7 * dm) / 0.3, (dt - 0.7 * dm) / 0.3 / dm)
ENTETE = """# id: hadsst4
# titre: Kennedy et al. 2019, JGR 124 (doi:10.1029/2018JD029867) — HadSST.4.2.0.0, GMSST globale annuelle 1850–2025
# statut: mesure
# niveau: anomalie 1961-1990
# bande: moyenne des 200 réalisations (biais) ; σ = colonne total_uncertainty publiée (1σ, somme quadratique non corrélée + corrélée + biais + couverture), écrit med ± σ
# grandeur: GMSST (mer seule : température de l'eau de surface, mailles océaniques observées 90S–90N, pas l'air à 2 m)
# resolution: 1 an
# traceurs: navires (seaux, prises d'eau moteur), bouées dérivantes et ancrées, flotteurs Argo près de la surface (ICOADS)
# partage: hadcrut5 et berkeley_earth utilisent HadSST4 pour la mer (cette série est donc leur ~70 % océanique, pas une voix indépendante d'eux) ; gistemp_v4 et noaaglobaltemp_v6 utilisent ERSSTv5 (ersst_v5), mêmes observations brutes ICOADS mais corrections de biais et interpolation différentes
# notes: """ + NOTES + "\nt,bas,med,haut"
lignes = sorted(((2025 - a, mer[a] - sig[a], mer[a], mer[a] + sig[a]) for a in mer), reverse=True)
with open('series/hadsst4.csv', 'w') as f:
    f.write(ENTETE + '\n')
    for t, b, m, h in lignes:
        f.write('%d,%.4f,%.4f,%.4f\n' % (t, b, m, h))
print('hadsst4', len(lignes))
