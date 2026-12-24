"""The last room, a garden cut into a flowering hillside."""

import math
import random

from kit import (
    CORAL, INK, JEANS, PINK, POLO, SKIN, SUN, WHITE, WOOD,
    arc, ball, box, cat, curve, cyl, lathe, lit, loan_face, loan_shoe,
    loan_top, luna, point, prism, thing, tube,
)

OAK, BEAM, GOLD = 0xC47846, 0x663B39, 0xFFC65A
MOSS, GRASS, LEAVES = 0x549855, 0xA7CF68, 0x277558
BRICK, STONE, BLOOM = 0xB75D46, 0xE2BDA0, 0xFFB7C9


def flower(x, y, z, colour, r):
    for i in range(5):
        a = i * math.tau / 5
        ball(r * 0.63, x + r * math.cos(a), y + r * 0.55 * math.sin(a), z + r * 0.8 * math.sin(a), colour, n=8)
    ball(r * 0.54, x, y - r * 0.46, z + r * 0.32, SUN, n=8)


def hill(x):
    return 2.15 + 0.51 * math.cos((x - 0.36) * 1.08) + 0.12 * math.sin(x * 2.6)


def cottage():
    thing("right", (0, 1.27, 0))
    ridge = [(x / 10, hill(x / 10)) for x in range(-21, 22)]
    prism([(-2.1, 0), *ridge, (2.1, 0)], 0.86, 0xFFE2AD, 0.055, (0, 0.43, 0))
    for height, depth, colour in ((0, 1.1, BEAM), (0.12, 1.21, MOSS), (0.22, 1.26, GRASS)):
        prism([*ridge, *((x, z + 0.17) for x, z in reversed(ridge))], depth, colour, 0.055, (0, 0.33, height - 0.11))
    box(1.05, 0.13, 0.28, 0.58, -0.045, 2.253, BEAM, 0.042)
    for x in (0.149, 1.011):
        ball(0.026, x, -0.114, 2.39, GOLD, n=10)
    for x in (-1.97, -0.63, 1.88):
        box(0.16, 0.18, hill(x), x, -0.04, 0, BEAM, 0.035)
    for i in range(10):
        box(0.41, 0.24, 0.3, -1.89 + 0.42 * i, -0.03, 0, STONE, 0.05)
    for i in range(24):
        x = i * 0.18 - 2.08
        ball(random.uniform(0.13, 0.22), x, -0.16, hill(x) + 0.15, random.choice((GRASS, 0x87BF5C)), (1, 1.52, 0.8), n=12)
        if i % 3 == 1:
            flower(x, -0.34, hill(x) + 0.25, (BLOOM, WHITE, PINK)[i // 3 % 3], 0.049)
    for _ in range(18):
        x = random.uniform(-1.85, 1.85)
        ball(0.23, x, random.uniform(0.15, 0.72), hill(x) + 0.23, GRASS, (1.45, 1, 0.67), n=12)

    thing("chimney", (-1.26, 1.72, 1.98))
    box(0.46, 0.43, 1.02, 0, 0, 0, BRICK, 0.035)
    for i in range(4):
        box(0.23, 0.03, 0.105, (-1)**i * 0.095, -0.21, 0.43 + i * 0.13, OAK, 0.012)
    box(0.59, 0.56, 0.13, 0, 0, 0.96, BEAM, 0.028)
    for x in (-0.12, 0.12):
        cyl(0.09, 0.2, x, 0, 1.05, BRICK)
        cyl(0.115, 0.055, x, 0, 1.23, OAK)

    thing("window", (-1.29, 1.23, 1.13))
    disc(0.55, 0, BEAM)
    disc(0.47, -0.05, OAK)
    disc(0.41, -0.09, lit(0xFFBA60, 1.6))
    for a in (0, 90):
        box(0.89, 0.055, 0.05, 0, -0.147, -0.025, BEAM, 0.012, (0, a, 0))
    box(1.13, 0.32, 0.12, 0, -0.12, -0.57, OAK)
    for i in range(7):
        x = (i - 3) * 0.14
        ball(0.11, x, -0.22, -0.44, LEAVES, (1, 1, 0.84), n=12)
        flower(x, -0.31, -0.37 + 0.049 * (i % 2), (WHITE, PINK, BLOOM)[i % 3], 0.055)


def disc(radius, y, colour):
    cyl(radius, 0.09, 0, y, -0.045, colour, 0.012, (90, 0, 0), n=64)


def doorway():
    thing("porch", (0.58, 0.83, 0))
    box(1.93, 0.83, 0.13, 0, 0, 0, STONE, 0.045)
    box(1.38, 0.47, 0.075, 0, -0.5, 0, STONE, 0.035)
    thing("door", (0.58, 1.15, 1.06), on="porch")
    disc(1.075, 0, BEAM)
    disc(0.975, -0.06, OAK)
    disc(0.91, -0.1, 0x154849)
    for i in range(-5, 6):
        x = i * 0.16
        top = math.sqrt(0.89**2 - (abs(x) + 0.05)**2)
        box(0.157, 0.065, top * 2, x, -0.16, -top, (0x18877A, 0x178071, 0x20937A)[i % 3], 0.013)
    tube(arc(0.891, 0, 360, 65, lambda x, z: (x, -0.175, z))[:-1], 0.042, BEAM, 10, True)
    for i in range(17):
        angle = 180 * i / 16
        x, z = 1.103 * math.cos(math.radians(angle)), 1.103 * math.sin(math.radians(angle))
        box(0.135, 0.19, 0.206, x, 0.041, z - 0.103, (BRICK, 0xD88251, OAK)[i % 3], 0.023, (0, -angle, 0))
    for z in (-0.4, 0.4):
        box(0.38, 0.047, 0.062, -0.621, -0.208, z - 0.031, INK, 0.018)
        ball(0.037, -0.471, -0.245, z, GOLD, n=12)
    for a in (0, 45, 90, 135):
        box(0.51 if a % 90 == 0 else 0.34, 0.03, 0.04, 0, -0.214, -0.02, GOLD, 0.012, (0, a, 0))
    disc(0.159, -0.23, BEAM)
    ball(0.116, 0, -0.29, 0, GOLD)
    for x in (-0.57, 1.78):
        thing(f"lantern-{x}", (x, 0.92, 1.34))
        box(0.055, 0.32, 0.055, 0, 0.1, 0.24, BEAM)
        cyl(0.102, 0.26, 0, 0, -0.12, lit(0xFFD269, 2.6), n=8)
        cyl(0.16, 0.125, 0, 0, 0.12, INK, r2=0.046, n=8)
        cyl(0.131, 0.055, 0, 0, -0.155, INK, n=8)
        for side in (-1, 1):
            box(0.022, 0.022, 0.28, side * 0.088, -0.055, -0.13, BEAM, 0.004)


def bench():
    thing("seat", (-0.82, -0.75, 0), 22)
    for x in (-0.79, 0.79):
        for y in (-0.21, 0.21):
            box(0.095, 0.11, 0.77, x, y, 0, BEAM)
        box(0.14, 0.62, 0.076, x, 0, 0.75, OAK)
        box(0.08, 0.08, 0.5, x, 0.27, 0.5, BEAM, rot=(-9, 0, 0))
    for y in (-0.18, 0, 0.18):
        box(1.86, 0.16, 0.07, 0, y, 0.46, OAK)
    for z in (0.66, 0.86):
        box(1.8, 0.068, 0.16, 0, 0.24 + (z - 0.66) * 0.15, z, WOOD, rot=(-9, 0, 0))
    loan, guest = point((-0.38, -0.06, 0)), point((0.37, -0.06, 0))

    thing("loan", loan, 210, on="seat")
    loan_top(-0.15)
    for s in (-1, 1):
        tube(curve([(s * 0.11, -0.1, 0.61), (s * 0.13, 0.24, 0.61), (s * 0.16, 0.36, 0.53), (s * 0.19, 0.46, 0.11)], 7), 0.087, JEANS, 14)
        loan_shoe(s * 0.19, 0.52)
        tube(curve([(s * 0.15, -0.1, 0.93), (s * 0.245, -0.065, 0.88), (s * 0.28, 0, 0.75)], 5), 0.083, POLO, 14)
        tube(curve([(s * 0.28, 0, 0.78), (s * 0.275, 0.055, 0.7), (s * 0.16, 0.24, 0.71)], 5), 0.055, SKIN, 12)
        ball(0.066, s * 0.14, 0.26, 0.716, SKIN, (1, 1.22, 0.82), n=14)
    thing("face", point((0, -0.07, 1.018)), 216, 1.1, on="loan", tilt=(9, 0, 0))
    loan_face()
    wizard(guest)


def white_beard():
    # The long locks sweep forwards over the knees, clear of the pipe stem.
    silver = 0xE2E4ED
    ball(0.21, 0, 0.041, 1.085, silver, (1, 0.73, 0.92), n=20)
    for s in (-1, 1):
        ball(0.114, s * 0.151, 0.056, 1.113, silver, (0.75, 0.9, 1.42), n=16)
        lathe([(0, 0), (0.051, 0.095), (0.096, 0.28), (0.084, 0.432), (0, 0.5)],
              s * 0.077, 0.388, 0.763, silver, (34, s * 10, 0), n=18)
    lathe([(0, 0), (0.052, 0.098), (0.109, 0.32), (0.122, 0.5), (0.067, 0.61), (0, 0.65)],
          0, 0.509, 0.635, WHITE, (34, 0, 0), n=24)
    for s in (-1, 1):
        ball(0.079, s * 0.077, 0.202, 1.211, 0xFFFEFA, (1.3, 0.67, 0.53), (0, s * 19, 0), n=16)


def wizard(at):
    robe, sleeve, hat = 0x797C83, 0x666970, 0x888B93
    thing("wizard", at, 202, on="seat")
    box(0.58, 0.39, 0.71, 0, -0.045, 0.493, robe, 0.13, taper=0.82, seg=5)
    box(0.58, 0.53, 0.26, 0, 0.18, 0.49, robe, 0.11)
    box(0.67, 0.27, 0.57, 0, 0.37, 0.13, robe, 0.08, (9, 0, 0), 0.82)
    box(0.67, 0.277, 0.048, 0, 0.411, 0.155, GOLD, 0.018)
    for s in (-1, 1):
        loan_shoe(s * 0.17, 0.48, BEAM, INK)
        tube(curve([(s * 0.17, -0.08, 1.05), (s * 0.31, 0.005, 0.88), (s * 0.24, 0.22, 0.81)], 7), 0.11, sleeve, 16)
        cyl(0.108, 0.045, s * 0.24, 0.22, 0.79, GOLD, rot=(-90, 0, 0), n=16)
        ball(0.078, s * 0.23, 0.285, 0.81, SKIN, n=14)
    ball(0.24, 0, -0.07, 1.285, SKIN)
    white_beard()
    for s in (-1, 1):
        ball(0.024, s * 0.092, 0.15, 1.314, INK, n=12)
        ball(0.066, s * 0.097, 0.152, 1.368, WHITE, (1, 0.36, 0.32), (0, -s * 10, 0), n=14)
    ball(0.061, 0, 0.18, 1.253, 0xEB986E, n=16)
    thing("hat", point((0, -0.06, 1.451)), 202, on="wizard", tilt=(12, 4, 0))
    lathe([(0, 0), (0.38, -0.022), (0.43, -0.006), (0.424, 0.032), (0.27, 0.04), (0.23, 0.19), (0.13, 0.41), (0, 0.6)], 0, 0, 0, hat)
    cyl(0.272, 0.075, 0, 0, 0.062, GOLD, r2=0.25)
    ball(0.05, 0, 0.263, 0.105, 0x59F3D0, (1, 0.5, 1.26), n=16)
    for i in range(7):
        a = i * math.tau / 7
        ball(0.026, 0.185 * math.sin(a), 0.185 * math.cos(a), 0.29, GOLD, n=10)
    ball(0.053, 0, 0, 0.586, GOLD, n=14)

    thing("pipe", at, 202, on="wizard")
    tube(curve([(-0.075, 0.19, 1.171), (-0.22, 0.27, 1.119), (-0.43, 0.32, 1.066), (-0.53, 0.34, 1.095)], 7), 0.022, INK)
    thing("bowl", point((-0.55, 0.34, 1.24)), on="pipe")
    cyl(0.058, 0.18, 0, 0, -0.2, BEAM, r2=0.093)
    cyl(0.098, 0.04, 0, 0, -0.045, GOLD)
    cyl(0.078, 0.01, 0, 0, -0.01, lit(0xFF764B, 3))


def porch():
    thing("floor")
    box(4.32, 4.32, 0.26, 0, 0, -0.3, BEAM, 0.04)
    box(4.18, 4.18, 0.12, 0, 0, -0.12, 0x94C769, 0.046)
    for i, x in enumerate((0.58, 0.68, 0.69, 0.47, 0.46)):
        depth = 0.78 if i == 3 else 0.48
        ball(0.43, x, -0.05 - i * 0.44, 0, STONE, (1.07, depth, 0.11), (0, 0, 7 * (-1)**i), n=16)
    thing("left", (-2.02, 0, 0))
    for i in range(7):
        box(0.125, 0.135, 0.68, 0, -1.83 + i * 0.49, 0, OAK)
    for z in (0.19, 0.48):
        box(0.08, 3.2, 0.115, 0, -0.39, z, WOOD)
    cottage()
    doorway()
    bench()
    cat("cat", (-1.398, -1.54, 0), 38, "sit", scale=0.84)
    luna("luna", (0.43, -1.35, 0.028), 14, scale=1.08)
    letterbox()
    hedges()


def letterbox():
    thing("letterbox", (1.76, -0.7, 0), -5)
    box(0.11, 0.11, 0.82, 0, 0, 0, WOOD)
    prism([*arc(0.19, 0, 180, 14, lambda a, b: (a, 0.2 + b)), (-0.19, 0), (0.19, 0)], 0.62, 0x387E86, 0.02, (0, 0, 0.82))
    prism([*arc(0.155, 0, 180, 14, lambda a, b: (a, 0.2 + b)), (-0.155, 0.03), (0.155, 0.03)], 0.02, 0x224658, 0.004, (0, -0.31, 0.82))
    for i, colour in enumerate((0xFFFFFF, 0xFFE9B8)):
        box(0.25, 0.2, 0.02, 0, -0.36, 0.93 + i * 0.035, colour, 0.003, (0, 0, i * 7 - 3))
    thing("flag", point((0.2, 0, 1.02)), -5, on="letterbox")
    box(0.02, 0.04, 0.3, 0.0, 0, 0, WHITE, 0.006)
    box(0.02, 0.17, 0.11, 0.0, -0.08, 0.2, CORAL, 0.006)


def hedges():
    thing("garden")
    for x, y in ((-1.17, -1.81), (-0.17, -1.72), (1.13, -1.55), (1.31, -0.37), (1.8, -1.26), (-1.87, -1.13)):
        for i in (-1, 0, 1):
            box(0.048, 0.036, 0.16 - 0.034 * abs(i), x + i * 0.049, y, 0, MOSS, 0.009, (0, i * 29, 0), 0.31)
    for x, y, r in ((-1.78, 0.46, 0.42), (-1.32, 0.58, 0.35), (-0.91, 0.63, 0.29),
                    (1.81, 0.69, 0.47), (1.73, 0.17, 0.34), (1.86, -0.32, 0.22),
                    (1.83, -1.68, 0.21), (1.43, -1.58, 0.25), (-1.82, -1.64, 0.25)):
        ball(r, x, y, 0.11, MOSS, (1, 1, 1.12), n=16)
        for i in range(5):
            angle = i * 2.4
            u, v = x + r * math.cos(angle) * 0.74, y + r * math.sin(angle) * 0.74
            ball(r * 0.52, u, v, r * 0.74, (LEAVES, MOSS)[i % 2], n=10)
            flower(u, v - 0.07, r * 1.2, (BLOOM, WHITE, PINK)[i % 3], 0.054)
