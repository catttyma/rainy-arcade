"""Painted and porcelain ornaments of 榕安宮: run.py "temple-roof.py dragon|pearl|post|brace|figa|figb|flower|spray|fruit|knocker|bracket" """
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from temple_kit import *
who = sys.argv[-1]; fresh(); GOLD, RED, BLUE, SKY, GREEN, JADE, PINK, IVORY, BLACK, WHITE, SKIN = 0xdda02c, 0xb0241c, 0x1f4d94, 0x5fa0cc, 0x1c6f50, 0x46b08a, 0xdc6a86, 0xecdfc2, 0x14100e, 0xf4eee0, 0xe8b995
P = lambda t, y, r: A(np.sin(t) * r, y, -np.cos(t) * r)
if who == 'dragon':     # on the +x side of the ridge, after the pearl; y = 0 is the ridge at x = 0
    F = Ink((.2, -.12, -.46), (3.3, 2.0, .34), .0108); up = lambda x: .3575 * abs(x / 3.05) ** 3 + 1.1 * max(0, abs(x / 3.05) - .55) ** 2 / .36
    n = 110; t = np.linspace(0, 1, n); x = 3.0 - t * 2.02; C = np.stack([x, np.array([up(v) for v in x]) + .26 + np.sin(t * 11.2 + 1.9) * .2 * (1 - t * .15) + t ** 3 * .5, np.cos(t * 11.2 + 1.2) * .13 - t ** 4 * .1], 1); rad = .135 * np.minimum(1, .14 + t * 2.6) * (1 - .1 * np.clip((t - .85) / .15, 0, 1))
    T = np.gradient(C, axis=0); o = [unit(np.cross(np.cross(unit(v), (0, 1, 0)), unit(v)) + (0, 0, .0)) for v in T]
    dragon_body(F, C, rad, o, GREEN, .115, True, 8, .03, belly=IVORY, finink=RED)
    for j in range(5): d = unit(C[0] - C[2]); q = A(0, 1, 0); e = C[0] + d * .3 + q * (j - 2) * .1 + A(0, .06, 0); F.dye(GOLD if j % 2 else RED); F.limb([(*C[0], .034), (*((C[0] + e) / 2 + q * (j - 2) * .03), .034), (*e, .006)], .01)
    for q, sd in ((.3, -1), (.46, 1), (.66, -1), (.84, 1)):
        i = int(q * n); c = C[i]; r = rad[i]; h = A(0, 0, sd); kn = c + h * .16 + A(.09, -.08, 0); ft = A(c[0] - .1, max(up(c[0] - .1) + .07, c[1] - .34), sd * .16); F.dye(GREEN); F.limb([(*c, r * .75), (*kn, .06), (*ft, .042)], .03); F.dye(RED); F.limb([(*kn, .032), (*(kn + A(.13, .05, sd * .02)), .005)], .01); F.dye(GOLD)
        for j in range(4): d = A(-.1 + .02 * abs(j - 1.5), -.035, (j - 1.5) * .05); F.limb([(*ft, .028), (*(ft + d * .8 + A(0, .03, 0)), .02), (*(ft + d * 1.5), .005)], .006)
    for j in range(13):     # clouds and waves on the ridge
        x = .62 + j * .185; F.dye((SKY, IVORY, PINK)[j % 3]); F.curl((x, up(x) + .045, -.1), (0, .1, -1), .1, .6, 1.5, 1 if j % 2 else -1, deep=.28); F.limb([(x, up(x) + .0, .0, .05), (x + .1, up(x + .1) + .0, .0, .05)], .02)
    dragon_head(F, C[-1] + A(-.05, .08, -.03), turn(52, 4, 0), 1.75, GREEN, GOLD, WHITE, BLACK, RED, RED, GOLD)
    F.write('temple-ridge', 3200, hide=lambda P, N: (N[:, 1] < -.6) & (P[:, 1] < .0), weight=lambda P: np.where(P[:, 2] > .12, 1, np.where(P[:, 0] < 1.25, .3, .55)), flat=True)
    def shard(P_, N, col, lit, ink):   # cut porcelain: gold edges round the scales, pieces that differ a little
        i = np.floor(P_[:, 0] / .05) * 7 + np.floor(P_[:, 1] / .05) * 13; v = np.modf(np.abs(np.sin(i * 12.9898) * 43758.5))[0]; col = col * (.82 + .36 * v)[:, None]; g = ink == F.names[GREEN]; e = np.clip((.55 - lit[:, 0]) * 3, 0, 1) * g; return np.clip(col * (1 - e[:, None]) + lin(GOLD) * .55 * e[:, None], 0, 1)
    F.picture('temple-ridge', *F.box, 720, int(720 * F.box[1][1] / F.box[1][0]), extra=shard); look('look-temple-ridge', (0, 25), size=(1000, 700), at=(1.7, .8, 0), wide=3.2)
elif who == 'pearl':    # the flames round the pearl (radius .2 at y .62) and the lotus it stands on
    F = Ink((-.62, -.04, -.2), (.62, 1.36, .2), .0085); F.dye(JADE); revolve(F, [(0, 0), (.24, 0), (.24, .04), (.16, .09), (.1, .15), (.13, .2), (0, .22)])
    for i in range(10): t = i / 10 * 2 * pi; F.dye(PINK if i % 2 else IVORY); F.limb([(*P(t, .2, .1), .045), (*P(t, .27, .16), .046), (*P(t, .36, .2), .012)], .004)
    for k in range(9):
        a = np.radians(-28 + k * 29.5); d = A(np.cos(a), np.sin(a), 0); w = A(-np.sin(a), np.cos(a), 0) * (1 if d[0] >= 0 else -1); c = A(0, .62, 0); l = .16 + .1 * (k % 2) + .1 * max(0, d[1]); F.dye(RED if k % 2 else GOLD); F.limb([tuple(v) for v in smooth([(*(c + d * .2), .055), (*(c + d * (.2 + l * .4) + w * .05), .05), (*(c + d * (.2 + l * .8) + w * .0), .032), (*(c + d * (.24 + l * 1.25) + w * .07), .005)], 5)], .006)
    F.dye(GOLD); F.limb([(np.cos(t) * .225, .62 + np.sin(t) * .225, .0, .028) for t in np.linspace(0, 2 * pi, 40)], .004); F.write('temple-pearl', 1400, hide=lambda P, N: (P[:, 1] < .012) & (N[:, 1] < -.7), weight=lambda P: np.where(P[:, 2] > .05, 1, .4)); look('look-temple-pearl', (0, 30), size=(500, 560), at=(0, .65, 0), wide=1.5)
elif who == 'post':     # hanging post: lotus below, the shaft behind, a lion climbing down in front of it
    F = Ink((-.21, -.09, -.33), (.21, 1.05, .2), .0055); F.dye(RED); F.limb([(0, .3, 0, .052), (0, 1.02, 0, .052)], 0); F.dye(GOLD); F.limb([(0, -.06, 0, .014), (0, -.02, 0, .034), (0, .02, 0, .05)], .004); [F.limb([(*P(t, .015, .045), .012), (*P(t, -.055, .012), .008)], .002) for t in np.linspace(0, 2 * pi, 7)[:-1]]
    for row, (n, y, r0, r1, h, w, c1, c2) in enumerate(((8, .03, .05, .13, .13, .038, PINK, PINK), (8, .07, .06, .115, .16, .036, IVORY, IVORY))):
        for i in range(n): t = (i + row * .5) / n * 2 * pi; F.dye(c1); F.limb([(*P(t, y, r0), w * .7), (*P(t, y + h * .4, r1 * .92), w), (*P(t, y + h * .8, r1), w * .72), (*P(t, y + h * 1.15, r1 * 1.12), .006)], .003)
    F.dye(JADE); F.limb([(0, .1, 0, .08), (0, .22, 0, .085)], .003); F.dye(GOLD); revolve(F, [(0, .225), (.1, .225), (.115, .245), (.1, .265), (.07, .28), (.075, .3), (.095, .315), (.095, .335), (.06, .35), (0, .35)]); [F.ball(P(t, .245, .112), .013, .001) for t in np.linspace(0, 2 * pi, 15)[:-1]]
    F.dye(BLUE); F.limb([(0, .56, -.13, .07), (0, .68, -.115, .072), (0, .82, -.09, .066)], .02)          # body, head down
    for s in S:
        F.dye(BLUE); F.ball((s * .06, .83, -.09), (.05, .07, .06), .012); F.limb([(s * .075, .86, -.1, .034), (s * .105, .92, -.12, .026), (s * .09, .965, -.1, .028)], .008); F.limb([(s * .055, .57, -.13, .036), (s * .11, .5, -.15, .026), (s * .1, .425, -.13, .03)], .01); F.dye(GOLD); F.curl((s * .085, .815, -.14), (s * .7, .1, -1), .04, .5, 1.4, s, deep=.3); F.curl((s * .085, .605, -.165), (s * .8, .1, -1), .034, .5, 1.4, s, deep=.3)
        for j in range(3): F.dye(IVORY); F.ball((s * .1 + (j - 1) * .02, .405, -.148), (.011, .018, .016), .002)
    for j in range(4): F.dye(GOLD if j % 2 else JADE); F.ball((0, .66 + j * .06, -.182 + j * .01), (.018, .026, .016), .004)
    for j in range(3): F.dye(GOLD); F.limb([(0, .88, -.09, .02), ((j - 1) * .04, .95, -.14, .024), ((j - 1) * .06, 1.0, -.12, .005)], .004)
    F.frame((0, .505, -.215), turn(0, 14), .43); F.dye(JADE); F.ball((0, 0, 0), (.19, .175, .17), .02); F.ball((0, -.05, -.15), (.13, .085, .11), .02); F.cutink = F.dye(RED).ink; F.ball((0, -.105, -.19), (.11, .035, .12), .004, True); F.cutink = None; F.dye(JADE); F.ball((0, -.155, -.12), (.105, .045, .1), .01); F.dye(GOLD); F.ball((0, .0, -.265), (.045, .032, .03), .006)
    for s in S: F.dye(WHITE); F.ball((s * .082, .07, -.17), .05, .002); F.dye(BLACK); F.ball((s * .08, .062, -.212), .022, 0); F.dye(GOLD); F.limb([(s * .02, .12, -.19, .016), (s * .08, .145, -.18, .022), (s * .15, .13, -.13, .008)], .004); F.dye(WHITE); F.limb([(s * .08, -.075, -.24, .017), (s * .082, -.13, -.245, .004)], 0); F.dye(PINK); F.ball((s * .19, .09, -.02), (.035, .06, .04), .008)
    F.dye(GOLD)
    for el, r, m, f in ((48, .062, 5, 50), (14, .066, 7, 78), (-22, .066, 6, 84)):
        for i in range(m): az = np.radians(f + (360 - 2 * f) * i / (m - 1)); e = np.radians(el); d = A(np.sin(az) * np.cos(e), np.sin(e), -np.cos(az) * np.cos(e)); F.curl(d * (.21, .195, .19), d, r, .6, 1.4, 1 if az < pi else -1, k=.003, deep=.32)
    F.frame(); F.write('temple-post', 1200, hide=lambda P, N: (P[:, 1] > 1.0) & (N[:, 1] > .7), weight=lambda P: np.where(P[:, 2] > .02, 1, np.where((P[:, 1] > .4) & (P[:, 1] < .62), .3, .5)), flat=True); F.picture('temple-post', *F.box, 176, int(176 * F.box[1][1] / F.box[1][0])); look('look-temple-post', (0, 35), size=(420, 900), at=(0, .47, 0), wide=1.25)
elif who == 'brace':    # under a beam: x = 0 the column, y = 0 the beam's underside; a fish that becomes a dragon
    F = Ink((-.03, -.62, -.17), (.74, .03, .12), .0056); C = smooth([(.66, -.13, 0), (.54, -.07, 0), (.42, -.13, 0), (.34, -.25, 0), (.24, -.27, 0), (.16, -.2, -.0), (.1, -.24, -.02), (.12, -.34, -.05)], 7); n = len(C); t = np.linspace(0, 1, n); rad = .062 * np.minimum(1, .3 + t * 1.6); o = [unit(np.cross(unit(v), (0, 0, 1)) * -1) for v in np.gradient(C, axis=0)]
    F.dye(GOLD); F.limb([(0, -.02, 0, .02), (.7, -.02, 0, .02)], 0); F.limb([(.0, -.02, 0, .02), (.0, -.56, 0, .02)], 0); F.limb([tuple(v) for v in smooth([(.7, -.02, 0, .017), (.6, -.24, 0, .017), (.42, -.4, 0, .017), (.22, -.52, 0, .017), (.0, -.56, 0, .017)], 6)], .004)
    dragon_body(F, C, rad, o, BLUE, .06, True, 7, .018, belly=IVORY, finink=GOLD)
    for j in range(5): q = np.radians(-65 + j * 33); F.dye(RED if j % 2 else GOLD); F.limb([(.65, -.13, 0, .026), (.65 + np.cos(q) * .04, -.13 + np.sin(q) * .06, 0, .024), (.64 + np.cos(q) * .07, -.13 + np.sin(q) * .11, 0, .005)], .004)
    for k, (x, y, r, c, h) in enumerate(((.07, -.09, .055, PINK, 1), (.2, -.09, .05, JADE, -1), (.32, -.09, .045, PINK, 1), (.07, -.49, .05, JADE, -1), (.2, -.44, .055, SKY, 1), (.32, -.38, .05, JADE, -1), (.43, -.3, .05, SKY, 1), (.53, -.21, .045, JADE, -1), (.05, -.4, .035, SKY, 1))): F.dye(c); F.curl((x, y, -.01), (0, 0, -1), r, .55, 1.5, h, deep=.3)
    for x, y in ((.28, -.17), (.45, -.2)): peony(F, (x, y, -.03), (0, 0, -1), .055, GOLD, RED if x < .3 else PINK)
    dragon_head(F, (.14, -.35, -.055), turn(-58, -4, 0), .42, BLUE, GOLD, WHITE, BLACK, RED, JADE, GOLD)
    F.write('temple-brace', 1100, hide=lambda P, N: (P[:, 2] > .045) & (N[:, 2] > .8), weight=lambda P: np.where(P[:, 2] > .02, 1, .5), flat=True); F.picture('temple-brace', *F.box, 300, int(300 * F.box[1][1] / F.box[1][0])); look('look-temple-brace', (0, 35), size=(800, 700), at=(.35, -.3, 0), wide=.95)
elif who in ('figa', 'figb'):       # little porcelain figures on the ridges, one unit tall
    a = who == 'figa'; F = Ink((-.5, -.02, -.34), (.5, 1.32, .26), .0085); robe, coat, sash = (GREEN, RED, GOLD) if a else (PINK, BLUE, JADE); dye = F.dye
    dye(robe); F.limb([(0, .06, 0, .2), (0, .3, 0, .165), (0, .52, 0, .12)], .02); dye(coat); F.limb([(0, .5, -.01, .135), (0, .66, 0, .145), (0, .74, 0, .1)], .02)
    for i in range(9): t = np.radians(-100 + i * 25); dye(robe); F.limb([(*P(t, .34, .175), .008), (*P(t, .04, .235), .018)], .006, True)
    dye(GOLD); F.limb([(*P(t, .035, .215), .024) for t in np.linspace(0, 2 * pi, 25)], .003); F.limb([(*P(t, .5, .135), .026) for t in np.linspace(0, 2 * pi, 17)], .003); F.limb([(0, .48, -.15, .03), (.02, .3, -.2, .03), (0, .16, -.215, .014)], .004)
    for s in S:
        hand = A(.33, .62, -.2) if s > 0 else (A(-.2, .5, -.22) if a else A(-.34, .8, -.16)); el = A(s * .26, .54 if s > 0 or a else .6, -.05); dye(coat); F.limb([(s * .12, .69, 0, .07), (*el, .062), (*hand, .055)], .012); dye(robe); F.limb([(*(hand * .75 + el * .25), .06), (*(hand * .85 + el * .15 + A(0, -.13, .02)), .03)], .01); dye(SKIN); F.ball(hand + A(s * .015, .01, -.04), .034, .004)
        dye(sash); F.limb([tuple(v) for v in smooth([(s * .1, .78, .08, .02), (s * .3, .86, .08, .03), (s * .4, .66, .04, .03), (s * .36, .42, .02, .03), (s * .44, .2, .0, .028), (s * .38, .06, 0, .008)], 5)], .006)
    dye(SKIN); F.ball((0, .885, -.01), (.088, .105, .092), .01); F.ball((0, .87, -.1), (.016, .02, .016), .008); dye(BLACK); [F.ball((s * .034, .9, -.094), (.015, .01, .01), 0) for s in S]; dye(RED); F.ball((0, .835, -.09), (.02, .008, .012), 0); dye(BLACK); F.ball((0, .93, .02), (.098, .085, .09), 0)
    if a: dye(BLACK); F.limb([(0, .82, -.08, .03), (0, .7, -.15, .02), (0, .6, -.15, .004)], .006); dye(GOLD); F.limb([(-.1, .945, -.05, .022), (0, .955, -.1, .026), (.1, .945, -.05, .022)], .004); F.ball((0, 1.0, .0), (.075, .07, .07), .01); F.limb([(0, 1.04, 0, .03), (0, 1.14, 0, .01)], .006); [F.limb([(s * .08, .97, 0, .022), (s * .16, 1.05, .0, .02), (s * .15, 1.14, 0, .004)], .006) for s in S]; dye(RED); F.ball((0, 1.16, 0), .03, .003); dye(GOLD); F.limb([(.345, .03, -.24, .015), (.345, 1.16, -.24, .015)], 0); dye(WHITE); F.limb([(.345, 1.14, -.24, .03), (.345, 1.2, -.24, .034), (.345, 1.3, -.24, .004)], .003); dye(RED); F.limb([(.345, 1.1, -.24, .035), (.37, 1.03, -.24, .012)], .004)
    else: dye(BLACK); [F.ball((s * .05, 1.02, .01), (.045, .05, .045), .006) for s in S]; dye(GOLD); F.ball((0, 1.0, -.06), (.05, .035, .03), .004); [F.limb([(s * .06, .99, -.03, .014), (s * .15, 1.03, -.02, .012)], .002) for s in S]; dye(RED); F.ball((0, 1.06, -.02), .028, .002); dye(IVORY); F.plate(smooth([(-.36, .84), (-.44, .94), (-.42, 1.06), (-.34, 1.11), (-.26, 1.05), (-.27, .93)], 4, True), -.17, -.2, 0, rim=(GOLD, .02), lift=.008); peony(F, (.35, .72, -.24), (0, .3, -1), .075, GOLD, PINK)
    F.write('temple-' + who, 620, floor=0, hide=lambda P, N: (P[:, 1] < .02) & (N[:, 1] < -.6), weight=lambda P: np.where(P[:, 2] > .08, 1, np.where(P[:, 1] > .78, .3, .55)), flat=True); F.picture('temple-' + who, *F.box, 150, int(150 * F.box[1][1] / F.box[1][0])); look('look-temple-' + who, (0, 35), size=(500, 700), at=(0, .65, 0), wide=1.45)
elif who in ('flower', 'spray'):    # radius 1; white petals, black heart, green leaves: the walk puts its own colours in
    F = Ink((-2.3, -1.6, -.75), (2.3, 1.6, .1), .036); 
    if who == 'spray': F.dye(0x00ff00); [leaf(F, (s * .5, s * h * .2, -.08), (s * 1.95, s * h * .5 + .25, -.08), .5) for s, h in ((1, 1), (-1, -1))]; [leaf(F, (s * .3, -.5, -.08), (s * 1.15, -1.1, -.08), .4) for s in S]
    F.dye(0xffffff)
    for i in range(5): t = i / 5 * 2 * pi + .3; d = A(np.cos(t), np.sin(t), 0); F.ball(d * .56 + (0, 0, -.14), (.46, .46, .3), .04); F.ball(d * .7 + (0, 0, -.5), (.25, .25, .2), .1, True)
    for i in range(5): t = (i + .5) / 5 * 2 * pi + .3; d = A(np.cos(t), np.sin(t), 0); F.ball(d * .3 + (0, 0, -.33), (.24, .24, .18), .03)
    F.dye(0x000000); F.ball((0, 0, -.5), (.34, .34, .2), .0); F.write('temple-' + who, 110 if who == 'flower' else 200, hide=lambda P, N: (P[:, 2] > -.02) | (N[:, 2] > .55), dark=.7); look('look-temple-' + who, (0, 35), size=(500, 400), wide=4 if who == 'spray' else 2.6)
elif who == 'fruit':    # a footed dish of oranges and peaches
    F = Ink((-.25, -.02, -.25), (.25, .4, .25), .006); F.dye(WHITE); revolve(F, [(0, 0), (.1, 0), (.1, .02), (.04, .04), (.045, .07), (.13, .09), (.21, .13), (.215, .145), (.19, .145), (.1, .11), (0, .1)]); F.dye(BLUE); F.limb([(*P(t, .137, .213), .009) for t in np.linspace(0, 2 * pi, 33)], .001)
    for i, (x, z, y) in enumerate([(np.sin(t) * .115, -np.cos(t) * .115, .17) for t in np.linspace(0, 2 * pi, 7)[:-1]] + [(np.sin(t) * .06, -np.cos(t) * .06, .245) for t in (0, 2.1, 4.2)] + [(0, 0, .315)]):
        F.dye(0xe2791c if i < 6 else 0xe89a86 if i < 9 else 0xc8322a); F.ball((x, y, z), (.06, .054, .06), .0); F.ball((x, y + .057, z), .012, .012, True); F.dye(GREEN); F.limb([(x, y + .045, z, .006), (x + .01, y + .065, z, .005)], .002)
        if i > 5: leaf(F, (x, y + .055, z), (x + .05, y + .06, z - .04), .018, (0, 1, 0))
    F.write('temple-fruit', 900, floor=0, weight=lambda P: np.where(P[:, 2] > .05, 1, .4)); look('look-temple-fruit', (0, 35), size=(500, 450), at=(0, .18, 0), wide=.55)
elif who == 'knocker':  # beast mask with a ring, on the doors
    F = Ink((-.16, -.24, -.13), (.16, .17, .03), .0045); F.ball((0, 0, 0), (.1, .1, .055), .01); F.ball((0, -.035, -.04), (.06, .042, .04), .012); F.ball((0, -.01, -.075), (.024, .018, .02), .006)
    for s in S: F.ball((s * .042, .03, -.045), .026, .003); F.ball((s * .043, .028, -.072), .009, 0, True); F.limb([(s * .012, .055, -.055, .01), (s * .05, .072, -.052, .013), (s * .09, .06, -.035, .005)], .003); F.limb([(s * .04, .085, -.02, .018), (s * .07, .13, -.02, .013), (s * .055, .155, -.02, .004)], .006); [F.curl((s * x, y, -.02), (s * .5, 0, -1), .034, .6, 1.4, s, deep=.3) for x, y in ((.095, .06), (.115, .0), (.095, -.055))]; F.limb([(s * .035, -.05, -.07, .009), (s * .036, -.08, -.072, .003)], .001)
    F.limb([(np.sin(t) * .088, -.125 + np.cos(t) * .088, -.062 - .012 * np.cos(t), .0125) for t in np.linspace(0, 2 * pi, 31)], .001); F.write('temple-knocker', 750, flat=True, hide=lambda P, N: P[:, 2] > -.004); look('look-temple-knocker', (0, 35), size=(500, 600), at=(0, -.03, 0), wide=.46)
elif who == 'bracket':  # one bracket set under the eaves, four tiers growing forward; four code colours and gold, exact edges
    V, T, C = [], [], []; col = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00]
    def solid(prof, put, w, c, top=False):      # a convex outline (u, h) drawn w thick across
        n = len(prof); o = len(V); V.extend(put(u, h, -w / 2) for u, h in prof); V.extend(put(u, h, w / 2) for u, h in prof); C.extend([lin(c)] * (2 * n)); f = [(o, o + i, o + i + 1) for i in range(1, n - 1)] + [(o + n, o + n + i + 1, o + n + i) for i in range(1, n - 1)]
        for i in range(n):
            j = (i + 1) % n
            if top or not (prof[i][1] == prof[j][1] == max(h for _, h in prof)): f += [(o + i, o + n + i, o + n + j), (o + i, o + n + j, o + j)]
        m = np.array(V[o:]).mean(0); out = []
        for a, b, d in f: P0, P1, P2 = (np.array(V[k]) for k in (a, b, d)); out.append((a, b, d) if np.cross(P1 - P0, P2 - P0) @ (P0 + P1 + P2 - 3 * m) > 0 else (a, d, b))
        T.extend(out)
    boat = lambda w, h: [(-w, h), (-w, h * .5), (-w * .84, h * .16), (-w * .62, 0), (w * .62, 0), (w * .84, h * .16), (w, h * .5), (w, h)]
    for j in range(4):
        zc, l = -.1 - j * .12, .17 + j * .1; solid(boat(l, .095), lambda u, h, w, y=j * .13, zc=zc: (w, y - .045 + h, zc + u), .085, col[j % 4]); z = -.24 - j * .2; w0 = .16 + j * .05
        solid(boat(w0, .085), lambda u, h, w, y=j * .13, z=z: (u, y + .005 + h, z + w), .085, col[(j + 1) % 4])
        for x in (-w0 + .035, 0, w0 - .035): solid([(-.044, .05), (-.044, .022), (-.028, 0), (.028, 0), (.044, .022), (.044, .05)], lambda u, h, w, y=j * .13, z=z, x=x: (x + u, y + .085 + h, z + w), .1, 0xffffff)
    hard('temple-bracket', V, T, tint=np.array(C), angle=35); look('look-temple-bracket', (0, 35), size=(700, 600), at=(0, .2, -.4), wide=1.2)
save('temple-' + who)
