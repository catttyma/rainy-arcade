"""The bronze incense burner of 榕安宮. run.py "temple-burner.py body" "temple-burner.py handle"   y = 0 is the ground, -z the street.
body: bowl on three beast legs; handle: the dragon on the +x side (the walk mirrors it)."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from temple_kit import *
who = sys.argv[-1]; fresh(); BR, GILT, DARK, HI = 0x8a6230, 0xe2b04a, 0x3a2a18, 0xa87a34
# The bowl itself is a smooth solid of revolution made in the walk from this outline (buildings-temple.js, `bowl`).
out = [(0, .6), (.3, .6), (.46, .66), (.575, .78), (.615, .92), (.6, 1.06), (.545, 1.17), (.525, 1.24), (.535, 1.3), (.6, 1.345), (.655, 1.36)]
P = lambda t, y, r: A(np.sin(t) * r, y, -np.cos(t) * r); prof = smooth(out[1:], 6)
def R(y): return np.interp(y, prof[:, 1], prof[:, 0])
if who == 'name': letters_mesh('temple-burner-name', '榕安宮', .165, .016, lambda x, y, h: P(x / R(.985), .985 + y, R(.985 + y) + .006 + h), 1.0); look('look-burner-name', (0,), size=(900, 400), at=(0, .985, 0), wide=.7)
elif who == 'body':
    F = Ink((-.72, .2, -.72), (.72, 1.3, .72), .0068); dye = F.dye
    # petals round the foot of the bowl
    for i in range(20):
        t = (i + .5) / 20 * 2 * pi; dye(HI); F.limb([(*P(t, .625, R(.64) - .03), .036), (*P(t, .68, R(.68) - .016), .05), (*P(t, .755, R(.755) - .012), .034), (*P(t, .8, R(.8) - .004), .008)], .003)
    # front: a frame for the name; dragons chase round the bowl towards it through clouds
    L = .285; dye(GILT); fr = smooth([(L * u, .985 + .115 * v) for u, v in ((-1, -.5), (-.86, -.62), (-.8, -1), (0, -1), (.8, -1), (.86, -.62), (1, -.5), (1, .5), (.86, .62), (.8, 1), (0, 1), (-.8, 1), (-.86, .62), (-1, .5))], 2, True); F.limb([(*P(u / .61, v, R(v) + .004), .0125) for u, v in [*fr, fr[0]]], .002)
    for s in S:
        n = 60; u = np.linspace(0, 1, n); th = s * (.86 + u * 2.0); yy = .985 + .07 * np.sin(u * 13.5 + 1.2) * (1 - .4 * u); C = np.array([P(t, y, R(y) + .016) for t, y in zip(th, yy)])[::-1]; rad = .04 * np.minimum(1, .15 + np.linspace(0, 1, n) * 2.4); o = [unit(unit(c * (1, 0, 1)) * .75 + (0, .7, 0)) for c in C]
        dragon_body(F, C, rad, o, GILT, .075, True, 6, .02)
        dragon_head(F, P(s * .82, 1.045, R(1.04) + .05), turn(s * 62, 4, 0), .55, GILT, HI, GILT, DARK, DARK, GILT)
        for q, v in ((.2, 1), (.42, -1), (.62, 1), (.84, -1)):
            c = C[int(q * n)]; a0 = np.arctan2(c[0], -c[2]); y1 = np.clip(c[1] + v * .085, .84, 1.13); e = P(a0 - s * .09, y1, R(y1) + .016); F.dye(GILT); F.limb([(*c, .028), (*e, .018)], .008)
            for j in range(4): F.limb([(*e, .013), (*P(a0 - s * (.13 + .02 * (j % 2)), y1 + (j - 1.5) * .028, R(y1) + .01), .004)], .003)
        for j in range(7):
            t = s * (.62 + j * .33); y = .985 + (.105 if j % 2 else -.115); dye(HI); F.curl(P(t, y, R(y) - .004), P(t, 0, 1) * (1, 0, 1), .046, .55, 1.4, s if j % 2 else -s, k=.004, deep=.3); F.limb([(*P(t, y - .034, R(y - .03) - .002), .014), (*P(t + s * .16, y - .02, R(y - .02) - .004), .006)], .006)
    # legs: a beast's mask at the hip, a paw on the stone
    for k in range(3):
        t = k / 3 * 2 * pi + pi; o = P(t, 0, 1) * (1, 0, 1); w = np.cross((0, 1, 0), o); q = lambda a, y, r: o * r + w * a + A(0, y, 0)
        dye(BR); F.limb([(*q(0, .72, .47), .115), (*q(0, .56, .52), .092), (*q(0, .42, .475), .066), (*q(0, .32, .48), .062), (*q(0, .275, .5), .07)], .03)
        for j in range(4): F.ball(q((j - 1.5) * .038, .262, .565 - .008 * abs(j - 1.5)), (.024, .034, .036), .004, R=None); F.limb([(*q((j - 1.5) * .038, .258, .592), .011), (*q((j - 1.5) * .04, .236, .606), .003)], .002)
        F.ball(q(0, .6, .565), .072, .02); dye(HI); F.ball(q(0, .585, .628), (.03, .024, .03), .008)
        for s in S:
            F.ball(q(s * .034, .56, .615), (.036, .026, .032), .008); dye(GILT); F.ball(q(s * .042, .64, .612), .024, .002); dye(DARK); F.ball(q(s * .043, .638, .636), .01, 0); dye(HI)
            F.limb([(*q(s * .012, .662, .618), .012), (*q(s * .05, .68, .615), .014), (*q(s * .095, .672, .58), .006)], .003); dye(GILT); F.limb([(*q(s * .025, .55, .635), .009), (*q(s * .027, .512, .64), .002)], 0); dye(HI)
            for y, r, a in ((.735, .036, .035), (.7, .04, .1), (.63, .036, .115), (.565, .034, .1)): F.curl(q(s * a, y, .575 - a * .3 + (y - .6) * .2), o + w * s * .6, r, .55, 1.4, s, k=.004, deep=.3)
            F.curl(q(s * .06, .44, .5), o * .7 + w * s, .036, .5, 1.4, s, k=.006, deep=.3)
    F.write('temple-burner', 8200, hide=lambda P, N: (P[:, 1] < .238) & (N[:, 1] < -.8) | (P[:, 1] > .6) & (np.hypot(P[:, 0], P[:, 2]) < R(P[:, 1]) - .009), weight=lambda P: np.where(P[:, 2] > .15, 1., .35), dark=.9)
    save('temple-burner'); look('look-burner', (0, 40), size=(900, 900), at=(0, .85, 0), wide=1.5); look('look-burner-near', (0, -50), size=(900, 700), at=(0, 1.0, 0), wide=.85)
else:
    F = Ink((.42, .9, -.42), (1.12, 2.06, .3), .0058); dye = F.dye
    K = np.array([(.575, 1.02, .07, .3), (.66, .985, .05, .6), (.79, 1.03, .02, .9), (.885, 1.17, -.01, 1), (.9, 1.33, -.02, 1), (.84, 1.47, -.01, 1), (.765, 1.585, .0, .96), (.745, 1.7, -.01, .9), (.79, 1.79, -.045, .86)]); C = smooth(K, 8); rad = .058 * C[:, 3]; C = C[:, :3]
    c0 = A(.7, 1.3, 0); o = [unit((c - c0) * (1, 1, .2)) for c in C]; w = np.linspace(0, 1, len(C)); o = [unit(v * (1 - np.clip((t - .75) * 4, 0, 1)) + A(-.1, .3, 1) * np.clip((t - .75) * 4, 0, 1)) for v, t in zip(o, w)]
    dragon_body(F, C, rad, o, BR, .062, True, 7, .034, finink=GILT)
    # tail: a flame of five locks against the bowl
    for j in range(5): t = np.radians(-20 + j * 42); d = A(-.1 - abs(np.cos(t)) * .02, np.sin(t), np.cos(t) * .8); dye(GILT if j % 2 else BR); F.limb([(.6, 1.02, .05, .034), (*(A(.6, 1.02, .05) + d * .07), .026), (*(A(.59, 1.03, .05) + d * .14 + A(0, .012, .0)), .004)], .006)
    # two legs that hold on to the lip
    for s, b in ((-1, (.86, 1.4, -.02)), (1, (.86, 1.4, .02))):
        h = A(.672, 1.43, s * .15); kn = A(.84, 1.5, s * .13); dye(BR); F.limb([(*b, .04), (*kn, .032), (*h, .026)], .014); dye(GILT); F.limb([(*kn, .016), (kn[0] + .05, kn[1] + .06, kn[2], .003)], .005)
        for j in range(4): d = A(-.045 - .01 * (1 - abs(j - 1.5)), .0, (j - 1.5) * .034); F.limb([(*h, .017), (*(h + d + A(0, .022, 0)), .012), (*(h + d * 1.6 + A(0, -.012, 0)), .003)], .004)
    for y, x, z, r in ((1.12, .93, .0, .05), (1.27, .965, .0, .045), (1.52, .885, .0, .045)): dye(HI); [F.curl((x - .02, y, s * .035), (.6, .1, s), r, .5, 1.5, s, deep=.3) for s in S]
    dragon_head(F, A(.805, 1.82, -.085), turn(28, 10, 0), .72, BR, GILT, GILT, DARK, DARK, GILT)
    F.write('temple-burner-dragon', 4600, dark=.9); save('temple-burner-dragon'); look('look-burner-dragon', (0, -45, 60), size=(620, 900), at=(.78, 1.48, 0), wide=1.25)
