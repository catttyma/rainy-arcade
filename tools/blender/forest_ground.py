"""The ground of the halt under and behind the giant (forest-terrain-hill.js, |x| < 14, z < -9.8), for roots that grip it."""
from forest_kit import *
def soil(x, z):
    up = 4.35 + smooth(-3, -5.5, x) * 1.5 * smooth(-9.5, -13, z) + smooth(13.1, 15.5, x) * 1.4 * smooth(-12.5, -15.5, z); ledge = 3.45 + jnoise(x * .4, 7.7 + 0 * x, 6) * .35 + smooth(-3, -6, x) * .7
    front = ledge + (up - ledge) * smooth(-9.9, -13.6, z); h = np.where(z > -18.4, front, up + smooth(-18.4, -22, z) * 2.6 + np.maximum(0, -20 - z) * .42)
    out = np.maximum(smooth(2.2, 5.5, np.abs(z - .7)), 0); a = np.abs(x); h = h + jnoise(x * .9, z * .9, 2) * .05 * (.3 + out * .7) + out * (jnoise(x * .28, z * .28, 3) * .16 * smooth(9, 14, np.maximum(a, np.abs(z) * .8)) + jnoise(x * .09, z * .09, 6) * 1.5 * smooth(15, 34, a))
    return h
